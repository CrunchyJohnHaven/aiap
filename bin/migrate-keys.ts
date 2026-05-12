#!/usr/bin/env tsx
/**
 * migrate-keys.ts — one-time migration from env-var key storage to the OS keychain.
 *
 * Background: prior to the keystore-os-keychain refactor (2026-05-12), an
 * operator who wanted to persist Ed25519 signing keys across process restarts
 * had no first-class storage path and the obvious workaround was to dump the
 * raw private bytes into an environment variable. This script imports any such
 * vars into the OS keychain via `SecretStore`, then ZEROES the values in the
 * source `.env` file so they cannot be recovered from disk forensically.
 *
 * It is safe to run more than once — already-imported keys are detected via
 * a SecretStore `get` round-trip and skipped.
 *
 * Discovered env-var formats (in priority order):
 *
 *   AIAP_DID_<HEX_OF_DID>_PRIVKEY_PKCS8_B64
 *       PKCS#8-DER base64 of the Ed25519 private key. <HEX_OF_DID> is the
 *       hex-encoded UTF-8 bytes of the DID URI (e.g. did:key:z6Mk... →
 *       64-character lowercase hex string).
 *
 *   AIAP_DID_<SAFE_DID>_PRIVKEY_HEX
 *       Raw 32-byte Ed25519 seed in lowercase hex. <SAFE_DID> is the DID with
 *       non-alphanumeric characters replaced by '_'.
 *
 *   AIAP_DID_KEYS_JSON
 *       JSON object `{ "<did>": "<pkcs8-b64>", ... }`.
 *
 * Usage:
 *
 *   # Migrate keys discovered in the current environment + zero the .env file
 *   tsx bin/migrate-keys.ts
 *
 *   # Migrate from a specific .env file
 *   tsx bin/migrate-keys.ts ./infra/production.env
 *
 *   # Dry run (no SecretStore writes, no .env mutation, just report what we'd do)
 *   tsx bin/migrate-keys.ts --dry-run
 *
 * Exit codes:
 *   0   success (including "nothing to migrate")
 *   1   SecretStore unavailable (in production, refuses to fall back)
 *   2   parse error in input env-file
 *   3   partial migration: at least one key failed to import (no .env mutation occurred)
 */

import { readFile, writeFile, stat } from 'node:fs/promises';
import { createPrivateKey } from 'node:crypto';
import { resolve } from 'node:path';

import {
  SERVICE_DID_KEYS,
  getSecretStore,
  storeEd25519Private,
  SecretStoreUnavailableError,
  ProductionBootRefusedError,
  type SecretStore,
} from '../proto/secret-store.js';

// ───────────────────────────────────────────────────────────────────────────
// CLI ARG PARSING
// ───────────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const verbose = args.includes('--verbose');
const envFileArg = args.find((a) => !a.startsWith('--'));
const envFilePath = envFileArg ? resolve(envFileArg) : resolve('.env');

function info(msg: string): void {
  process.stderr.write(`[migrate-keys] ${msg}\n`);
}
function vlog(msg: string): void {
  if (verbose) info(msg);
}
function warn(msg: string): void {
  process.stderr.write(`[migrate-keys] WARN ${msg}\n`);
}

// ───────────────────────────────────────────────────────────────────────────
// ENV-FILE PARSE / REWRITE
// ───────────────────────────────────────────────────────────────────────────

interface EnvFileLine {
  raw: string;
  key?: string;
  value?: string;
}

/**
 * Parse `.env` shallowly: KEY=VALUE per line, optional surrounding quotes,
 * preserves comments and blank lines as-is so the rewrite is minimal-diff.
 */
function parseEnvFile(contents: string): EnvFileLine[] {
  const out: EnvFileLine[] = [];
  for (const raw of contents.split(/\r?\n/)) {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      out.push({ raw });
      continue;
    }
    const eq = raw.indexOf('=');
    if (eq < 0) {
      out.push({ raw });
      continue;
    }
    const key = raw.slice(0, eq).trim();
    let value = raw.slice(eq + 1);
    // Strip a single layer of matching quotes
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out.push({ raw, key, value });
  }
  return out;
}

/**
 * After migration, replace each migrated key's value with a fixed placeholder
 * so a forensic read of the file does not recover the bytes. We do not delete
 * the line entirely — operators sometimes script their deploys against the
 * presence of a name.
 */
const ZEROED_PLACEHOLDER = 'MIGRATED_TO_OS_KEYCHAIN_DO_NOT_REUSE';

function zeroLine(line: EnvFileLine): string {
  if (!line.key) return line.raw;
  return `${line.key}=${ZEROED_PLACEHOLDER}`;
}

// ───────────────────────────────────────────────────────────────────────────
// KEY-MATERIAL DISCOVERY
// ───────────────────────────────────────────────────────────────────────────

interface DiscoveredKey {
  did: string;
  pkcs8Der: Buffer;
  sourceVar: string;
  sourceLineIdx: number; // -1 if from process.env, else index into env-file lines
}

/**
 * Decode a single env-var entry. Returns null if the var does not match any
 * known key-material format. Throws on a malformed-but-matching var so the
 * operator notices a typo rather than silently skipping a real key.
 *
 * `lookupCompanion` resolves the companion `_DID` variable required by the
 * HEX-seed format. Pass a function that consults both the env-file and
 * `process.env`.
 */
function decodeKeyVar(
  name: string,
  value: string,
  lookupCompanion: (name: string) => string | undefined,
): { did: string; pkcs8Der: Buffer } | null {
  // Format 1: AIAP_DID_<HEX_OF_DID>_PRIVKEY_PKCS8_B64
  const m1 = name.match(/^AIAP_DID_([0-9a-fA-F]+)_PRIVKEY_PKCS8_B64$/);
  if (m1) {
    const did = Buffer.from(m1[1], 'hex').toString('utf8');
    const pkcs8Der = Buffer.from(value, 'base64');
    return { did, pkcs8Der };
  }

  // Format 2: AIAP_DID_<SAFE_DID>_PRIVKEY_HEX (32-byte Ed25519 seed)
  const m2 = name.match(/^AIAP_DID_([A-Za-z0-9_]+)_PRIVKEY_HEX$/);
  if (m2 && /^[0-9a-fA-F]{64}$/.test(value)) {
    const safe = m2[1];
    // Reverse-map of "non-alphanum → _": we cannot recover the exact DID
    // string, so we require an accompanying _DID name carrying the URI.
    const didVarName = `AIAP_DID_${safe}_DID`;
    const did = lookupCompanion(didVarName);
    if (!did) {
      throw new Error(
        `${name} is present but companion ${didVarName} (the DID URI) is missing. ` +
          `Set ${didVarName} to the full DID URI and re-run.`,
      );
    }
    const seed = Buffer.from(value, 'hex');
    const pkcs8Der = ed25519SeedToPkcs8(seed);
    return { did, pkcs8Der };
  }

  return null;
}

/**
 * Wrap a raw 32-byte Ed25519 seed in the PKCS#8 envelope expected by
 * `createPrivateKey({type:'pkcs8', format:'der'})`.
 *
 * The PKCS#8 ASN.1 wrapper for Ed25519 is a fixed 16-byte prefix followed by
 * a 32-byte OCTET STRING containing the seed. We construct it manually to
 * avoid pulling in a full ASN.1 dep.
 *
 *   SEQUENCE(48) {
 *     INTEGER(0)              -- version
 *     SEQUENCE { OID 1.3.101.112 (Ed25519) }
 *     OCTET STRING(34) {
 *       OCTET STRING(32) { <seed> }
 *     }
 *   }
 *
 * The total length is 48 bytes; the seed sits at offset 16.
 */
function ed25519SeedToPkcs8(seed: Buffer): Buffer {
  if (seed.length !== 32) {
    throw new Error(`ed25519SeedToPkcs8: expected 32-byte seed, got ${seed.length}`);
  }
  const prefix = Buffer.from(
    '302e020100300506032b657004220420',
    'hex',
  );
  const pkcs8 = Buffer.concat([prefix, seed]);
  // Sanity: round-trip through node:crypto to confirm well-formedness.
  createPrivateKey({ key: pkcs8, format: 'der', type: 'pkcs8' });
  return pkcs8;
}

/**
 * Walk an environment map and an optional parsed env-file, returning every
 * discovered DID/private-key pair plus its provenance.
 *
 * Env-file values take precedence over `process.env` values for the same
 * name (because the env-file is what the operator is about to mutate).
 */
function discoverKeys(
  env: NodeJS.ProcessEnv,
  envFile: EnvFileLine[] | null,
): DiscoveredKey[] {
  const out: DiscoveredKey[] = [];

  // Build a flat name → value map from the env-file so the companion-lookup
  // (used by the HEX-seed format) can reach values that live only in the
  // file and have not been exported to process.env.
  const envFileMap: Record<string, string> = {};
  if (envFile) {
    for (const ln of envFile) {
      if (ln.key && ln.value != null) envFileMap[ln.key] = ln.value;
    }
  }
  const lookupCompanion = (name: string): string | undefined =>
    envFileMap[name] ?? env[name];

  // Env file first so its lines own the mutation slot
  const fromFile = new Set<string>();
  if (envFile) {
    for (let i = 0; i < envFile.length; i++) {
      const ln = envFile[i];
      if (!ln.key || ln.value == null || isPlaceholderValue(ln.value)) continue;
      const decoded = decodeKeyVar(ln.key, ln.value, lookupCompanion);
      if (decoded) {
        out.push({ ...decoded, sourceVar: ln.key, sourceLineIdx: i });
        fromFile.add(ln.key);
      }
    }
    // AIAP_DID_KEYS_JSON in the env-file
    for (let i = 0; i < envFile.length; i++) {
      const ln = envFile[i];
      if (ln.key === 'AIAP_DID_KEYS_JSON' && ln.value && !isPlaceholderValue(ln.value)) {
        const obj = JSON.parse(ln.value) as Record<string, string>;
        for (const [did, b64] of Object.entries(obj)) {
          out.push({
            did,
            pkcs8Der: Buffer.from(b64, 'base64'),
            sourceVar: `AIAP_DID_KEYS_JSON[${did}]`,
            sourceLineIdx: i,
          });
        }
        fromFile.add(ln.key);
      }
    }
  }

  // Process env: include vars not already accounted for by the env-file
  for (const [name, value] of Object.entries(env)) {
    if (!value || fromFile.has(name) || isPlaceholderValue(value)) continue;
    if (name === 'AIAP_DID_KEYS_JSON') {
      const obj = JSON.parse(value) as Record<string, string>;
      for (const [did, b64] of Object.entries(obj)) {
        out.push({
          did,
          pkcs8Der: Buffer.from(b64, 'base64'),
          sourceVar: `AIAP_DID_KEYS_JSON[${did}]`,
          sourceLineIdx: -1,
        });
      }
      continue;
    }
    const decoded = decodeKeyVar(name, value, lookupCompanion);
    if (decoded) {
      out.push({ ...decoded, sourceVar: name, sourceLineIdx: -1 });
    }
  }

  return out;
}

/** Treat already-zeroed entries (from a previous migration run) as absent. */
function isPlaceholderValue(value: string): boolean {
  return value === ZEROED_PLACEHOLDER;
}

// ───────────────────────────────────────────────────────────────────────────
// MAIN
// ───────────────────────────────────────────────────────────────────────────

async function exists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

async function main(): Promise<number> {
  info(`mode: ${dryRun ? 'DRY RUN (no writes)' : 'LIVE'}`);
  info(`env-file: ${envFilePath} (present: ${await exists(envFilePath)})`);

  let envFileLines: EnvFileLine[] | null = null;
  if (await exists(envFilePath)) {
    const contents = await readFile(envFilePath, 'utf8');
    try {
      envFileLines = parseEnvFile(contents);
    } catch (e) {
      info(`failed to parse env-file: ${(e as Error).message}`);
      return 2;
    }
  }

  let discovered: DiscoveredKey[];
  try {
    discovered = discoverKeys(process.env, envFileLines);
  } catch (e) {
    info(`failed during env-var discovery: ${(e as Error).message}`);
    return 2;
  }

  if (discovered.length === 0) {
    info('no AIAP_DID_*_PRIVKEY_* env vars or AIAP_DID_KEYS_JSON entries found. nothing to migrate.');
    return 0;
  }

  info(`discovered ${discovered.length} key(s) to migrate:`);
  for (const k of discovered) {
    info(
      `  - DID=${k.did}  source=${k.sourceVar} ${k.sourceLineIdx >= 0 ? `(env-file line ${k.sourceLineIdx + 1})` : '(process.env)'}`,
    );
  }

  // Resolve the SecretStore. In production this requires a working keychain;
  // in dev/test it may degrade to MemorySecretStore. We surface the choice.
  let store: SecretStore;
  try {
    store = await getSecretStore();
  } catch (e) {
    if (e instanceof ProductionBootRefusedError || e instanceof SecretStoreUnavailableError) {
      info(`SecretStore unavailable: ${e.message}`);
      return 1;
    }
    throw e;
  }
  info(`SecretStore: ${store.name}`);

  if (store.name === 'memory' && (process.env.NODE_ENV ?? '').toLowerCase().startsWith('prod')) {
    info('refusing to migrate into a MemorySecretStore in production. Install keytar and re-run.');
    return 1;
  }

  // Per-key import
  let imported = 0;
  let skipped = 0;
  let failed = 0;
  for (const k of discovered) {
    const existing = await store.get(SERVICE_DID_KEYS, k.did);
    if (existing) {
      vlog(`${k.did}: already present in SecretStore — skipping`);
      skipped++;
      continue;
    }
    try {
      const priv = createPrivateKey({ key: k.pkcs8Der, format: 'der', type: 'pkcs8' });
      if (dryRun) {
        info(`would import ${k.did} (PKCS#8 ${k.pkcs8Der.length}B)`);
      } else {
        await storeEd25519Private(store, SERVICE_DID_KEYS, k.did, priv);
        info(`imported ${k.did}`);
      }
      imported++;
    } catch (e) {
      warn(`failed to import ${k.did} from ${k.sourceVar}: ${(e as Error).message}`);
      failed++;
    }
  }

  info(`summary: imported=${imported}  skipped=${skipped}  failed=${failed}`);

  if (failed > 0) {
    info('not zeroing env-file because at least one key failed to migrate.');
    return 3;
  }

  // Zero the env-file in place
  if (envFileLines && envFileLines.length > 0) {
    const migratedLineIdx = new Set(discovered.map((k) => k.sourceLineIdx).filter((i) => i >= 0));
    if (migratedLineIdx.size > 0) {
      const next = envFileLines.map((ln, i) => (migratedLineIdx.has(i) ? zeroLine(ln) : ln.raw)).join('\n');
      if (dryRun) {
        info(`would rewrite ${envFilePath} (zeroing ${migratedLineIdx.size} line(s))`);
      } else {
        await writeFile(envFilePath, next, { mode: 0o600 });
        info(`zeroed ${migratedLineIdx.size} line(s) in ${envFilePath} (mode 0600)`);
      }
    }
  }

  // Also overwrite the in-process env vars so a later log or serialization
  // can't accidentally surface them.
  for (const k of discovered) {
    if (k.sourceVar.includes('[')) continue; // JSON-bundle key
    if (process.env[k.sourceVar]) {
      delete process.env[k.sourceVar];
    }
  }
  if (process.env.AIAP_DID_KEYS_JSON) {
    delete process.env.AIAP_DID_KEYS_JSON;
  }

  info('done.');
  return 0;
}

main()
  .then((code) => process.exit(code))
  .catch((e: unknown) => {
    process.stderr.write(`[migrate-keys] FATAL ${(e as Error).message}\n`);
    process.exit(1);
  });
