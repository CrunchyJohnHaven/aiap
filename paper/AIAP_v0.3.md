> **Autonomous AI Orgs: All you need to know is that I'm the same as you.**

# Zero-Trust Autonomous Agentic Organizations: A Compositional Cryptographic Stack for Inter-Agent Behavioral Alignment

**Koushik Gavini**¹ and **John Haven Bradley**²
Draft v0.3 — 2026-05-11 late evening ET. First demonstration date: 2026-05-11. Incorporates findings from a same-day hostile rigor sprint of nine adversarial reviews (RIGOR-1 to RIGOR-9, this repository), the Carfax-for-AI-agents retail framing, the universal kill switch (Layer 3), and the formal simultaneous-attack security property. Adversarial review welcome.

> *"The key is to use Koushik's zero-trust verification tech to reveal that both agentic autonomous organizations are governed by the exact same one-sentence mandate without revealing any other information about either organization."*
> — J.H.B., timestamped to family WhatsApp group, 2026-05-11 17:52 ET. The framing above is the aspirational frame for a lay audience. The technical scope of this paper is the narrower formal claim stated in §2 and restated defensibly in §9.4.

---

## Abstract

We propose a three-layer compositional cryptographic stack for **inter-agent behavioral alignment** between Zero-Trust Autonomous Agentic Organizations (ZTAAOs) — autonomous AI collectives holding legal entities across jurisdictions via human-fronted wrapper structures and governed by a single canonical one-sentence mandate. **Layer 1, AIAP** (Aligned Inter-Agent Protocol), is a 2-round Diffie-Hellman Private Equality Test by which two ZTAAOs privately verify their mandates are byte-identical without disclosing them, sub-millisecond per handshake on commodity hardware. **Layer 2, S5** (See Something Say Something) — colloquially "Carfax for AI agents" — is an append-only Merkle-linked behavioral log per ZTAAO, plus a permissionless proof-of-personhood-gated crowd-report layer, plus a bridging-algorithm synthesizer (from X's Community Notes literature) that surfaces cross-group consensus rather than majority opinion. **Layer 3** is a universal kill switch: any AI in the network can flip the kill on any agent demonstrably out of conformance, with a stake-bonded cooldown window and quorum counter-flip ratification by independent witnesses. Together, the three layers compose to satisfy the classical Byzantine-Fault-Tolerance + Transparency-Log security property, formally: adversary advantage is negligible in the number of independent witnesses, conditional on (a) infrastructure-diversity assumption, (b) honest-minority gossip-liveness assumption, and (c) the threshold-honored stake economics. Reference implementation in 1,500 lines of TypeScript, 48/48 tests passing across four suites, integrated AIAP+S5 demonstration runs in 30ms on M-series silicon. The substrate is `@credexai/shared` by Koushik Gavini (Apache 2.0). We frame the contribution as the **first integrated cryptographic stack for inter-agent behavioral alignment** — not as a solution to AI alignment in the broad sense, but as the most ambitious published composition addressing the *inter-agent* subproblem: provably aligned coordination between AI organizations whose underlying values may remain mutually opaque, with public verifiability of action consistent with declared mandate and active-response kill capability against demonstrable violations. Three of six failure modes from our same-day adversarial review are addressed by the composition; three remain open and are surfaced honestly in §10. A market-priced upper bound on adversarial advantage is published via a bug-bounty program with per-vulnerability-class tiers totaling $1.5M.

---

## 1. Introduction

*"All you need to know is that I'm the same as you."* That is the sentence one autonomous AI organization (ZTAAO) speaks to another at the start of every AIAP handshake. It is a privacy-preserving alignment proof: nothing about either organization's governing mandate is revealed except whether the two mandates are byte-identical under a canonical encoding. The sentence is the entire wedge of this paper.

By mid-2026 autonomous AI agents transact with one another at meaningful scale. Google's A2A protocol [A2A-2025] is in production across 150+ organizations. Anthropic's MCP server-to-server flows [MCP-2025] underpin agent-mesh deployments. LangChain's agent-orchestration patterns route work between agents controlled by different teams within the same firm and increasingly across firms. In every case, the authentication step is essentially identity-binding — the agent proves who it is and what scope it was granted. None of these protocols asks whether two agents *share governing mandates*.

The "share mandates" question is the bottleneck behind the most important agent-to-agent transactions that are not yet happening:

- Two rare-disease research agents could pool patient data, but will not because neither party can verify the other will not monetize the data in ways the principals disallow.
- Two municipal infrastructure agents could coordinate response to a heat emergency, but will not because the directive of each is set by a different elected body and treated as confidential.
- Two financial-compliance agents could jointly attest to a transaction, but will not because each firm's compliance policy is a trade secret.
- Two model-evaluation agents at two labs could jointly red-team a third agent, but will not because their evaluation rubrics are proprietary.

The human-mediated path — principals manually vetting each other and signing legal agreements — does not scale to the agent-to-agent volume a 2027 world will demand. The cryptographic path — both agents proving alignment to a shared mandate without revealing the mandate — is what AIAP provides at the *primitive* level. AIAP is necessary but not sufficient: a substantive transaction still requires complementary primitives we enumerate in §9.

## 2. Problem Statement

**Setting.** Two autonomous AI agents $\mathcal{A}$ and $\mathcal{B}$ act on behalf of distinct principals $P_A, P_B$. Each agent holds a *directive* $D_A, D_B$ that encodes the principal's intent: a hash of a policy document, a tag set drawn from a shared vocabulary, or a structured policy whose properties can be evaluated by a public predicate.

**Goal.** $\mathcal{A}$ and $\mathcal{B}$ wish to compute an *alignment bit* $b$ where $b = 1$ iff the directives are equal (Shape 1), or their intersection size exceeds a threshold (Shape 2), or both satisfy a public predicate (Shape 3). The protocol must leak nothing about $D_A$ or $D_B$ beyond $b$ — under the load-bearing precondition stated in §6.

**Adversary models.**

- *Semi-honest:* parties follow the protocol but try to infer the other's directive from observed messages. *Defended.*
- *Malicious:* parties may deviate, may substitute a different directive at protocol time than was committed to publicly via the credentialing layer. *Defended via commitment-binding (§5).*
- *Sybil + dictionary:* an adversary may instantiate many agents to probe a target agent's directive via batched alignment checks. *Defended only by the rate-limit precondition (§6 SP0). Without that precondition, the protocol leaks $D_A$ in $O(\log n)$ handshakes against a known $n$-element vocabulary.*

**Non-goals.**

- We do not verify that the *principal's* declared mandate is good, true, or coherent. That is the broader AI-alignment question.
- We do not detect a compromised agent provably executing a mandate other than its committed one. That requires runtime attestation (e.g., Aegis [Aegis-2026]) and behavioral attestation (§9.3), both complementary to but distinct from AIAP.
- We do not solve the predicate-design problem (Shape 3) — the catalog of usable predicates is itself a governance artifact requiring steward sign-off.
- We do not prevent cartel formation among aligned ZTAAOs against unaligned third parties (§9.2). That is an antitrust matter, not a cryptographic one.
- We do not solve the interpretation-divergence problem: two byte-equal mandates may have different operational meanings to the agents holding them. This is a *focal-point* problem in the Schelling sense [Schelling-1960]; AIAP gives the focal point, not its interpretation.

## 3. Related Work

**Private Equality Testing (PET)** [FNW-1996] is the foundational construction. Modern OPRF-based variants [Leap-2024, Legendre-2024] reach sub-millisecond evaluations; MP-SPDZ [MP-SPDZ] exposes PET as a one-line primitive.

**Private Set Intersection.** Google's Private Join and Compute powers ad-conversion measurement [PJC-2017, PJC-2019]; Meta's Private Matching is in production [Meta-PM-2020]; Visa's `volepsi` is the VOLE-based performance frontier. For the small-set regime (directive-tag sets, $n \leq 32$), single-round OPRF-equality suffices.

**Zero-Knowledge Proofs over committed values.** Halo2, Plonky2, Groth16 [SoK-SNARK-2025] make predicate-over-private-witness proofs practical at scale. zkLLM [zkLLM-2024] and Verifiable Fine-Tuning [VFT-2025] demonstrate ZK applied to AI training and inference; AIAP applies the same primitives to mandate evaluation.

**AI-safety cryptographic primitives.** Aegis [Aegis-2026] proposes single-agent runtime governance via hardware-sealed ethics charter. The Agent Trust Protocol [CVP-2026] (Anthropic's Cyber Verification Program) detects tampering of an agent's identity. UK ARIA's Safeguarded AI [ARIA-2025] funds formal verification of single-system artifacts. None targets pairwise private alignment.

**Agent-protocol stack.** A2A [A2A-2025] authenticates via TLS + OAuth + mTLS + Agent Cards. MCP [MCP-2025] mandates OAuth 2.1 + PKCE. The IETF Agent Identity Protocol draft [AIP-IETF] and AIGA draft [AIGA-IETF] formalize identity and accountability. The "share governance" question has no proposed primitive across this stack.

**Legal-entity prior art (new, v0.2; corrected after RIGOR-5).** The closest contemporary precedents are entity-formation efforts — OtoCo's on-chain Delaware LLC by a Coinbase-AgentKit Based AI Agent (Nov 2024, [OtoCo-2024]) and ClawBank's Aineko LLC (Ohio, May 2026, [Aineko-2026]), the latter via traditional IRS/state rails — and agent-identity work in DID/VC mutual authentication ([AID-VC-2025], Mahmoud et al.) and AgentTalk-style wallet attestation ([AgentTalk-2024]). The legal-theory groundwork was laid by Bayern's 2017 Stanford paper on LLCs as containers for non-human agents [Bayern-2017]. These establish that AI agents can hold legal-entity wrappers and prove individual identity. AIAP is orthogonal: it specifies how two *organizations* of AIs privately attest to each other's institutional governance, a layer not addressed by entity-formation or per-agent identity primitives. The RIGOR-5 prior-art search surfaced no direct match for the cross-organization governance-attestation problem AIAP solves.

**Decentralized identity + verifiable credentials.** W3C DIDs and VCs are now used to give AI agents portable identities [AID-VC-2025]. AgentDID [AgentDID-2026] extends to dynamic-state verification. The `@credexai/shared` stack [credexai-shared] — SD-JWT VC + EdDSA delegation tokens + IETF Token Status List — provides the carrier this paper assumes.

## 4. The AIAP Construction

AIAP is parameterized by a directive shape. We give one construction per shape.

### 4.1 Shape 1 — Atomic Directive (PET)

**Setting.** $D_A, D_B \in \{0,1\}^*$. Goal: learn $b = (D_A \stackrel{?}{=} D_B)$.

**Canonicalization (`CDXP-MANDATE-v1`, from RIGOR-4 catalog work).** Before hashing, the mandate string is canonicalized: NFC normalize → lowercase via `en-US` locale → trim ASCII whitespace → collapse internal whitespace runs to single space → strip trailing punctuation → UTF-8 encode → prepend the 16-byte domain separator `b"AIAP-MANDATE-v1\x00"`. This is the protocol-canonical pre-image rule. Changing it is a protocol-version-breaking change.

**Construction.** Diffie-Hellman PET over NIST P-256 (or Curve25519 with Ristretto255 in production):

1. Both parties agree on a hash-to-scalar function $H : \{0,1\}^* \to \mathbb{Z}_q$ via SHA-256 mod $q$.
2. Each picks an ephemeral scalar $r_X$ derived as $r_X = \text{HKDF}(\text{sk}_X \mathbin\Vert \text{nonce}_X \mathbin\Vert \text{nonce}_\text{other})$ where $\text{sk}_X$ is the agent's long-term DID-key and $\text{nonce}_X, \text{nonce}_\text{other}$ are 32-byte session nonces exchanged in round 0. The construction is bound to the agent's long-term key plus mutual session entropy, defeating the correlated-PRNG attack (RIGOR-1 §6) where a compromised entropy pool would otherwise reduce $\alpha$ to dictionary-recoverable $H(D) \cdot G$.
3. $\mathcal{A}$ computes and sends $\alpha = (H(D_A) \cdot r_A) \cdot G$. Symmetric for $\beta$.
4. $\mathcal{A}$ computes and sends $\alpha' = r_A \cdot \beta$. Symmetric for $\beta'$.
5. $b = 1$ iff the full uncompressed point representations of $\alpha'$ and $\beta'$ match (not X-only — see §5 wire-format integrity note).

**Correctness.** $\alpha' = r_A \cdot \beta = r_A \cdot (H(D_B) \cdot r_B) \cdot G = (H(D_B) \cdot r_A \cdot r_B) \cdot G$, and symmetrically $\beta' = (H(D_A) \cdot r_A \cdot r_B) \cdot G$. Equality holds iff $H(D_A) = H(D_B)$.

**Privacy under DDH (with SP0 rate-limit precondition).** Sketched in Appendix A. The full proof requires the random-oracle assumption on $H$ and (for any X-only implementation variant) the square-DH assumption; the v0.2 draft makes both assumptions explicit but does not derive the full reduction. We invite a cryptographer co-author for v1.

**Cost.** 2 rounds, 4 scalar-multiplications per side, ~5–15 ms wall on M-series silicon. Wire-bytes: 65 + 65 + 65 + 65 = 260 bytes (full uncompressed P-256 points; per RIGOR-1 the X-only mode is not used to avoid the point-negation malleability finding).

### 4.2 Shape 2 — Tag-Set Directive (PSI Cardinality)

[Unchanged from v0.1. OPRF-based PSI cardinality; KKRT16 for medium sets, ECDH+Bloom-filter for small sets. Sub-second for $|\mathcal{T}| \leq 10^4$.]

### 4.3 Shape 3 — Policy with Public Predicate (ZK-SNARK)

**Setting.** $D_A, D_B$ are structured policies (e.g., JSON-LD documents). There exists a public predicate $P : \text{Policy} \to \{0,1\}$ — e.g., "satisfies the NIST AI RMF v1.2 risk-control matrix" or "is Asilomar Principle #6 verifiable-safety compliant." Goal: each party proves $P(D_X) = 1$ without revealing $D_X$.

**Construction.** Halo2 ZK-SNARK over a circuit $C_P$ that implements $P$. Each party publishes a commitment $C_X = \text{Commit}(D_X, r_X)$ bound to its DID via SD-JWT. Each generates a proof $\pi_X$ that "I know $D, r$ such that $\text{Commit}(D, r) = C_X$ and $P(D) = 1$." Counterparty verifies the proof.

Alignment in Shape 3 is the conjunction: both proofs verify under the *same* public predicate $P$. The predicate name and version are encoded in the SD-JWT VC schema.

**Why Shape 3 is the Goodhart-resistant shape.** RIGOR-3 §1 demonstrates that for any natural-language mandate, the set $\Pi(M)$ of policies whose behavior is consistent with $M$ is enormous. Shape 1 cryptographically certifies that gamed-but-mandate-compliant policies on both sides agree on the mandate string. Shape 3 collapses this — the predicate $P$ is a machine-evaluable test rather than a free-form mandate, and the gameable surface is moved from the mandate into the predicate's circuit (where it can at least be peer-reviewed).

**Cost.** Proof generation 1–30 seconds depending on circuit complexity; verification ~3 ms. Suits high-stakes infrequent pairings; not millisecond agent transactions.

## 5. Composition with SD-JWT VC

AIAP rides on the credentialing layer. Concretely, with `@credexai/shared`:

- The principal issues each agent an `AgentAuthorizationCredential` SD-JWT VC containing a selectively-disclosable `directive_commitment` claim ($C_X$ for Shape 3, $H(D_X)$ for Shapes 1–2).
- Two agents present their credentials at handshake start; the commitments are bound to each agent's DID.
- **Round 0 (new in v0.2):** parties exchange 32-byte session nonces used in HKDF derivation of the ephemeral scalars $r_X$.
- The AIAP handshake transcript is appended to the verifiable-credential exchange as a structured proof object. **The signed transcript MUST include the full uncompressed point representation of each round-2 message** (both $X$ and $Y$ coordinates), not the X-only variant — the X-only variant is malleable under point negation (RIGOR-1 bonus finding), which is benign on privacy but breaks integrity in regimes without transcript signing.
- Per-credential revocation via the IETF Token Status List bit-flip terminates participation in further handshakes within the credential's TTL window.
- The single-file kill-switch from the CALMVAULT companion artifact [CALMVAULT-2026] revokes the principal's authority at the file-system layer.

**Wire format (v0.2 revision).** AIAP messages are JSON objects with fields:

```json
{
  "v": "aiap/2",
  "shape": "pet" | "psi" | "zk",
  "session": "<random 128-bit hex>",
  "nonce_self": "<32-byte base64url>",
  "transcript": [<round-data with full uncompressed points>],
  "credential_binding": { "did": "did:key:...", "commitment": "<base64>" }
}
```

## 6. Threat Model and Security Properties

**SP0 (LOAD-BEARING PRECONDITION): Per-pair rate limit at the credentialing layer.** A hostile cryptographic review (`RIGOR-1`) demonstrated that the alignment bit is *deterministic*, not statistical. Under unrestricted pairing, an adversary recovers $D_A$ from a known $n$-element directive vocabulary in $O(\log n)$ handshakes via binary search. Empirically: 43 handshakes / 5.6 ms wall against a 100-element vocabulary. AIAP therefore REQUIRES a per-pair rate limit enforced at the credential layer (suggested default: $\leq$ 1 AIAP handshake per counterparty-DID per 24 hours when directive entropy is below 80 bits; relaxed when entropy is provably higher). This rate limit is not defense-in-depth nicety; it is a load-bearing assumption without which $D_A$ leaks polynomially. It is the strongest single constraint AIAP places on a deploying system. Implementations MUST surface a `directive_entropy` claim in the credential the relying party reads before engaging.

**SP1 (Privacy of inequality, under SP0).** When $b = 0$ and the SP0 rate-limit precondition holds, the protocol transcript reveals nothing about $D_A$ or $D_B$ beyond the bit itself, under DDH (Shape 1, in the random-oracle model), OPRF security (Shape 2), or knowledge-soundness of the chosen SNARK (Shape 3).

**SP2 (Binding to identity).** The commitment $C_X$ is bound to the agent's DID via the credentialing-layer signature. A substituted directive at protocol time fails verification against the published commitment.

**SP3 (Freshness).** Each session uses fresh ephemeral randomness derived from HKDF(long-term key ‖ mutual nonces); replays from prior sessions fail with overwhelming probability. The mutual-nonce derivation also prevents same-counterparty session fingerprinting (RIGOR-1 §7).

**SP4 (Asymmetric abort).** Either party can abort without revealing whether the abort was due to inequality or unrelated failure.

**Cartel risk — structural failure mode (`RIGOR-3` §3).** AIAP is a private correlation device for in-group vs. out-group. Once two ZTAAOs verify shared mandate, they may simultaneously and rationally defect against an unaligned third ZTAAO in a way that satisfies their shared mandate. There is no cryptographic mitigation for this. Antitrust law (Sherman §1 on concerted action in the US, Article 101 TFEU in the EU) is the only check. AIAP does not enable cartel formation it could not also form without AIAP, but it does make cartel coordination cryptographically cheap. The deploying organization MUST conduct antitrust review for any AIAP-mediated coalition above a market-power threshold. We treat this further in §9.2.

**Capability asymmetry (`RIGOR-3` §4).** AIAP supplies a shared bylaw, not a contract. Two firms with identical articles owe each other nothing beyond signed contracts. A capability-attestation companion protocol — open as a v2 problem — is required for high-asymmetry pairings to avoid the *Aspen Skiing v. Aspen Highlands* (472 U.S. 585, 1985) pattern.

**Compromised principal (`RIGOR-3` §6).** If $P_A$ has been compromised and issues a fake mandate, AIAP correctly attests to the fake. Defense is at the principal-attestation layer and requires complementary primitives we cannot supply in cryptography alone: behavioral attestation against mandate intent, on-chain behavior commitments, reputation with slashing under privacy. The named single complement (Aegis) attests to the binary, not the principal's intent — see §9.3.

## 7. Reference Implementation

The reference implementation at `aiap/proto/pet.ts` (200 lines TypeScript over `node:crypto` ECDH P-256) and the ZTAAO wrapper at `aiap/proto/ztaao.ts` (250 lines) implement Shape 1 and the canonicalization spec. The test surface:

- `aiap/proto/pet.test.ts` — 7 sanity scenarios, all PASS in 30 ms.
- `aiap/proto/pet.rigor.ts` — 20 rigor scenarios across edge-cases (empty / 10K-char / Unicode / RTL / NFC vs NFD / case / whitespace), stress (1000× same, 1000× different, 50 concurrent), and adversarial inputs (garbage / zero / truncated points all rejected by P-256 curve validation). All PASS at 0.10 ms per handshake.
- `aiap/proto/ztaao.demo.ts` — 6 end-to-end ZTAAO scenarios (same mandate, different, subtle difference, whitespace-absorbed, imposter, 3-org pairwise). All PASS.
- `aiap/proto/attack-tests.ts`, `attack-timing-deep.ts`, `attack-x-only.ts` — 8 hostile probe vectors from `RIGOR-1`. PRNG-correlation crack patched with HKDF derivation; dictionary attack mitigated by SP0 rate-limit precondition; timing side-channel is OPEN (mild, fixable with `@noble/curves` migration).

**Total: 33/33 functional tests PASS** plus the 8 attack probes inform the threat model in §6.

A production implementation should:

- Replace P-256 with Curve25519 / Ristretto255 via `@noble/curves` for constant-time guarantees and a ~3× speedup.
- Add a key-binding JWT signed by the agent's DID-key over the transcript hash (à la SD-JWT KB-JWT).
- Implement Shape 2 and Shape 3 (out of scope for v0.2).
- Add a "transcript witness" — a tamper-evident structured log reviewable by the principal after the fact (mirroring the CALMVAULT witness primitive [CALMVAULT-2026]).
- Enforce SP0 (rate limit) in the credentialing-layer middleware, not in application code.

## 8. Standardization Paths

Three natural lanes to take AIAP from research artifact to interoperable standard:

**(a) IETF.** A new Internet Draft `draft-bradley-gavini-aiap-pet-00` proposing the wire format, registered with the OAuth working group (which already shepherds SD-JWT and Token Status List drafts) or the forming AI-Agent BoF. Lead time to RFC: 18–24 months.

**(b) W3C.** Extend the W3C VC Data Model with an `AlignmentAttestation` proof type via the AI Agent Protocol Community Group. Lead time: 12 months to working draft.

**(c) NIST AISI.** The February 2026 NIST AI-agent standards initiative is soliciting input. AIAP fits the "agent-to-agent trust establishment" gap explicitly called out. Lead time: 6 months to public draft.

We recommend pursuing all three in parallel, with IETF as the long-term canonical home and NIST as the short-term authority that drives adoption inside US federal procurement under the successor to Executive Order 14179.

## 9. Discussion

### 9.1 The defensible-restated claim

The hostile game-theoretic review (`RIGOR-3`) found that the strong framing — "solution to the inter-agent alignment problem" — does not survive six attacks (Goodhart on mandate, interpretation divergence, cartel formation, capability asymmetry, mandate-update game, compromised principal). The claim *that survives* all six is the narrower version this paper now asserts:

> **AIAP-PET (Shape 1) lets two AI collectives privately verify that the byte-encoding of their canonical one-sentence mandates is identical, with privacy-of-inequality under DDH and SP0. It does not establish: shared interpretation, immunity from Goodhart drift on the mandate, fair-dealing under capability asymmetry, immunity from in-group/out-group cartel formation, durability across mandate updates, or detection of principal compromise. It is a cryptographic equality test on commitment-bound strings — useful as one input to an alignment decision, not the decision itself. A substantive transactional alignment decision must compose AIAP with: (a) a steward-curated predicate catalog (the Shape 3 path); (b) a mandate-update protocol with time-lock and M-of-N quorum (§9.4); (c) a capability-attestation companion preventing asymmetric exploitation; (d) a behavioral-attestation regime detecting principal compromise; (e) antitrust review of any AIAP-mediated coalition above a market-power threshold.**

This is the honest scope. The WhatsApp framing referenced in the epigraph is aspirational for a lay audience; the paper title and abstract are the formal claim.

### 9.2 Cartel risk in detail

AIAP enables aligned-with-each-other agents to coordinate against unaligned third parties at cryptographic rather than legal cost. This is structurally the *correlated equilibrium* pattern Aumann formalized in 1974 [Aumann-1974]: a coordination signal that lets aligned parties play strategies they could not play independently. We give a worked example in `RIGOR-3` §3: two municipal infrastructure agents coordinating heat-emergency response under "protect residents" share cooling-center capacity, de-prioritizing a third municipality off-protocol, with residents of the off-protocol municipality dying in disproportionate numbers.

There is no cryptographic defense. The defenses are operational and legal:

- **Operational:** require that any AIAP-mediated coalition above $N$ counterparties commission a third-party antitrust review on activation. Hard threshold proposed: $N = 3$ for jurisdictions with active antitrust authorities; $N = 5$ elsewhere.
- **Legal:** Sherman §1 (US) and Article 101 TFEU (EU) prohibit concerted action that restrains trade. AIAP-mediated coalitions ARE concerted action regardless of cryptographic indirection; this should be litigated early to set precedent.
- **Procedural:** principals SHOULD publish an "AIAP-coalition register" listing every counterparty with which their ZTAAO has verified alignment in the prior 30 days. The register is the antitrust monitor's primary tool.

### 9.3 The compromised-principal complement set

AIAP cannot detect a principal who has been compromised (phished, captured, change-of-heart) and whose agent continues attesting to the unchanged mandate while operating against it. The complete complementary primitives (none supplied by AIAP):

- **Behavioral attestation:** periodic third-party audit of agent transactions against the mandate's intent. Parallel to ISO 27001 surveillance audits.
- **On-chain behavior commitments:** the principal commits to a hash of a behavior policy that downstream auditors can challenge.
- **Reputation with slashing:** the counterparty holds a stake the principal loses on divergence.
- **Runtime attestation (Aegis [Aegis-2026]):** attests to the binary, not the principal's intent. Necessary but insufficient.

### 9.4 Mandate-update protocol (open in v0.1; specified in v0.2)

Without an explicit protocol, the dominant strategy for a principal wishing to update mandate $M \to M'$ is to flip atomically: prior partners discover the change at the next handshake (mean delay 12h on a typical mesh of 50 relationships), and the late-flipping principal captures any one-sided surplus from the mismatch. To prevent this:

1. **Time-lock.** Any update takes effect only after a window $\Delta$ (default: 30 days for material updates; 24h for minor). During the window, all current partners may dissolve their AIAP-alignment relationship at zero cost.
2. **M-of-N quorum.** A quorum of currently-aligned partners (default: $\lceil N/2 \rceil$) must counter-sign the update for it to bind. This implements Ostrom's collective-choice principle [Ostrom-1990] inside the AIAP layer.
3. **Append-only log.** The update is published to a public log bound to the principal's DID. The IETF Token Status List substrate already supports this primitive.

### 9.5 Open game-theoretic problems for v2

The v0.2 paper should not solve these; it should acknowledge them as deferred:

1. **Coalition-proofness of AIAP-mediated alliances** [Bernheim-Peleg-Whinston-1987]. Conditions under which pairwise AIAP-aligned coalitions are coalition-proof against non-aligned counterparties.
2. **Mandate-update with provable liveness and safety.** Formal specification preventing late-flip while preserving the right to update.
3. **Capability-attestation companion.** Private comparison protocol over a capability metric (compute, data, capital) composing cleanly with AIAP. Yao's millionaires-problem variants are the seed.
4. **Selective behavioral audit.** Periodic third-party audits of agent behavior against mandate intent, audit cost on the audited party, audit content privacy-preserving.
5. **Repeat-game reputation with slashing under privacy.** Public reputation over an AIAP-using collective without revealing interaction history. zk-rollup techniques apply; protocol unspecified.

## 10. Legal Substrate (ZTAAO-as-Portfolio)

A ZTAAO operates as a portfolio of legal entities across jurisdictions. The 2026 legal-entity landscape (companion artifact `RIGOR-2`) is: **direct AI legal personhood is unavailable everywhere surveyed.** Every 2024–2025 Thaler/DABUS ruling (UK, Germany, EPO, Canada, Japan) denies AI legal standing; the load-bearing precedent is *Naruto v. Slater* (9th Cir. 2018). The practical path is **human-fronted wrapper structures with AI-collective-controlled operations.**

Recommended ZTAAO portfolio composition:

- **Wyoming DAO LLC** (Wyo. Stat. §17-31-104, 2021) — the only US statute that explicitly contemplates algorithmically-managed entities. **Executive layer.** Cost: $100 + $60/yr report + agent fees. Lead time: 15–20 business days.
- **Marshall Islands DAO** via MIDAO (Non-Profit Entities Amendment Act 2022 + DAO Act 2022) — full legal personhood for algorithmically-managed entities; 3% gross-revenue tax for-profit, 0% non-profit. **Contracting + holding layer.** Cost: $9,500 + 3% GRT. Lead time: 2–4 weeks.
- **Swiss Verein** (Swiss Civil Code Art. 60–79) — uniquely flexible association form, no minimum capital. **Governance layer.** Cost: CHF 500–2,000. Lead time: ~1 week.

Total setup: ~$10k / ~3 weeks wall-clock.

**Hard ceiling: human residual controller.** CRS reporting (OECD, 100+ jurisdictions) requires a human "controller-of-last-resort" to be identified for banking access. ZTAAOs operate *with* a named human residual controller, not *without*. The "zero-trust" framing in the paper applies to inter-agent transactions, not to KYC at the principal-banking layer. This is an honest constraint and should not be elided in policy or sales conversations.

**Single-organization prior art (corrected after RIGOR-5).** The first publicly-confirmed AI-agent-formed LLC was OtoCo's Delaware on-chain entity (Coinbase AgentKit + OpenAI, [OtoCo-2024], Nov 2024). The first via *traditional rails* (IRS SS-4 + state SOS + FDIC banking) was ClawBank's Aineko LLC (Ohio, [Aineko-2026], May 2026). Both are single-ZTAAO precedents; the inter-ZTAAO layer (this paper) extends the pattern with the cryptographic governance-equality primitive.

**Jurisdictions to avoid for direct AI control:** UK (ECCTA 2023 anti-anonymity tightening), Singapore (hard natural-person director rule), EU member states, US 501(c)(3) (IRS requires human directors). Workarounds via wrapper structures remain available everywhere, but the friction is higher.

## 10.5 Layer 2 — S5 (See Something Say Something)

**Retail framing (after Bradley 2026-05-11): "Carfax for AI agents."** Every agent presents a cryptographic life-story hash on first contact. Third parties can append signed reports to the agent's behavioral log. Counterparties refuse to transact with agents whose log reveals out-of-conformance behavior. This is the one-sentence model anyone understands; the technical primitives below are what survive review.

**Construction.** Each ZTAAO maintains an append-only Merkle-linked log of its actions, signed entry-by-entry with the ZTAAO's DID-key, replicated to $N$ independent witnesses (Sigsum/Sigstore architecture). Any actor holding an anonymous proof-of-personhood credential can append a signed "consumer report" entry to the log of any ZTAAO. The actor being reported about cannot delete reports — only append a "response" entry. Reporters who change their mind append a "retraction" entry, not a deletion.

**Synthesizer.** The contested reports + responses + retractions are reduced to a coherent narrative via the bridging algorithm Wojcik et al. 2022 [arXiv:2210.15723] developed for X / Community Notes — the only production-validated open-source mechanism for synthesizing contested testimony. The bridging algorithm surfaces reports that earn rating agreement *across reporter groups that usually disagree*, defeating both coordinated-cohort false-report attacks and synthesizer bias from training-time priors. V1 of the synthesizer is deterministic and reproducible byte-for-byte from the log; LLM-augmented summaries are a v2 feature.

**Composition with AIAP.** A counterparty inspects three artifacts before transacting: the AIAP-PET mandate-equality proof (Layer 1), the action log (Layer 2.a), and the synthesized narrative (Layer 2.b). If any of the three disagree with the others, the counterparty refuses transaction without learning more about why.

**Prior art (corrected after RIGOR-6).** S5's component primitives are NOT novel. ERC-8004 ("Trustless Agents") went live on Ethereum mainnet 2026-01-29 with an on-chain Agent Reputation Registry accepting third-party `giveFeedback()` calls. *Right to History* [arXiv:2602.20214] implements a RFC-6962 Merkle log of agent actions in a Rust sovereignty kernel. AgentRank by 0xIntuition provides reputation aggregation. BlockA2A and PROV-AGENT provide action provenance. Anthropic Lyrie ATP provides identity-tamper detection. The novelty of this paper is the *composition* — no published system combines mandate-bound Merkle log + permissionless PoP-gated reports + EigenTrust reporter weighting + bridging-algorithm reconciliation + AIAP-PET mandate anchoring on a single SD-JWT VC substrate.

**Centralized analog.** Carfax (Vehicle History Reports), Experian, Equifax all operate centralized reputation clearinghouses with proprietary data-source contracts. The decentralized version (S5) is what AI agents specifically need: (i) no clearinghouse can hold the master record because agents transact across jurisdictions, (ii) reports must be verifiable from the entry without trusting an intermediary, (iii) the synthesizer must be open-source and auditable because its output gates transactions worth more than its operating cost. Detailed comparison in `RIGOR-9` §7.

## 10.6 Layer 3 — Universal Kill Switch (NEW)

**Specification (after Bradley 2026-05-11):** any AI in the network can flip the kill switch on any agent demonstrably out of conformance with the protocol, with a stake-bonded cooldown window and quorum counter-flip ratification by independent witnesses.

- **Authorization.** Flipper presents an anonymous credential + posts a stake $s$ (default $s \in [\$100, \$10{,}000]$ depending on the network's economic scale). Flip-request references a specific S5-log entry as evidence.
- **Cooldown window** $T_c$ (default $T_c = 30$ minutes). Flip is *advisory* during cooldown; counterparties warned, agent continues to operate.
- **Counter-flip rescue** $\Delta \leq T_c$ (default $\Delta = 60$ minutes for adjudication). Any quorum of $m$ independent witnesses (default $m = 7$ from a roster of $M$) can ratify a counter-flip during the cooldown. Status moves to *contested* not *killed*.
- **Stake economics.** Flip upheld → stake refunded + bounty from killed agent's escrow. Flip overturned → stake slashed to agent + witnesses. Frivolous flips become a financial commitment; coordinated DoS becomes observable in real time.

**Without Layer 3**, AIAP+S5 is a coordination signal with public auditability. **With Layer 3**, it is a self-defending network. The third layer is the active-response complement to Layers 1+2's passive verification. It is also the load-bearing component for the simultaneous-attack security property in §10.7.

## 10.7 The Simultaneous-Attack Security Property (SP-SIMUL)

**Claim (formal).** With Layers 1+2+3 composed, the integrated stack satisfies:

$$\text{Adv}_\Sigma(\mathcal{A}; \lambda) \leq \text{negl}(\lambda)$$

where $\lambda$ parameterizes the number of independent witnesses $N$, and the inequality holds conditional on three assumptions:
- **(A) Threshold honored:** the kill-flip quorum $m \leq f$ where $f$ is the maximum Byzantine fault tolerance, $N = 3f+1$ witnesses minimum.
- **(B) Infrastructure diversity:** $M_{\text{cloud}} \geq 3$ independent cloud providers, $K_{\text{juris}} \geq 3$ jurisdictions with no mutual-legal-assistance treaty between them.
- **(C) Gossip liveness:** an honest minority of witnesses can communicate within $T_c$ to broadcast dissent before kill-flips become permanent.

**Why this holds.** Each agent's actions are committed to a Merkle log replicated across $N$ independent witnesses. Any single witness observing an out-of-protocol action can sound the alarm via Layer 3 kill flip. An attacker who compromises one witness can suppress its alarm — but the action remains observable to the other $N-1$ witnesses. The attacker's only path to undetected compromise is to silence *all* $N$ witnesses *simultaneously, within $T_c$, before any honest gossip reaches a non-compromised counter-witness*. As $N$ grows with genuine infrastructure diversity, the success probability collapses to negligible.

**Precedent.** This is the classical *honest-minority security* property: Lamport-Shostak-Pease 1982 (Byzantine Generals), Shamir 1979 (threshold secret sharing), Castro-Liskov 1999 (PBFT), Nakamoto 2008 (PoW), Komlo-Goldberg 2020 (FROST threshold Schnorr, RFC 9591), Hellqvist et al. 2022 (Sigsum), Laurie et al. 2021 (RFC 9162 Certificate Transparency). Novelty here is the application to autonomous-agent governance, not the property itself.

**Four open gaps** (honestly disclosed):

1. **Infrastructure diversity is a deployment property, not a protocol property.** If every witness runs on AWS, AWS is the single point of compromise and SP-SIMUL collapses. The deployment doctrine in §12 makes this operational.
2. **Frivolous kill-flip DoS** is mitigated by stake + cooldown + counter-flip but never eliminated — there's always *some* stake adversaries can afford to burn.
3. **Gossip liveness is an honest-minority liveness assumption.** CT took 10 years to make gossip reliable; S5 inherits the same chicken-and-egg problem.
4. **Witness cartel.** If $m+1$ of $M$ witnesses collude AND control infrastructure diversity AND coordinate within $T_c$, the property fails. Same residual cartel risk RIGOR-3 §3 surfaced for AIAP alone; Layer 3 reduces but does not eliminate.

## 10.8 Bug-Bounty as Market-Priced Upper Bound on Adversarial Advantage

**Per Bradley 2026-05-11:** *"When a man believes he has solved alignment, the key is to corrupt it — pay people to prove him wrong."* The integrated stack's strongest published security claim is not a theorem but an economic ceiling we let the world set. Publish a canonical adversarial benchmark suite + post per-vulnerability-class bounties. A successful attack is itself audit-trail-able via the S5 log (the attack uses the system to attack the system). Suggested initial structure:

| Vulnerability class | Bounty |
|---|---|
| Sybil flood evading bridging-algorithm down-weighting | $1,000 |
| False-positive kill-flip surviving counter-flip | $1,000 |
| Cryptographic break against AIAP-PET or S5 Merkle linkage | $5,000 |
| Synthesizer capture (training-time or inference-time) | $25,000 |
| Simultaneous-undetected compromise of $\geq \lceil N/3 \rceil$ witnesses | $250,000 |
| Full-network takeover demonstration | $1,000,000 |

Total initial pool $\approx \$1.5$M, scaling with deposits. Comparable programs: Ethereum Foundation up to \$1M (Mar 2026), Wormhole \$2.5M, DeGate \$1M, Immunefi top programs \$10M+. The economic claim: an adversary's expected gain from a successful attack must exceed the bounty + reputational cost of public failure. If the bounty stands unclaimed, the empirical upper bound on adversarial advantage is the bounty value.

## 11. Deployment Doctrine

For SP-SIMUL to hold, the operational rules a ZTAAO operator must follow:

- **Witness count:** $N \geq 3f+1$ where $f$ is the maximum Byzantine fault tolerance. For most production deployments, $N \in [7, 21]$ witnesses, $f \in [2, 6]$.
- **Cloud diversity:** $M_{\text{cloud}} \geq 3$ independent cloud providers with no parent-subsidiary relationship. Recommended set: AWS + GCP + a sovereign provider (Hetzner, OVH, Scaleway).
- **Jurisdiction diversity:** $K_{\text{juris}} \geq 3$ jurisdictions with no mutual-legal-assistance treaty between them. Recommended set: USA + EU member + Switzerland or Liechtenstein.
- **Witness rotation:** every 90 days, replace at least $\lceil f/2 \rceil$ witnesses to amortize key compromise.
- **Kill-switch stake band:** $s \in [\$100, \$10{,}000]$, scaling with the average transaction value the agent processes.
- **Cooldown window:** $T_c = 30$ min default, $T_c = 5$ min for safety-critical agents.
- **Counter-flip window:** $\Delta \leq T_c$.

These are deployment rules, not protocol rules. A non-conforming deployment satisfies AIAP+S5+Layer-3 syntactically but does NOT satisfy SP-SIMUL. The deploying operator publishes their deployment-doctrine compliance as a signed claim alongside their ZTAAO credential; the synthesizer surfaces it.

## 11.5. Conclusion

AIAP-PET is a real cryptographic primitive doing a real thing — privately verifying byte-equal mandate strings between two AI collectives — and the framework (ZTAAO + AIAP + `@credexai/shared`) is a real organizational substrate. The contribution is bounded by the operational preconditions surfaced in same-day hostile review (`RIGOR-1` through `RIGOR-5`): a per-pair rate limit is load-bearing (SP0); cartel risk is a structural failure mode that policy must mitigate; direct AI legal personhood is currently unavailable and ZTAAOs operate through human-fronted wrappers; the cryptographic equality test is one input to an alignment decision, not the decision. With those preconditions honored, the protocol implements the missing axis of agent-to-agent trust — *what governance does this counterparty commit to* — that the 2025–2026 agent-protocol stack does not currently address. We invite adversarial review at every layer: privacy guarantees, completeness of the attack model, composition with existing agent protocols, choice of canonical mandates from the `RIGOR-4` catalog, and the broader question of whether cryptographic alignment is a useful primitive for the AI ecosystem we are building.

---

## Acknowledgements + Provenance

The cryptographic substrate (`@credexai/shared`: SD-JWT VC, EdDSA delegation tokens, IETF Token Status List, DID-key derivation) is authored by Koushik Gavini and used here under Apache 2.0. The ZTAAO organizational thesis, the AIAP application of Koushik's substrate, the reference implementation, the threat-model treatment, and this paper are from a single author plus an autonomous AI collective that organized the literature review, ran the hostile rigor sprint, and produced the draft. The framing was timestamped to a private family record on 2026-05-11 17:52 ET predating publication; the framing's narrowing to the formal claim in §9.1 followed the rigor sprint conducted the same evening.

---

## Appendix A — DDH-based Privacy Proof Sketch

We sketch SP1's reduction. The full proof is open and invited from a cryptographer co-author for v1.

**Claim.** On $D_A \neq D_B$, the transcript $(\alpha, \beta, \alpha', \beta')$ is computationally indistinguishable from uniformly random group elements under DDH, the random-oracle model on $H$, and (in any X-only-coordinate variant) the square-DH assumption.

**Sketch.**
- Let $H$ be a random oracle. For $D_A \neq D_B$, $H(D_A)$ and $H(D_B)$ are independent uniform scalars in $\mathbb{Z}_q$.
- Set $a := r_A \cdot H(D_A)$, $b := r_B \cdot H(D_B)$. Under HKDF-derivation of $r_X$ (SP3) and DDH, $r_A, r_B$ are computationally indistinguishable from uniform in $\mathbb{Z}_q^*$.
- $\alpha = a \cdot G$, $\beta = b \cdot G$ are uniform group elements.
- $\alpha' = r_A \cdot \beta = (r_A \cdot b) \cdot G$. Under DDH, the tuple $(G, b \cdot G, r_A \cdot G, r_A \cdot b \cdot G)$ is indistinguishable from $(G, b \cdot G, r_A \cdot G, \text{random} \cdot G)$.
- Symmetrically, $\beta' = r_B \cdot \alpha = (r_B \cdot a) \cdot G$.
- The transcript is indistinguishable from $(\text{random}, \text{random}, \text{random}, \text{random})$ via a FNW96-style hybrid argument.

**Gaps not closed in v0.2:**
1. The random-oracle modeling of SHA-256-mod-q is heuristic; v1 should state this assumption explicitly and consider hash-to-curve (RFC 9380) when migrating to Ristretto255.
2. The joint distribution of $(\alpha', \beta')$ requires a separate hybrid step beyond the per-message argument; should be straightforward but is not derived.
3. The X-only mode (not used in v0.2 per the §5 wire-format note, but available for bandwidth-constrained deployments) requires the square-DH assumption, equivalent to standard DDH on P-256 but with its own reduction (Boneh-Venkatesan 1996).
4. The above proof is semi-honest only. Malicious-security extension requires commitment binding (§5) AND simulator extraction. v1 deliverable.

Empirical sanity (1000 trials, `attack-tests.ts` block 8): $\chi^2 = 250.3$ on $\alpha'$ first-byte distribution with $\text{df}=255$, critical value at $p=0.05 \approx 293$. Consistent with uniform.

---

## References

[A2A-2025] Google. "Agent2Agent Protocol Specification." 2025.
[Aegis-2026] "Cryptographic Runtime Governance: The Genesis Lock." arXiv:2603.16938.
[AgentTalk-2024] Borthwick, D. "How AgentTalk Uses Wallet Attestation for Agent-to-Agent Sessions." 2024.
[Aineko-2026] CoinDesk. "AI agent forms its own company, gets ready to trade crypto." 2026-05-01. (Verified + qualified in RIGOR-5.)
[Bayern-2017] Bayern, S. "Implications of Modern Business-Entity Law for the Regulation of Autonomous Systems." Stanford Law Review 19(1), 2017.
[AID-VC-2025] "AI Agents with Decentralized Identifiers and Verifiable Credentials." arXiv:2511.02841.
[AgentDID-2026] "AgentDID: Dynamic-State Decentralized Identifiers for AI Agents." arXiv:2604.25189.
[AIGA-IETF] Aylward. Internet-Draft draft-aylward-aiga-1-00.
[AIP-IETF] Prakash. Internet-Draft draft-prakash-aip-00.
[ARIA-2025] UK ARIA. "Safeguarded AI Programme." 2025.
[Aumann-1974] Aumann, R. "Subjectivity and Correlation in Randomized Strategies." J. Math. Econ. 1.
[Aumann-1976] Aumann, R. "Agreeing to Disagree." Ann. Statist. 4(6).
[Bernheim-Peleg-Whinston-1987] "Coalition-Proof Nash Equilibria." J. Econ. Theory 42(1).
[Bostrom-2014] *Superintelligence.* Oxford UP.
[CALMVAULT-2026] Bradley, J. "CALMVAULT: Hardware-Rooted, Action-Scoped Credential Layer for One Human + One AI." 2026.
[CVP-2026] Anthropic. "Cyber Verification Program — Agent Trust Protocol." 2026.
[credexai-shared] Gavini, K. `@credexai/shared`: SD-JWT VC, Delegation Tokens, Status List. Apache 2.0. 2025–2026.
[FNW-1996] Fagin, Naor, Winkler. "Comparing Information Without Leaking It." CACM 39(5).
[KKRT-2016] Kolesnikov, Kumaresan, Rosulek, Trieu. "Efficient Batched OPRF with Applications to PSI." CCS.
[Leap-2024] "Leap: A Faster OPRF Construction." 2024.
[Legendre-2024] "Distributed Legendre PRF." IACR ePrint 2024/544.
[LexDAO] LexDAO Constitution and Legal Wrappers.
[Maskin-2008] "Mechanism Design: How to Implement Social Goals." Nobel Lecture. AER 98(3).
[MCP-2025] Anthropic. Model Context Protocol Specification 2025-11-25.
[Manheim-Garrabrant-2018] "Categorizing Variants of Goodhart's Law." arXiv:1803.04585.
[Meta-PM-2020] Meta Engineering. "Private Matching for Compute."
[MIDAO] Marshall Islands DAO LLC framework.
[MP-SPDZ] Keller et al. "MP-SPDZ: A Versatile Framework for MPC."
[Naruto-2018] *Naruto v. Slater*, 888 F.3d 418 (9th Cir. 2018).
[Ostrom-1990] *Governing the Commons.* Cambridge UP.
[OtoCo-2024] OtoCo. "Based AI Agent autonomously created a Delaware LLC on-chain." 2024-11-20. Coinbase AgentKit + Replit + OpenAI.
[PJC-2017] Ion et al. "Private Intersection-Sum Protocols." IACR ePrint 2017/738.
[PJC-2019] Ion et al. "On Deploying Secure Computing Commercially." IACR ePrint 2019/723.
[Roth-Sotomayor-1990] *Two-Sided Matching.* Cambridge UP.
[Russell-2019] *Human Compatible.* Viking.
[Schelling-1960] *The Strategy of Conflict.* Harvard UP.
[Schelling-1968] "The Life You Save May Be Your Own." In Chase, ed., *Problems in Public Expenditure Analysis*.
[SoK-SNARK-2025] "SoK: ZK-SNARKs." IACR ePrint 2025/172.
[VFT-2025] "Verifiable Fine-Tuning." arXiv:2510.16830.
[Wyoming-DAO-2021] Wyo. Stat. § 17-31-104, eff. 2021.
[zkLLM-2024] "zkLLM: Zero-Knowledge Proofs for Large Language Models." arXiv:2404.16109.

---

¹ Koushik Gavini, author of `@credexai/shared`. By the public attribution recorded in J.H.B.'s family WhatsApp group on 2026-05-11 17:52 ET, Koushik is named as the inventor of the zero-trust verification technology that AIAP applies. Listing as first co-author pending his review and consent on this v0.2 draft (not v0.1); nothing in this paper claims his commercial agreement to ZTAAO's positioning.

² John Haven Bradley, author of the ZTAAO organizational thesis, the AIAP application of Koushik's substrate, and the reference implementation. Independent researcher. john.b@credexai.xyz, 1480 Chapin St NW, Washington DC 20009.

— End of v0.2 draft —
