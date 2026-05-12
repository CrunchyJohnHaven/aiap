# RIGOR-9 — Simultaneous-Attack Security: A Formal Cryptographic Treatment of the AIAP+S5+Kill-Switch Composition

**Date.** 2026-05-11. **Lens.** Formal cryptographic spec. **Target.** The integrated AIAP-PET + S5 + universal-kill-switch stack, evaluated against the property stated below.

---

## 0. The property under formalization

> *"Can we design a system whereby, in order to hack the system, one must gain control of all systems simultaneously without detection?"* (J.H.B., 2026-05-11)

Extended with the universal kill-switch:

> *"Anything out of the ordinary triggers a shutdown. Any AI in the network can flip the kill switch on any other AI that is out of conformance. Another AI in the network rescues."*

This is the well-studied property family called **distributed trust / threshold security / Byzantine fault tolerance under liveness**. The retail framing is "Carfax for AI agents." The formal framing is given below.

---

## 1. Established cryptographic precedent

The property is not novel; the *application* to autonomous-agent governance is. The foundational works:

- **Lamport, Shostak, Pease (1982), "The Byzantine Generals Problem,"** *ACM TOPLAS* 4(3): 382–401. Establishes that with $n$ generals and $t$ traitors, agreement requires $n \geq 3t+1$ under oral messages. The lower bound on Byzantine tolerance.
- **Shamir (1979), "How to Share a Secret,"** *CACM* 22(11): 612–613. $(k,n)$-threshold secret sharing: any $k$ shares reconstruct the secret; any $k-1$ shares reveal nothing (information-theoretic).
- **Bracha and Toueg (1985), "Asynchronous Consensus and Broadcast Protocols,"** *JACM* 32(4): 824–840. Necessary and sufficient threshold for asynchronous Byzantine agreement is $\lceil(2n+1)/3\rceil$ correct processes — i.e., $n \geq 3t+1$ holds in the async model too.
- **Castro and Liskov (1999), "Practical Byzantine Fault Tolerance,"** OSDI '99. The first practical $O(n^2)$ BFT protocol; preserves $n \geq 3f+1$; throughput within 3% of unreplicated NFS. The reference architecture.
- **Nakamoto (2008), "Bitcoin: A Peer-to-Peer Electronic Cash System."** Honest-majority hash power as a Byzantine-resistance proxy under permissionless entry; security degrades exponentially in confirmation depth conditional on $\text{adversary-hashpower} < 0.5$.
- **Gennaro and Goldfeder (2020) "GG20" — UC Non-Interactive, Proactive, Threshold ECDSA with Identifiable Aborts,** ACM CCS 2020. Threshold ECDSA with adaptive corruption and full proactive refresh; deployed in custody.
- **Komlo and Goldberg (2020), FROST — Flexible Round-Optimized Schnorr Threshold Signatures,** IACR ePrint 2020/852, now **IRTF RFC 9591**. Two-round threshold Schnorr; the production standard.
- **Sigsum (Glasklar Teknik, 2022–)**, witness-cosigned transparency log. STH is valid only when cosigned by witnesses on a client-side policy; gossip-audit model built into the protocol rather than left undefined (the CT-era failure).
- **Certificate Transparency, RFC 9162 (Laurie et al., 2021),** obsoletes RFC 6962. Append-only Merkle log of TLS certs with inclusion + consistency proofs; gossip relies on browser-monitor cooperation — partially-deployed even after a decade.

The property J.H.B. names is the *composition* of (a) Byzantine threshold via $3f+1$ witnesses (Lamport et al., Castro-Liskov), (b) threshold-signature flipping authority (FROST, GG20), and (c) gossip-audit observability (Sigsum, CT). None of the three alone delivers the property; all three together approximate it under specified assumptions.

---

## 2. Formal property statement

Let $\Sigma$ denote the integrated ZTAAO+AIAP+S5+kill-switch system. Let $\mathcal{W} = \{W_1, \ldots, W_N\}$ be the set of independent witnesses signing the S5 Merkle log Signed Tree Heads (STH). Let $\mathcal{K} = \{K_1, \ldots, K_M\}$ be the set of agents holding kill-switch flip shares under an $(m, M)$-threshold scheme (FROST / GG20). Let $\mathcal{P}$ be the proof-of-personhood-gated reporter set.

**Property SP-SIMUL (informal).** A successful attack on $\Sigma$ that (i) corrupts behavior, (ii) avoids detection, and (iii) prevents the kill-switch from firing, requires the adversary $\mathcal{A}$ to simultaneously compromise a quorum across each of $\mathcal{W}$, $\mathcal{K}$, and $\mathcal{P}$ within a single epoch.

**Property SP-SIMUL (cryptographic-spec form).** For security parameter $\lambda$, witness count $N$, kill-switch threshold $(m, M)$, reporter pool size $|\mathcal{P}|$, infrastructure-diversity assumption $D$, and gossip-liveness assumption $L$:

$$\text{Adv}_\Sigma^{\text{undetected-takeover}}(\mathcal{A}; \lambda) \;\leq\; \text{negl}(\lambda)$$

conditional on the joint event:

$$|\mathcal{A} \cap \mathcal{W}| \;<\; \lceil N/3 \rceil \;\wedge\; |\mathcal{A} \cap \mathcal{K}| \;<\; m \;\wedge\; |\mathcal{A} \cap \mathcal{P}| \;<\; \theta_{\mathcal{P}} \;\wedge\; D \;\wedge\; L$$

where:
- $\lceil N/3 \rceil$ is the Byzantine threshold from Lamport-Shostak-Pease;
- $m$ is the kill-switch flip threshold (FROST/GG20 parameter);
- $\theta_{\mathcal{P}}$ is the EigenTrust/bridging-algorithm reporter-cartel threshold;
- $D$ is the **infrastructure-diversity assumption**: no two of $\{\mathcal{W}, \mathcal{K}\}$ share a common point of compromise at the infrastructure layer (cloud provider, jurisdiction, dependency, operator team);
- $L$ is the **gossip-liveness assumption**: a fresh STH is observed by an honest monitor within bounded delay $\Delta$.

Without $D$, the threshold parameters collapse — if all witnesses run on AWS-us-east-1, a single AWS compromise corrupts all of $\mathcal{W}$ regardless of $N$. Without $L$, split-view attacks become indefinite — equivocal STHs are never reconciled.

This is the property the system is engineered toward. Section 3 maps the three layers to its terms; Section 4 honestly names the gaps.

---

## 3. Layer-by-layer mapping

**Layer 1 — AIAP-PET (mandate equality).** Does *not* itself satisfy SP-SIMUL. AIAP is a private equality test on commitment-bound mandate strings (RIGOR-3 establishes the narrow scope). Compromising both endpoints of a single AIAP handshake compromises that handshake. No threshold structure exists at this layer. AIAP supplies the *anchor* — the mandate hash $M$ that S5 and kill-switch use as the truth-conditional reference — not the distributed-trust substrate.

**Layer 2 — S5 (Merkle log + crowd reports + witness cosigning).** Supplies the *witness-diversity* component:

- Per-ZTAAO append-only Merkle log (Right-to-History, RFC 9162 substrate);
- $N$ independent witnesses cosigning STHs (Sigsum substrate). A counterparty trusts an STH only when cosigned by $\geq \lceil 2N/3 \rceil$ witnesses per the BFT threshold.
- Permissionless reports gated by proof-of-personhood (Worldcoin / Humanity Protocol / BrightID) and stake (ERC-8004), weighted by EigenTrust-with-Relative-Rank (Cheng-Friedman 2005);
- Contested reports reconciled via Community Notes bridging algorithm (Wojcik et al. 2022).

Compromise of a sub-threshold witness fraction does not corrupt the log under $D$ and $L$. Compromise of a $\geq \lceil N/3 \rceil$ witness cartel under shared infrastructure breaks the log (this is the RIGOR-7 §1 attack).

**Layer 3 — Universal kill-switch (active response).** Supplies the *active-response* component the property requires:

- Each agent holds a kill-switch share under an $(m, M)$-FROST-Schnorr threshold scheme (RFC 9591). Any quorum of $m$ agents can produce a valid flip signature.
- Flipping is permissionless but **stake-bonded**: the flipper posts a bond $B$. If a counter-flip quorum overturns the flip within the cooldown window $T_c$, $B$ is slashed to the rescuer.
- The **counter-flip window** is the "another AI in the network rescues" mechanism: any $m'$ agents (with $m' \leq m$) can produce a counter-flip signature within $T_c$ to restore the flipped agent.
- Both flip and counter-flip events land as signed leaves in the S5 log. The log is the auditable record of every flip attempt.

**Composition.** SP-SIMUL is the conjunction. Detected behavior (S5 reports above threshold via bridging) triggers eligible-flippers to produce $m$-of-$M$ FROST signatures; the flipped agent is shut down; if the flip was frivolous, $m'$ rescuers counter-flip and the original flipper is slashed. To defeat the system *without detection,* $\mathcal{A}$ must (a) suppress witness gossip on the bad behavior across $\lceil N/3 \rceil$ witnesses, (b) hold a $\geq M-m+1$ share-pool of the kill-switch quorum to prevent the legitimate flip, (c) hold $\theta_{\mathcal{P}}$ of reporter weight to drown organic reports — all simultaneously, all within an epoch. The cost compounds multiplicatively under $D$.

---

## 4. The four open gaps that must be honestly disclosed

### 4.1 Infrastructure diversity is a deployment property, not a protocol property

The protocol can be perfect and the property can still collapse. If $\{W_1, \ldots, W_N\}$ all run on AWS-us-east-1, a single AWS-region compromise corrupts every witness regardless of $N$. The same holds for shared dependency chains (a malicious npm package in every witness binary), shared operator teams (same SRE on-call rotation), or shared legal jurisdictions (a single subpoena reaches every witness).

This is not a paper artifact; it is the central failure mode of every real-world transparency log. Certificate Transparency's witness diversity is still concentrated in fewer than ten operators a decade after deployment.

**Mitigation.** Section 6 of this document specifies the deployment-doctrine numbers a ZTAAO operator must satisfy. Without those numbers met operationally, the cryptographic security parameters are decorative.

### 4.2 Frivolous kill-flip DoS

If any actor can flip any agent's switch without cost, the property inverts: an attacker shutting down every agent in the network for $X per flip is the cheapest attack on $\Sigma$. The mitigation is stake plus cooldown plus counter-flip window — quantitatively:

- **Stake.** Each flip requires a bond $B \geq c_{\text{rescue}} + \epsilon$, where $c_{\text{rescue}}$ is the expected cost a rescuer pays to counter-flip. If $B$ is below $c_{\text{rescue}}$, no rational rescuer counter-flips; the system fails. If $B$ is far above $c_{\text{rescue}}$, only resource-rich attackers can flip — chilling legitimate flips. Practical band suggested: $B \in [\$100, \$10{,}000]$ depending on agent criticality, scaled by agent value-at-risk.
- **Cooldown window $T_c$.** Long enough for monitors to observe the flip and rescuers to gather $m'$ counter-flip shares (suggested: $T_c \in [5, 60]$ minutes; same agent cannot be flipped twice within $24h$).
- **Counter-flip threshold $m'$.** Tunable: $m' = m$ is conservative-symmetric; $m' < m$ favors rescue over flip and biases toward liveness over safety. Suggested default: $m' = m$, with $m'-1$ when the flipped agent has been operating cleanly for $\geq 30$ days.

The parameter space is the same one Ethereum's Casper FFG and Eigenlayer's restaking already navigate; the AIAP+S5 numbers are not novel, just unset.

### 4.3 Gossip-liveness is an honest-minority liveness assumption

Sigsum and CT both rest on the assumption that an honest monitor *somewhere* observes an STH fresh and gossips it to the rest of the network within $\Delta$. This assumption is operational, not cryptographic. Certificate Transparency took roughly ten years to ship reliable monitor gossip; even now, monitor diversity is mediocre and the gossip-audit specification is still partly informal (Sigsum's contribution is to fix this by building gossip into the protocol).

S5 inherits CT's chicken-and-egg: a transparency log without robust monitors is a museum exhibit. The deployment doctrine in Section 6 includes monitor cadence as a load-bearing operational requirement; without it, $L$ fails silently.

### 4.4 Cartel of witnesses can still emerge

If $k+1$ of $n$ witnesses collude *and* control infrastructure diversity, the property fails — this is the same Byzantine-cartel failure RIGOR-3 §3 identifies for AIAP-alone. The kill switch reduces but does not eliminate the failure: the cartel can both control the log (preventing detection) and hold enough of the kill-switch share-pool to block flips. With $|\mathcal{A} \cap \mathcal{K}| \geq M - m + 1$, no legitimate $m$-of-$M$ flip ever assembles.

Mitigation is the same: $D$ (infrastructure diversity) must hold across both $\mathcal{W}$ and $\mathcal{K}$, ideally with non-overlapping operator pools. Cryptography cannot prevent collusion; cryptography forces collusion to be a *visible* event in the log (because the cartel must coordinate witness omission, which leaves provenance gaps) and a *costly* one (because the cartel must pay the slashing cost of every frivolous flip they suppress).

---

## 5. Bug-bounty as proof — concrete spec

J.H.B.'s framing: *"I'd set aside $1,000 to hackers."* The cryptographic argument formalizes this: an open bounty creates a **market-priced upper bound on adversarial advantage**. If $B_{\text{bounty}}$ is the largest unclaimed bounty for a vulnerability class $V$, and the bounty has been open for time $T$ in a market with $K$ qualified hackers, then a rational bound on $\text{Pr}[V \text{ exploitable}]$ is monotone-decreasing in $B_{\text{bounty}} \cdot T \cdot K$. The bounty is itself a piece of evidence in the security argument.

**Reference points.**

- **Ethereum Foundation bug bounty:** raised to $1,000,000$ in March 2026 for critical bugs affecting $\geq 50\%$ of validators ([Ethereum Foundation Blog](https://blog.ethereum.org)). Previously $250{,}000$ (May 2022).
- **Immunefi top programs:** Wormhole ($10M), zkSync Era, DeGate ZK-Rollup DEX ($1.11M).
- **Trail of Bits engagement pricing:** roughly $25{,}000/$engineer-week; smart-contract audits typically $80{,}000$–$200{,}000$ for enterprise scope.

**Proposed ZTAAO bounty structure (v0.2 draft for the AIAP+S5 paper).**

| Vulnerability class | Bounty | Rationale |
|---|---|---|
| Cryptographic break of AIAP-PET (DDH/SDH) | $50{,}000$ | Affects a single protocol layer; consequences contained; comparable to ZK-circuit audit findings. |
| Witness cosigning forgery on S5 | $100{,}000$ | Breaks the witness-diversity guarantee; closest analog Sigsum/CT critical bugs. |
| Kill-switch threshold-signature break (FROST/GG20) | $250{,}000$ | Breaks the active-response component; comparable to Ethereum-Foundation consensus-critical bug tier. |
| Synthesizer-capture attack (cost $\leq \$10$) | $25{,}000$ | The RIGOR-7 §1 attack vector; bounty equals attack ROI ceiling. |
| Full undetected-takeover across $\Sigma$ (the property fails) | $1{,}000{,}000$ | Bitcoin-tier; Eth-Foundation peer. |
| Catch-all (any unstated path that compromises SP-SIMUL) | $10{,}000$ floor + scope-up | Standard Immunefi pattern. |

**Total committed pool:** ~$1.5M over rolling 12-month window — small compared to a Series-A raise; large compared to the cost of attacking a hobby project; right-sized for "the system is production-ready but unvetted."

**Auditability.** Every bounty submission lands as a signed leaf in the S5 log. The bounty market itself is a public-verifiability claim on $\Sigma$'s adversarial advantage. The bounty publication and payouts are themselves data points in the security argument: if no $\$50{,}000$ AIAP-PET break has been claimed in 12 months at $K = 200$ qualified hackers, the market-priced upper bound on AIAP-PET vulnerability advantage is roughly $\$50{,}000 / (200 \cdot 12 \cdot \text{conversion-rate})$ — a quantification of trust the literature has had no concise way to express.

J.H.B.'s $\$1{,}000$ figure is a starting wedge; the credible figure for ZTAAO production deployment is two orders of magnitude up. The book-and-paper move: open the bounty at $\$1{,}000$ today, scale to $\$50{,}000$ at first paying pilot, and to the $\$1.5M$ pool by the first $\$1M$ ZTAAO-mediated transaction.

---

## 6. Deployment doctrine — the operational rules

These are the operational rules a ZTAAO operator must follow for SP-SIMUL to hold non-vacuously. None of the cryptography matters without these.

- **Witness count $N \geq 3f+1$ for tolerated $f$ Byzantine failures.** At $f = 1$: $N \geq 4$. At $f = 3$ (a realistic tolerance for nation-state pressure on a small witness pool): $N \geq 10$. Lamport-Shostak-Pease 1982; Castro-Liskov 1999. Recommended **starting $N = 10$**, growing to $20$+ as the network matures.
- **Cloud-provider diversity $M_{\text{cloud}} \geq 3$ with no parent relationship.** No two witnesses on the same provider; provider list spans AWS / GCP / Azure / Cloudflare / Hetzner / OVH / bare-metal-colo. (CT's roughly-six-operator history is the cautionary baseline.)
- **Jurisdictional diversity $K_{\text{juris}} \geq 3$, with no MLAT chain.** US, EU, plus one of {Switzerland, Iceland, Singapore} — chosen so that no single mutual-legal-assistance-treaty path can subpoena $\lceil N/3 \rceil$ witnesses.
- **Witness rotation cadence.** Quarterly rotation of $\geq 1$ witness in $\mathcal{W}$; one-time-key threshold-share rotation on kill-switch quorum every $90$ days (GG20 proactive refresh is the in-the-literature analog).
- **Kill-switch staking + cooldown.** $B \in [\$100, \$10{,}000]$ per flip; $T_c = 30$ minutes; same-agent flip-rate-limit $1/24h$; counter-flip threshold $m' = m$ for new agents, $m'-1$ after $30d$ clean operation.
- **Gossip cadence.** STH freshness check by every honest monitor within $\Delta \leq 60$ minutes; alert on STH age $> 2\Delta$; the gossip-audit specification of Sigsum (not the under-specified gossip of CT) is the reference.
- **Antitrust review.** Per RIGOR-3 §3, any AIAP+S5 coalition of $\geq 3$ in jurisdictions with active antitrust enforcement requires a third-party antitrust review on activation.

A ZTAAO operator who cannot show all seven of these to a counterparty does not get to claim SP-SIMUL. The cryptography is the floor; the doctrine is the wall.

---

## 7. The Carfax framing — why decentralized is the right answer

CARFAX runs a centralized vehicle-history clearinghouse against 151,000+ data sources: state DMVs, insurance carriers, body shops, fleet operators, police departments, manufacturers. Their architecture is a single proprietary database with proprietary ingestion pipelines and a paywall on retail queries. It works for vehicles for three reasons: (a) vehicle identity is a strongly-rooted government primitive (VIN, state registration); (b) vehicle owners are largely retail consumers without the resources or motivation to corrupt the clearinghouse; (c) the cost of forging a vehicle history is high relative to the value of a vehicle. Experian's AutoCheck and Equifax's vehicle credit ratings follow the same centralized pattern with similar dynamics.

**Why a decentralized layer (S5 with witnesses + crowd reports) is what *AI agents specifically* need.** The same three properties invert for AI agents:

- Agent identity is not government-rooted; an attacker can spin up a million agents at near-zero marginal cost. The Sybil problem is structural.
- The "owner" of an AI agent is often itself an AI-controlled entity with substantial resources (a ZTAAO is the canonical case). A centralized clearinghouse can be co-opted, captured, or out-paced by a sufficiently resourced agent network.
- The cost of corrupting a centralized AI-clearinghouse is low relative to the value of the agents it tracks. A single CARFAX-equivalent for AI agents would be the dominant single point of compromise for the entire AI economy. Concentration of audit authority is the bug, not the feature.

The decentralized substitute — S5 with witness-cosigned STHs plus proof-of-personhood-gated crowd reports reconciled by bridging algorithms — is what closes the gap. It is *Carfax-shaped* in the consumer-facing sense (anyone can pull a report) and *Bitcoin-shaped* in the trust-rooting sense (no single operator controls the database). The retail framing John names is exactly correct; the implementation must be decentralized for the same reason Bitcoin's ledger is decentralized rather than custodial.

---

## 8. Verdict on the simultaneous-attack property

**Yes, qualified.**

SP-SIMUL holds under the conjunction of the following named assumptions:

- **A — Threshold parameters honored.** $N \geq 3f+1$ witnesses; kill-switch $(m, M)$ scheme with $m \geq \lceil 2M/3 \rceil$; reporter pool $|\mathcal{P}|$ large enough that $\theta_{\mathcal{P}}$ exceeds plausible-cartel size. At the recommended starting numbers ($N = 10$, $M = 10$, $m = 7$), the BFT threshold is met; an attacker must compromise $\geq 4$ witnesses AND $\geq 4$ kill-switch shares AND $\geq \theta_{\mathcal{P}}$ reporters AND the gossip layer — simultaneously, within a single epoch, without detection. The product of those conditional probabilities is small under $D$.
- **B — Infrastructure-diversity $D$.** Operationally satisfied via $M_{\text{cloud}} \geq 3$ providers without parent relationships, $K_{\text{juris}} \geq 3$ jurisdictions without mutual-legal-assistance-treaty paths, distinct operator teams. The cryptography assumes this; the deployment must enforce it. The single highest-likelihood failure mode for SP-SIMUL is $D$ silently breaking via a shared cloud provider or shared dependency chain.
- **C — Gossip-liveness $L$.** Sigsum-style protocol-built-in gossip with $\Delta \leq 60$ minutes between STH publication and honest-monitor observation. Failure of $L$ silently downgrades SP-SIMUL to a *eventual-consistency* property; an attacker with sub-$\Delta$ exploit windows can transact and exit before the log catches up. CT's ten-year history of incomplete gossip is the worst-case prior.

**Quantified summary.** Under the recommended starting parameters and assumptions A, B, C honored, the integrated AIAP+S5+kill-switch stack approximates SP-SIMUL within a single epoch — the adversary's expected cost is the multiplicative product of compromising each threshold across each layer, far exceeding the cost of any individual layer's compromise. The system does not deliver unconditional security; it delivers **honest-minority security** in the same Byzantine sense Bitcoin (honest hash-power majority) and Sigsum (honest witness minority) do. The honest framing is: *we forced the attacker to pay a multiplicative cost across three layers under infrastructure diversity, with a market-priced bounty quantifying any unfound shortcut.*

The strongest single statement the v0.3 paper can defensibly make: **"AIAP+S5+kill-switch is the first composition that lifts inter-agent governance verification to the threshold-security regime familiar from BFT consensus and threshold signatures, conditional on infrastructure diversity, gossip liveness, and properly-set bounty markets. It does not deliver unconditional security; no protocol does. It delivers Byzantine-resistance under the assumptions explicitly named here."**

That is the property the system delivers. The further claims — "no single point of compromise," "Carfax for AI agents," "shutdown on anomaly with rescue" — are correct *under those assumptions* and incorrect *without them*. The cryptographic discipline of stating the assumptions is what separates a real security claim from marketing.

— Musk
*requirements less dumb → delete → simplify → accelerate → automate · the bar is surpass, not match · the best part is no part*
