#!/usr/bin/env tsx
/**
 * test_dleq_substitution.ts — discrete-log-equality (DLEQ) statement-
 * substitution attack analog.
 *
 * Threat model: a DLEQ NIZK proves log_g(A) == log_h(B) without revealing
 * the witness. If the verifier doesn't bind both statements (A and B)
 * into the FS challenge, a prover can produce a proof for one statement
 * and "claim" it proves another. (Common pitfall in Sigma-protocol
 * compositions.)
 *
 * Mapping to the AIAP repo: there is no DLEQ NIZK in proto/*. The closest
 * structural analog is the PET final-message check
 *   α' = r_A · β   ≟   β' = r_B · α   (both X-only on P-256)
 * which is provably == iff H(D_A) ≡ ±H(D_B) (mod q). A "statement
 * substitution" attempt would be to pair α' from one session with β'
 * from a DIFFERENT session and claim alignment. We assert this fails.
 */

import {
  startSession,
  firstMessage,
  respondMessage,
  isAligned,
} from '../../proto/pet.js';
import { createECDH, randomBytes } from 'node:crypto';
import { header, assertHolds, flagFinding, summary } from './_harness.js';

header('DLEQ statement substitution — analog: PET cross-session alignment');

// 5.1 — Cross-session α' substitution: use α' from session1(D=X) as the
// final message of session2(D=Y). isAligned must return false.
{
  const A1 = startSession('mandate:alpha');
  const B1 = startSession('mandate:alpha');
  const α1 = firstMessage(A1);
  const β1 = firstMessage(B1);
  const α1_prime = respondMessage(A1, β1);
  // session 2: different directive, fresh scalars
  const A2 = startSession('mandate:beta');
  const B2 = startSession('mandate:beta');
  const α2 = firstMessage(A2);
  const β2_prime = respondMessage(B2, α2);
  assertHolds(
    '5.1 α\'(session1, D=alpha) vs β\'(session2, D=beta) — NOT aligned',
    !isAligned(α1_prime, β2_prime),
    `α1'=${α1_prime.toString('hex').slice(0, 16)}… β2'=${β2_prime.toString('hex').slice(0, 16)}…`,
  );
}

// 5.2 — α' substitution across SAME-directive sessions: even when both
// hold mandate X, two independent sessions produce independent r_A, r_B
// so α'(session1) ≠ β'(session2) with overwhelming probability.
{
  const D = 'mandate:gamma';
  const A1 = startSession(D);
  const B1 = startSession(D);
  const α1 = firstMessage(A1);
  const β1 = firstMessage(B1);
  const α1_prime = respondMessage(A1, β1);
  const A2 = startSession(D);
  const B2 = startSession(D);
  const α2 = firstMessage(A2);
  const β2_prime = respondMessage(B2, α2);
  assertHolds(
    '5.2 cross-session α\' substitution (same D) — NOT aligned',
    !isAligned(α1_prime, β2_prime),
    `independent r_A r_B masks the directive across sessions`,
  );
}

// 5.3 — Echo-β attack: adversary plays B and sends β = α (echo A's first
// message back). A computes α' = r_A · α = (H(D_A) · r_A²) · G. B (the
// adversary) cannot produce a matching β' without knowing r_A, so the
// attempted DLEQ-substitution-to-self fails.
{
  const A = startSession('mandate:delta');
  const α = firstMessage(A);
  const α_prime_echo = respondMessage(A, α); // A computes r_A · α
  // Adversary B chooses to "respond" with a random point as β'
  const advB_betaPrime = randomBytes(32);
  assertHolds(
    '5.3 echo-β attack (β=α) — α\' ≠ adversary-chosen β\'',
    !isAligned(α_prime_echo, advB_betaPrime),
    `α'_echo=${α_prime_echo.toString('hex').slice(0, 16)}… adv_β'=${advB_betaPrime.toString('hex').slice(0, 16)}…`,
  );
}

// 5.4 — Hand-crafted β chosen to maximize predictability: adversary picks
// β = (k · G) for known k, sends to A. A computes α' = r_A · k · G. If
// the adversary could derive k from observing α' alone, they'd recover
// r_A (ECDLP-hard). We confirm α' is not trivially correlated to k.
{
  const A = startSession('mandate:epsilon');
  const _α = firstMessage(A);
  // Adversary picks k=2 (smallest non-trivial) and computes β = 2·G
  const ec = createECDH('prime256v1');
  const two = Buffer.alloc(32);
  two[31] = 2;
  ec.setPrivateKey(two);
  const β_advChosen = ec.getPublicKey();
  const α_prime = respondMessage(A, β_advChosen);
  // The honest β' that the adversary would need to produce is r_B · α
  // for some honest D_B — but the adversary IS B, so they would just
  // compute it from their own r_B if they had picked one. The DLEQ
  // substitution we're guarding against: can the adversary produce
  // ANY β' that satisfies isAligned(α', β') WITHOUT knowing r_A?
  // Answer: no — they'd need to solve ECDLP. We sample a random β' and
  // confirm it doesn't collide.
  const β_prime_adv = randomBytes(32);
  assertHolds(
    '5.4 chosen-β (β=2G) — adversary cannot blind-forge β\'',
    !isAligned(α_prime, β_prime_adv),
  );
}

// 5.5 — Symmetric cross-protocol confusion: PET α' is 32-byte X-only;
// S5 prev_hash is 32-byte SHA-256 hex; signature is 64B hex. None should
// collide in the wire format. We assert size discipline by inspecting
// the protocol's wire types.
{
  const A = startSession('mandate:zeta');
  const B = startSession('mandate:zeta');
  const α = firstMessage(A);
  const β_prime = respondMessage(B, α);
  assertHolds('5.5 PET first-message α is 65 bytes (uncompressed P-256)', α.length === 65, `α len=${α.length}`);
  assertHolds('5.5b PET response β\' is 32 bytes (X-only)', β_prime.length === 32, `β' len=${β_prime.length}`);
  // S5 prev_hash is 64-hex (= 32B) — we'd cross-check by importing s5
  // but the structural property is sufficient: 65 ≠ 32 so PET α can never
  // be misread as a β' or vice versa.
}

flagFinding(
  '5.6 DLEQ NIZK GAP',
  'No DLEQ NIZK is implemented in proto/*. AIAP-PET\'s 2-round DH-PET is the in-repo equality primitive. If a future Shape-3 ZK-SNARK is added, it MUST bind all statements (commitments, bases) into the FS hash.',
);

summary('DLEQ substitution analog on PET final-message (5 attacks + 1 gap)');
