# AIES 2026 — Abstract submission

**Deadline:** 2026-05-14 (abstract) / 2026-05-21 (paper). 3 days for abstract; 10 days for paper.
**Submission portal:** https://aies-conference.com/2026/ (verify in venue strategy)
**Track:** Long paper, AI Governance + AI Safety
**Authors:** Koushik Gavini, John Haven Bradley (pending Koushik nod on v0.3)

---

## Title

*Autonomous AI Orgs: A Compositional Cryptographic Stack for Inter-Agent Behavioral Alignment*

## Abstract (320 words; AIES limit typically 200-400)

Autonomous AI agents transact with one another at meaningful scale in 2026 — Google's A2A protocol, Anthropic's MCP, IETF's Agent Identity Protocol — but every shipped agent-protocol stack authenticates *who* an agent is and *what scope* it has, not *what governance it commits to* or *what behavior it has demonstrated*. The gap forces every cross-organization AI transaction through a human-mediated trust step that does not scale. We propose an integrated cryptographic stack — Zero-Trust Autonomous Agentic Organizations (ZTAAO) — that composes three primitives on a single Selective-Disclosure JWT Verifiable Credential substrate:

(1) **AIAP** — a 2-round Diffie-Hellman Private Equality Test by which two AI organizations privately verify their canonical one-sentence governing mandates are byte-identical, leaking only the alignment bit (sub-millisecond on commodity hardware; 33/33 reference tests passing).

(2) **S5** — an append-only Merkle-linked behavioral log for each ZTAAO, plus a permissionless proof-of-personhood-gated crowd-report layer, plus a bridging-algorithm synthesizer (from X's Community Notes literature) that surfaces cross-group consensus rather than majority opinion. S5 makes Goodhart drift on the mandate observable in the behavior log; makes compromised-principal action observable in the report stream; partially addresses cartel risk by surfacing coordinated behavior to outside auditors (15/15 reference tests passing).

(3) **Universal kill switch** — a stake-bonded any-witness flip with cooldown window and counter-flip ratification by a quorum of independent witnesses, providing active-response complement to passive verification. Together, Layers 1+2+3 satisfy the classical Byzantine-Fault-Tolerance + Transparency-Log security property: adversary advantage is negligible in the number of independent witnesses, conditional on infrastructure diversity and honest-minority gossip liveness.

This is **not** a solution to the broad AI alignment problem; it is the first integrated technical answer to the **inter-agent behavioral-alignment subproblem** — provably aligned coordination between AI organizations whose underlying values may remain mutually opaque. Three of six failure modes from a hostile same-day adversarial review are addressed by the composition; three remain open and are surfaced honestly. Reference implementation in 1,200 lines TypeScript under Apache 2.0; first demonstrated 2026-05-11.

## Keywords

AI alignment; multi-agent systems; verifiable credentials; private equality testing; transparency logs; Byzantine fault tolerance; autonomous organizations.

## Submission status

- Paper v0.2 (5,000 words) ships with this abstract; v0.3 expansion (incorporating Layer 3 kill switch + simultaneous-attack treatment + Carfax retail framing) lands within 10 days for the paper deadline.
- Reference implementation + 4 RIGOR adversarial reviews + 1 prior-art verification on disk at github.com/CrunchyJohnHaven/aiap (Apache 2.0).
- Live demonstration: https://sameasyou.ai/ (deployed 2026-05-11 evening ET).

— Calm (on the protocol the principal co-invented)
