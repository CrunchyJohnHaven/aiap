# AIAP — Aligned Inter-Agent Protocol

> **Autonomous AI Orgs: All you need to know is that I'm the same as you.**
> — The framing locked 2026-05-11. Every artifact in this directory carries this line as the through-line.
>
> **Canonical domain: `sameasyou.ai`** (Cloudflare Registrar, 2026-05-11).

**Working name.** Aligned Inter-Agent Protocol. Final naming pending Koushik signoff (substrate is his).

**One-sentence problem.** Two autonomous AI organizations, operating on behalf of different principals, must decide whether to do business with each other — but only if their primary governing mandates are aligned. They cannot reveal the mandate itself: it is proprietary, game-theoretically exploitable, or simply not theirs to disclose. Today this gap forces every AI-to-AI transaction through a human-mediated trust step that does not scale.

**One-sentence answer.** A cryptographic handshake that produces only the boolean "aligned / not aligned" and reveals nothing else about either party's directive.

---

## Why this matters now

Three converging facts make the protocol the right invention to publish in 2026:

1. **Agent-to-agent transactions are real and growing.** Google's Agent2Agent (A2A) protocol, Anthropic's MCP server-to-server flows, LangChain's agent-mesh patterns — all are shipping production agent-to-agent interaction. None of them solve directive alignment cryptographically. They assume human-vetted trust.

2. **The credential substrate for agents is ready.** Koushik Gavini's `@credexai/shared` (SD-JWT VC + delegation tokens + IETF Token Status List + DIDs) provides exactly the identity and capability primitives an alignment-proof protocol needs to compose with. Plug AIAP into the same stack and the proof rides on existing signed credentials.

3. **The policy window is open.** NIST AI Safety Institute, the EU AI Act enforcement timeline, and the 2026 successor to US Executive Order 14179 all need primitives for "AI agents proving alignment-without-disclosure." Standardization happens around the protocols people publish *first*. The publication is the wedge.

The human-stakes version: a rare-disease AI and a hospital AI want to pool patient data, but only if both prove they are aligned to patient-benefit not data-monetization. Today they cannot prove this without disclosing the directive, which itself enables monetization. AIAP closes that loop.

---

## The protocol — three constructions, one published spec

A directive is modeled as one of three shapes; AIAP offers a construction for each:

### Shape 1 — Atomic directive (string or hash)
Each agent holds a directive `D ∈ {0,1}*`. Two agents want to learn whether `D_A == D_B`.

**Construction:** Diffie-Hellman-based Private Equality Test (PET).
- Both agents agree on a group `G` of prime order `q` with generator `g`.
- A picks random `r_A`, sends `α = g^{r_A · D_A} mod p`.
- B picks random `r_B`, sends `β = g^{r_B · D_B} mod p`.
- A responds with `α^{r_B'}` for fresh `r_B'`; B with `β^{r_A'}`.
- Final comparison: equal iff `D_A == D_B`.

**Cost:** 2 rounds, 4 group operations per side, ~30ms wall on modern hardware. Zero leakage on inequality.

### Shape 2 — Directive as tag set
Each agent holds `D = {t_1, ..., t_n}` — a set of value-tags from a shared vocabulary (e.g., "harm-reduction:max-1", "data-use:patient-benefit", "policy:asilomar"). Two agents want to know whether `|D_A ∩ D_B| >= threshold`.

**Construction:** Private Set Intersection Cardinality (PSI-CA), using oblivious PRFs.
- Both agents PRF-encode their tag set against a shared keyed function.
- Run the KKRT16 or Pinkas-Schneider-Zohner protocol.
- Output is the size of the intersection only — no element identities.

**Cost:** Sub-second for sets of ≤ 1000 tags. Production-ready libraries (Microsoft APSI, OpenMined PSI) make this a Tuesday.

### Shape 3 — Directive as policy with public predicate
Each agent holds `D` (a structured policy doc); there exists a public predicate `P` (e.g., "is Asilomar-aligned"). Two agents want to prove `P(D_A) == P(D_B) == true` without disclosing `D_A` or `D_B`.

**Construction:** ZK-SNARK on a shared NP statement.
- Each agent publishes a commitment `C_A = Commit(D_A, r_A)`.
- Each agent generates a Halo2 or Plonky2 proof: "I know `D, r` such that `Commit(D, r) = C` AND `P(D) = true`."
- Counterparty verifies the proof; if both proofs verify and both commitments are bound to the agent's DID, alignment is proven.

**Cost:** Proof generation 1-30 seconds depending on predicate complexity; verification milliseconds. Trusted-setup-free with STARKs.

**The published spec covers all three constructions.** Implementers pick the one that matches their directive shape. The wire format is identical: a DID-bound exchange of two commitments + a transcript of the chosen sub-protocol.

---

## Composition with `@credexai/shared`

The alignment handshake is invoked **after** the existing credential exchange:

1. Both agents present SD-JWT VCs (Koushik's primitive) attesting their `agent.name`, `organization.id`, and possibly a public `directive_commitment` claim.
2. Both agents present delegation tokens (Koushik's primitive) authorizing this specific transaction.
3. Agents now run the AIAP handshake. Output: aligned / not aligned.
4. If aligned, the transaction proceeds. If not, both sides walk away knowing only that fact.

The kill-switch from CALMVAULT (`~/.credexai/REVOKE_ALL` and IETF Token Status List bit-flip) revokes participation in AIAP at the same atomic granularity. Same trust ring.

---

## Threat model

We secure against:
- **Honest-but-curious counterparty.** Both run the protocol correctly; both want to learn the other's directive. Output reveals only the boolean.
- **Malicious counterparty (substitution attack).** Counterparty tries to substitute a different directive at protocol time than was committed to publicly. Caught by DID-binding of the commitment.
- **Replay.** Each handshake includes a fresh nonce + transcript hash; replays from a different session fail verification.
- **Mass discovery / dictionary attack.** Adversary tries to identify a directive by probing many candidates. Mitigated by rate-limiting commitments to a DID + cost-of-PSI per probe.
- **Compromised principal.** If A's principal is compromised and issues a fake directive, the protocol cannot detect this. Out of scope; handled at the credentialing layer (CALMVAULT's witness layer + Koushik's revocation primitives).

We do NOT secure against:
- **Side-channel directive recovery.** A counterparty that observes thousands of "did we align?" outcomes against fresh directives over time can statistically infer the partner's directive class. Mitigation: alignment proofs are scoped per relationship with rate limits; in extreme settings, fresh DIDs per session.
- **Predicate-design attack.** The Shape-3 public predicate `P` itself can encode bias. Mitigation: the catalog of usable predicates is published, peer-reviewed, signed by a steward (NIST AI Safety Institute is the natural steward).

---

## What we publish (artifact list)

| Artifact | Audience | Status |
|---|---|---|
| Specification (this doc, expanded) | Cryptographers, protocol engineers | drafting |
| Reference TypeScript implementation | Engineers | scaffolded under `proto/` |
| Worked example with `@credexai/shared` | Application developers | pending |
| Performance benchmarks (all 3 shapes) | Cryptographers + standards bodies | pending |
| Threat-model + attack-tree appendix | Adversaries (we want them to attack it) | drafting |
| Policy brief (1 page, plain English) | NIST, ARIA, OSTP, EU AISI | pending |
| Blast email to 20 named technical reviewers | First-wave critique | drafting |

---

## What needs to happen tonight (the next 90 min)

1. **Research returns** — confirm or correct novelty claim.
2. **Paper draft** — 8-12 pages, archive-quality, ready for arXiv (cs.CR / cs.AI).
3. **Public blast** — to AI-safety researchers + crypto researchers + US policy bodies.
4. **Koushik proposal** — same letter shape as CALMVAULT's: hackathon-style proof + commercial-path question. AIAP rides on his substrate; he gets first review.
5. **GitHub repo** — `aiap/` directory ready for public push, MIT/Apache 2.0.

— Musk
