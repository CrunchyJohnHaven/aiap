# RIGOR-6 — Transparency-Log Prior Art for S5 ("See Something, Say Something") Layer

**Author lens:** what is already published that S5+AIAP would inherit, what nobody has done, and one para to drop into the AIAP v0.3 Related Work.
**Date:** 2026-05-11.

S5 idea, restated for grounding: every agent action is committed to an append-only cryptographic log (Merkle / CT-style); third parties can append signed "consumer reports" about the agent; the agent cannot redact reports; an AI synthesizes contested reports into a coherent narrative; the layer composes with AIAP (Aligned Inter-Agent Protocol), where AIAP proves shared mandate and S5 proves behavior-consistent-with-mandate.

---

## 1. Certificate Transparency (RFC 6962 / RFC 9162) — the canonical Merkle log

**State of art.** Certificate Transparency is an append-only Merkle-tree log of TLS certificates, gossip-monitored via Signed Tree Heads. RFC 9162 obsoletes RFC 6962, replacing `MerkleTreeLeaf` with the more extensible `TransItem` structure ([RFC 9162](https://www.rfc-editor.org/rfc/rfc9162.html), [RFC 6962](https://www.rfc-editor.org/rfc/rfc6962.html), [research!rsc](https://research.swtch.com/tlog)). Google's [Trillian](https://transparency.dev/) generalizes the CT machinery to arbitrary leaf data via "personalities."

**What S5 inherits.** The entire Merkle-tree + STH + inclusion-proof + consistency-proof + gossip primitive. There is zero reason to invent new crypto here — `transparency.dev` ships it as a service, and `litetlog` ([FiloSottile](https://github.com/FiloSottile/litetlog)) ships it as a binary. The TransItem extensibility model is what lets S5 carry agent-action descriptions instead of certs.

**Gap S5 must fill.** CT entries are TLS certs with strict semantics. S5 entries are (a) agent-action descriptions emitted by the agent itself and (b) third-party "consumer report" testimony about agents. CT has no notion of a *second class* of entry written by a non-issuer (a watcher rather than a CA), and no notion of "this entry contests that entry." Also: CT has no synthesis layer — monitors are alarms, not narrators.

**Worked composition with AIAP.** Agent A operating under an AIAP-signed mandate `M` performs action `a_i`. A pre-action hook commits `commit(a_i, sig_A(a_i || M))` to a Trillian log running the S5 personality. AIAP gives `M`; CT gives the cryptographic substrate; S5 stitches them so any verifier can ask "did A's actions during interval `[t1,t2]` stay within mandate `M`?"

---

## 2. Sigstore / Rekor / Sigsum — supply-chain transparency

**State of art.** [Rekor](https://github.com/sigstore/rekor) is an append-only Merkle log of signed software-artifact metadata; [Sigstore](https://docs.sigstore.dev/logging/overview/) wraps it with Fulcio (short-lived signing certs) and Cosign (signing UX). [Sigsum](https://www.sigsum.org/getting-started/) is the minimalist cousin — logs `H(H(D))` checksums plus witness cosigning, designed for arbitrary signed-checksum applications. The public Rekor instance has indexed millions of build attestations since 2022.

**What S5 inherits.** Three things. (a) The "log of signed assertions about X" pattern, where X here would be agent actions or behavior reports, not artifacts. (b) The witness-cosigning model from Sigsum, which is the exact mechanism S5 needs so a malicious log operator cannot front-run a report by omitting it. (c) The Rekor inclusion-proof verification flow — clients verify `(STH, inclusion-proof)` pairs before trusting an entry.

**Gap S5 must fill.** Rekor entries are still issued by the *artifact owner* (a developer signing their own build). Sigstore has no model for "third-party submits a report about an artifact they did not build." S5 needs to extend the leaf schema so that a leaf can be either (i) the agent's own action attestation or (ii) a witness's report about an agent — and they must be cryptographically distinguishable, otherwise an agent could forge reports about itself.

**Worked composition with AIAP.** Agent A's actions land as Rekor-style `agent-action-attestation` leaves. A human or another agent observes A doing something concerning, signs a `consumer-report` leaf type bound to the SHA of the action it references, and submits it. Both leaves share the same Merkle root. AIAP mandate `M` is the hash referenced inside both leaves — that is the linkage that makes "behavior consistent with mandate" a verifiable predicate.

---

## 3. Solid / Mastodon federation / ENS / Verifiable Credentials — decentralized identity & reputation

**State of art.** [Solid](https://www.techtarget.com/whatis/feature/Tim-Berners-Lees-Solid-explained-What-you-need-to-know) gives users personal data pods they control. Mastodon's fediverse runs federated moderation through `#fediblock` and IFTAS-curated blocklists ([Carnegie](https://carnegieendowment.org/research/2025/03/fediverse-social-media-internet-defederation?lang=en)). ENS lets a single name (`timbl.eth`) span systems. [W3C VC Data Model 2.0](https://www.w3.org/TR/vc-data-model-2.0/) became a W3C Recommendation in May 2025. [arXiv 2511.02841](https://arxiv.org/abs/2511.02841) ("AI Agents with DIDs and Verifiable Credentials") combines agent DIDs with third-party-issued VCs to bootstrap inter-agent trust.

**What S5 inherits.** Identity layer: DID + VC 2.0 is the answer to "who signed this consumer report." Solid pods are the obvious storage layer for a reporter's off-chain attachments (screenshots, transcripts) that the log only stores by hash. Mastodon's defederation pattern is the empirical baseline for what happens when reputation becomes load-bearing — it works at the institution-of-instances level, fails as a flat consensus mechanism.

**Gap S5 must fill.** None of these — Solid, Mastodon, ENS, VC — has a global append-only log. Mastodon's reputation is gossipy and instance-local; Solid is private-by-default; VCs are point-to-point. S5's specific shape (global Merkle log of signed reports) is orthogonal to all of them, but uses their identity primitives.

**Worked composition with AIAP.** Reporter Bob holds a DID, has been issued a VC `human-verified-2026` by Proof-of-Humanity (see §6). Bob signs a consumer report `r` referencing agent A's action `a_i` and mandate `M`. The report's signature chain is `did:eth:bob → VC → r → leaf in S5 log`. AIAP verifiers can trace from a contested mandate-compliance claim back to Bob's verifiable humanness in one path.

---

## 4. Agent observability & RAG-grounded auditing — the closest published work

**State of art.** Four 2025–2026 arXiv papers are inside the S5 neighborhood:

- **[Right to History / PunkGo Kernel](https://arxiv.org/abs/2602.20214)** (Feb 2026) — defines the "Right to History" as the principle that individuals are entitled to a complete tamper-evident record of every AI-agent action on their hardware. RFC-6962 Merkle log + capability isolation + energy governance. Records **only agent's own actions; no third-party reports; no synthesis layer.**
- **[Omega / Trusted AI Agents in the Cloud](https://arxiv.org/html/2512.05951v1)** (Dec 2025) — per-action provenance tokens on a tamper-evident log inside Confidential VMs + Confidential GPUs. Logs are managed at VMPL-1; lower-privileged agents cannot write. **No external-party append; no synthesis layer.**
- **[Aegis / Cryptographic Runtime Governance](https://arxiv.org/abs/2603.16938)** (Mar 2026) — Immutable Logging Kernel (ILK), zk-verified ledger of all system decisions and ethics adjustments. Closed to the governed agent and its host. **External *audit* is supported; external *append* is not.**
- **[PROV-AGENT](https://arxiv.org/html/2508.02866v1)** (Aug 2025, ORNL) — extends W3C PROV ontology to capture agent prompts, responses, decisions. Data model only; no log + no third-party signal.
- **[BlockA2A](https://arxiv.org/abs/2508.01332)** (Aug 2025) — DIDs + blockchain-anchored ledger + smart-contract policy for A2A. Anchors agent-to-agent interaction data; reconciles inconsistencies via Merkle proofs. **Third-party report append is not in the spec.**
- **[Attestable Audits](https://arxiv.org/abs/2506.23706)** (ICML 2025) — TEE-attested AI safety benchmarks, model+benchmark sealed inside enclaves. Adjacent; not a behavior log at all.
- **[Transparency in Agentic AI Survey](https://engrxiv.org/preprint/view/6451)** (Feb 2026) — surveys the field; does not propose a unified S5-shape.

**What S5 inherits.** The *entire* per-action commit pattern from Right-to-History / Omega / Aegis. The lesson — already published 5+ times — that Merkle-anchoring agent actions is the obvious primitive. No need to argue for it.

**Gap S5 must fill.** Every paper in this cluster logs **the agent's own actions** and treats external parties as **read-only auditors**. None has a *second class* of leaf for permissionless third-party reports about agent behavior. None has an AI synthesis layer that resolves contested testimony. **This is the unclaimed seam.** Searching arXiv cs.AI through May 2026 for "agent transparency log" + "third party report" + "synthesis" returns zero hits with this exact composition.

**Worked composition with AIAP.** AIAP-signed mandate `M` is hashed into every Right-to-History leaf; that turns "did agent A respect its mandate?" into a verifiable query over the log. S5 adds the second leaf class (reporter testimony) that no current paper has.

---

## 5. Trust-and-safety industry analogues — Glassdoor / BBB / Yelp / Community Notes

**State of art.** Glassdoor screens and rejects ~10% of reviews via a human content-management team and admits identity is unverifiable ([Inc](https://www.inc.com/magazine/201412/zoe-henry/a-very-opaque-glassdoor.html)). BBB Scam Tracker is similar — crowd reports, central moderation, no crypto. Yelp/Amazon/TripAdvisor fight Sybil attacks via ML classifiers, with mixed success. **X's [Community Notes](https://academic.oup.com/pnasnexus/article/3/7/pgae217/7686087)** is the standout: a [matrix-factorization bridging algorithm](https://arxiv.org/pdf/2210.15723) that surfaces only notes rated helpful by raters who *usually disagree* — open source, retrained hourly. Research shows it produces higher trust than naive flags and matches professional fact-checker classification ([Wojcik et al. 2022](https://arxiv.org/pdf/2210.15723)).

**What S5 inherits.** Community Notes' bridging algorithm is the single best public artifact for "synthesize contested testimony." It is the answer to S5's sub-problem 7. Open-source code, peer-reviewed efficacy data, four years of adversarial battle-testing on X.

**Gap S5 must fill.** Glassdoor/BBB/Yelp have **no cryptographic ground truth** — the platform can silently delete a report. Community Notes operates on a centralized platform and ranks by helpfulness, not by truth-conditional consistency with a *mandate*. None of these aggregates reports about **autonomous-agent behavior** — the unit of reporting is a post or a business, not an agent's compliance with a signed mandate `M`. S5 is the first proposed system to point the bridging algorithm at autonomous-agent behavior reports rooted in a Merkle log.

**Worked composition with AIAP.** Reports about agent A get scored by a Community-Notes-style matrix-factorization model whose input axis is reporter agreement-history. Bridging-rated reports (those endorsed by reporters who disagree on other reports) are surfaced first; outliers are decayed. The AIAP mandate `M` becomes the structured anchor reports are evaluated against — making "is this report helpful?" a question with a mandate-grounded truth condition rather than pure popularity.

---

## 6. Sybil-attack defense for permissionless append

**State of art.** Three families dominate:

- **Proof-of-Personhood.** [Worldcoin's World ID](https://world.org/blog/world/proof-of-personhood-what-it-is-why-its-needed) uses iris-based orb verification. [Proof of Humanity](https://proofofhumanity.id/) uses social-graph vouching on Ethereum. [Humanity Protocol](https://coinmarketcap.com/cmc-ai/humanity-protocol/what-is/) uses palm-print + ZKPs. [Human Passport / Gitcoin Passport](https://human.tech/blog/human-passport-proof-of-personhood-and-sybil-resistance-for-web3) aggregates multiple PoPs into one stamp.
- **Trust-graph algorithms.** [EigenTrust](https://nlp.stanford.edu/pubs/eigentrust.pdf) (2003) and its successors propagate trust via the principal eigenvector of normalized local trust; PageRank-style with pre-trusted nodes. Cheng & Friedman (2005) ["Sybilproof reputation mechanisms"](https://dl.acm.org/doi/pdf/10.1145/1080192.1080202) proved hard limits — pure EigenTrust is *not* sybil-proof; Relative Rank variants are.
- **Stake + economic barriers.** Required token stake makes Sybil-multiplication linearly costly; reduces but doesn't eliminate.

[**ERC-8004 "Trustless Agents"**](https://eips.ethereum.org/EIPS/eip-8004) (live on Ethereum mainnet Jan 29 2026) is the most recent and most directly relevant. It defines on-chain Identity, Reputation, and Validation registries; the Reputation Registry exposes `giveFeedback(agent, value, tags, fileURI)`. **Critically, the spec explicitly disclaims Sybil resistance and pushes filtering off-chain** — "results without filtering by clientAddresses are subject to Sybil/spam attacks." [AgentRank from 0xIntuition](https://github.com/0xIntuition/agent-rank/blob/main/agentrank.md) builds on top: PageRank-style trust propagation + stake + bounded-amplification (Sybils cap at `(1-α)` of trust space).

**What S5 inherits.** All three families plug in. Practical recommendation: World ID or Human Passport stamp gates report submission; EigenTrust-with-Relative-Rank weights reports by reporter history; ERC-8004 contracts are the on-chain bonding layer.

**Gap S5 must fill.** ERC-8004 and AgentRank are about reputation of *agents*. S5 needs reputation of *reporters* — the dual problem. The literature (Worldcoin, PoH) handles "is this reporter human"; the literature (EigenTrust) handles "is this reporter historically reliable"; **but no published system combines (a) PoP humanness gate, (b) EigenTrust-weighted reliability, and (c) cryptographic ground truth on the reports themselves** in one stack. S5 is the first proposed composition.

**Worked composition with AIAP.** A consumer report `r` from Bob is admissible to the S5 log iff Bob carries a fresh PoP stamp (anti-Sybil) AND Bob's EigenTrust score over previously-correct reports exceeds threshold `θ`. AIAP mandate hash `M` is the truth-conditional anchor: a report is "correct" if its claim about A-violated-M is later upheld by witness consensus. This closes the loop.

---

## 7. AI synthesis of contested testimony

**State of art.** Two streams. **Argument mining** ([survey arXiv 2506.16383](https://arxiv.org/abs/2506.16383); [arXiv 2603.02858](https://arxiv.org/abs/2603.02858)) handles "extract argument structure from text," now LLM-driven. Multi-source RAG handles "synthesize across sources" but has documented failure modes on contradiction — models express unwarranted certainty under conflicting retrieval ([Stanford Legal RAG](https://dho.stanford.edu/wp-content/uploads/Legal_RAG_Hallucinations.pdf)). **Bridging algorithms** ([Community Notes / Birdwatch](https://arxiv.org/pdf/2210.15723)) handle "find consensus across rater factions" via matrix factorization. AllSides (1400 outlets, 33-33-33 left-center-right curation) is the human-curated analog but does no claim-level synthesis.

**What S5 inherits.** Community Notes' bridging math is the only production-validated, peer-reviewed, open-source primitive in this slot. LLM-as-judge argument-mining surveys give the rendering layer (turn structured agreement/disagreement into narrative prose).

**Gap S5 must fill.** No published work combines "contested testimony about an autonomous agent's behavior" + "bridging-algorithm reconciliation" + "LLM narrative synthesis." Closest is *legal RAG* over conflicting case law (Schwarcz / Stanford 2024), which addresses *contested knowledge bases* but not *contested testimony about a specific actor's conduct*.

**Worked composition with AIAP.** 100 reports about agent A's compliance with mandate `M` enter the log. Bridging algorithm scores each report against reporter-disagreement axes. An LLM ingests bridge-ranked reports plus the full M-relevant action slice, emits a structured narrative with explicit "consensus" / "minority" / "disputed" sections. The synthesis output is itself a signed leaf in the log; recursive scrutiny becomes possible.

---

## 8. Existing AI-agent-reputation projects 2024–2026

**State of art.** Discrimination of what is and is not S5-shaped:

- **[AgentBench](https://arxiv.org/abs/2308.03688), [AgentBoard](https://hkust-nlp.github.io/agentboard/), [MultiAgentBench](https://www.emergentmind.com/topics/multiagentbench)** — benchmarks, not reputation systems. Static eval, not continuous third-party reports.
- **[Anthropic's Cyber Verification Program / Lyrie's Agent Trust Protocol (ATP)](https://hackread.com/lyrie-ai-joins-first-batch-of-anthropics-cyber-verification-program/)** — published May 2026, slated for IETF submission. Five components: Identity, Scope, Attestation, Delegation, Revocation. Tamper-detection of *agent identity and instructions*, not behavior. No action log. No consumer reports. This is AIAP-adjacent, not S5.
- **[ERC-8004 Trustless Agents](https://eips.ethereum.org/EIPS/eip-8004)** — live on mainnet, the closest extant system. Has third-party feedback (`giveFeedback`), but: no AI synthesis, explicit punt on Sybil defense, no global Merkle-log anchoring of the feedback content (only on-chain hash), no narrative layer.
- **[AgentRank (0xIntuition)](https://github.com/0xIntuition/agent-rank/blob/main/agentrank.md)** — EigenTrust-style reputation for agents with endorsements, stakes, decay; disputes resolved by community vote, not AI synthesis.
- **[Vouched MCP-Identity (May 2025)](https://www.vouched.id/learn/blog/decentralized-identity-did-and-blockchain-a-future-vision-for-user-controlled-identity)** — DID for software agents. Identity layer only.

**What S5 inherits.** ERC-8004 is the on-chain rails. AgentRank is the trust-weighting math. ATP is the per-action attestation envelope.

**Gap S5 must fill.** None of the above has the synthesis layer. None has the bridging-algorithm reconciliation. None binds reports to an AIAP-style mandate hash as the truth-conditional anchor. The "AI narrates contested behavior reports" piece is unclaimed.

---

## Novelty verdict

**S5 alone** — append-only behavior log with third-party reports — is **not novel**: ERC-8004's Reputation Registry has shipped that, even if Sybil-deferred and synthesis-free.

**S5 + AIAP as an integrated stack** — Merkle log of agent actions, with permissionless PoP-gated EigenTrust-weighted third-party reports, anchored to AIAP mandate hashes, reconciled by a bridging algorithm, narrated by an LLM into a coherent behavior summary — is **novel as a published composition** as of May 2026. Each of the seven primitives is published and battle-tested; the composition is not. The narrowest claim to defend in print is "first system to compose mandate-bound Merkle action logs with bridging-algorithm-reconciled crowd reports for autonomous-agent governance." Broader claims (any of the seven primitives in isolation) will not survive prior-art scrutiny.

The strongest competitive papers to cite-and-distinguish in any AIAP+S5 publication, in order: (1) Right-to-History (Feb 2026) for the action-log primitive; (2) ERC-8004 (Jan 2026) for the reputation-registry primitive; (3) AgentRank for trust-graph math; (4) Community Notes/Birdwatch for the bridging-synthesis primitive; (5) ATP/Lyrie for the identity-attestation primitive that AIAP itself parallels.

---

## Recommended Related-Work paragraph for AIAP v0.3 (≈200 words)

> Append-only transparency logs for digital artifacts trace to RFC 6962 / RFC 9162 Certificate Transparency ([Laurie et al.](https://www.rfc-editor.org/rfc/rfc9162.html)) and Google's Trillian generalization; Sigstore's Rekor ([Newman et al.](https://github.com/sigstore/rekor)) and Sigsum ([Glasklar et al.](https://www.sigsum.org/getting-started/)) extended the pattern to software-supply-chain provenance. Recent work has lifted the primitive to AI agents: the Right-to-History sovereignty kernel ([arXiv 2602.20214](https://arxiv.org/abs/2602.20214)) commits each agent action to an RFC-6962 Merkle log; Omega ([arXiv 2512.05951](https://arxiv.org/html/2512.05951v1)) does so inside Confidential VMs; the Aegis architecture ([arXiv 2603.16938](https://arxiv.org/abs/2603.16938)) zk-anchors policy-enforcement decisions; BlockA2A ([arXiv 2508.01332](https://arxiv.org/abs/2508.01332)) anchors A2A interactions on-chain. On the reputation side, [ERC-8004](https://eips.ethereum.org/EIPS/eip-8004) (Ethereum mainnet, Jan 2026) introduces on-chain agent identity, reputation, and validation registries; AgentRank ([0xIntuition](https://github.com/0xIntuition/agent-rank)) layers EigenTrust-style propagation atop. None of these systems supports permissionless, Sybil-resistant, third-party behavior reports synthesized into a coherent narrative anchored to a cross-organizational mandate. Our contribution composes (i) the action-log primitive of Right-to-History, (ii) the reputation-registry pattern of ERC-8004, (iii) Worldcoin / Proof-of-Humanity-style proof-of-personhood gating, (iv) EigenTrust-with-Relative-Rank reporter weighting ([Cheng & Friedman 2005](https://dl.acm.org/doi/pdf/10.1145/1080192.1080202)), and (v) the bridging-algorithm reconciliation of X's Community Notes ([Wojcik et al. 2022](https://arxiv.org/pdf/2210.15723)) into a single layer that proves agent behavior consistent with an AIAP-signed mandate.
