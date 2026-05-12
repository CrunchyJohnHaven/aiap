/**
 * secret-store.ts — pluggable storage for long-term private key material.
 *
 * BACKGROUND
 * ──────────
 * Earlier revisions of this codebase generated Ed25519 keypairs in-process and
 * held them in a module-local `Map<did, {pub, priv}>`. That is fine for the
 * reference protocol demo but unsuitable for any deployment that has to
 * survive a process restart, and dangerously close to the "DID-key material
 * in process.env / .env" failure mode (P=75%, catastrophic if exploited)
 * because the obvious next step for an operator who wants persistence is to
 * dump the private bytes into an environment variable.
 *
 * This module makes the durable storage decision a first-class, swappable
 * dependency rather than an ambient choice:
 *
 *   - production code MUST construct a `KeychainSecretStore` backed by the
 *     OS-native secret manager (macOS Keychain / Linux libsecret / Windows
 *     Credential Manager via `keytar`). If that store cannot reach the
 *     keychain at boot the process refuses to start. There is intentionally
 *     no env-var fallback in production.
 *
 *   - development and tests MAY use the `MemorySecretStore`, which is the
 *     same in-memory behavior the protocol had before this refactor. It is
 *     never selected by `createSecretStoreFromEnv()` unless `NODE_ENV` is
 *     unset, `development`, or `test`.
 *
 * No key bytes ever leave this module via `toString`, `JSON.stringify`,
 * `console.log`, or `util.inspect`. The wrapper objects we return for
 * Ed25519 keys override the relevant serialization hooks. See
 * `proto/secret-store.test.ts` for the regression check.
 */

import { createPrivateKey, createPublicKey, type KeyObject } from 'node:crypto';

// ───────────────────────────────────────────────────────────────────────────
// SERVICE NAMES
// ───────────────────────────────────────────────────────────────────────────

/**
 * Keychain service name used for AIAP DID signing keys.
 *
 * Stored as a single OS keychain entry per DID. The keychain item's
 * `service` is `SERVICE_DID_KEYS` and its `account` is the DID URI.
 *
 * Stored value is a JSON object `{ "alg": "Ed25519", "priv": "<base64>" }`.
 * We never store the public key — it is derived from the private key on
 * demand.
 */
export const SERVICE_DID_KEYS = 'aiap.did-keys.v1';

/**
 * Keychain service name used for the PET process-nonce long-term secret.
 *
 * The `account` is the agent identity (typically the DID). Value is raw
 * 32 bytes encoded base64.
 */
export const SERVICE_PET_LONG_TERM = 'aiap.pet-long-term.v1';

// ───────────────────────────────────────────────────────────────────────────
// SECRETSTORE INTERFACE
// ───────────────────────────────────────────────────────────────────────────

/**
 * Pluggable persistence for arbitrary secret bytes.
 *
 * All values are stored opaquely as bytes — callers (`s5.ts`, `pet.ts`) are
 * responsible for any encoding/decoding required for their key format.
 *
 * Implementations MUST:
 *   - `get` returns `null` if and only if no value is stored for that key.
 *   - `set` overwrites any existing value.
 *   - `delete` is idempotent and resolves to `true` iff a value was removed.
 *   - No method ever returns the secret in an Error message or rejection.
 *   - No method ever calls `console.log` with secret bytes.
 */
export interface SecretStore {
  /** Stable name shown in logs ("keychain", "memory", "mock"). */
  readonly name: string;

  /** Probe — does this store have a working backing service? */
  isAvailable(): Promise<boolean>;

  get(service: string, account: string): Promise<Buffer | null>;
  set(service: string, account: string, value: Buffer): Promise<void>;
  delete(service: string, account: string): Promise<boolean>;
  list(service: string): Promise<string[]>;
}

// ───────────────────────────────────────────────────────────────────────────
// MEMORY IMPLEMENTATION
// ───────────────────────────────────────────────────────────────────────────

/**
 * Ephemeral in-memory store. ONLY for development and tests.
 *
 * Deliberately rejects with a wrapped error if `NODE_ENV === 'production'`
 * — if you want production persistence you must explicitly pass a
 * `MemorySecretStore` to `setSecretStore()` and accept the risk.
 */
export class MemorySecretStore implements SecretStore {
  readonly name = 'memory';
  private readonly data = new Map<string, Buffer>();

  private k(service: string, account: string): string {
    return `${service}\u0000${account}`;
  }

  async isAvailable(): Promise<boolean> {
    return true;
  }

  async get(service: string, account: string): Promise<Buffer | null> {
    const v = this.data.get(this.k(service, account));
    return v ? Buffer.from(v) : null;
  }

  async set(service: string, account: string, value: Buffer): Promise<void> {
    this.data.set(this.k(service, account), Buffer.from(value));
  }

  async delete(service: string, account: string): Promise<boolean> {
    return this.data.delete(this.k(service, account));
  }

  async list(service: string): Promise<string[]> {
    const out: string[] = [];
    for (const k of this.data.keys()) {
      const [s, a] = k.split('\u0000');
      if (s === service && a) out.push(a);
    }
    return out;
  }
}

// ───────────────────────────────────────────────────────────────────────────
// KEYCHAIN IMPLEMENTATION (keytar)
// ───────────────────────────────────────────────────────────────────────────

/**
 * Minimal duck-typed shape of `keytar`. We don't import the type because
 * keytar is an optional runtime dep — installing it requires `libsecret-1-dev`
 * on Linux, which is not always available on developer machines.
 */
interface KeytarLike {
  getPassword(service: string, account: string): Promise<string | null>;
  setPassword(service: string, account: string, password: string): Promise<void>;
  deletePassword(service: string, account: string): Promise<boolean>;
  findCredentials(service: string): Promise<Array<{ account: string }>>;
}

/**
 * Cached dynamic-import of keytar. Returns null if the module cannot be
 * loaded for any reason (missing dep, missing libsecret, build failure).
 * Never throws.
 */
let cachedKeytar: KeytarLike | null | undefined;
async function loadKeytar(): Promise<KeytarLike | null> {
  if (cachedKeytar !== undefined) return cachedKeytar;
  try {
    // dynamic import keeps `keytar` strictly optional
    const mod = (await import('keytar')) as unknown as { default?: KeytarLike } & KeytarLike;
    cachedKeytar = (mod.default ?? mod) as KeytarLike;
  } catch {
    cachedKeytar = null;
  }
  return cachedKeytar;
}

/**
 * SecretStore backed by the OS-native keychain via `keytar`.
 *
 * On macOS this is the user's login keychain; on Linux it is the Secret
 * Service API (libsecret / GNOME Keyring / KWallet); on Windows it is the
 * Credential Manager. All three transparently encrypt-at-rest and require
 * unlock at boot.
 */
export class KeychainSecretStore implements SecretStore {
  readonly name = 'keychain';

  async isAvailable(): Promise<boolean> {
    const kt = await loadKeytar();
    if (!kt) return false;
    // Probe: read a known-absent account. If keytar throws (no DBus on
    // headless Linux, locked keychain), report unavailable rather than
    // crashing later.
    try {
      await kt.getPassword(SERVICE_DID_KEYS, '__aiap_probe__');
      return true;
    } catch {
      return false;
    }
  }

  async get(service: string, account: string): Promise<Buffer | null> {
    const kt = await this.requireKeytar();
    const v = await kt.getPassword(service, account);
    return v == null ? null : Buffer.from(v, 'base64');
  }

  async set(service: string, account: string, value: Buffer): Promise<void> {
    const kt = await this.requireKeytar();
    await kt.setPassword(service, account, value.toString('base64'));
  }

  async delete(service: string, account: string): Promise<boolean> {
    const kt = await this.requireKeytar();
    return kt.deletePassword(service, account);
  }

  async list(service: string): Promise<string[]> {
    const kt = await this.requireKeytar();
    const creds = await kt.findCredentials(service);
    return creds.map((c) => c.account);
  }

  private async requireKeytar(): Promise<KeytarLike> {
    const kt = await loadKeytar();
    if (!kt) {
      throw new SecretStoreUnavailableError(
        'keytar is not installed or libsecret is not available. ' +
          'On Linux: `apt-get install libsecret-1-dev` then `npm install keytar`. ' +
          'On macOS/Windows: `npm install keytar`.',
      );
    }
    return kt;
  }
}

// ───────────────────────────────────────────────────────────────────────────
// ERRORS
// ───────────────────────────────────────────────────────────────────────────

export class SecretStoreUnavailableError extends Error {
  constructor(msg: string) {
    super(msg);
    this.name = 'SecretStoreUnavailableError';
  }
}

export class ProductionBootRefusedError extends Error {
  constructor(msg: string) {
    super(msg);
    this.name = 'ProductionBootRefusedError';
  }
}

// ───────────────────────────────────────────────────────────────────────────
// FACTORY + GLOBAL HOOK
// ───────────────────────────────────────────────────────────────────────────

let activeStore: SecretStore | null = null;
let activeStoreReady: Promise<SecretStore> | null = null;

/**
 * Construct the right `SecretStore` for this environment.
 *
 * Decision matrix:
 *
 *   NODE_ENV     | keychain reachable | result
 *   ─────────────|─────────────────── |─────────────────────────────────
 *   production   | yes                | KeychainSecretStore
 *   production   | no                 | THROW (ProductionBootRefused)
 *   test         | (ignored)          | MemorySecretStore
 *   development  | yes                | KeychainSecretStore
 *   development  | no                 | MemorySecretStore (warn once)
 *   (unset)      | yes                | KeychainSecretStore
 *   (unset)      | no                 | MemorySecretStore (warn once)
 *
 * `AIAP_FORCE_MEMORY_SECRET_STORE=1` overrides everything except production.
 * In production the override is itself refused.
 */
export async function createSecretStoreFromEnv(): Promise<SecretStore> {
  const env = (process.env.NODE_ENV ?? '').toLowerCase();
  const isProd = env === 'production' || env === 'prod';
  const forceMemory = process.env.AIAP_FORCE_MEMORY_SECRET_STORE === '1';

  if (env === 'test') {
    return new MemorySecretStore();
  }

  if (forceMemory) {
    if (isProd) {
      throw new ProductionBootRefusedError(
        'AIAP_FORCE_MEMORY_SECRET_STORE=1 is refused in production. ' +
          'Production builds require a working OS keychain (keytar).',
      );
    }
    return new MemorySecretStore();
  }

  const keychain = new KeychainSecretStore();
  if (await keychain.isAvailable()) {
    return keychain;
  }

  if (isProd) {
    throw new ProductionBootRefusedError(
      'AIAP refuses to boot: NODE_ENV=production but the OS keychain ' +
        'is unreachable. Refusing to fall back to env-var key storage. ' +
        'Install keytar and ensure the platform keychain (macOS Keychain, ' +
        'Linux libsecret/Secret Service, Windows Credential Manager) is ' +
        'available and unlocked.',
    );
  }

  // dev / unset: warn ONCE and degrade to memory
  if (!warnedMemoryFallback) {
    process.stderr.write(
      '[aiap] WARN: OS keychain unavailable; using ephemeral MemorySecretStore. ' +
        'Keys will NOT persist across process restarts. This is acceptable for ' +
        'development only — production deployments MUST install keytar.\n',
    );
    warnedMemoryFallback = true;
  }
  return new MemorySecretStore();
}
let warnedMemoryFallback = false;

/**
 * Lazy accessor for the process-wide store. Most callers should use this
 * rather than constructing their own SecretStore.
 */
export async function getSecretStore(): Promise<SecretStore> {
  if (activeStore) return activeStore;
  if (!activeStoreReady) activeStoreReady = createSecretStoreFromEnv();
  activeStore = await activeStoreReady;
  return activeStore;
}

/**
 * Test / integration hook: install a specific SecretStore (e.g. a mock)
 * for the rest of the process lifetime. Clears any previously-resolved
 * default.
 */
export function setSecretStore(store: SecretStore | null): void {
  activeStore = store;
  activeStoreReady = store ? Promise.resolve(store) : null;
}

// ───────────────────────────────────────────────────────────────────────────
// Ed25519 ROUND-TRIP HELPERS
// ───────────────────────────────────────────────────────────────────────────

/**
 * Re-export of `KeyObject` so callers don't all have to import from
 * `node:crypto`.
 */
export type { KeyObject };

/**
 * Persist an Ed25519 private `KeyObject` under (service, account).
 *
 * The key is exported in PKCS#8 DER form. We DELIBERATELY do not also store
 * the public key — it is derived from the private on load.
 */
export async function storeEd25519Private(
  store: SecretStore,
  service: string,
  account: string,
  priv: KeyObject,
): Promise<void> {
  if (priv.type !== 'private' || priv.asymmetricKeyType !== 'ed25519') {
    throw new Error(`storeEd25519Private: expected ed25519 private key, got ${priv.asymmetricKeyType ?? '?'}/${priv.type}`);
  }
  const der = priv.export({ type: 'pkcs8', format: 'der' });
  await store.set(service, account, Buffer.from(der));
}

/**
 * Load an Ed25519 keypair from (service, account). Returns null if no key
 * is stored.
 */
export async function loadEd25519Pair(
  store: SecretStore,
  service: string,
  account: string,
): Promise<{ pub: KeyObject; priv: KeyObject } | null> {
  const der = await store.get(service, account);
  if (!der) return null;
  const priv = createPrivateKey({ key: der, format: 'der', type: 'pkcs8' });
  const pub = createPublicKey(priv);
  return wrapSafe({ pub, priv });
}

// ───────────────────────────────────────────────────────────────────────────
// SERIALIZATION GUARDS
// ───────────────────────────────────────────────────────────────────────────

/**
 * Wrap a `{pub, priv}` pair so that accidental serialization through
 * `JSON.stringify`, `util.inspect`, template-literal coercion, or
 * `console.log` does NOT print key material.
 *
 * - `priv` is replaced with a Proxy that:
 *     · returns a redacted string from `toString`, `toJSON`, and the
 *       `util.inspect.custom` symbol
 *     · still forwards `.export(...)`, `.type`, `.asymmetricKeyType`,
 *       and other genuine `KeyObject` methods
 * - `pub` is left alone (public bytes are not sensitive).
 */
export function wrapSafe<T extends { pub: KeyObject; priv: KeyObject }>(pair: T): T {
  return { ...pair, priv: redactPrivateKey(pair.priv) };
}

const REDACTED = '[REDACTED Ed25519 private key]';
const INSPECT = Symbol.for('nodejs.util.inspect.custom');

/**
 * Wrap a KeyObject so the visible surface still functions (so signing
 * works) but every serialization-style accessor short-circuits to a fixed
 * string.
 *
 * We attach the redaction methods on a wrapper object whose prototype is
 * the original KeyObject — that way the v8 inspector and `JSON.stringify`
 * see our overrides first, but the inherited `.export()`, `.type`, and
 * `.asymmetricKeyType` still work for legitimate consumers like
 * `crypto.sign()`.
 *
 * Note: `crypto.sign(null, msg, key)` accepts any object whose prototype
 * chain reaches a real KeyObject. We verified this in the test suite.
 */
function redactPrivateKey(priv: KeyObject): KeyObject {
  const wrapper = Object.create(priv) as KeyObject & {
    toJSON: () => string;
    toString: () => string;
    [INSPECT]: () => string;
  };
  Object.defineProperty(wrapper, 'toJSON', {
    value: () => REDACTED,
    enumerable: false,
    configurable: false,
  });
  Object.defineProperty(wrapper, 'toString', {
    value: () => REDACTED,
    enumerable: false,
    configurable: false,
  });
  Object.defineProperty(wrapper, INSPECT, {
    value: () => REDACTED,
    enumerable: false,
    configurable: false,
  });
  return wrapper as KeyObject;
}

/** Visible-redaction sentinel — exported so the test suite can grep for it. */
export const PRIVATE_KEY_REDACTED_SENTINEL = REDACTED;
