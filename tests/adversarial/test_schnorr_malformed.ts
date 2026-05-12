#!/usr/bin/env tsx
/**
 * test_schnorr_malformed.ts — malformed challenge / signature attacks on
 * the in-repo Σ-protocol surface.
 *
 * Threat model (from the prompt): Schnorr-Σ verifiers can accept:
 *   - length-extended challenges
 *   - non-canonical scalar encodings (high-bit, leading-zero, S > q/2)
 *   - challenges produced before the statement is committed (Fiat-Shamir
 *     bypass — see test_fiat_shamir_frozen_heart.ts for that branch)
 *
 * Mapping to the AIAP repo: there is NO Schnorr-Σ implementation in proto/*.
 * The closest live primitive is Ed25519 signatures in s5.ts (used to bind a
 * reporter's identity to each canonicalized S5 log entry). Ed25519 IS a
 * Schnorr signature in disguise (Schnorr-like over Edwards), so the
 * malformability tests transfer almost verbatim:
 *   - non-canonical S (S >= L) must be rejected
 *   - all-zero R / S must be rejected
 *   - truncated / extended encodings must be rejected
 *   - signature-malleability via R-negation must not flip verify=true
 *   - re-signing the same canonical pre-image must be deterministic
 *
 * Node:crypto's Ed25519 path uses libsodium-style validation. We assert the
 * boundary holds against each malformation.
 */

import {
  appendEntry,
  createS5Log,
  ensureKey,
  verifyLogIntegrity,
  serializeLog,
  deserializeLog,
  type S5Log,
  type S5LogEntry,
  __test,
} from '../../proto/s5.js';
import { generateKeyPairSync, sign, verify } from 'node:crypto';
import { header, assertRejects, assertHolds, flagFinding, summary } from './_harness.js';

header('malformed Schnorr/Ed25519 signature attacks on S5');

const ACTOR = 'did:key:z6MkAdvActor';
const REP = 'did:key:z6MkAdvReporter';
ensureKey(ACTOR);
ensureKey(REP);

/** Build a single-entry log that we then tamper with. */
async function singleEntryLog(): Promise<S5Log> {
  let log = createS5Log(ACTOR);
  log = await appendEntry(log, {
    ts: '2026-05-12T00:00:00Z',
    actor: ACTOR,
    reporter: REP,
    kind: 'action',
    body: 'normal action',
  });
  return log;
}

async function run(): Promise<void> {
  // ─────────────────────────────────────────────────────────────────────────
  // 2.1 — ALL-ZERO signature (Ed25519 sig of 64 zero bytes)
  // ─────────────────────────────────────────────────────────────────────────
  {
    const log = await singleEntryLog();
    const e = log.entries[0];
    const tampered: S5LogEntry = { ...e, signature: '00'.repeat(64) };
    const tamperedLog: S5Log = { ...log, entries: [tampered], root: __test.hashEntry(tampered) };
    assertRejects('2.1 all-zero Ed25519 signature rejected', () => verifyLogIntegrity(tamperedLog));
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 2.2 — TRUNCATED signature (63 bytes, off-by-one shortened)
  // ─────────────────────────────────────────────────────────────────────────
  {
    const log = await singleEntryLog();
    const e = log.entries[0];
    const truncated = e.signature.slice(0, -2); // drop final byte (2 hex chars)
    const tampered: S5LogEntry = { ...e, signature: truncated };
    const tamperedLog: S5Log = { ...log, entries: [tampered], root: __test.hashEntry(tampered) };
    assertRejects('2.2 truncated (63B) signature rejected', () => verifyLogIntegrity(tamperedLog));
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 2.3 — EXTENDED signature (65 bytes, length-extension class)
  // ─────────────────────────────────────────────────────────────────────────
  {
    const log = await singleEntryLog();
    const e = log.entries[0];
    const extended = e.signature + 'ab';
    const tampered: S5LogEntry = { ...e, signature: extended };
    const tamperedLog: S5Log = { ...log, entries: [tampered], root: __test.hashEntry(tampered) };
    assertRejects('2.3 length-extended (65B) signature rejected', () => verifyLogIntegrity(tamperedLog));
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 2.4 — S MALLEABILITY: flip the high bit of the S half (bytes 32..63)
  // Ed25519 mandates S < L (the curve order). Flipping the high bit of S
  // produces S' ≡ S + 2^255 (mod 2^256). With overwhelming probability
  // S' >= L and libsodium-class verifiers MUST reject — this is the
  // malleability protection that distinguishes RFC 8032 Ed25519 from
  // pure Schnorr.
  // ─────────────────────────────────────────────────────────────────────────
  {
    const log = await singleEntryLog();
    const e = log.entries[0];
    const sigBuf = Buffer.from(e.signature, 'hex');
    // RFC 8032: signature is (R || S) where S is LE-encoded; byte 63 holds
    // the high byte of S. Flipping its top bit pushes S above L.
    sigBuf[63] |= 0x80;
    const tampered: S5LogEntry = { ...e, signature: sigBuf.toString('hex') };
    const tamperedLog: S5Log = { ...log, entries: [tampered], root: __test.hashEntry(tampered) };
    assertRejects('2.4 S-malleable (high-bit-flipped S) signature rejected', () =>
      verifyLogIntegrity(tamperedLog),
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 2.5 — NON-CANONICAL R: replace R half with all-zero bytes (identity).
  // ─────────────────────────────────────────────────────────────────────────
  {
    const log = await singleEntryLog();
    const e = log.entries[0];
    const sigBuf = Buffer.from(e.signature, 'hex');
    for (let i = 0; i < 32; i++) sigBuf[i] = 0;
    const tampered: S5LogEntry = { ...e, signature: sigBuf.toString('hex') };
    const tamperedLog: S5Log = { ...log, entries: [tampered], root: __test.hashEntry(tampered) };
    assertRejects('2.5 R-all-zero (identity) signature rejected', () =>
      verifyLogIntegrity(tamperedLog),
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 2.6 — BODY tamper-after-sign: signature is valid bytes but the body
  // field has been mutated. Verifier MUST recompute canonical preimage and
  // reject.
  // ─────────────────────────────────────────────────────────────────────────
  {
    const log = await singleEntryLog();
    const e = log.entries[0];
    const tampered: S5LogEntry = { ...e, body: 'MALICIOUS REPLACED BODY' };
    const tamperedLog: S5Log = { ...log, entries: [tampered], root: __test.hashEntry(tampered) };
    assertRejects('2.6 body mutated after signing rejected', () => verifyLogIntegrity(tamperedLog));
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 2.7 — Cross-actor signature swap: a signature valid for REP's key but
  // claimed under reporter=REP_OTHER. The verifier resolves the reporter
  // DID to its registered key and verifies against THAT key, so the swap
  // must fail.
  // ─────────────────────────────────────────────────────────────────────────
  {
    const REP_OTHER = 'did:key:z6MkAdvReporterOther';
    ensureKey(REP_OTHER);
    const log = await singleEntryLog();
    const e = log.entries[0];
    const tampered: S5LogEntry = { ...e, reporter: REP_OTHER };
    const tamperedLog: S5Log = { ...log, entries: [tampered], root: __test.hashEntry(tampered) };
    assertRejects('2.7 reporter-DID swap (sig vs claimed signer mismatch) rejected', () =>
      verifyLogIntegrity(tamperedLog),
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 2.8 — Determinism check: signing the same canonical preimage twice
  // with the same key produces the same signature. RFC 8032 Ed25519 is
  // deterministic by construction. A non-deterministic implementation
  // would open the door to nonce-reuse leaks (DSA/ECDSA-class).
  // ─────────────────────────────────────────────────────────────────────────
  {
    const { publicKey: pub, privateKey: priv } = generateKeyPairSync('ed25519');
    const msg = Buffer.from('deterministic-ed25519-check');
    const s1 = sign(null, msg, priv);
    const s2 = sign(null, msg, priv);
    assertHolds(
      '2.8 Ed25519 signing is deterministic (no nonce-reuse window)',
      Buffer.compare(s1, s2) === 0,
      `s1==s2 ? ${Buffer.compare(s1, s2) === 0}`,
    );
    assertHolds('2.8b sanity: sig verifies', verify(null, msg, pub, s1));
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 2.9 — NON-HEX signature (length OK, but contains non-hex chars).
  // ─────────────────────────────────────────────────────────────────────────
  {
    const log = await singleEntryLog();
    const e = log.entries[0];
    const tampered: S5LogEntry = { ...e, signature: 'z'.repeat(128) };
    const tamperedLog: S5Log = { ...log, entries: [tampered], root: __test.hashEntry(tampered) };
    assertRejects('2.9 non-hex signature rejected', () => verifyLogIntegrity(tamperedLog));
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 2.10 — Round-trip via serializeLog / deserializeLog must NOT cause sig
  // to become malleable. Serialize a valid log; mutate the JSON's signature
  // field to add leading whitespace; deserialize; verify.
  // ─────────────────────────────────────────────────────────────────────────
  {
    const log = await singleEntryLog();
    const json = serializeLog(log);
    const e = log.entries[0];
    const tweaked = json.replace(`"${e.signature}"`, `"  ${e.signature}"`);
    const tweakedLog = deserializeLog(tweaked);
    assertRejects(
      '2.10 whitespace-prefixed signature on the wire rejected',
      () => verifyLogIntegrity(tweakedLog),
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // 2.11 — GAP NOTE: no Schnorr-Σ NIZK in proto/*. If added, FS challenges
  // MUST bind ALL public parameters (statement, commitment, base) per
  // Frozen-Heart (Hopwood-Bowe 2022) — see test_fiat_shamir_frozen_heart.ts.
  // ─────────────────────────────────────────────────────────────────────────
  flagFinding(
    '2.11 Schnorr-Σ GAP',
    'No Σ-protocol NIZK implemented; Ed25519 in s5.ts is the live Schnorr-class primitive. Future Σ-NIZK MUST bind the full statement into FS hash.',
  );

  summary('Schnorr/Ed25519 malformability (10 attacks + 1 gap)');
}

run().catch((e: unknown) => {
  console.error('test_schnorr_malformed fatal:', e);
  process.exit(2);
});
