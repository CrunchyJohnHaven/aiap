#!/usr/bin/env tsx
/**
 * secret-store.test.ts — guard rails for the OS-keychain migration.
 *
 * Run: NODE_ENV=test npx tsx proto/secret-store.test.ts
 *
 * Tests are intentionally numbered (Ti) and the suite prints one line per
 * test so the audit shape mirrors `s5.test.ts` / `pet.rigor.ts`.
 *
 * What we verify:
 *   T01 SecretStore round-trip: set / get / list / delete on MemorySecretStore
 *   T02 createSecretStoreFromEnv refuses production with no keychain
 *   T03 createSecretStoreFromEnv refuses AIAP_FORCE_MEMORY_SECRET_STORE=1 in production
 *   T04 createSecretStoreFromEnv returns MemorySecretStore under NODE_ENV=test
 *   T05 setSecretStore swaps the active store and isolates state
 *   T06 s5.ensureKey uses the SecretStore (mock observes calls, key persists)
 *   T07 s5.ensureKey is idempotent: second call returns same pubkey
 *   T08 wrapSafe redacts via toString / toJSON / util.inspect
 *   T09 wrapSafe-wrapped priv still signs successfully via crypto.sign
 *   T10 default KeyObject behavior already redacts (defense-in-depth)
 *   T11 SecretStore.set/get do not write key material to stdout/stderr
 *   T12 verifyLogIntegrity verifies appendEntry output using mock SecretStore
 *   T13 wire-format JSON of an S5Log does not contain any private-key bytes
 *   T14 Tampered SecretStore (returns wrong key) causes verifyLogIntegrity to fail
 *
 * Tests 8, 11, and 13 are the explicit "no key material crosses a stdout / log
 * / serialization boundary" assertions called for in the migration brief.
 */

// Pin NODE_ENV before importing the secret-store module so its env-driven
// factory picks MemorySecretStore by default.
if (!process.env.NODE_ENV) process.env.NODE_ENV = 'test';

import { generateKeyPairSync, sign, verify, randomBytes } from 'node:crypto';
import util from 'node:util';

import {
  KeychainSecretStore,
  MemorySecretStore,
  PRIVATE_KEY_REDACTED_SENTINEL,
  ProductionBootRefusedError,
  SERVICE_DID_KEYS,
  createSecretStoreFromEnv,
  getSecretStore,
  loadEd25519Pair,
  setSecretStore,
  storeEd25519Private,
  wrapSafe,
  type SecretStore,
} from './secret-store.js';
import {
  appendEntry,
  createS5Log,
  ensureKey,
  serializeLog,
  setKey,
  verifyLogIntegrity,
  __resetKeyCache,
} from './s5.js';

// ───────────────────────────────────────────────────────────────────────────
// Tiny pass/fail harness mirroring s5.test.ts so output is grep-able
// ───────────────────────────────────────────────────────────────────────────

let passed = 0;
let failed = 0;
const failures: string[] = [];
function ok(label: string, detail = ''): void {
  console.log(`  PASS  ${label.padEnd(72)} ${detail}`);
  passed++;
}
function bad(label: string, detail: string): void {
  console.log(`  FAIL  ${label.padEnd(72)} ${detail}`);
  failed++;
  failures.push(`${label}: ${detail}`);
}

// ───────────────────────────────────────────────────────────────────────────
// stdout / stderr capture helper for the no-leak assertions
// ───────────────────────────────────────────────────────────────────────────

interface Captured {
  stdout: string;
  stderr: string;
}

async function captureOutput<T>(fn: () => Promise<T>): Promise<{ result: T; captured: Captured }> {
  const origStdoutWrite = process.stdout.write.bind(process.stdout);
  const origStderrWrite = process.stderr.write.bind(process.stderr);
  let stdout = '';
  let stderr = '';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (process.stdout as any).write = (chunk: any, ..._rest: any[]) => {
    stdout += typeof chunk === 'string' ? chunk : Buffer.from(chunk).toString('utf8');
    return true;
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (process.stderr as any).write = (chunk: any, ..._rest: any[]) => {
    stderr += typeof chunk === 'string' ? chunk : Buffer.from(chunk).toString('utf8');
    return true;
  };
  try {
    const result = await fn();
    return { result, captured: { stdout, stderr } };
  } finally {
    process.stdout.write = origStdoutWrite;
    process.stderr.write = origStderrWrite;
  }
}

/**
 * Mock SecretStore that records every operation so tests can assert call
 * shape AND so we can verify it never receives key bytes through any side
 * channel.
 */
class MockSecretStore implements SecretStore {
  readonly name = 'mock';
  readonly calls: Array<{ op: string; service: string; account?: string; bytes?: number }> = [];
  private readonly inner = new MemorySecretStore();

  async isAvailable(): Promise<boolean> {
    return true;
  }

  async get(service: string, account: string): Promise<Buffer | null> {
    this.calls.push({ op: 'get', service, account });
    return this.inner.get(service, account);
  }

  async set(service: string, account: string, value: Buffer): Promise<void> {
    this.calls.push({ op: 'set', service, account, bytes: value.length });
    return this.inner.set(service, account, value);
  }

  async delete(service: string, account: string): Promise<boolean> {
    this.calls.push({ op: 'delete', service, account });
    return this.inner.delete(service, account);
  }

  async list(service: string): Promise<string[]> {
    this.calls.push({ op: 'list', service });
    return this.inner.list(service);
  }
}

// ───────────────────────────────────────────────────────────────────────────
async function run(): Promise<void> {
console.log('═══════════════════════════════════════════════════════════════════');
console.log('  SecretStore — 14-test rigor suite');
console.log('═══════════════════════════════════════════════════════════════════\n');

// ───────────────────────────────────────────────────────────────
// T01 MemorySecretStore round-trip
// ───────────────────────────────────────────────────────────────
{
  const m = new MemorySecretStore();
  await m.set('svc', 'acct-a', Buffer.from('aaaa'));
  await m.set('svc', 'acct-b', Buffer.from('bbbb'));
  const got = await m.get('svc', 'acct-a');
  const missing = await m.get('svc', 'acct-z');
  const list = (await m.list('svc')).sort();
  const removed = await m.delete('svc', 'acct-a');
  const removedTwice = await m.delete('svc', 'acct-a');
  if (
    got?.toString() === 'aaaa' &&
    missing === null &&
    list.length === 2 && list[0] === 'acct-a' && list[1] === 'acct-b' &&
    removed === true && removedTwice === false
  ) {
    ok('T01 MemorySecretStore round-trip', 'set/get/list/delete behave as documented');
  } else {
    bad('T01 MemorySecretStore round-trip',
        `got=${got?.toString()} missing=${missing} list=${JSON.stringify(list)} removed=${removed}/${removedTwice}`);
  }
}

// ───────────────────────────────────────────────────────────────
// T02 production with no keychain → ProductionBootRefused
// ───────────────────────────────────────────────────────────────
{
  const savedEnv = process.env.NODE_ENV;
  const savedForce = process.env.AIAP_FORCE_MEMORY_SECRET_STORE;
  process.env.NODE_ENV = 'production';
  delete process.env.AIAP_FORCE_MEMORY_SECRET_STORE;
  // Override the keychain probe to report unavailable, which is the
  // typical headless-Linux state.
  const origIsAvail = KeychainSecretStore.prototype.isAvailable;
  KeychainSecretStore.prototype.isAvailable = async () => false;
  try {
    let threw: unknown = null;
    try {
      await createSecretStoreFromEnv();
    } catch (e) {
      threw = e;
    }
    if (threw instanceof ProductionBootRefusedError) {
      ok('T02 prod + no keychain → refuses to boot (no env-var fallback)', threw.message.slice(0, 60));
    } else {
      bad('T02 prod + no keychain → refuses to boot', `threw=${threw}`);
    }
  } finally {
    KeychainSecretStore.prototype.isAvailable = origIsAvail;
    if (savedEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = savedEnv;
    if (savedForce === undefined) delete process.env.AIAP_FORCE_MEMORY_SECRET_STORE;
    else process.env.AIAP_FORCE_MEMORY_SECRET_STORE = savedForce;
  }
}

// ───────────────────────────────────────────────────────────────
// T03 AIAP_FORCE_MEMORY_SECRET_STORE=1 in production also refused
// ───────────────────────────────────────────────────────────────
{
  const savedEnv = process.env.NODE_ENV;
  const savedForce = process.env.AIAP_FORCE_MEMORY_SECRET_STORE;
  process.env.NODE_ENV = 'production';
  process.env.AIAP_FORCE_MEMORY_SECRET_STORE = '1';
  try {
    let threw: unknown = null;
    try {
      await createSecretStoreFromEnv();
    } catch (e) {
      threw = e;
    }
    if (threw instanceof ProductionBootRefusedError) {
      ok('T03 prod + AIAP_FORCE_MEMORY_SECRET_STORE=1 refused', 'no escape hatch in production');
    } else {
      bad('T03 prod + AIAP_FORCE_MEMORY_SECRET_STORE=1 refused', `threw=${threw}`);
    }
  } finally {
    if (savedEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = savedEnv;
    if (savedForce === undefined) delete process.env.AIAP_FORCE_MEMORY_SECRET_STORE;
    else process.env.AIAP_FORCE_MEMORY_SECRET_STORE = savedForce;
  }
}

// ───────────────────────────────────────────────────────────────
// T04 NODE_ENV=test → MemorySecretStore (no keychain calls)
// ───────────────────────────────────────────────────────────────
{
  const savedEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'test';
  try {
    const s = await createSecretStoreFromEnv();
    if (s.name === 'memory') {
      ok('T04 NODE_ENV=test → MemorySecretStore', 'no OS keychain dependency in tests');
    } else {
      bad('T04 NODE_ENV=test → MemorySecretStore', `got store=${s.name}`);
    }
  } finally {
    if (savedEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = savedEnv;
  }
}

// ───────────────────────────────────────────────────────────────
// T05 setSecretStore swaps active store
// ───────────────────────────────────────────────────────────────
{
  const a = new MemorySecretStore();
  const b = new MemorySecretStore();
  setSecretStore(a);
  const r1 = await getSecretStore();
  setSecretStore(b);
  const r2 = await getSecretStore();
  setSecretStore(null);
  if (r1 === a && r2 === b && r1 !== r2) {
    ok('T05 setSecretStore swaps active store', 'identity-equality preserved');
  } else {
    bad('T05 setSecretStore swaps active store', `r1===a:${r1 === a} r2===b:${r2 === b}`);
  }
}

// ───────────────────────────────────────────────────────────────
// T06 s5.ensureKey reaches into the mock SecretStore
// ───────────────────────────────────────────────────────────────
{
  const mock = new MockSecretStore();
  setSecretStore(mock);
  __resetKeyCache();
  const DID = 'did:key:z6MkSecretStoreTest01';
  const kp1 = await ensureKey(DID);
  // Should have done at least one get (cache miss → store lookup) and one set
  // (no prior entry → generated + persisted).
  const getCalls = mock.calls.filter((c) => c.op === 'get' && c.account === DID);
  const setCalls = mock.calls.filter((c) => c.op === 'set' && c.account === DID);
  if (getCalls.length >= 1 && setCalls.length === 1 && kp1.pub.asymmetricKeyType === 'ed25519' && setCalls[0].service === SERVICE_DID_KEYS) {
    ok('T06 ensureKey reaches SecretStore (cold path: get + set)',
       `get=${getCalls.length} set=${setCalls.length}`);
  } else {
    bad('T06 ensureKey reaches SecretStore (cold path: get + set)',
       `gets=${getCalls.length} sets=${setCalls.length} svc=${setCalls[0]?.service}`);
  }
}

// ───────────────────────────────────────────────────────────────
// T07 ensureKey is idempotent (same pubkey, no extra set)
// ───────────────────────────────────────────────────────────────
{
  const mock = new MockSecretStore();
  setSecretStore(mock);
  __resetKeyCache();
  const DID = 'did:key:z6MkIdempotent01';
  const kp1 = await ensureKey(DID);
  const setCallsAfterFirst = mock.calls.filter((c) => c.op === 'set').length;
  // Second call — cache hit, should NOT touch the store at all
  const kp2 = await ensureKey(DID);
  const setCallsAfterSecond = mock.calls.filter((c) => c.op === 'set').length;
  const pub1 = kp1.pub.export({ type: 'spki', format: 'der' });
  const pub2 = kp2.pub.export({ type: 'spki', format: 'der' });
  if (pub1.equals(pub2) && setCallsAfterFirst === 1 && setCallsAfterSecond === 1) {
    ok('T07 ensureKey idempotent (cached, no extra writes)',
       `set count stable at ${setCallsAfterSecond}`);
  } else {
    bad('T07 ensureKey idempotent', `setCalls ${setCallsAfterFirst}→${setCallsAfterSecond}, pub-equal:${pub1.equals(pub2)}`);
  }
}

// ───────────────────────────────────────────────────────────────
// T08 wrapSafe redacts through toString / toJSON / util.inspect
// ───────────────────────────────────────────────────────────────
{
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  const safe = wrapSafe({ pub: publicKey, priv: privateKey });
  const rawBytes = privateKey.export({ type: 'pkcs8', format: 'der' }).toString('hex');

  const s = String(safe.priv);
  const j = JSON.stringify(safe.priv);
  const i = util.inspect(safe.priv, { depth: 10, showHidden: true });

  const noRaw = !s.includes(rawBytes.slice(0, 32)) && !j.includes(rawBytes.slice(0, 32)) && !i.includes(rawBytes.slice(0, 32));
  const isRedacted = s.includes(PRIVATE_KEY_REDACTED_SENTINEL) && j.includes(PRIVATE_KEY_REDACTED_SENTINEL);
  if (noRaw && isRedacted) {
    ok('T08 wrapSafe redacts via toString/toJSON/util.inspect',
       'sentinel present, no raw hex bytes leaked');
  } else {
    bad('T08 wrapSafe redacts via toString/toJSON/util.inspect',
       `noRaw=${noRaw} redacted=${isRedacted}`);
  }
}

// ───────────────────────────────────────────────────────────────
// T09 wrapSafe-wrapped priv still signs and verifies
// ───────────────────────────────────────────────────────────────
{
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  const safe = wrapSafe({ pub: publicKey, priv: privateKey });
  const msg = Buffer.from('the protocol is governed by protocol');
  const sig = sign(null, msg, safe.priv);
  const okSig = verify(null, msg, safe.pub, sig);
  if (okSig && sig.length === 64) {
    ok('T09 wrapSafe still permits crypto.sign / verify', `sig=${sig.length}B`);
  } else {
    bad('T09 wrapSafe still permits crypto.sign / verify', `okSig=${okSig} len=${sig.length}`);
  }
}

// ───────────────────────────────────────────────────────────────
// T10 default Node KeyObject already redacts (defense in depth)
// ───────────────────────────────────────────────────────────────
{
  const { privateKey } = generateKeyPairSync('ed25519');
  const raw = privateKey.export({ type: 'pkcs8', format: 'der' }).toString('hex');
  const s = String(privateKey);                          // "[object KeyObject]"
  const j = JSON.stringify(privateKey);                  // "{}"
  const i = util.inspect(privateKey, { depth: 10, showHidden: true });
  if (!s.includes(raw) && !j.includes(raw) && !i.includes(raw)) {
    ok('T10 raw Node KeyObject does not leak via toString/JSON/inspect',
       'default Node behavior already safe');
  } else {
    bad('T10 raw Node KeyObject does not leak via toString/JSON/inspect',
       `s=${s.slice(0,40)} j=${j.slice(0,40)} i=${i.slice(0,40)}`);
  }
}

// ───────────────────────────────────────────────────────────────
// T11 SecretStore.set/get does NOT write key material to stdout/stderr
// ───────────────────────────────────────────────────────────────
{
  const store = new MemorySecretStore();
  // We use a fixed, recognizable "key" so any leakage is immediately greppable
  const sentinel = Buffer.from('SECRETKEYBYTESDO_NOT_LEAK_THESE_BYTES_ANYWHERE_v1', 'utf8');
  const { captured } = await captureOutput(async () => {
    await store.set('svc', 'acct', sentinel);
    const v = await store.get('svc', 'acct');
    return v?.length ?? 0;
  });
  if (!captured.stdout.includes('SECRETKEY') && !captured.stderr.includes('SECRETKEY')) {
    ok('T11 SecretStore set/get does not write key bytes to stdout/stderr',
       `captured stdout=${captured.stdout.length}B stderr=${captured.stderr.length}B`);
  } else {
    bad('T11 SecretStore set/get does not write key bytes to stdout/stderr',
       `stdout=${captured.stdout.slice(0, 120)} stderr=${captured.stderr.slice(0, 120)}`);
  }
}

// ───────────────────────────────────────────────────────────────
// T12 mock SecretStore round-trips through appendEntry + verifyLogIntegrity
// ───────────────────────────────────────────────────────────────
{
  const mock = new MockSecretStore();
  setSecretStore(mock);
  __resetKeyCache();
  const ACTOR = 'did:key:z6MkE2EMockActor';
  const REPORTER = 'did:key:z6MkE2EMockReporter';
  let log = createS5Log(ACTOR);
  log = await appendEntry(log, {
    ts: '2026-05-12T10:00:00Z',
    actor: ACTOR,
    reporter: REPORTER,
    kind: 'report',
    body: 'tests pass against mocked SecretStore',
  });
  const integrity = verifyLogIntegrity(log);
  if (integrity.valid && log.entries.length === 1 && mock.calls.some((c) => c.op === 'set' && c.account === REPORTER)) {
    ok('T12 appendEntry + verifyLogIntegrity work through mock SecretStore',
       `integrity valid=${integrity.valid}`);
  } else {
    bad('T12 appendEntry + verifyLogIntegrity work through mock SecretStore',
       `integrity=${integrity.valid} reason=${integrity.reason} calls=${mock.calls.length}`);
  }
}

// ───────────────────────────────────────────────────────────────
// T13 wire-format JSON of an S5Log does NOT contain any private-key bytes
// ───────────────────────────────────────────────────────────────
{
  const mock = new MockSecretStore();
  setSecretStore(mock);
  __resetKeyCache();
  const ACTOR = 'did:key:z6MkNoLeakActor';
  await ensureKey(ACTOR);
  // Capture the stored private-key bytes so we can grep for them in the wire form
  const setCall = mock.calls.find((c) => c.op === 'set' && c.account === ACTOR);
  const stored = setCall ? await mock.get(SERVICE_DID_KEYS, ACTOR) : null;
  const privHex = stored ? stored.toString('hex') : null;

  let log = createS5Log(ACTOR);
  for (let i = 0; i < 5; i++) {
    log = await appendEntry(log, {
      ts: new Date(Date.parse('2026-05-12T11:00:00Z') + i * 1000).toISOString(),
      actor: ACTOR,
      reporter: ACTOR,
      kind: i === 0 ? 'action' : 'report',
      body: `entry ${i}`,
    });
  }
  const wire = serializeLog(log);
  const wireHex = Buffer.from(wire, 'utf8').toString('hex');
  // Check the serialized log doesn't contain the private bytes in any obvious form
  const containsPrivAscii = privHex ? wire.includes(privHex) || wire.includes(privHex.toUpperCase()) : false;
  const containsPrivHex = privHex ? wireHex.includes(privHex) : false;
  // Also check base64 form
  const privBase64 = stored ? stored.toString('base64') : null;
  const containsPrivB64 = privBase64 ? wire.includes(privBase64) : false;
  if (privHex && !containsPrivAscii && !containsPrivHex && !containsPrivB64) {
    ok('T13 S5 wire format never contains the private-key bytes',
       `wire=${wire.length}B priv=${stored?.length}B`);
  } else {
    bad('T13 S5 wire format never contains the private-key bytes',
       `containsAscii=${containsPrivAscii} containsHex=${containsPrivHex} containsB64=${containsPrivB64} privAvail=${!!privHex}`);
  }
}

// ───────────────────────────────────────────────────────────────
// T14 Tampered SecretStore (returns a different private key) fails verify
// ───────────────────────────────────────────────────────────────
{
  // Append against a known-good store
  const good = new MockSecretStore();
  setSecretStore(good);
  __resetKeyCache();
  const ACTOR = 'did:key:z6MkTamperVerify';
  let log = createS5Log(ACTOR);
  log = await appendEntry(log, {
    ts: '2026-05-12T12:00:00Z',
    actor: ACTOR,
    reporter: ACTOR,
    kind: 'report',
    body: 'tamper test',
  });

  // Swap to a fresh, empty store — now setKey with a DIFFERENT pubkey for the
  // same DID, so verifyEntry attempts verification against the wrong key.
  const other = new MemorySecretStore();
  setSecretStore(other);
  __resetKeyCache();
  const { publicKey: bogusPub, privateKey: bogusPriv } = generateKeyPairSync('ed25519');
  await setKey(ACTOR, bogusPub, bogusPriv);
  const r = verifyLogIntegrity(log);
  if (!r.valid && (r.reason ?? '').includes('signature')) {
    ok('T14 swapped SecretStore (wrong key) → integrity fails',
       `reason="${(r.reason ?? '').slice(0, 60)}"`);
  } else {
    bad('T14 swapped SecretStore (wrong key) → integrity fails',
       `valid=${r.valid} reason=${r.reason}`);
  }
  void bogusPriv; void randomBytes; void loadEd25519Pair; void storeEd25519Private;
}

// ───────────────────────────────────────────────────────────────
// SUMMARY
// ───────────────────────────────────────────────────────────────
console.log('');
console.log('═══════════════════════════════════════════════════════════════════');
console.log(`  PASSED: ${passed}    FAILED: ${failed}`);
console.log('═══════════════════════════════════════════════════════════════════');
if (failed > 0) {
  console.log('\nFAILURES:');
  for (const f of failures) console.log('  - ' + f);
  process.exit(1);
}
}

await run();
