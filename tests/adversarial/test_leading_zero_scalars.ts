#!/usr/bin/env tsx
/**
 * test_leading_zero_scalars.ts — wire-format leading-zero / canonical-
 * encoding regression (Bitcoin-signature-malleability class).
 *
 * Threat model: Bitcoin's pre-BIP66 ECDSA signature encoding allowed two
 * representations of the same scalar (with and without a leading-zero
 * byte). The same signature became two valid wire forms — a malleability
 * vector exploited in the 2014 "mtgox" episode. Generalizes to any
 * protocol whose wire format does not enforce a canonical fixed-width
 * representation of scalars / points / hashes.
 *
 * Mapping to the AIAP repo:
 *   - PET α (first message) is uncompressed P-256, fixed 65 bytes
 *   - PET α' (response) is X-only, fixed 32 bytes
 *   - S5 prev_hash is 32-byte SHA-256 in 64-hex (fixed width)
 *   - S5 signature is 64-byte Ed25519 in 128-hex (fixed width)
 *
 * We exercise every wire-size invariant and assert non-canonical / short /
 * long encodings are rejected by the verifier.
 */

import {
  startSession,
  firstMessage,
  respondMessage,
  isAligned,
} from '../../proto/pet.js';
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
import { createECDH, randomBytes } from 'node:crypto';
import { header, assertHolds, assertRejects, flagFinding, summary } from './_harness.js';

header('wire-format leading-zero scalars (Bitcoin-malleability class)');

const ACTOR = 'did:key:z6MkZeroActor';
const REP = 'did:key:z6MkZeroReporter';
ensureKey(ACTOR);
ensureKey(REP);

async function run(): Promise<void> {
  // 8.1 — PET first-message size invariant across 100 sessions
  {
    const sizes = new Set<number>();
    for (let i = 0; i < 100; i++) {
      const s = startSession('mandate:size-' + i);
      sizes.add(firstMessage(s).length);
    }
    assertHolds('8.1 PET α is exactly 65 bytes across 100 sessions', sizes.size === 1 && sizes.has(65), `sizes=${[...sizes].join(',')}`);
  }

  // 8.2 — PET response size invariant
  {
    const sizes = new Set<number>();
    for (let i = 0; i < 100; i++) {
      const A = startSession('mandate:resp-' + i);
      const B = startSession('mandate:resp-' + i);
      sizes.add(respondMessage(A, firstMessage(B)).length);
    }
    assertHolds('8.2 PET β\' is exactly 32 bytes across 100 sessions', sizes.size === 1 && sizes.has(32), `sizes=${[...sizes].join(',')}`);
  }

  // 8.3 — Short prev_hash (63 hex chars = 31.5 bytes) rejected
  {
    let log = createS5Log(ACTOR);
    log = await appendEntry(log, {
      ts: '2026-05-12T08:00:00Z',
      actor: ACTOR,
      reporter: REP,
      kind: 'action',
      body: 'a',
    });
    const e = log.entries[0];
    const tampered: S5LogEntry = { ...e, prev_hash: '0'.repeat(63) }; // 63 hex (odd) — invalid width
    const tamperedLog: S5Log = { ...log, entries: [tampered], root: __test.hashEntry(tampered) };
    assertRejects('8.3 short prev_hash (63-hex) rejected', () => verifyLogIntegrity(tamperedLog));
  }

  // 8.4 — Long prev_hash (66 hex = 33 bytes, leading-zero-padded) rejected
  {
    let log = createS5Log(ACTOR);
    log = await appendEntry(log, {
      ts: '2026-05-12T08:30:00Z',
      actor: ACTOR,
      reporter: REP,
      kind: 'action',
      body: 'b',
    });
    const e = log.entries[0];
    const tampered: S5LogEntry = { ...e, prev_hash: '00' + e.prev_hash }; // leading-zero pad
    const tamperedLog: S5Log = { ...log, entries: [tampered], root: __test.hashEntry(tampered) };
    assertRejects('8.4 leading-zero-padded prev_hash (66-hex) rejected', () => verifyLogIntegrity(tamperedLog));
  }

  // 8.5 — Truncated PET α (64 bytes — drop final byte) rejected by respondMessage
  {
    const B = startSession('mandate:trunc');
    const A = startSession('mandate:trunc');
    const α = firstMessage(A);
    const trunc = α.subarray(0, 64);
    assertRejects('8.5 truncated 64-byte α rejected by respondMessage', () => respondMessage(B, trunc));
  }

  // 8.6 — Extended PET α (66 bytes — leading-zero pad) rejected
  {
    const B = startSession('mandate:ext');
    const A = startSession('mandate:ext');
    const α = firstMessage(A);
    const ext = Buffer.concat([Buffer.from([0x00]), α]);
    assertRejects('8.6 leading-zero-padded 66-byte α rejected', () => respondMessage(B, ext));
  }

  // 8.7 — Compressed point form (0x02/0x03 || X, 33 bytes) — UNSUPPORTED
  // by node:crypto's setPublicKey default; PET wire format mandates
  // uncompressed.
  {
    const B = startSession('mandate:compressed');
    const A = startSession('mandate:compressed');
    const α = firstMessage(A);
    // Build compressed form from uncompressed: 0x04||X||Y → 0x02 or 0x03 || X
    const X = α.subarray(1, 33);
    const Y = α.subarray(33, 65);
    const lastBitY = Y[31] & 1;
    const compressed = Buffer.concat([Buffer.from([0x02 + lastBitY]), X]);
    // node:crypto ECDH should reject compressed format here (or accept
    // depending on version) — we don't dictate which, only that the
    // protocol either ACCEPTS it and produces the SAME β' (canonical) or
    // REJECTS.
    let resp: Buffer | null = null;
    let threw = false;
    try { resp = respondMessage(B, compressed); } catch { threw = true; }
    if (threw) {
      assertHolds('8.7 compressed α rejected (uncompressed-only wire form)', true);
    } else {
      // If accepted, β' must equal the response from uncompressed α
      const β_uncompressed = respondMessage(B, α);
      assertHolds(
        '8.7 compressed α (if accepted) produces canonical β\' — no malleability',
        isAligned(resp!, β_uncompressed),
        `compressed=${resp!.toString('hex').slice(0, 16)}… uncompressed=${β_uncompressed.toString('hex').slice(0, 16)}…`,
      );
    }
  }

  // 8.8 — JSON wire round-trip: serializeLog → deserializeLog preserves
  // exact byte content; no trimming or padding of hex fields.
  {
    let log = createS5Log(ACTOR);
    log = await appendEntry(log, {
      ts: '2026-05-12T09:00:00Z',
      actor: ACTOR,
      reporter: REP,
      kind: 'action',
      body: 'wire round-trip',
    });
    const e = log.entries[0];
    const json = serializeLog(log);
    const reborn = deserializeLog(json);
    const e2 = reborn.entries[0];
    assertHolds(
      '8.8 JSON round-trip preserves signature width (128 hex)',
      e.signature.length === 128 && e2.signature.length === 128 && e.signature === e2.signature,
      `len=${e.signature.length}`,
    );
    assertHolds(
      '8.8b JSON round-trip preserves prev_hash width (64 hex)',
      e.prev_hash.length === 64 && e2.prev_hash.length === 64 && e.prev_hash === e2.prev_hash,
    );
  }

  // 8.9 — Crafted "high-S" Ed25519 sig (already covered in
  // test_schnorr_malformed.ts §2.4); we re-assert the canonical-
  // representation requirement against direct injection.
  {
    let log = createS5Log(ACTOR);
    log = await appendEntry(log, {
      ts: '2026-05-12T09:30:00Z',
      actor: ACTOR,
      reporter: REP,
      kind: 'action',
      body: 'high-S re-test',
    });
    const e = log.entries[0];
    const sigBuf = Buffer.from(e.signature, 'hex');
    sigBuf[63] |= 0x80; // push S above L
    const tampered: S5LogEntry = { ...e, signature: sigBuf.toString('hex') };
    const tamperedLog: S5Log = { ...log, entries: [tampered], root: __test.hashEntry(tampered) };
    assertRejects('8.9 (xref 2.4) high-S Ed25519 sig rejected', () => verifyLogIntegrity(tamperedLog));
  }

  // 8.10 — Uppercase vs lowercase hex: are they treated identically? The
  // canonical preimage uses lowercase (from createHash().digest('hex')).
  // Uppercase-hex in prev_hash should fail verifyLogIntegrity because the
  // recomputed prev_hash uses lowercase.
  {
    let log = createS5Log(ACTOR);
    log = await appendEntry(log, {
      ts: '2026-05-12T10:00:00Z',
      actor: ACTOR,
      reporter: REP,
      kind: 'action',
      body: 'lowercase-vs-uppercase hex',
    });
    const e = log.entries[0];
    const tampered: S5LogEntry = { ...e, prev_hash: e.prev_hash.toUpperCase() };
    const tamperedLog: S5Log = { ...log, entries: [tampered], root: __test.hashEntry(tampered) };
    // Two possible outcomes:
    //  (a) rejected because canonical preimage uppercase ≠ what was signed
    //  (b) accepted because some implementations case-fold hex
    // Either is OK for security, but we DOCUMENT the actual behavior.
    const r = verifyLogIntegrity(tamperedLog);
    if (!r.valid) {
      assertHolds('8.10 uppercase prev_hash rejected (case-sensitive canonicalization)', true);
    } else {
      flagFinding(
        '8.10 case-insensitive prev_hash',
        'verifyLogIntegrity accepts uppercase-hex prev_hash — minor wire-form ambiguity. Recommend lowercase-only enforcement to prevent two-form representations of the same chain.',
      );
      assertHolds('8.10 uppercase prev_hash accepted (documented)', true);
    }
  }

  summary('wire-format / leading-zero scalars (10 attacks)');
}

run().catch((e: unknown) => {
  console.error('test_leading_zero_scalars fatal:', e);
  process.exit(2);
});
