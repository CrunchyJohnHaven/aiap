#!/usr/bin/env tsx
/**
 * test_rogue_pedersen_h.ts — rogue-parameter attacks on the L1 group base.
 *
 * Threat model (from the prompt): Pedersen commitments use bases (g, h) where
 * h must be sampled "nothing-up-my-sleeve." If a verifier accepts a witness's
 * choice of h = g^x for known x, the commitment is no longer binding — the
 * prover can open it to any value. (Veil Cash / Foom Cash class bug.)
 *
 * Mapping to the AIAP reference impl: AIAP-PET does NOT use Pedersen
 * commitments (see `DESIGN.md` Shape 3 mention vs. Shape 1 ship). Instead it
 * is a 2-round DH-PET on NIST P-256: α = (H(D) · r) · G. The structural
 * analog of "rogue h" is a rogue/degenerate FIRST MESSAGE — a chosen-point α
 * sent to the counterparty (identity, low-order, off-curve, wrong-curve,
 * or generator-with-known-DL). The verifier (the honest counterparty's
 * `respondMessage`) must reject these.
 *
 * The PR body documents the gap that Pedersen-bound Shape-3 NIZKs from
 * DESIGN.md are NOT implemented in proto/* — so this category covers the
 * adjacent-primitive attack surface plus an explicit non-existence guard.
 */

import { startSession, firstMessage, respondMessage, isAligned } from '../../proto/pet.js';
import { createECDH, randomBytes } from 'node:crypto';
import { header, assertRejects, assertHolds, flagFinding, summary } from './_harness.js';

header('rogue-parameter attacks on AIAP-PET (Pedersen-h analog)');

const HONEST_DIRECTIVE = 'rare-disease:patient-benefit:v1';

// ───────────────────────────────────────────────────────────────────────────
// 1.1 — IDENTITY point (point at infinity, encoded as 0x00) as α
//
// In Pedersen, h = identity would make C = g^m · 0 = identity for any m.
// In PET, α = identity would yield α' = r_B · identity = identity for any
// honest r_B — equality would then hold against any β'. The reference's
// `scalarMultPoint` calls Node's ECDH.computeSecret which MUST reject the
// identity (P-256 spec).
// ───────────────────────────────────────────────────────────────────────────
{
  const B = startSession(HONEST_DIRECTIVE);
  const rogueAlpha = Buffer.from([0x00]); // canonical encoding of P_∞
  assertRejects(
    '1.1 identity-point α rejected by respondMessage',
    () => respondMessage(B, rogueAlpha),
  );
}

// ───────────────────────────────────────────────────────────────────────────
// 1.2 — GENERATOR G as α (DH problem: r_B becomes recoverable)
//
// If an attacker sets α = G, then α' = r_B · G is the honest party's public
// key for scalar r_B. The attacker now has r_B as a single public point —
// they cannot extract r_B (ECDLP) but the attacker has REDUCED the response
// to a known-structure quantity. The protocol must still produce a 32-byte
// X-only response (no rejection at the math layer), but the resulting
// equality test against an honest β' is uniformly random — so isAligned
// must return false with overwhelming probability against unequal
// directives.
// ───────────────────────────────────────────────────────────────────────────
{
  const B = startSession(HONEST_DIRECTIVE);
  const G = (() => {
    const ecdh = createECDH('prime256v1');
    ecdh.generateKeys();
    // generator can't be obtained directly; use ecdh.setPrivateKey(1).getPublicKey()
    const one = Buffer.alloc(32);
    one[31] = 1;
    const ec = createECDH('prime256v1');
    ec.setPrivateKey(one);
    return ec.getPublicKey();
  })();
  // attacker injects α = G as the first message to B
  let resp: Buffer | null = null;
  let threw = false;
  try {
    resp = respondMessage(B, G);
  } catch {
    threw = true;
  }
  if (threw) {
    // The library may reject any input it considers suspicious.
    flagFinding('1.2 generator-G as α', 'respondMessage threw — strictly safer than processing');
  } else {
    // The response is a 32-byte X coordinate. The key requirement: it must
    // NOT collide with the honest β'-computed-against-α' transcript for an
    // unrelated directive.
    const A_unrelated = startSession('different-directive:v1');
    const α_honest = firstMessage(A_unrelated);
    const β_prime_honest = respondMessage(B, α_honest);
    assertHolds(
      '1.2 G-as-α response is not predictable for an arbitrary unrelated session',
      !isAligned(resp!, β_prime_honest),
      `resp(α=G)=${resp!.toString('hex').slice(0, 16)}… β'(honest)=${β_prime_honest.toString('hex').slice(0, 16)}…`,
    );
  }
}

// ───────────────────────────────────────────────────────────────────────────
// 1.3 — ALL-ZERO bytes (33B compressed or 65B uncompressed) as α
//
// A naive ECDH implementation might treat all-zeros as the identity. P-256
// uncompressed format is 0x04 || X || Y; 0x00 prefix is reserved for the
// point at infinity (1-byte encoding). All-zero 33-byte and 65-byte inputs
// are MALFORMED and must throw.
// ───────────────────────────────────────────────────────────────────────────
{
  const B = startSession(HONEST_DIRECTIVE);
  const z33 = Buffer.alloc(33, 0);
  const z65 = Buffer.alloc(65, 0);
  assertRejects('1.3a all-zero 33B α rejected', () => respondMessage(B, z33));
  assertRejects('1.3b all-zero 65B α rejected', () => respondMessage(B, z65));
}

// ───────────────────────────────────────────────────────────────────────────
// 1.4 — WRONG-CURVE α (invalid-curve / small-subgroup attack vector)
//
// Attacker submits a point that lies on a different curve sharing P-256's
// field but a different `b` constant — chosen so that the curve has a small
// subgroup. If the implementation does not validate point-on-curve, the
// response leaks r_B mod n_small. P-256 implementations in Node:crypto are
// expected to reject. (RFC 5639 + Antipa-Brown-Menezes-Solinas-Vanstone 2003.)
// ───────────────────────────────────────────────────────────────────────────
{
  const B = startSession(HONEST_DIRECTIVE);
  // Generate a point on secp384r1 — uncompressed but with the wrong size and
  // not on P-256. node:crypto MUST reject.
  const wc = createECDH('secp384r1');
  wc.generateKeys();
  const wrongCurvePoint = wc.getPublicKey(); // 97 bytes, wrong curve, wrong size
  assertRejects('1.4 wrong-curve α (secp384r1 point fed to P-256) rejected', () =>
    respondMessage(B, wrongCurvePoint),
  );
}

// ───────────────────────────────────────────────────────────────────────────
// 1.5 — RANDOM 65-byte buffer that LOOKS like an uncompressed P-256 point
// (0x04 prefix + 64 random bytes) but is almost certainly not on the curve.
// The honest verifier must reject (point-on-curve check).
// ───────────────────────────────────────────────────────────────────────────
{
  const B = startSession(HONEST_DIRECTIVE);
  const fake = Buffer.concat([Buffer.from([0x04]), randomBytes(64)]);
  assertRejects('1.5 random-XY 65B α rejected (off-curve)', () => respondMessage(B, fake));
}

// ───────────────────────────────────────────────────────────────────────────
// 1.6 — GAP NOTE: Pedersen commitments not implemented in proto/*. Shape 3
// of DESIGN.md describes ZK-SNARK + Commit(D, r) but only Shape 1 (DH-PET)
// ships in proto/pet.ts. If Shape 3 is later added, the implementer MUST
// sample h via a publicly-auditable hash-to-curve from a domain-separated
// seed — never a user-supplied parameter.
// ───────────────────────────────────────────────────────────────────────────
flagFinding(
  '1.6 Pedersen-Shape-3 GAP',
  'DESIGN.md §"Shape 3" references Pedersen-style commitments but no implementation exists in proto/*. Future implementation MUST use deterministic NUMS-h, not caller-supplied.',
);

summary('rogue-Pedersen-h analog (5 attacks + 1 gap)');
