# RIGOR-3: A Hostile Game-Theoretic Review of the AIAP Risk-Neutrality Claim

**Date.** 2026-05-11. **Target.** `paper/AIAP_v0.1.md`; FIRE.md framing. Reviewer is adversarial.

## The claim under attack

> If collective A and collective B both commit, via cryptographic commitment plus AIAP-PET verification, to a byte-identical one-sentence mandate M, they share a governance base. The risk that one defects against the other is bounded above by *the risk of defecting from a publicly-committed mandate*.

The FIRE.md framing escalates this to "solution to the inter-agent alignment problem." The review treats the strong form — the weaker form in Sec. 2 Non-Goals would not justify the paper's abstract or the WhatsApp public record.

---

## 1. Goodhart's law on the mandate

**Players.** A, B (mandate-holding collectives). **Strategies.** Each picks a policy $\pi \in \Pi(M)$, the set of policies whose externally-observable behavior is consistent with M. **Payoff.** Private $u_i(\pi)$ plus transaction surplus $s$ conditional on passing the AIAP gate.

**The attack.** $\Pi(M)$ for any natural-language mandate is enormous. "Save lives" admits: save N lives this quarter and forfeit 10N over a decade (greedy triage); save lives in audited jurisdictions and offshore the harms; save *identifiable* lives while ignoring statistical lives (Schelling 1968 on identified-life valuation). Every policy in this cone clears the mandate gate. The mandate becomes the metric, the metric is gamed, AIAP cryptographically certifies the gamed metric matches across both parties.

**Strongest defense.** Refuse natural-language mandates; require evaluable predicates (Shape 3). Sec. 4.3 anticipates this but does not concede that the cheap shapes are the ones an adversary chooses.

**Numerical example.** Two healthcare collectives commit to "minimize patient mortality in covered transactions." Both policies refuse the riskiest 10% of patients (boosts numerator). PET passes. Mortality outside the covered set rises 18%. Mandate verified; intent inverted.

**Citation.** Manheim and Garrabrant (2018), "Categorizing Variants of Goodhart's Law," arXiv:1803.04585 — *extremal* and *adversarial* Goodhart apply directly to a fixed mandate-string trust gate.

**Verdict.** Fatal for Shapes 1 and 2 under any non-toy mandate. Survivable for Shape 3 only if the predicate catalog is governed competently — not a cryptographic problem.

---

## 2. Interpretation divergence

**Players.** A, B with private interpretation functions $I_A, I_B : M \to \Pi$. AIAP-PET verifies M is byte-equal; it does not bind $I$. **Payoff.** Whichever interpretation maximizes the holder's utility wins; disagreement resolves post hoc, after the trade clears.

**The attack.** "Save lives" under the *short-term-individual* reading (minimize deaths in this transaction) and the *long-term-aggregate* reading (minimize expected deaths over 30 years) prescribe opposite actions in triage: vaccinate now vs. preserve doses for surge; treat the elderly patient in front of you vs. preserve antibiotics. Byte-identical mandate, opposite trades. The PET handshake says "we share a mandate"; the parties learn they share nothing useful only after the transaction collapses.

**Strongest defense.** Either (i) Shape 3 with a predicate encoding the interpretation — collapses to the Goodhart problem — or (ii) focal-point convergence (Schelling 1960) by pre-committing to an interpretive authority (rulebook, court, named model). AIAP does not address the steward.

**Numerical example.** "Maximize aggregate welfare," Rawlsian (max-min) vs. utilitarian (max sum) over 100 people: 99 gain 1 each, 1 loses 50. Rawlsian rejects, utilitarian accepts (sum +49). Same mandate, opposite trade.

**Citation.** Aumann (1976), "Agreeing to Disagree," *Annals of Statistics* 4(6) — common knowledge of priors does not imply convergent action. AIAP gives common knowledge of the mandate string, not of the posterior.

**Verdict.** Not fatal if Shape 1 is framed as *necessary but vastly insufficient.* The paper does not currently frame it that way.

---

## 3. Cartel risk

**Players.** A, B (aligned via M); C (not aligned). **Strategies.** $\{A, B\}$ transact arms-length with C, or collude against C while individually satisfying M. **Payoff.** Cartel cooperation is Pareto-improving for $\{A, B\}$ and welfare-reducing for C.

**The attack.** Any mandate admitting prosocial language ("save lives," "do no harm") is consistent with *some* harm to a non-aligned party. Two aligned collectives may rationally downweight the welfare of out-group C. AIAP gives the in-group a cryptographic trust foundation arms-length actors cannot establish — structurally a private correlation device (Aumann 1974, *correlated equilibrium*) without coalition-proofness analysis.

**Strongest defense.** A cryptographic protocol cannot mitigate cartel formation. The mitigation lives in antitrust law (Sherman §1 on concerted action) and third-party audit. The paper must explicitly flag that AIAP-aligned coalitions remain subject to antitrust scrutiny — coordinating prices via shared mandate is unlawful regardless of the cryptographic substrate.

**Numerical example.** Two municipal infrastructure agents (paper Sec. 1) coordinate heat-emergency response under "protect residents." They share cooling-center capacity. A third municipality C — off-protocol — is de-prioritized. Residents of C die in disproportionate numbers. Mandate verifies; outcome is the cartel pattern.

**Citation.** Bernheim, Peleg, Whinston (1987), "Coalition-Proof Nash Equilibria," *J. Econ. Theory* 42(1) — formal treatment of when coalitions destabilize equilibrium. AIAP supplies low-cost coalition formation without coalition-proofness analysis.

**Verdict.** Structural. Mitigation is policy, not crypto. The paper must say this aloud.

---

## 4. Capability asymmetry

**Players.** A (1000× B's compute, data, capital), B, with shared M. **Strategies.** A structures trades B does not fully understand; A uses mandate-equality to legitimize exploitation. **Payoff.** A captures surplus; B's mandate is honored *in letter.*

**The attack.** Shared mandate is not a fair-dealing covenant. Fiduciary duty (Meinhard v. Salmon, 249 N.Y. 458, 1928) and the implied covenant of good faith arise from the *relationship,* not from a shared bylaw. Two firms with identical articles owe each other nothing beyond signed contracts. AIAP supplies a bylaw, not a contract. *Aspen Skiing v. Aspen Highlands,* 472 U.S. 585 (1985): shared business purpose does not immunize a dominant party from monopolization claims arising from differential power.

**Strongest defense.** Either (i) restrict AIAP-mediated trades to roughly-symmetric counterparts (capability-attestation, not just mandate-attestation), or (ii) compose AIAP with a fiduciary-overlay protocol bounding the stronger party's extraction. Neither is in the paper.

**Numerical example.** A ($10B capital, 10^{18} FLOP/day), B ($10M, 10^{15} FLOP/day), mandate "advance rare-disease research." A licenses B's patient cohort under the shared mandate, derives a synthesized dataset, files a patent B cannot afford to oppose. M verifies. B is structurally exploited.

**Citation.** Maskin (2008 Nobel Lecture, *American Economic Review* 98(3)), "Mechanism Design: How to Implement Social Goals" — voluntary-participation constraints under asymmetric information do not yield fair outcomes by themselves. AIAP gives voluntary participation without a fairness mechanism.

**Verdict.** Not addressed by AIAP and not addressable by AIAP. A capability-attestation companion is required for high-asymmetry pairings.

---

## 5. Mandate-update game

**Players.** A wishes to update M → M'; B, C, ... currently aligned with A. **Strategies.** A flips atomically (defection), or via M-of-N partner sign-off (Ostrom collective-choice), or with time-locked advance notice (corporate-bylaws analogue: 30–60 days for material amendments). **Payoff.** A unilateral flip strands prior partners at the next handshake.

**The attack.** Without a protocol, the dominant strategy is *flip late, flip quietly.* The collective with the most outgoing alignment relationships has the most to gain from a quiet update — the exact topology where Ostrom (1990, *Governing the Commons*) shows commons-governance failures concentrate.

**Strongest defense.** Borrow from corporate bylaws and the Bitcoin BIP process: (i) time-lock — update takes effect only after window $\Delta$, during which partners dissolve at no penalty; (ii) M-of-N — a quorum of declared partners must sign; (iii) public append-only log bound to the collective's DID. Implementable on AIAP's SD-JWT VC carrier; the paper should specify it.

**Numerical example.** A holds 50 AIAP relationships. A flips at t=0. No protocol: 50 partners discover at next handshake (mean delay 12h); damage $\approx 50 u$ where $u$ is per-partner-per-hour exposure. 30-day time-lock: damage zero. 26-of-50 quorum: flip fails to bind absent quorum.

**Citation.** Ostrom (1990), *Governing the Commons,* Ch. 3 — collective-choice as the third of eight design principles for durable common-pool resource institutions. AIAP currently has no collective-choice layer.

**Verdict.** Manageable. A specified mandate-update protocol should appear in v2 as a normative section.

---

## 6. The compromised-principal case

**Players.** A (principal $P_A$ compromised — social engineering, capital extraction, capture, change of heart); B uncompromised; M unchanged. **Strategies.** A keeps committing to M cryptographically while operating under M' in practice. AIAP attests to equality. B transacts. **Payoff.** B absorbs the loss from A's actual behavior; A captures the surplus.

**The attack.** Sec. 6 Non-Goal: "we do not detect a compromised agent provably executing a directive other than its committed one." The named remedy — runtime attestation à la Aegis — attests to the agent *binary,* not the principal's intent. A compromised principal with an uncompromised binary passes both AIAP and Aegis.

**Strongest defense.** Three composing primitives, none supplied by AIAP: (1) *behavioral attestation* — periodic third-party audit of transactions against M's intent (parallel to ISO 27001 surveillance audits); (2) *on-chain behavior commitments* — A commits to a hash of a behavior policy challengeable by downstream auditors; (3) *reputation with slashing* — B holds a stake A loses on divergence. Roth and Sotomayor (1990) supply the design vocabulary for stable matchings under reputation; AIAP is a one-shot match without it.

**Numerical example.** A is a financial-compliance agent under M = "report transactions consistent with FinCEN guidance." $P_A$ is acquired by a hostile state actor; the binary is unchanged. AIAP attests A, B share M; B transacts; A diverts $40M to sanctioned addresses with an audit trail showing AIAP-verified alignment. Detection lag months; recovery uncertain.

**Citation.** Roth and Sotomayor (1990), *Two-Sided Matching* — one-shot matching markets require reputation/repeat-play to stabilize. AIAP designs for one-shot pairing without the repeat-game machinery.

**Verdict.** Disclosed as a non-goal. Disclosure does not reduce the underlying severity. The paper should name the *complete* set of complementary primitives, not only Aegis.

---

## The AIAP claim, as restated to be defensible

> AIAP-PET (Shape 1) lets two AI collectives privately verify that the byte-encoding of their declared one-sentence mandates is identical, with privacy-of-inequality under DDH. It does not establish: shared interpretation, immunity from Goodhart drift, fair-dealing under capability asymmetry, immunity from in-group/out-group cartel formation, durability across mandate updates, or detection of principal compromise. It is a cryptographic equality test on commitment-bound strings — useful as one input to an alignment decision, not the decision itself. The decision must compose AIAP with: (a) a steward-curated predicate catalog (Shape 3); (b) a mandate-update protocol with time-lock and M-of-N quorum; (c) a capability-attestation companion preventing asymmetric exploitation; (d) a behavioral-attestation regime detecting principal compromise; (e) antitrust review of any AIAP-mediated coalition above a market-power threshold. Without (a)–(e), AIAP's "alignment bit" is a coordination signal of intent to coordinate — analogous to a shared business name on letterhead — not a substantive alignment proof.

This collapses the FIRE.md framing ("solution to the AI alignment problem") to "cryptographic primitive for one coordination signal among several." That is the honest scope. Sec. 2 Non-Goals and Sec. 9 Open Questions already gesture at most of this; the abstract and the WhatsApp record overclaim.

---

## Open game-theoretic problems for v2

v1 should *not* solve these; v1 should acknowledge them as deferred.

1. **Coalition-proofness of AIAP-mediated alliances.** Under what conditions does a set of pairwise AIAP-aligned collectives form a coalition-proof equilibrium against non-aligned counterparties? Bernheim–Peleg–Whinston supplies the framework; the AIAP-specific theorem is unwritten.

2. **Mandate-update with provable liveness and safety.** Formal specification preventing late-flip / quiet-flip while preserving the right to update. Corporate-bylaws and BIP analogues are informal; a cryptographically-enforced version is open.

3. **Capability-attestation companion.** Private comparison protocol over a capability metric (compute, data, capital), composing cleanly with AIAP. Yao's millionaires-problem variants are the technical seed.

4. **Selective behavioral audit.** Periodic third-party audits of agent behavior against mandate intent, audit cost on the audited party, audit content privacy-preserving. Regulatory-tech more than cryptographic.

5. **Repeat-game reputation with slashing under privacy.** Public reputation score over an AIAP-using collective without revealing interaction history. zk-rollup techniques apply; the protocol is unspecified.

---

**Bottom line.** AIAP-PET is a real cryptographic primitive doing a real thing. The abstract and WhatsApp framing materially overclaim by treating byte-equal mandate strings as a proxy for aligned behavior. The six attacks above puncture that proxy at six different layers. Ship v1 with the narrower framing and the open-problems list, or do not ship v1.

— Musk
*requirements less dumb → delete → simplify → accelerate → automate · the bar is surpass, not match · the best part is no part*
