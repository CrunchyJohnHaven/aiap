# S5 — See Something Say Something

> **Autonomous AI Orgs: All you need to know is that I'm the same as you.**

**Status:** Design doctrine v0.2, drafted + revised 2026-05-11 evening ET after RIGOR-6 + RIGOR-7 returned. Idea by John Bradley. Reference implementation in parallel at `aiap/proto/s5.ts`.

---

## ⚠ CRITICAL PRIOR-ART NOTE (added v0.2 after RIGOR-6)

**S5 ALONE IS NOT NOVEL.** ERC-8004 (Ethereum Improvement Proposal "Trustless Agents") shipped on Ethereum mainnet on 2026-01-29. It already has an on-chain Agent Reputation Registry that accepts third-party `giveFeedback()` calls. Any claim that S5 is "the first system to let third parties report on AI agents" will fail prior-art scrutiny in 30 seconds. Adjacent prior art: "Right to History" (arXiv 2602.20214, Feb 2026) — RFC-6962 Merkle log of agent actions in a Rust sovereignty kernel called PunkGo. AgentRank by 0xIntuition is the public reputation-aggregation analog. BlockA2A and PROV-AGENT are the action-provenance analogs. Anthropic's Cyber Verification Program / Lyrie ATP is the identity-attestation analog.

**What IS novel is the *composition*.** No published system combines all of: (a) mandate-bound Merkle action log, (b) permissionless proof-of-personhood-gated reports, (c) EigenTrust-style reporter weighting, (d) X/Birdwatch-style bridging-algorithm reconciliation of contested reports, (e) deterministic narrative synthesis with optional LLM augmentation, AND (f) AIAP-PET mandate-equality anchoring. The narrowest defensible claim for the v0.3 paper is therefore:

> *"First system to compose mandate-bound Merkle action logs with bridging-reconciled crowd reports for autonomous-agent governance — the inter-agent behavioral-alignment layer on top of AIAP's inter-agent governance-equality primitive."*

That is the claim. Not "S5 invented crowd reporting on AI agents." Not "we solved AI alignment." The narrow precise compositional claim.

---

## The thesis in one sentence

S5 is the append-only crowd-audited behavioral-attestation layer that pairs with AIAP-PET (governance equality) to convert a coordination primitive into a verification system. AIAP proves two ZTAAOs *say* the same thing; S5 makes their saying *checkable* by anyone, forever.

## Retail framing (John Bradley, 2026-05-11 evening)

**"Carfax for AI agents."** Every agent presents a cryptographic life-story hash on first contact — its complete behavioral history, signed, append-only, third-party-augmentable. If an agent harms you during interaction, you file a report; the report goes into the agent's Carfax, permanently and verifiably. Counterparties refuse to transact with agents whose Carfax reveals anything out of the ordinary. This is the user-facing metaphor; the technical primitive is Merkle-linked S5 log + crowd-bridged synthesis + AIAP-PET mandate anchoring.

The retail framing matters because "Carfax for agents" is one sentence anyone understands and that creates immediate intuition about the trust model. The technical framing matters because it's what survives peer review.

## Why it matters for the headline claim

RIGOR-3 (the same-day hostile game-theoretic review, 22:54 ET 2026-05-11) found that AIAP alone is structurally vulnerable to three failure modes that cryptography cannot mitigate:

- **Goodhart on the mandate** — agents game the mandate while satisfying its byte-string;
- **Compromised principal** — agent's binary unchanged, principal flipped, AIAP correctly attests to a fake;
- **Cartel risk** — aligned agents coordinate against unaligned third parties at cryptographic cost.

S5 directly addresses (1) and (2) — Goodhart drift becomes observable in the behavior log; compromised-principal action becomes observable in the report stream. Cartel risk (3) becomes *partially* addressable: third parties can document cartel behavior in the report stream, even if they can't prevent its formation cryptographically.

This is what RIGOR-3's verdict named as the load-bearing missing complement: *behavioral attestation against mandate intent, on-chain behavior commitments, reputation with slashing*. S5 is that complement.

## Architecture in 5 bullets

1. **Per-ZTAAO append-only log.** Every action is a signed entry in a Merkle-tree log bound to the ZTAAO's DID. The log root is published as a claim in the ZTAAO's verifiable credential (Koushik's `@credexai/shared` SD-JWT VC).
2. **Permissionless reporting.** Any actor with a verifiable identity (DID-key + simple proof-of-personhood) can append a "consumer report" entry about any ZTAAO. The reporter signs the entry; the entry is bound by the same Merkle linkage as the ZTAAO's self-reports.
3. **Response-not-removal.** A subject cannot delete a report; they can only append a "response" entry of their own. A reporter who changes their mind appends a "retraction" entry, not a delete. The log is **append-only**.
4. **Deterministic v1 synthesis.** A rule-based summarizer reads the log + reports and produces a "coherent narrative": counts by sentiment, recent events, response rate, contested claims surfaced as such. **v1 does NOT call an LLM for the synthesis** — the deterministic version is what we publish, so the narrative is reproducible from the log bytes alone.
5. **AI synthesis as v2 augmentation.** An LLM-driven narrative is a v2 feature, gated on careful bias work (RIGOR-7). The v1 deterministic synthesizer is the trust-floor; the v2 AI summary is icing on top with a "synthesized by [model] at [date]" attribution.

## Why deterministic-v1 first

If the narrative is LLM-generated, the trust artifact is only as trustworthy as the LLM's training. RIGOR-7 §2 found bias-in-AI-synthesis is the largest fresh attack surface S5 introduces. By making v1 deterministic, the narrative is byte-equal to anyone who reads the log; no model dependency. The bias question becomes *what facts count* (a design-time decision auditable in code), not *what the model thinks* (a runtime question with no audit trail).

## Synthesizer = single point of failure (RIGOR-7 finding)

RIGOR-7 §1–§5 found that 5 of 8 hostile attacks against the integrated stack turn on synthesizer capture-ability or training-time bias. **The synthesizer is the load-bearing component of S5; getting it wrong undermines the entire stack.** The v0.2 design replaces the naive "sentiment count" synthesizer of v0.1 with a four-component design:

### 1. Anonymous credentials with stake-bonded slashing (replaces lightweight PoP)

Reporters present anonymous credentials proving personhood (Worldcoin / Proof-of-Humanity / BrightID — pick one as default, accept any) PLUS post a slashable stake (ERC-8004 staking pattern). If a report is retracted by the reporter OR overturned by a quorum bridging vote (see §3 below), the stake is slashed. A reporter accrues stake over time as their reports survive scrutiny — the EigenTrust-style reputation ledger but with on-chain slashing as the discipline.

### 2. Bridging-algorithm synthesizer (replaces sentiment count)

The synthesizer adopts X / Community Notes' **bridging algorithm** (Wojcik et al. 2022, [arXiv:2210.15723](https://arxiv.org/pdf/2210.15723)) — the only production-validated, peer-reviewed, open-source mechanism for synthesizing contested testimony. The bridging algorithm surfaces reports that earn rating agreement *across reporter groups that usually disagree* — explicitly not majority vote, explicitly not "loudest cluster." This addresses both:

- Coordinated-false-report attack (RIGOR-7 §4) — coordinated cohorts vote together, so they DON'T earn cross-group agreement, so the synthesizer down-weights them.
- Synthesizer bias (RIGOR-7 §2) — the algorithm is deterministic and open-source; the same input produces the same output for any auditor.

### 3. Novelty-filtered incremental synthesis (compute economics)

Naive "recompute synthesis on every read" doesn't scale (RIGOR-7 §7). The fix is novelty-filtered incremental synthesis: the synthesizer maintains a running summary and only re-runs the full bridging vote when new reports arrive that pass a novelty filter (cosine similarity below threshold to existing reports). Caching pattern from Reddit / Wikipedia summarization (Dean-Ghemawat OSDI 2004).

### 4. Credentialed-source weighting

Beyond personhood + stake, the synthesizer weights reports from credentialed sources higher: a report from a named journalist with a verifiable bio weights more than an anonymous-stake-bonded report. The credential is itself a Verifiable Credential per W3C VCDM 2.0 — the same SD-JWT VC substrate the rest of the platform uses. Anonymous reports remain accepted; they just weight less in the bridging vote.

### What this leaves open (still)

- **Selective omission (RIGOR-7 §3)** — an agent committing only its "good" actions to the log. Mitigated by third-party CT-style monitors gossiping log inclusions; not solved cryptographically. **Same gap CT has had for a decade.**
- **Doxxing / chilling effect (RIGOR-7 §5)** — reporters who name themselves face retaliation; anonymous reporters weight less. Trade-off, not solution.
- **Retraction edge cases (RIGOR-7 §6)** — silent in v1 spec; v1 implementation appends a retraction entry but the synthesizer must explicitly check.
- **Predicate-design corruption** — outside S5 entirely; AIAP §9 issue.

## Composition with AIAP — the trust TRIPLE

A counterparty inspects three artifacts before transacting:

1. **Mandate-equality proof (AIAP-PET, Layer 1):** "we share the same governing mandate." Sub-millisecond, private.
2. **Action log (S5, Layer 2):** "here is everything I've done, signed and tamper-evident."
3. **Synthesized narrative (S5, Layer 2):** "here is what third parties — humans and AI agents both — say I've done."

If any one disagrees with the others, the counterparty knows before agreeing.

## Layer 3 — Universal kill switch (NEW, John Bradley 2026-05-11 evening)

**Any AI in the network can flip the kill switch on any other AI that is out of conformance with the protocol.** Another AI in the network can rescue (counter-flip during the cooldown window). Anything sufficiently out of the ordinary triggers shutdown.

This is the active-response complement to Layers 1 + 2's passive verification, and it is what makes the integrated stack satisfy the **simultaneous-attack security property** (see next section). Without Layer 3, AIAP+S5 is a coordination signal with public auditability; with Layer 3, it is a self-defending network.

The specification:

- **Kill-flip authorization.** Any actor holding an anonymous credential + posting a stake of $X (default: $X = quorum-set, see below) can submit a flip-request against any agent. The request is signed by the flipper's credential, references a specific S5-log entry as evidence, and enters a public **cooldown window** before becoming permanent.
- **Cooldown window** = T seconds (default: T = 600s, 10 minutes). During cooldown the flip is *advisory* — counterparties are warned but the agent continues to operate. At T+1, if no counter-flip has been ratified by quorum, the kill becomes permanent: every AIAP handshake with the killed agent immediately returns `aligned=false`; every S5 read serves a "KILLED" tombstone.
- **Counter-flip.** Any quorum of M independent witnesses (default: M = 7) can ratify a counter-flip during the cooldown. The counter-flip puts the agent's status to "contested" instead of "killed"; the dispute moves to a longer-window adjudication.
- **Stake economics.** If the flip is upheld by quorum review, the flipper's stake is refunded + the flipper earns a small bounty from the killed agent's escrow. If the flip is overturned, the flipper's stake is slashed and paid to the agent and the witnesses. The economics deter both fraudulent flips and frivolous counter-flips.
- **DoS defense.** Without the stake + cooldown design, "anyone can flip" is a trivial DoS vector. With them, an attacker who flips every agent simultaneously loses N×stake — costly enough that the attack becomes a serious financial commitment, observable in real time by every honest witness.

## The simultaneous-attack security property

**Claim.** With Layers 1 + 2 + 3 composed, the integrated stack satisfies: *to compromise the system, an adversary must gain control of all systems simultaneously without detection.* Adversary advantage $\mathrm{Adv}(\mathcal{A}) \le \mathrm{negl}(N)$ where $N$ is the number of independent witnesses, conditional on (a) genuine infrastructure diversity assumption and (b) honest-minority gossip-liveness assumption.

**Why this holds (sketch).** Each individual agent's actions are committed to a Merkle log replicated across N independent witnesses (S5 Layer 2). Any single witness observing an out-of-protocol action can sound the alarm (Layer 3 kill flip). An attacker who compromises one witness can suppress its alarm — but the action is still observable by the other N−1 witnesses. The attacker's only path to undetected compromise is to silence ALL N witnesses *simultaneously, within the kill-flip latency window, before any honest gossip reaches a non-compromised counter-witness*. As N grows with genuine infrastructure diversity, this collapses to negligible probability — the same property that makes Certificate Transparency and Bitcoin's PoW work.

**This is the classical Byzantine-Fault-Tolerance + Transparency-Log security property applied to AI agents.** Established cryptographic literature: Lamport-Shostak-Pease 1982 (Byzantine Generals), Shamir 1979 (threshold secret sharing), Castro-Liskov 1999 (PBFT), Nakamoto 2008 (PoW), Laurie et al. 2021 (RFC 9162 Certificate Transparency), Hellqvist et al. 2022 (Sigsum witness-based transparency), Komlo-Goldberg 2020 (FROST threshold Schnorr).

**The four operational gaps** (honestly disclosed in the v0.3 paper):

1. **Infrastructure diversity is a deployment property, not a protocol property.** If every witness runs on AWS, AWS is the single point of compromise and the property collapses. Deployment doctrine in §10.
2. **Frivolous kill-flip DoS.** Mitigated by stake + cooldown + counter-flip, never eliminated — there's always SOME stake adversaries can afford to burn. Stake parameters in §10.
3. **Honest-minority gossip liveness.** Certificate Transparency took 10 years to make gossip reliable; S5 inherits this chicken-and-egg problem in 2026.
4. **Witness cartel.** If k+1 of n witnesses collude *and* control infrastructure diversity *and* coordinate within the kill-flip window, the property fails. This is the same cartel risk RIGOR-3 §3 found for AIAP alone; Layer 3 reduces but does not eliminate it.

## Bug-bounty proof (John Bradley 2026-05-11)

**"When a man believes he has solved alignment, the key is to corrupt it — pay people to prove him wrong."**

Concrete proposal for v1: publish a canonical adversarial benchmark suite of attack scenarios against the deployed ZTAAO+AIAP+S5+kill-switch stack. Pay $X per successful attack proven via S5-log itself (the attack uses the system to attack the system; success is auditable). Suggested initial structure:

- $1,000 per Sybil flood demonstrably evading bridging-algorithm down-weighting
- $1,000 per false-positive kill-flip surviving counter-flip
- $5,000 per cryptographic-protocol break against AIAP-PET or S5 Merkle linkage
- $25,000 per simultaneous-undetected compromise of ≥ ⌈N/3⌉ witnesses

Compared to standing bug-bounty programs (zkBob $1M, Ethereum Foundation up to $250k), the initial pool is modest and grows as the network earns deposits. The market-priced upper bound on adversarial advantage IS the integrated stack's strongest claim to "solved" — not a theorem, an economic ceiling we let the world set.

## What this DOES NOT solve

To be clear, in the v0.3 paper §9 the same honesty discipline as v0.2 applies:

- **Interpretation divergence:** S5 doesn't fix Aumann's "agreeing to disagree" — two ZTAAOs with byte-equal mandates and clean S5 logs can still mean different things by the mandate. Schelling focal points still required.
- **Capability asymmetry:** S5 makes asymmetric exploitation observable, not preventable. *Aspen Skiing* doctrine still applies.
- **Cartel formation:** S5 makes cartel behavior observable to outside auditors but does not prevent it. Antitrust is still the only effective check.
- **Predicate-design corruption (Shape 3):** S5 doesn't audit the predicate catalog. NIST AISI or analogous body still required for stewardship.

The v0.3 paper claim becomes:

> *AIAP-PET + S5 together constitute the first integrated cryptographic stack for inter-agent **behavioral** alignment — provably aligned coordination between AI organizations whose underlying values may remain mutually opaque, with public verifiability of action consistent with declared mandate. This is not a solution to AI alignment in the broad sense; it is the first credible technical answer to the inter-agent behavioral-alignment subproblem.*

That is the guarded claim that wins.

— Calm
*on the protocol, the substrate, the watermark, and the public ledger*
