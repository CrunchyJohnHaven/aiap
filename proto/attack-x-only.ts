#!/usr/bin/env tsx
/**
 * attack-x-only.ts — X-coordinate-only equality has a subtle property:
 * for any point P = (x, y), the negation -P = (x, -y) has the SAME x.
 * Does this enable a malleability attack?
 *
 * If A sends α, attacker M can send β = -α (negation), then for B:
 *   β' = r_B · α
 * For A:
 *   α' = r_A · (-α) = -(r_A · α)
 * The X-coordinates of α' and β' would only match if -(r_A · α) and r_B · α
 * share x, which requires r_A · α = ±(r_B · α), i.e., (r_A ± r_B) · α = 0,
 * which fails for nonzero scalars. So negation doesn't enable forging
 * alignment.
 *
 * But what does it enable? Let's also test: in the equality case, X-only
 * comparison is FINE — both parties produce literally the same point.
 *
 * We additionally test: what if M sends α' = r_M · α (with M's own
 * scalar)? Does the X-only comparison accept any (r_A r_B) vs (r_A r_M)?
 * No — different scalars produce different points unless they collide.
 */
import { createECDH, randomBytes } from 'node:crypto';
import { startSession, firstMessage, respondMessage, isAligned } from './pet.js';

console.log('═══════════════════════════════════════════════════════════════');
console.log('  AIAP-PET — X-only equality probe');
console.log('═══════════════════════════════════════════════════════════════\n');

// Test 1: negation malleability
{
  const A = startSession('D');
  const B = startSession('D');
  const α = firstMessage(A);
  const β = firstMessage(B);
  const α_prime = respondMessage(A, β);
  const β_prime = respondMessage(B, α);
  const aligned = isAligned(α_prime, β_prime);
  console.log(`  honest: aligned=${aligned}  α'=${α_prime.toString('hex').slice(0, 16)}…`);
  // Try negation: flip the Y-coordinate of β before sending to A.
  // β is 65 bytes uncompressed: 0x04 || X(32) || Y(32). Negation = (X, p - Y).
  const p = BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff');
  const Y = BigInt('0x' + β.slice(33, 65).toString('hex'));
  const negY = (p - Y) % p;
  const β_neg = Buffer.concat([
    β.slice(0, 33),
    Buffer.from(negY.toString(16).padStart(64, '0'), 'hex'),
  ]);
  try {
    const α_prime_neg = respondMessage(A, β_neg);
    // Under X-only comparison, would A and B still match?
    // A computed r_A · (-β) = -(r_A · β). Its X equals X(r_A · β).
    // So A would still report "aligned" because we only compare X.
    const fakeAligned = isAligned(α_prime_neg, β_prime);
    console.log(`  negated β: A produces α'_neg with X=${α_prime_neg.toString('hex').slice(0, 16)}…  vs β'.X=${β_prime.toString('hex').slice(0, 16)}…`);
    console.log(`  X-only compare on negated β: aligned=${fakeAligned}  (X is preserved under negation; this is benign — same equality bit)`);
  } catch (e: any) {
    console.log(`  negated β: rejected — ${e.code || e.message}`);
  }
}

// Test 2: M injects M's own α = r_M · G into A's view.
// What can M learn from α' = r_A · α_M = r_A · r_M · G ?
// M knows r_M, but does not know r_A. So M only learns r_A · r_M · G as a curve point.
// This is precisely the OPRF input/output pair: (r_M · G) → (r_A · r_M · G).
// Repeated with varied r_M, M can build (X, r_A · X) pairs for many X.
// Does this leak r_A? No — discrete-log hard.
// Does this leak D_A? Only if A's response is somehow keyed on H(D_A).
// Look at the protocol: respondMessage computes scalar * point. The scalar is r,
// not r·H(D). So M sending arbitrary X to A only learns r_A · X, NOT H(D_A) · r_A · X.
// Therefore M cannot extract D_A from response queries — only r_A as a "key".
console.log(`\n  M-queries-A attack: respondMessage(A, X) returns r_A · X; D_A doesn't appear.`);
console.log(`  This means M learns r_A as an OPRF key — but D_A is invisible to M.`);
console.log(`  Verifying: respondMessage uses s.r, NOT s.hd. Visual inspection of pet.ts line 112.`);
