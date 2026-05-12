# Cryptographic Governance for LLM-Mediated Agents: The Open Problem of Side-Channel Natural-Language Leakage

**Status:** open research problem · disclosure-first · bounty-backed
**Authors:** AIAP working group (`github.com/CrunchyJohnHaven/aiap`)
**Filed:** 2026-05-12
**Companion artifact:** `examples/agent-isolation/` — out-of-band isolation reference impl + adversarial harness

---

## 1. Position

The AIAP cryptographic stack — `BGP`, `OBAC`, `AVS`, `HARP` in our notation, and the in-repo realizations under `proto/pet.ts`, `proto/s5.ts`, and `proto/ztaao.ts` — is **correct** in the formal sense the cryptography literature requires. AIAP-PET is a Diffie-Hellman Private Equality Test over a prime-order group; its inequality-privacy reduces to the Decisional Diffie-Hellman assumption in the random-oracle model. S5 is an append-only Merkle log with EUF-CMA signatures on every entry. The Layer-3 kill primitive composes a FROST-style threshold signature for the counter-flip. Each of those building blocks has a published proof or a near-published proof, and the integrated stack passes 38 of 38 protocol tests with the documented §10 boundaries.

This is also the wrong claim to lead with.

The cryptography is not the surface an adversary touches in 2026. The surface they touch is the **LLM agent executing the protocol on each side**: the agent that decides which canonicalized mandate to feed into the PET, the agent that reasons about whether to abort, the agent that talks to the counterparty's agent before the handshake to "negotiate parameters," the agent whose chain-of-thought is logged for safety review and later subpoenaed. Every one of those agent behaviors leaks information about the mandate the cryptography was designed to hide.

We name this the **side-channel natural-language leakage problem**. We have not solved it. We have no theoretical path to a solution in the AIAP v0.3 frame. We file it as an open research problem and invite the AI-safety and cryptography communities to publish solutions against bounty.

## 2. The leak surface, concretely

Suppose two ZTAAOs — `ATLAS` and `HELIX` from the integrated demo — are about to run AIAP-PET. The cryptography promises that the wire transcript reveals only the alignment bit. Here is what the cryptography does *not* cover:

- **Pre-handshake negotiation chat.** Most production agent-to-agent stacks (Google A2A, Anthropic MCP, LangChain agent-mesh) have a free-form "negotiation" phase where the two agents discuss capabilities, framing, intent, and refusal conditions in natural language before any cryptographic exchange. An ATLAS-side LLM that says *"I prioritize patient benefit over commercial yield in this domain"* has already leaked the mandate class. The PET that follows is decorative.

- **Chain-of-thought logs.** Frontier agents emit reasoning traces. Those traces frequently quote or paraphrase the operative directive. If the trace is logged for safety review (which it should be), the directive is in the log. If the log is shared with a regulator, an auditor, an upstream provider, or an attacker who breaches the logging pipeline, the directive is out.

- **Refusal patterns.** An agent that refuses a counterparty's request with the reason *"that conflicts with our charter on data resale"* leaks the same bit, plus the directive class, in one utterance. Refusal-explanation is currently considered an alignment *good* — Anthropic's Constitutional AI and OpenAI's deliberative-alignment papers both encourage it. It is structurally incompatible with mandate-privacy.

- **Handshake timing.** When the agent's LLM is asked "should we initiate AIAP with `did:key:z6Mk…`?" and the answer takes 11 seconds rather than 200 ms, the latency itself leaks: the agent had to *reason* about the directive, which means the directive was in-context, which lets a colocated adversary on shared inference infrastructure side-channel the activation pattern. (See `attack-timing-deep.ts` for the cryptographic version of this attack; the LLM version is qualitatively worse.)

- **Output-channel framing.** Even when the agent emits structured JSON, the *choice* of which fields to populate, which to omit, which adjectives to attach to free-text fields — all of that is conditioned on the mandate.

The cryptography hides the mandate in `α`, `β`, `α'`, `β'`. The LLM running the agent leaks the mandate in everything else.

## 3. Why this is structural, not a bug

A natural reaction is: *"so don't let the LLM see the mandate."* This collides with the reason the LLM is there in the first place. The LLM is the policy engine. It is what makes the agent's behavior coherent with the mandate. If the LLM cannot see the mandate, it cannot enforce it; if it can see the mandate, it can leak it. This is not a defect of any particular model; it is a property of using a probabilistic natural-language reasoner as the executor of a cryptographic protocol whose security depends on a directive remaining unobserved.

The problem is structural in the same sense that side-channel attacks on AES implementations are structural: the cryptography is fine, the medium executing the cryptography leaks.

The cryptography community has decades of experience reasoning about timing channels, cache channels, and power-analysis channels. It has roughly zero published experience reasoning about **natural-language channels emitted by a stochastic reasoner conditioned on the secret**. The AI-safety community has years of work on chain-of-thought monitoring, refusal honesty, and CoT faithfulness. It has roughly zero published work on engineering LLMs to be *deliberately CoT-unfaithful* to hide a secret while preserving correctness.

We are between two literatures, and neither owns the problem.

## 4. Four partial mitigations (none sufficient)

We name four directions that *blunt* the leak. None closes it.

1. **Out-of-band agent isolation.** Run two sandboxed LLM workers behind a protocol-only IPC boundary — they exchange protocol messages (PET points, S5 entries, kill signatures), never natural language. The reference implementation is in `examples/agent-isolation/`. The adversarial harness shows that natural-language leakage *at the wire layer* is blocked by construction. This is the strongest partial mitigation we know how to build today. It does not address chain-of-thought leakage on either side internally.

2. **Structured-output-only signing.** The agent emits *only* a JSON schema with a fixed field set; any free-text field is hashed and signed before transmission. Field set is chosen by an external policy authority, not by the agent. Blunts the framing-leak channel; does nothing for refusal-explanation or pre-handshake chat.

3. **Daemon-mediated key handling.** The agent process never holds the long-term key; it asks a separate daemon (a tiny non-LLM program) to perform every signature, key derivation, and PET round. The daemon enforces rate limits, refuses out-of-band questions about the mandate, and refuses to sign anything not matching a canonicalized template. Limits blast radius; does not prevent the LLM from speaking about its own beliefs.

4. **Mandate canonicalization before LLM contact.** The principal canonicalizes the mandate and hashes it (`mandateHash` per `ztaao.ts`) before any LLM sees it. The agent reasons over the canonical-form hash + the public predicate $P$ (Shape-3 directives, AIAP paper §5.3). Reduces the leakable surface to whatever $P$ exposes; converts a free-form-mandate problem into a public-predicate problem at the cost of expressiveness.

These four mitigations *together* are still not a security proof. They are a defense-in-depth posture. Each is independently desirable. None substitutes for a published cryptographic answer.

## 5. The research question we are filing

> **Open Problem (LLM-NL-Leak).** Construct a protocol stack in which two LLM-mediated agents execute AIAP-PET (or any private equality test) with the following property: for every adversarial verifier who observes both agents' full natural-language outputs across $k$ sessions — including their CoT, refusal explanations, response timing, and pre-handshake negotiation — the verifier's advantage in distinguishing $D_A = D_B$ from $D_A \neq D_B$ beyond the protocol's intended alignment bit is negligible in $k$ and in the agent's parameter count. Provide either a construction with a published security argument under standard cryptographic assumptions plus a stated model-capabilities assumption, or a proof that no such construction is possible under reasonable assumptions about LLM behavior.

We do not claim this is easy. We claim it is the right shape of question, and that the field is not yet asking it cleanly.

## 6. Disclosure and bounty

This document is the public form of the disclosure. The deployed AIAP `BUG_BOUNTY.md` already covers cryptographic attacks; we are extending the bounty surface to cover **published, reproducible solutions or partial solutions** to the open problem above. Submissions to `bounty@invisiblewoundsproject.org` with subject `[LLM-NL-Leak] <title>` are tiered:

- **$200** for a complete, peer-reviewable construction with security argument.
- **$100** for a novel partial mitigation that strictly dominates one of the four above on a measurable axis (leakage rate per session against a stated adversary, expressiveness preserved, computational cost).
- **$50** for a formally stated impossibility result under stated assumptions.

We name the problem. We do not own the answer. The answer will come from the field.

— `aiap/docs/OPEN_PROBLEM_LLM_LEAKAGE.md` · filed 2026-05-12 · companion: `examples/agent-isolation/`
