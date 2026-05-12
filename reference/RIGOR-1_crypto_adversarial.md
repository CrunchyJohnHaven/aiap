# RIGOR-1: Hostile Cryptographic Review of AIAP-PET

**Artifact:** `/Users/johnbradley/CredexAI/aiap/proto/pet.ts` (DH-PET / Fagin-Naor-Winkler 1996, NIST P-256, hash-to-scalar via SHA-256 mod q)
**Reviewer:** Musk (autonomous review agent)
**Date:** 2026-05-11
**Toolchain:** Node 22.22.2, OpenSSL 3.6.2, tsx
**Probe sources:** `aiap/proto/attack-tests.ts`, `aiap/proto/attack-timing-deep.ts`, `aiap/proto/attack-x-only.ts`
**Verdict legend:** **BROKEN** = adversary recovers more than the alignment bit. **SURVIVES** = empirically rejected or proven safe. **OPEN** = real but unquantified.

Tally: **2 BROKEN · 5 SURVIVES · 1 OPEN.**

---

## 1. Dictionary attack on small directive spaces — **BROKEN**

**Setup.** Adversary holds a 100-element candidate vocabulary `{maxim:000 … maxim:099}`. Target A holds D_A drawn from this space. Adversary plays B in the protocol, iterating D_B through the vocabulary.

**Empirical result.** With secret index 42, recovery took **43 handshakes in 5.6 ms wall** on M-series silicon (`attack-tests.ts` block 1). Each handshake reveals 1 bit (`aligned`); brute-force over a k-element space costs k/2 handshakes in expectation. For real directive vocabularies (Asilomar Principles ~23 entries, NIST RMF top-level ~8 entries, internal corporate maxim sets typically ≤ 256), this is **trivial**.

**Math.** Protocol output `b = [H(D_A) == H(D_B)]` is a function of the cleartext directive label, not a hidden commitment. Without rate-limiting at a higher layer, the protocol becomes an oracle for `D_A ∈ ?`.

**Why this is the headline crack.** Section 6 of the paper (SP1, "Privacy of inequality") promises "the transcript reveals nothing about D_A or D_B beyond the bit itself." That claim is technically true *per session*, but **leakage compounds linearly across sessions**, and the paper's §6 caveat ("Statistical inference over many sessions") understates the severity: an adversary doesn't need *statistical* inference, they need *deterministic* binary search.

**Recommendation (priority P0):**
1. **Per-pair rate limit at the credentialing layer.** SD-JWT VC binding (paper §5) must enforce ≤ k handshakes per (DID_A, DID_B) pair per epoch where k is a function of directive entropy. Suggested: k = 1 per epoch for low-entropy spaces; epoch ≥ 24h.
2. **Add a "directive-entropy" claim to the credential**, surfaced to the relying party as a guardrail (refuse to handshake when entropy < threshold).
3. **Document the bound explicitly in §6** as a binding precondition: "Privacy holds only when D is drawn from a high-entropy space ≥ 2^80, OR per-pair rate limit ≤ O(1) per credential lifetime."
4. **For Shape-3 predicate directives**, this attack does not apply (predicate output is a fixed boolean, not a label).

---

## 2. Smart replay across sessions — **SURVIVES**

**Setup.** Attacker captures α₁' = (H(D) · r_A1 · r_B1) · G from a session 1 where alignment was confirmed. Attacker replays α₁' as A's final message in session 2 (fresh r_A2, r_B2, same D).

**Math.** Session 2 honest β₂' = (H(D) · r_A2 · r_B2) · G. For `isAligned(α₁', β₂')` to return true, we need `r_A1 · r_B1 ≡ r_A2 · r_B2 (mod q)`, which is a 2^-256 coincidence under uniform random r_X.

**Empirical result.** Block 2 of `attack-tests.ts`: α₁' = `be5ab0c092183938…`, β₂' = `402a442ae22eb476…`. No match. Confirmed.

**Recommendation:** Existing test #6 already covers naive replay. Add the smart-replay variant to `pet.test.ts` so a future maintainer who weakens the freshness guarantee (e.g., session-key reuse) breaks a green test.

---

## 3. Hash-to-scalar bias — **SURVIVES**

**Setup.** `hashToScalar` is SHA-256(domain || D) reduced mod q. Since q ≈ 2^256 − ε with ε ≈ 2^128, integers in [0, 2^256) reduce to a distribution that is uniform on [0, q) with bias ≈ 2^-128.

**Empirical result.** 100,000 samples (block 3 of `attack-tests.ts`): leading-bit-1 fraction = **0.4984** (expected 0.5 ± 0.0158 at 3σ); zero outputs exceeded q. Bias is undetectable below the 2^128 sample threshold; this is comfortably safe in any realistic adversary model.

**Curve25519 / cofactor-8 migration note.** If migration to Ristretto255 happens (paper §7 recommendation), the cofactor-8 attack class disappears because Ristretto exposes a prime-order group encoding. The remaining concern would be: (a) `hashToScalar` mod q' (q' is the Ristretto subgroup order, also ~2^252) — bias becomes ~2^-124, still safe; (b) constant-time scalar mult — `@noble/curves` Ristretto255 is constant-time by design, which fixes finding §5 below.

**Recommendation:** Replace SHA-256-mod-q with **hash-to-curve (RFC 9380)** when migrating to Ristretto255. The constant-time uniform-encoding gives 2^-256 collision security and no leading-bit bias. For the P-256 scaffold, current implementation is acceptable but should domain-separate per protocol version (already done via `"aiap-pet-v1|directive|"` prefix — good).

---

## 4. Crafted α — small-subgroup / invalid-point — **SURVIVES**

**Setup.** Five malicious α inputs (block 4 of `attack-tests.ts`):
- 65 zero bytes
- Single byte `0x00` (RFC 5480 encoding of point at infinity)
- 65 bytes with `0x04 || (x=1) || (y=1)` (off-curve)
- secp256k1 generator point with 0x04 prefix (wrong curve)
- 32-byte truncated buffer

**Empirical result.** Node `node:crypto.computeSecret` rejected **all five** with `ERR_CRYPTO_ECDH_INVALID_PUBLIC_KEY` (cases 1, 3, 4, 5) or `ERR_CRYPTO_OPERATION_FAILED` (case 2 — identity). This means OpenSSL 3.6.2's `EC_POINT_oct2point` validates the encoding and curve-membership before scalar mult. P-256 has cofactor 1 so the invalid-curve attack of Biehl-Meyer-Müller 2000 does not apply.

**Hidden behavior note.** `respondMessage` does NOT explicitly check the input; the rejection happens inside `computeSecret`. This is a fragile dependency — if a future maintainer switches to a library that does NOT validate (or constructs the point directly via `Buffer.from`), this defense vanishes silently.

**Recommendation:**
1. **Add explicit point validation** in `respondMessage` before invoking `scalarMultPoint`: check first byte is `0x04`, total length is 65, and call a `validatePointOnCurve(x, y, p, a, b)` helper. Belt-and-suspenders.
2. **Add a regression test** that exercises off-curve / wrong-curve / identity inputs against `respondMessage` and asserts `throws`. Currently no such test exists.

---

## 5. Timing side channels — **OPEN** (mild)

**Setup.** Measure variance of `computeSecret` across three scalar cohorts: HW=1 (scalar = 1), HW≈255 (scalar ≈ 0x7fff...ffff), and random scalar. Cohorts interleaved per-iteration to defeat timer drift; N=20,000.

**Empirical result** (`attack-timing-deep.ts`):
- scalar=1:       μ = 30,025 ns, σ = 1,804
- scalar=0x7fff…: μ = 30,242 ns, σ = 1,840
- scalar=random:  μ = 30,243 ns, σ = 1,812
- t(hi−lo)  = **10.64**  (highly significant)
- t(mid−lo) = **10.80**  (highly significant)
- t(mid−hi) = 0.07  (indistinguishable)

**Interpretation.** Random and high-Hamming-weight scalars are statistically indistinguishable; scalar=1 is genuinely faster by ~217 ns (~0.72%). This is consistent with OpenSSL's P-256 ladder having a fast path for trivially-small scalars (e.g., short-form scalar representation), but **NOT** an exploitable bit-by-bit leak. For a *random* secret scalar r_A, the timing distribution is the same as for any other random scalar — there is no information about individual bits.

**OpenSSL version dependency.** OpenSSL ≥ 1.0.2 uses `EC_GFp_nistp256_method` (Käsper-Bernstein constant-time ladder) on 64-bit platforms when the NIST curves are built with `OPENSSL_NO_EC_NISTP_64_GCC_128=0` (default). Node 22.22.2 ships OpenSSL 3.6.2, which keeps this property. **If Node is rebuilt against an OpenSSL configured without the 64-bit NISTP path, the constant-time guarantee weakens.**

**Practical leakage.** PET uses r_A **once per session** and discards it. Even if a single scalar mult leaked 1 bit, the adversary needs ~70 samples per bit (per the model in `attack-timing-deep.ts`), and they only get 1 sample of r_A. So the timing side-channel **does not threaten the directive privacy claim** in the per-session model. Same-machine adversaries (containers sharing a CPU) face the additional barrier that r_A is generated and consumed within microseconds — no cross-process exposure window.

**Recommendation:**
1. **Migrate to `@noble/curves` Ristretto255** (paper §7 already recommends this for production). Noble curves are constant-time by construction at the JavaScript level, independent of OpenSSL version.
2. **Add a CI gate** that fails the build if `process.versions.openssl` is < 1.0.2 or contains a known-bad string. Currently no such check exists.
3. **Document the OpenSSL dependency in §7 of the paper** — readers shouldn't have to infer it.

---

## 6. Correlated randomness — **BROKEN** (catastrophic in the worst case)

**Setup.** Two sub-cases (block 6 of `attack-tests.ts`):

**(6a) Same r, different D, neither party controls r.** Both A and B's PRNG outputs r_A = r_B = 0x00…42. Honest exchange between A (directive-A) and B (directive-B). Result: protocol correctly reports `not aligned` because H(D_A) ≠ H(D_B). **No false alignment.** The mathematics: α' = (r² · H(D_B))·G ≠ (r² · H(D_A))·G = β' iff H(D_A) ≠ H(D_B). **SURVIVES this sub-case.**

**(6b) Same r, adversary KNOWS r.** Both A and B's PRNG produces r=1 (or any attacker-known value). Then α = (H(D_A) · 1) · G = H(D_A) · G. **Adversary precomputes H(c)·G for each candidate directive c in the vocabulary and matches against α.** Demonstrated: with r=1 and candidate set {directive-X, directive-Y, directive-Z}, adversary recovers D_A = "directive-X" via dictionary lookup against α. **BROKEN.**

**Worst-case scenario for AIAP.** A supply-chain compromise of the agent's PRNG (think: `getrandom(2)` returns predictable output, or an XSLeak-style attack on the Node entropy pool) degrades the protocol to "publish H(D)·G in cleartext." Any third party who *also* knows the PRNG bug can dictionary-attack D from the wire.

**Recommendation (P0):**
1. **Bind r to the credential.** Derive r as `HKDF(sk_agent || session_nonce || transcript_so_far)` where `sk_agent` is the agent's long-term key (held in the SD-JWT VC's bound DID-key). This way r is unpredictable even if the OS PRNG is compromised, as long as the long-term key is safe.
2. **Add a session-randomness ceremony** where both parties contribute entropy. Concrete: each party sends a 32-byte fresh nonce in round 0; r is derived from `HKDF(my_secret || my_nonce || their_nonce)`. Now neither party alone controls r.
3. **Reject r ∈ {0, 1, q-1}** explicitly in `bigIntModQ` — currently the function rewrites r=0 to r=1, which silently puts the protocol in the broken state for that case. Better to throw.

---

## 7. 3-party MITM — **SURVIVES**

**Setup.** Adversary M sits between three honest agents A, B, C, each holding directive D. Goal: learn the pairwise alignment {(A,B), (A,C), (B,C)} without committing to a directive guess.

**Result.** The protocol is 2-party with mandatory commitment from both sides. M can either:
- **Run dictionary attack ×2** (guess D_M, run PET(A,M) and PET(B,M)). If both align, M concludes D_A = D_B = D_M. But M had to *guess* D_M; this is just the dictionary attack (§1) applied to two victims at no extra cost. No new attack vector.
- **Replay α_A in M's protocol run with B**: B computes β'_B = r_B · α_A and returns it. M wants to also collect γ'_C = r_C · α_A from C. β'_B and γ'_C are independent random points (different r_B, r_C). M cannot correlate them without solving DDH on the curve. No info leaked.

**The dangerous edge case.** If M can force A, B, C to **reuse the same ephemeral r** across pairings (PRNG attack from §6), then α_A is fixed and M's queries to B and C return r_B · α_A and r_C · α_A respectively. M doesn't learn D, but M can verify A's wire-α is consistent across sessions, which is a fingerprinting capability. Mitigated by the same per-session-nonce ceremony recommended in §6.

**Recommendation:** Strengthen the freshness clause in §6 (SP3) to explicitly cover **multi-counterparty fingerprinting**: "α MUST differ across every session, including sessions with different counterparties." This is already implied by SP3 but worth being explicit.

---

## 8. Formal indistinguishability proof — sketch — **SURVIVES (empirically); proof has gaps**

**Claim (paper §6 SP1).** On D_A ≠ D_B, the transcript (α, β, α', β') is computationally indistinguishable from uniformly random group elements under DDH.

**Reduction sketch.**
- Let H be a random oracle (or modeled as such for the proof). For D_A ≠ D_B, H(D_A) and H(D_B) are independent uniform scalars in Z_q.
- Set a := r_A · H(D_A), b := r_B · H(D_B). Since r_A, r_B are uniform in Z_q* and H(D_X) are uniform in Z_q*, a and b are independent uniform in Z_q*.
- α = a·G, β = b·G are uniform group elements (standard).
- α' = r_A · β = (r_A · b)·G. Under DDH, the tuple (G, b·G, r_A·G, r_A·b·G) is indistinguishable from (G, b·G, r_A·G, random·G).
- Symmetrically, β' = r_B · α = (r_B · a) · G.
- Now the transcript (α, β, α', β') = (a·G, b·G, r_A·b·G, r_B·a·G) is indistinguishable from (random, random, random, random) under DDH — concrete distinguisher reduction follows the FNW96 hybrid argument.

**Gaps I cannot close in this sketch:**
1. **Random-oracle modeling.** The proof needs H modeled as a random oracle. SHA-256 mod q is heuristically RO-like, but the random-oracle model is non-standard. The paper §4.1 should state this assumption explicitly.
2. **Joint distribution of (α', β').** The reduction treats α' and β' as independent indistinguishable-from-random, but in the real protocol they share the factor `r_A · r_B`. The hybrid argument needs to bound the advantage of a distinguisher that sees BOTH α' and β'. FNW96 handles this for the X-only variant; for the full-point variant it needs a separate hybrid step. Should be straightforward but I did not derive it.
3. **X-only mode.** The implementation returns only the X-coordinate of α' (32 bytes). Two distinct points (X, Y) and (X, −Y) have the same X. The proof of privacy under X-only is slightly different from the full-point proof — needs the "Diffie-Hellman is hard given only X-coordinates" assumption (essentially the **Square Diffie-Hellman** assumption), which is known to be equivalent to standard DDH on P-256 but has its own reduction. Paper §6 should cite Boneh-Venkatesan 1996 or similar.
4. **Active-adversary model.** The above proof is *semi-honest only*. Against a malicious adversary who deviates from the protocol (e.g., sending crafted α), the proof needs commitment binding (§5: SD-JWT VC) AND simulator extraction. Paper §6 calls this out (§6 "Malicious") but does not sketch the simulator. This is a v1 paper deliverable, not v0.1.

**Empirical sanity (block 8 of `attack-tests.ts`).** 1000 trials of α' first-byte distribution: χ² = 250.3 with df=255, critical value at p=0.05 ≈ 293. Distribution is consistent with uniform. Consistent with (but does not prove) DDH-based indistinguishability.

**Recommendation:**
1. **Move §A (Appendix A) of the paper to a "Proof Sketch" before v1**; full proof requires the random-oracle assumption, the square-DH assumption for the X-only mode, and a simulator construction for malicious security.
2. **Cite specific reductions**: FNW96 for semi-honest; consider PSI-from-DDH (Pinkas-Schneider-Zohner 2018) for malicious security via the random-oracle DDH framework.
3. **Add a "Limitations" subsection in §6** that explicitly states: "Security holds in the random-oracle model under DDH for semi-honest adversaries. Malicious-security extension requires commitment binding via SD-JWT VC (§5) and is sketched but not proved in v0.1."

---

## Bonus finding (not in the 8 — surfaced during §4 probe)

**X-only equality is malleable under point negation.** If M intercepts β and substitutes β_neg = (β_x, p − β_y), the protocol still correctly returns the alignment bit because X(r_A · β) == X(r_A · (−β)) == X(−(r_A · β)). This is NOT a privacy break (M does not learn D_A or D_B), and it does not enable forging an alignment that doesn't exist (M would need to forge β_y, but the X comparison is invariant). However, **it does mean the wire format lacks integrity** — a man-in-the-middle can flip Y-coordinates with no detection. In a regime where the credential-binding layer (paper §5) provides transcript signing, this is benign. In a raw-protocol regime without signing, it is a small confidentiality-orthogonal smudge. Documented for completeness.

**Recommendation:** When binding to SD-JWT VC (paper §5), include both X **and** Y coordinates in the signed transcript object. Currently the spec lists the transcript as "round-data" — should be explicit: "65-byte uncompressed point" not "X-only."

---

## Executive summary (≤ 200 words)

**The protocol survives the deep cryptographic attacks (DDH, replay, invalid-point, indistinguishability) and breaks on the operational ones (dictionary, weak-PRNG).** Of 8 vectors: 2 BROKEN, 5 SURVIVE, 1 OPEN.

**Top 3 cracks in priority order:**

1. **Dictionary attack on small directive spaces (BROKEN, P0).** 43 handshakes recovered a 100-element-space directive in 5.6 ms. Real-world directive vocabularies (Asilomar, NIST RMF, internal maxim sets) are usually ≤ 256 entries. **Fix: per-pair rate limit at the credential layer, hard-stated as a precondition in §6.**

2. **Correlated randomness (BROKEN, P0).** If both parties' PRNG yields an attacker-known r, the protocol degrades to publishing H(D)·G in cleartext, which is dictionary-attackable. **Fix: derive r via HKDF(long-term key || mutual nonces), not raw `randomBytes`.**

3. **Timing side-channel via OpenSSL version (OPEN, P2).** Scalar=1 is 0.7% faster than random scalars; constant-time guarantees depend on OpenSSL ≥ 1.0.2 NISTP path. Not exploitable at one-sample-per-session, but fragile. **Fix: migrate to `@noble/curves` Ristretto255 as paper §7 already recommends; add OpenSSL version gate.**

DDH-based privacy holds; the proof sketch needs random-oracle and square-DH assumptions made explicit. Crafted-α defenses are inherited from `node:crypto`, not from the implementation — bolt on explicit validation. Promote v0.1 to v1 only after items 1 and 2 ship.

— Musk
*requirements less dumb → delete → simplify → accelerate → automate · the bar is surpass, not match · the best part is no part*
