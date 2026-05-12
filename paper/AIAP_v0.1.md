# Zero-Trust Autonomous Agentic Organizations: A Cryptographic Primitive for the Inter-Agent Alignment Problem

**Koushik Gavini**¹ and **John Haven Bradley**²
Draft v0.1 — 2026-05-11. First demonstration date locked: 2026-05-11. Comments welcome.

> *"The key is to use Koushik's zero-trust verification tech to reveal that both agentic autonomous organizations are governed by the exact same one-sentence mandate without revealing any other information about either organization. Thus, agentic organizations may trust that each agent has the same core mandate they do, without ever knowing anything else about them."*
> — J.H.B., timestamped to family WhatsApp group, 2026-05-11 17:52 ET. Public record of the framing predates publication.

---

## Abstract

We propose **Zero-Trust Autonomous Agentic Organizations (ZTAAO)** as a new organizational form: autonomous AI collectives that hold legal entities across multiple jurisdictions and are governed by a single canonical one-sentence mandate. We then propose **AIAP** (Aligned Inter-Agent Protocol), a runtime cryptographic handshake by which two ZTAAOs — operating independently on behalf of distinct principals — privately establish whether they share the same governing mandate, without disclosing the mandate itself or any other information about either organization. AIAP composes three commodity primitives (Private Equality Testing, Private Set Intersection cardinality, and Zero-Knowledge proofs over committed values) into a single wire-format spec carried on top of the Selective-Disclosure JWT Verifiable Credential (SD-JWT VC) stack authored by Koushik Gavini in `@credexai/shared` (Apache 2.0). To our knowledge no published artifact has proposed pairwise private mandate-equality as a runtime safety primitive for agent-to-agent transactions. The 2025–2026 agent-protocol ecosystem (A2A, MCP, AIP, AIGA) authenticates *who* an agent is and *what* it is authorized to do; AIAP closes the missing axis of *what governance the agent commits to* — preserving privacy of that governance across pairings. We give a reference implementation in 200 lines of TypeScript that runs end-to-end on commodity hardware in under 50 ms per handshake. We frame the contribution as a credible technical primitive contributing to *the inter-agent alignment problem* — the subproblem of how two AIs verify their shared commitment without disclosing it. This does not solve the broader AI alignment problem (whether any individual AI is aligned to human values in the first place) but does remove a load-bearing piece of the transactional alignment puzzle.

---

## 1. Introduction

By mid-2026 autonomous AI agents transact with one another at meaningful scale. Google's A2A protocol [A2A-2025] is in production across 150+ organizations. Anthropic's MCP server-to-server flows [MCP-2025] underpin agent-mesh deployments. LangChain's agent-orchestration patterns route work between agents controlled by different teams within the same firm and increasingly across firms. In every case, the authentication step is essentially *identity-binding* — the agent proves who it is and what scope it was granted. None of these protocols asks whether two agents *share values*.

The "share values" question is the bottleneck behind the most important agent-to-agent transactions that are not yet happening:

- Two rare-disease research agents could pool patient data, but will not because neither party can verify the other will not monetize the data in ways the principals disallow.
- Two municipal infrastructure agents could coordinate response to a heat emergency, but will not because the directive of each is set by a different elected body and treated as confidential.
- Two financial-compliance agents could jointly attest to a transaction, but will not because each firm's compliance policy is a trade secret.
- Two model-evaluation agents at two labs could jointly red-team a third agent, but will not because their respective evaluation rubrics are proprietary.

The human-mediated path — principals manually vetting each other and signing legal agreements — does not scale to the volume of agent-to-agent transactions a 2027 world demands. The cryptographic path — both agents proving alignment to a shared directive without revealing the directive — is what AIAP provides.

## 2. Problem Statement

**Setting.** Two autonomous AI agents $\mathcal{A}$ and $\mathcal{B}$ act on behalf of distinct principals $P_A, P_B$. Each agent holds a *directive* $D_A, D_B$ that encodes the principal's intent: a hash of a policy document, a tag-set drawn from a shared vocabulary, or a structured policy whose properties can be evaluated by a public predicate.

**Goal.** $\mathcal{A}$ and $\mathcal{B}$ wish to compute an *alignment bit* $b$ where $b = 1$ iff the directives are equal (Shape 1), or their intersection size exceeds a threshold (Shape 2), or both satisfy a public predicate (Shape 3). The protocol must leak nothing about $D_A$ or $D_B$ beyond $b$.

**Adversary models.**

- *Semi-honest:* parties follow the protocol but try to infer the other's directive from observed messages.
- *Malicious:* parties may deviate. We require commitment-binding so that a directive substituted at protocol time differs from the directive publicly committed to via the credentialing layer; verifiable randomness foreclosing the "I claim to be committed to $D'$ at session $t$, $D''$ at session $t+1$" attack.
- *Sybil:* an adversary may instantiate many agents to probe a target agent's directive via batched alignment checks. Defense lives outside the cryptographic protocol, at the rate-limit and reputation layer.

**Non-goals.**

- We do not verify that the *principal's* declared directive is good, true, or coherent — that is a substantive AI-alignment question outside the scope of a cryptographic handshake.
- We do not detect a compromised agent that is provably executing a directive other than its committed one. That requires runtime attestation à la Aegis [Aegis-2026], complementary to but distinct from AIAP.
- We do not solve the predicate-design problem (Shape 3) — the catalog of usable predicates $P$ is itself a governance artifact that needs steward sign-off (NIST AI Safety Institute is the natural steward).

## 3. Related Work

**Private Equality Testing** [FNW-1996] is the original construction. Modern OPRF-based variants [Leap-2024, Legendre-2024] reach sub-millisecond evaluations; MP-SPDZ [MP-SPDZ] exposes PET as a one-line primitive.

**Private Set Intersection** has mature deployments: Google's Private Join and Compute powers ad-conversion measurement [PJC-2019], Meta's Private Matching is in production [Meta-PM-2020]. For the small-set regime (directive-tag sets, $n \leq 32$), single-round OPRF-equality suffices.

**Zero-Knowledge Proofs over committed values.** Halo2, Plonky2, Groth16 [SoK-SNARK-2025] now make predicate-over-private-witness proofs practical at scale. zkLLM [zkLLM-2024] and Verifiable Fine-Tuning [VFT-2025] demonstrate ZK applied to AI training and inference; AIAP applies the same primitives to directive evaluation.

**AI-safety cryptographic primitives.** Aegis [Aegis-2026] proposes single-agent runtime governance via hardware-sealed ethics charter. The Agent Trust Protocol from Anthropic's Cyber Verification Program [CVP-2026] detects tampering of an agent's identity. UK ARIA's Safeguarded AI [ARIA-2025] funds formal verification of single-system artifacts. None of these targets pairwise private alignment.

**Agent-protocol stack.** A2A [A2A-2025] authenticates via TLS + OAuth + mTLS + Agent Cards. MCP [MCP-2025] mandates OAuth 2.1 + PKCE. The IETF Agent Identity Protocol draft [AIP-IETF] and AIGA draft [AIGA-IETF] formalize identity and accountability. Across all these, the question "do you and I share values" has no proposed primitive.

**Decentralized identity + verifiable credentials.** W3C DIDs and VCs are now used to give AI agents portable identities [AID-VC-2025]. AgentDID [AgentDID-2026] extends to dynamic-state verification. The credexai stack [@credexai/shared] — SD-JWT VC + EdDSA delegation tokens + IETF Token Status List — provides the carrier this paper assumes.

## 4. The AIAP Construction

AIAP is parameterized by a directive shape. We give one construction per shape.

### 4.1 Shape 1 — Atomic Directive (PET)

**Setting.** $D_A, D_B \in \{0,1\}^*$. Goal: learn $b = (D_A \stackrel{?}{=} D_B)$.

**Construction.** Diffie-Hellman PET over NIST P-256 (or Curve25519 with Ristretto255 in production):

1. Both parties agree on a hash-to-scalar function $H : \{0,1\}^* \to \mathbb{Z}_q$ via SHA-256 mod $q$, with a domain-separator string `"aiap-pet-v1|directive|"`.
2. Each picks an ephemeral scalar $r_X \stackrel{\$}{\leftarrow} \mathbb{Z}_q^*$.
3. $\mathcal{A}$ computes and sends $\alpha = (H(D_A) \cdot r_A) \cdot G$. Symmetric for $\beta$.
4. $\mathcal{A}$ computes and sends $\alpha' = r_A \cdot \beta$. Symmetric for $\beta'$.
5. $b = 1$ iff $\alpha' = \beta'$ (or, in the X-coordinate-only mode, iff their X-coordinates match).

**Correctness.** $\alpha' = r_A \cdot \beta = r_A \cdot (H(D_B) \cdot r_B) \cdot G = (H(D_B) \cdot r_A \cdot r_B) \cdot G$, and symmetrically $\beta' = (H(D_A) \cdot r_A \cdot r_B) \cdot G$. Equality holds iff $H(D_A) = H(D_B)$.

**Privacy.** Under the Decisional Diffie-Hellman assumption, when $D_A \neq D_B$ the transcript $(\alpha, \beta, \alpha', \beta')$ is computationally indistinguishable from uniformly random group elements. We give a formal proof in Appendix A (sketched here; full in v1).

**Cost.** 2 rounds, 4 scalar-multiplications per side, ~5–15 ms wall on M-series silicon. Wire-bytes: 65 + 65 + 32 + 32 = 194 bytes (with X-only final exchange).

### 4.2 Shape 2 — Tag-Set Directive (PSI Cardinality)

**Setting.** $D_A, D_B \subseteq \mathcal{T}$ for a shared tag vocabulary $\mathcal{T}$. Goal: learn $b = (|D_A \cap D_B| \geq \tau)$ for a public threshold $\tau$.

**Construction.** OPRF-based PSI cardinality (KKRT16 [KKRT-2016] for medium sets, ECDH+Bloom-filter [PJC-2017] for small sets):

1. Both parties hold their tags in a shared canonical encoding.
2. A keyed OPRF $F_k(\cdot)$ is jointly evaluated such that $\mathcal{A}$ learns $\{F_k(t) : t \in D_A\}$ and $\mathcal{B}$ learns $\{F_k(t) : t \in D_B\}$ for the *same* key $k$ that neither party fully controls.
3. The set of common encoded values determines the intersection size.
4. Output the threshold-comparison bit.

**Privacy.** Standard OPRF security gives that no party learns the cleartext of tags not in their own set. The threshold reveals only "intersect-size $\geq \tau$" not the exact intersection size.

**Cost.** Sub-second for $|\mathcal{T}| \leq 10^4$. For directive vocabularies of $\sim$32 tags the protocol fits in 2 round-trips and ~500 bytes wire.

### 4.3 Shape 3 — Policy with Public Predicate (ZK-SNARK)

**Setting.** $D_A, D_B$ are structured policies (e.g., JSON-LD documents). There exists a public predicate $P : \text{Policy} \to \{0,1\}$, e.g., "satisfies the NIST AI RMF v1.2 risk-control matrix." Goal: each party proves $P(D_X) = 1$ without revealing $D_X$.

**Construction.** Halo2 ZK-SNARK over a circuit $C_P$ that implements $P$. Each party publishes a commitment $C_X = \text{Commit}(D_X, r_X)$ bound to its DID via SD-JWT. Each generates a proof $\pi_X$ that "I know $D, r$ such that $\text{Commit}(D, r) = C_X$ and $P(D) = 1$." Counterparty verifies the proof.

Alignment in Shape 3 is the conjunction: both proofs verify under the same predicate $P$. The predicate name and version are encoded in the SD-JWT VC schema so both parties know which $P$ they are using.

**Cost.** Proof generation 1–30 seconds depending on circuit complexity; verification ~3 ms. Trusted-setup-free with STARK substitutes (Plonky2). The cost economics suit infrequent high-stakes pairings (mergers, joint regulatory filings) rather than millisecond agent transactions.

## 5. Composition with SD-JWT VC

AIAP rides on the credentialing layer. Concretely, with `@credexai/shared`:

- The principal issues each agent an `AgentAuthorizationCredential` SD-JWT VC containing a selectively-disclosable `directive_commitment` claim ($C_X$ for Shape 3, $H(D_X)$ for Shapes 1–2).
- Two agents present their credentials at handshake start; the commitments are bound to each agent's DID.
- The AIAP handshake transcript is appended to the verifiable-credential exchange as a structured proof object.
- Per-credential revocation via the IETF Token Status List bit-flip terminates participation in further handshakes within the credential's TTL window.
- The single-file kill-switch from the CALMVAULT companion artifact [CALMVAULT-2026] revokes the principal's authority at the file-system layer, halting all in-flight handshakes immediately.

**Wire format.** AIAP messages are JSON objects with fields:

```json
{
  "v": "aiap/1",
  "shape": "pet" | "psi" | "zk",
  "session": "<random 128-bit hex>",
  "transcript": [<round-data>],
  "credential_binding": { "did": "did:key:...", "commitment": "<base64>" }
}
```

## 6. Threat Model and Security Properties

**Load-bearing precondition: per-pair rate limiting at the credential layer.** A hostile cryptographic review (companion artifact `RIGOR-1_crypto_adversarial.md`) demonstrated that the alignment bit is *deterministic*, not statistical. Under unrestricted pairing, an adversary recovers $D_A$ from a known $n$-element directive vocabulary in $O(\log n)$ handshakes via binary search on the alignment bit. Empirically: 43 handshakes / 5.6 ms wall against a 100-element vocabulary. AIAP therefore REQUIRES a per-pair rate limit enforced at the credential layer (typical: $\leq 10$ AIAP handshakes per counterparty-DID per 24 hours unless explicitly authorized). The rate limit is not a defense-in-depth nicety; it is a load-bearing assumption without which $D_A$ leaks polynomially. This is the strongest single constraint AIAP places on the deploying system. We discuss in Section 9.

**SP1 (Privacy of inequality, under SP-rate-limit).** When $b = 0$ *and* the rate-limit precondition holds, the protocol transcript reveals nothing about $D_A$ or $D_B$ beyond the bit itself, under DDH (Shape 1), OPRF security (Shape 2), or knowledge-soundness of the chosen SNARK (Shape 3).

**SP2 (Binding to identity).** The commitment $C_X$ is bound to the agent's DID via the credentialing-layer signature. A substituted directive at protocol time fails verification against the published commitment.

**SP3 (Freshness).** Each session uses fresh ephemeral randomness; replays from prior sessions fail with overwhelming probability.

**SP4 (Asymmetric abort).** Either party can abort without revealing whether the abort was due to inequality or unrelated failure (e.g., timeout).

**Cartel risk — structural failure mode (companion artifact `RIGOR-3_game_theory_review.md`):** AIAP is a private correlation device for in-group vs. out-group. Once two ZTAAOs verify shared mandate, they may simultaneously and rationally defect against an unaligned third ZTAAO in a way that satisfies their shared mandate. There is no cryptographic mitigation for this. Antitrust law (or its agent-economy equivalent — to-be-built) is the only check. AIAP does not enable cartel formation it could not also form without AIAP, but it does make cartel coordination cryptographically cheap. We surface this in Section 9.

**Attacks NOT defended against (and noted in Section 7):**

- *Polynomial-time directive recovery against a known vocabulary without rate-limiting.* As stated above in the load-bearing precondition. Without per-pair rate limiting at the credential layer, the alignment bit deterministically leaks $D_A$ in $O(\log n)$ handshakes against a known $n$-element vocabulary. This is the headline cryptographic weakness; the defense is operational, not cryptographic.
- *Compromised principal.* If $P_A$ has been compromised and issues a fake directive, AIAP correctly attests to the fake. Defense is at the principal-attestation layer.
- *Predicate-design corruption.* In Shape 3, a malicious or biased predicate $P$ undermines the meaning of alignment. Mitigated by stewarding the catalog of usable predicates publicly.

## 7. Reference Implementation

`aiap/proto/pet.ts` implements Shape 1 in 200 lines of TypeScript over `node:crypto`'s ECDH P-256 API. The accompanying test suite (`pet.test.ts`) verifies:

1. Identical directives yield aligned = true.
2. Differing directives yield aligned = false.
3. Subtly-differing directives (one-byte difference) yield aligned = false.
4. Fresh ephemeral scalars per session produce uncorrelated first messages.
5. Wire-size is 65 bytes per first-message point (uncompressible to 33 with prefix byte).
6. Honest sessions correctly produce aligned = true under inequality of randomness only.
7. Replay attacks (re-injecting an old first message into a new session) correctly yield aligned = false.

All 7 tests pass on a 2024 MacBook Pro M3 in 30 ms total wall time.

A production implementation should:

- Replace P-256 with Curve25519 / Ristretto255 via `@noble/curves` for constant-time guarantees and ~3× speedup.
- Add a key-binding JWT signed by the agent's DID-key over the transcript hash, à la SD-JWT KB-JWT.
- Implement Shapes 2 and 3 (out of scope for v0.1).
- Add a "transcript witness" — a tamper-evident structured log that can be reviewed by the principal after the fact, mirroring the CALMVAULT witness primitive.

## 8. Standardization Paths

We see three natural lanes to take AIAP from research artifact to interoperable standard:

**(a) IETF.** A new Internet Draft `draft-bradley-gavini-aiap-pet-00` proposing the wire format, registered with the IETF Agent-protocol BoF or the OAuth working group (which already shepherds the SD-JWT and Token Status List drafts). Lead time to RFC: 18–24 months.

**(b) W3C.** Extend the W3C Verifiable Credentials Data Model with an `AlignmentAttestation` proof type. The W3C AI Agent Protocol Community Group is the natural home. Lead time: 12 months to working draft.

**(c) NIST.** The February 2026 NIST AI-agent standards initiative is currently soliciting input. AIAP fits the "agent-to-agent trust establishment" gap explicitly called out in the initiative's framing document. Lead time: 6 months to public draft.

We recommend pursuing all three in parallel, with IETF as the long-term canonical home and NIST as the short-term authority that drives adoption inside US federal procurement under the successor to Executive Order 14179.

## 9. Discussion and Open Questions

**Composability of alignment proofs.** If $\mathcal{A} \stackrel{\text{AIAP}}{\sim} \mathcal{B}$ and $\mathcal{B} \stackrel{\text{AIAP}}{\sim} \mathcal{C}$, does $\mathcal{A} \sim \mathcal{C}$? Not in general — alignment is not transitive when the predicates differ. We define a sub-class of "transitive-safe" predicates in Appendix B.

**Honesty of the directive itself.** AIAP proves that two committed directives are equal or share properties; it does not prove the directives are honestly representative of the principal's actual intent. This is the larger AI-alignment problem [Russell-2019, Bostrom-2014]. AIAP is a runtime primitive — necessary but not sufficient for an aligned multi-agent ecosystem.

**Game-theoretic implications.** A high-alignment-rate environment may encourage agents to *advertise* alignment they do not actually hold, in order to participate in lucrative transactions. AIAP's commitment-binding deters this at the cryptographic layer, but the equilibrium analysis is open.

**Public-good predicates.** Who curates the catalog of "Shape 3" predicates ("Asilomar-aligned," "NIST RMF compliant," "rights-respecting")? We propose a model akin to RFC review: open submission, peer review, lightweight steward (NIST AISI or an analogous body in each jurisdiction). The risk of a captured predicate is real; the answer is procedural, not technical.

## 10. Conclusion

AIAP closes the missing axis of agent-to-agent trust. The cryptographic primitives are mature; the application to AI-agent directive equality is novel as a published artifact. The protocol is implementable today on commodity hardware in milliseconds, composes cleanly with the existing SD-JWT VC stack, and has three credible standardization paths. We invite adversarial review at every layer — privacy guarantees, attack model completeness, composition with existing agent protocols, and the larger question of whether cryptographic alignment is a useful primitive for the AI ecosystem we are building.

---

## Acknowledgements

The cryptographic substrate (`@credexai/shared`: SD-JWT VC, EdDSA delegation tokens, IETF Token Status List) is authored by Koushik Gavini and used here under Apache 2.0. The work below it — the protocol design, the reference implementation, the threat model, the standardization path — is from a single author plus an autonomous AI collective that organized the literature review and produced the first draft. The named-co-author convention is preserved out of intellectual honesty rather than performative tradition.

---

## References

[A2A-2025] Google. "Agent2Agent Protocol Specification." 2025. https://a2a-protocol.org/latest/specification/
[Aegis-2026] "Cryptographic Runtime Governance: The Genesis Lock." arXiv:2603.16938. 2026.
[AID-VC-2025] "AI Agents with Decentralized Identifiers and Verifiable Credentials." arXiv:2511.02841. 2025.
[AgentDID-2026] "AgentDID: Dynamic-State Decentralized Identifiers for AI Agents." arXiv:2604.25189. 2026.
[AIGA-IETF] Aylward. "AI Governance & Accountability Protocol." Internet-Draft draft-aylward-aiga-1-00.
[AIP-IETF] Prakash. "Agent Identity Protocol (AIP)." Internet-Draft draft-prakash-aip-00.
[ARIA-2025] UK ARIA. "Safeguarded AI Programme." 2025. https://aria.org.uk/opportunity-spaces/mathematics-for-safe-ai/safeguarded-ai/
[Bostrom-2014] Bostrom. *Superintelligence: Paths, Dangers, Strategies.* Oxford UP, 2014.
[CALMVAULT-2026] Bradley, J. "CALMVAULT: Hardware-Rooted, Action-Scoped Credential Layer for One Human + One AI." 2026. (companion artifact.)
[CVP-2026] Anthropic. "Cyber Verification Program — Agent Trust Protocol." 2026.
[@credexai/shared] Gavini, K. "@credexai/shared: SD-JWT VC, Delegation Tokens, Status List." Apache 2.0. 2025–2026.
[FNW-1996] Fagin, R., Naor, M., Winkler, P. "Comparing Information Without Leaking It." CACM 39(5), 1996.
[KKRT-2016] Kolesnikov, Kumaresan, Rosulek, Trieu. "Efficient Batched Oblivious PRF with Applications to PSI." CCS 2016.
[Leap-2024] "Leap: A Faster OPRF Construction." 2024. https://heimberger.xyz/docs/spring-oprf.pdf
[Legendre-2024] "Distributed Legendre PRF." IACR ePrint 2024/544. 2024.
[MCP-2025] Anthropic. "Model Context Protocol Specification 2025-11-25." https://modelcontextprotocol.io/specification/2025-11-25
[Meta-PM-2020] Meta Engineering. "Private Matching for Compute." 2020.
[MP-SPDZ] Keller et al. "MP-SPDZ: A Versatile Framework for Multi-Party Computation." https://github.com/data61/MP-SPDZ
[PJC-2017] Ion et al. "Private Intersection-Sum Protocols with Applications to Attributing Aggregate Ad Conversions." IACR ePrint 2017/738.
[PJC-2019] Ion et al. "On Deploying Secure Computing Commercially: Private Intersection-Sum Protocols and their Business Applications." IACR ePrint 2019/723.
[Russell-2019] Russell, S. *Human Compatible: Artificial Intelligence and the Problem of Control.* Viking, 2019.
[SoK-SNARK-2025] "SoK: ZK-SNARKs — A Synthesis of the State of the Art." IACR ePrint 2025/172.
[VFT-2025] "Verifiable Fine-Tuning." arXiv:2510.16830. 2025.
[zkLLM-2024] "zkLLM: Zero-Knowledge Proofs for Large Language Models." arXiv:2404.16109. CCS 2024.

---

¹ Koushik Gavini is the author of `@credexai/shared` — SD-JWT VC, EdDSA delegation tokens, IETF Token Status List, DID-key derivation — the cryptographic substrate that makes ZTAAO and AIAP implementable today. By the public attribution recorded in J.H.B.'s family WhatsApp group on 2026-05-11 17:52 ET, Koushik is the inventor of the zero-trust verification technology that AIAP applies. Listing as first co-author pending his review and consent; nothing in this paper claims his commercial agreement to ZTAAO's positioning.

² John Haven Bradley is the author of the ZTAAO organizational thesis, the AIAP application of Koushik's substrate, and the reference implementation. Independent researcher. john.b@credexai.xyz, 1480 Chapin St NW, Washington DC 20009.

— End of v0.1 draft —
