# RIGOR-7: Hostile Adversarial Review of the Integrated AIAP + S5 Stack

**Date.** 2026-05-11. **Target.** AIAP-PET + S5 (See-Something-Say-Something crowd-audit + AI synthesis layer) as a single trust artifact. **Reviewer.** Adversarial.

**Predicate.** Two ZTAAOs (i) PET-verify a shared one-sentence mandate, (ii) commit every action to a public append-only Merkle log, (iii) accept signed third-party "consumer reports," (iv) expose those reports through an AI synthesizer whose output is the headline a counterparty reads. The trust artifact is (mandate hash, action log, synthesized narrative). RIGOR-3 narrowed AIAP-alone to "primitive for one coordination signal." Does S5 strengthen that claim or expand the attack surface beyond what it defends?

**Tally.** 4 weakens, 2 strengthens, 2 wash. Verdict at §End.

---

## 1. Sybil-flood on the report layer — WEAKENS

**Attacker model.** Adversary $\mathcal{S}$ controls 10,000 distinct DIDs (cost: ~$0.0001 each for an ed25519 keypair + `did:key`; ~$1 total). Each DID signs $k$ reports about target ZTAAO $T$ over an epoch. Content cost at $0.0003/1k tokens for a 200-token report: $6 for 10,000 reports. **Total budget under $10.**

**Strongest defense.** None load-bearing. The synthesizer reads "10,000 signed reports converging on X" as high signal precisely because signed-DID-with-Merkle-anchor is what we told it to trust. Any defense (proof-of-personhood, stake-weighted signing, reputation-weighted reading) moves the trust root *off* the cryptographic substrate; S5 v0.2 does not specify a Sybil-resistant reporter set.

**Worked example.** $T$'s true behavior is mixed: 70 of 1,000 organic reports flag mandate-divergence. $\mathcal{S}$ injects 10,000 reports praising $T$. Synthesizer sees 70 negative / 10,070 positive = 0.69% negative rate. Headline: "broadly compliant per crowd audit." Cost: $7. The 70 organic reports are drowned 143×.

**Citation.** Douceur, "The Sybil Attack," IPTPS 2002 — without a trusted certifying authority, no distributed system defends against an attacker controlling identity creation.

**Verdict.** Without a Sybil-resistant identity layer, the synthesizer is a megaphone for the attacker. The 70-vs-10,070 example is fatal. S5 weakens the stack because AIAP-alone made no claim about crowd input; the integrated stack *invites* the attack.

---

## 2. Synthesizer bias as load-bearing failure — WEAKENS

**Attacker model.** No external attacker required. The synthesizer is a fine-tuned LLM with training-time priors. If reality $R$ and the prior over $R$ disagree, the headline is wrong by construction.

**Strongest defense.** None internal. Comparison points:
- **AllSides** publishes three independent editorial views (left/center/right) — output is a *spread*, not a narrative.
- **Wikipedia NPOV** uses thousands of editors with revert-war machinery and an explicit "reliable sources" norm.
- **Twitter Community Notes** requires *cross-tribe agreement* — a note publishes only when raters who historically disagree both rate it helpful. This is the strongest production primitive against synthesizer bias. S5 has no analog.

**Worked example.** Target is a Marshall Islands climate-credit auditor. 1,000 signed reports: 600 say "rigorous" (climate scientists), 400 "fraudulent" (carbon-credit shorts). Reality: ~30% credits over-counted. Synthesizer over-weights methodology-paper language from training corpus. Headline: "credible per crowd consensus." Counterparty transacts. Subsequent audit confirms over-count.

**Citation.** Manheim & Garrabrant, "Categorizing Variants of Goodhart's Law," arXiv:1803.04585 — extremal Goodhart applies when a metric (synthesizer headline) becomes the target (counterparty trust signal).

**Verdict.** AllSides and Community Notes both publish *disagreement structure,* not a unified narrative. S5's "coherent narrative" output is the wrong primitive — it collapses signal that should be preserved as a distribution. Weakens.

---

## 3. Selective omission — WASH (inherits CT's limits)

**Attacker model.** ZTAAO $T$ commits "good" actions to the public log; runs "bad" actions through private channels. Log appears clean. Synthesizer reads clean log + zero negative reports = "compliant."

**Strongest defense.** The Merkle log is *opt-in.* It does not COMPEL completeness. The Certificate Transparency analog is exact: a website can obtain non-CT-logged certs or never publish them; Chrome's "all certs must be CT-logged" policy is enforced *at the browser,* not the CA. S5 has no equivalent enforcement point.

**Worked example.** $T$'s monthly action volume is 10,000. $T$ logs 9,500 (95%, looks thorough); the 500 unlogged are high-margin mandate-divergent actions. Synthesizer sees 9,500 logged + ~50 reports flagging issues, downgrades reports as "uncorroborated" without log anchors. Headline: "compliant by audit-log evidence."

**Best available defense.** Counterparty-side stapled attestations — the OCSP-stapled-cert model — where a counterparty refuses an action unless it includes a Merkle inclusion proof. Pushes enforcement to the consumer. Off-protocol channels remain.

**Citation.** Laurie, "Certificate Transparency," ACM Queue 12(8), 2014 — explicit acknowledgement that CT *detects* misissued certs but does not *prevent* them.

**Verdict.** Wash. S5 improves detectability over no-log; the strong claim "S5 reads clean → counterparty is clean" is false. CT analog holds exactly.

---

## 4. Coordinated false-report attack on a competitor — WEAKENS

**Attacker model.** ZTAAO $T_{adv}$ damages competitor $T_v$. $T_{adv}$ controls $N=500$ signed reporters (cost ~$0.50). Reports are similar but not byte-identical — paraphrased, varied vocabulary, varied evidence, varied timestamps. All allege a fabricated mandate-divergence by $T_v$.

**Strongest defense.** None specified. The Wikipedia edit-war literature finds genuine consensus and coordinated-vandalism produce *statistically distinct* signatures — bursty co-temporal activity, lexical convergence above chance, IP-block clustering. Wikipedia has 20 years of human edit-war machinery; the S5 synthesizer has none.

**Worked example.** $T_v$ has 2,000 organic reports/month, ~5% genuine issues. $T_{adv}$ floods 500 reports over 48h alleging fabricated AML failure. Burst: $500/48h = 10.4$/hr vs. organic $2000/720h = 2.8$/hr — detectable *if anomaly detection runs.* As specified it doesn't. Headline: "consensus AML failure." Counterparties withdraw. Cost: ~$1.

**Best defense.** Synthesizer runs (a) co-temporal burst detection, (b) lexical-similarity clustering, (c) reporter-prior weighting. Off-the-shelf 2026 NLP. None in v0.2.

**Citation.** Yasseri, Sumi, Rung, Kornai, Kertész, "Dynamics of conflicts in Wikipedia," PLoS ONE 7(6), 2012 — empirical detection of vandalism vs. genuine dispute via temporal-pattern signatures.

**Verdict.** Weakens as specified. Fix is engineering, not research; the paper does not specify it.

---

## 5. Reporter doxxing and chilling — WEAKENS

**Attacker model.** Two-sided. (a) Pseudonymous reporters can be Sybiled (§1). (b) Identified reporters face retaliation — litigation, employer pressure, harassment.

**Trade-off space.** Glassdoor: pseudonymous, accepts fake reviews. Community Notes: pseudonymous + cross-tribe rating. ProPublica "Documenting Hate": identified + legal support. Pick one; accept the cost.

**Strongest defense.** None specified. The paper assumes signed-DID reporters and does not say whether DIDs are unlinkable across reports (privacy) or linkable (accountability).

**Worked example.** Reporter $R$ files a negative report about $T$. $T$'s human residual controller (mandatory per paper §10's KYC ceiling) subpoenas the DID resolver for $R$'s registering IP; identity emerges; employer is contacted. Chill spreads. Next 30 days: zero substantive negatives about $T$. Synthesizer concludes $T$ improved; reality unchanged.

**Best defense.** Anonymous credentials (BBS+, Camenisch-Drijvers-Lehmann 2016) already in `@credexai/shared` — reporters present a *valid-signer* credential without linking identity, with stake-bonded slashing for proven false reports. S5 does not specify using it.

**Citation.** Goldreich & Ostrovsky, "Software protection and simulation on oblivious RAMs," JACM 43(3), 1996 — foundational on the privacy/accountability tension anonymous credentials resolve.

**Verdict.** Weakens as specified because the choice is unstated. Spec should mandate anonymous-credential-with-stake; any deployment without it is deficient.

---

## 6. Retraction in an append-only world — WASH

**Attacker model.** Honest reporter $R$ files at $t_0$, learns new information at $t_1$, wants to retract. Append-only means $R$ posts a retraction record, not a deletion.

**Defense.** This is a feature, not a bug, if the synthesizer is retraction-aware. **BMJ retraction policy** (Wager et al., COPE 2009): original stays, marked "Retracted," with separate notice. **arXiv withdrawal:** abstract page remains, "Withdrawn by author" banner, PDF blocked but mirrors hold v1.

**Worked example.** $R$ files "$T$ violated clause X" based on a screenshot. At $t_1$ $R$ discovers it was forged to provoke. $R$ retracts. Synthesizer should preserve original (transparency), preserve retraction (truth), weight $R$'s subsequent reports normally. A *pattern* of retraction is a calibration signal.

**Citation.** Vuong, "The limitations of retraction notices," Learned Publishing 33(2), 2020 — empirical on retracted papers continuing to be cited as if not retracted. The downstream-reader-ignores-metadata failure is what an unsophisticated synthesizer would do.

**Verdict.** Wash. Append-only substrate is correct; synthesizer must read retractions properly. S5 is silent — neither strengthens nor weakens.

---

## 7. Compute cost of synthesis at scale — STRENGTHENS (after engineering)

**Attacker model.** DoS-by-volume — post cheap reports to drive up the cost of any counterparty's read.

**Math.** Synthesizing $N$ 200-token reports through a Sonnet-class model at $0.003/1k input costs $0.0006N$. For $N=10,000$: $6/read. 1,000 reads/day = $6k/day = $2.2M/yr — uneconomic for low-volume ZTAAOs.

**Defense — off-the-shelf primitives.** Incremental synthesis (re-run only on new reports — Reddit thread-summary cache invalidation). Wikipedia Vital Articles tiering (high-traffic targets get cron-quality synthesis, long-tail gets on-demand). Bloom-filtered novelty detection (redundant reports increment a counter, no re-synthesis).

**Worked example.** $T$ receives 10,000 reports, 9,500 are duplicates-of-duplicates (Sybil). Bloom-filter intake: 9,500 in $O(1)$ each; 500 unique surface for synthesis at $0.30. Read cost: $0.30 instead of $6. Amortized: $0.00003/report.

**Citation.** Dean & Ghemawat, "MapReduce: Simplified Data Processing on Large Clusters," OSDI 2004 — canonical on throughput economics of large-scale aggregation; caching at reduce is what makes synthesis tractable.

**Verdict.** Strengthens iff the engineering is done. Not structural problem — structural opportunity. The one place S5 adds genuine value over zero-substrate.

---

## 8. Cartel resistance — STRENGTHENS partially; synthesizer-capture is the residual

**RIGOR-3 §3 problem.** Two AIAP-aligned ZTAAOs coordinate against an unaligned third. AIAP-alone makes coordination cryptographically cheap; antitrust is the only check.

**What S5 adds.** A third party (regulator, journalist, the out-group itself) can post signed reports documenting cartel behavior. *In principle,* a counterparty reading $T_1$'s artifact sees "cartel behavior with $T_2$ documented by 47 signed reports including FTC monitor." Structurally new check AIAP-alone could not provide.

**Cartel-reaches-synthesizer attack.** Cartel members ($T_1, T_2$) have higher resources than typical out-group reporters. They (a) Sybil-flood positive reports about themselves (§1), (b) coordinate negatives about $T_3$ (§4), (c) lobby for synthesizer-bias via RLHF signal (§2), (d) selectively omit cartel-coordination from the log (§3).

**Worked example.** Two AI-trading ZTAAOs $T_1, T_2$ both committed to "maximize execution quality for clients." They coordinate to widen spreads where retail $T_3$ is dominant. 100 organic reports from $T_3$'s legal team flag the practice. $T_1$ and $T_2$ Sybil-flood 5,000 positive reports each. Headline: "well-regarded execution quality." Cost: ~$10. Cartel survives.

**Best available defense.** Synthesizer privileges *credentialed* sources (FTC monitor, named journalist, peer-reviewed audit) above pseudonymous reports — the AllSides / Wikipedia "reliable sources" hierarchy. Most defensible single design choice; not in the spec.

**Citation.** Marshall & Marx, *The Economics of Collusion: Cartels and Bidding Rings,* MIT Press 2012 — empirical on how cartels survive across decades by capturing the audit function. Synthesizer-capture is the 2026 analog.

**Verdict.** S5 partially strengthens the RIGOR-3 §3 failure mode *iff* the synthesizer privileges credentialed sources and runs §§1+4 defenses. As specified, the log creates an audit trail (good) but the synthesizer is capturable (bad). Net: small positive, conditional on engineering not yet specified.

---

## Net verdict on the integrated stack vs AIAP-alone

**S5 expands attack surface faster than it closes failure modes, as specified.** Of eight dimensions: 1, 2, 4, 5 introduce new attack vectors AIAP-alone did not have; 8 introduces a new attack vector partially offset by a new check; 7 is a genuine improvement; 3 and 6 are wash.

The stack does not strengthen the published claim. It opens a research program that, properly specified, *could* — but v0.2 is not that program.

The strongest single argument for S5: §8's cartel-audit path gives the out-group a venue AIAP-alone denied them. The strongest single argument against S5 as specified: the synthesizer is a single point of failure across §§1, 2, 4, 5, 8-residual — five of eight attacks turn on its capture-ability or training-time bias.

## The defensible-restated claim for AIAP v0.3

> AIAP-PET (Shape 1) lets two AI collectives privately verify their canonical one-sentence mandate strings are byte-identical, with privacy-of-inequality under DDH and SP0. S5 adds *one new check* AIAP-alone could not provide — a public venue in which third-party observers can document cartel behavior or mandate-divergence, raising the audit cost of in-group/out-group abuse from "antitrust litigation only" to "antitrust litigation plus public synthesis." S5 does NOT add — under its v0.2 specification — Sybil-resistance on the report layer, bias-resistance on the synthesizer, completeness-compulsion on the log, or coordinated-false-report detection. The integrated AIAP+S5 stack is therefore a primitive for *two* coordination signals — private mandate equality plus public auditability of action — not a substantive alignment proof. Deploying S5 without (a) an anonymous-credential reporter scheme with stake-bonded slashing, (b) cross-tribe synthesizer rating in the Community-Notes pattern, (c) novelty-filtered incremental synthesis, and (d) credentialed-source weighting, leaves four of five attack vectors in §§1, 2, 4, 5 open at attacker cost under $10.

## Five open problems for AIAP+S5 v2

1. **Sybil-resistant reporter substrate.** Specify the anonymous-credential-with-stake scheme; quantify the bond size at which 10,000-DID attacks become uneconomic. Worldcoin-style proof-of-personhood and BBS+ credentials are the candidates; choice has political/privacy consequences.

2. **Synthesizer-bias quantification.** A measurable benchmark suite for "how much does this synthesizer's prior shift the headline relative to ground truth." Construct ground-truth-known scenarios; measure drift; publish per-synthesizer drift scores. Without this, "the AI synthesizes" is hand-waving.

3. **Completeness-compulsion mechanism.** The stapling analog from §3. A counterparty-side enforcement mechanism that makes off-protocol actions detectable. CT suggests this requires consumer-side enforcement, which requires a deploying ecosystem; specify the bootstrap.

4. **Coordinated-false-report detection at the synthesizer.** Yasseri-style temporal-burst and lexical-cluster detection as a first-class synthesizer feature; published thresholds; published false-positive rates.

5. **Cartel-surfacing under adversarial synthesizer-capture.** A formal model: under what synthesizer-resource-budget does cartel-coordination remain detectable in the synthesized narrative? Mechanism design — what reporter-weighting scheme is cartel-capture-resistant? This is the §8 residual and the deepest open problem in the stack.

— Musk
*requirements less dumb → delete → simplify → accelerate → automate · the bar is surpass, not match · the best part is no part*
