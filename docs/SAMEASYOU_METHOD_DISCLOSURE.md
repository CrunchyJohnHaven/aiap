# Drop-in disclosure for `sameasyou.ai/method`

Three paragraphs to splice into the `/method` page on `sameasyou.ai` under a new section called **"What the cryptography does not hide."** Placement: after the AIAP-PET / S5 / kill-switch explanation, before the bounty section. Plain prose, no markdown gymnastics needed — paste as-is.

---

## What the cryptography does not hide

The cryptography hides the mandate. The LLM layer running on top may not. AIAP-PET, S5, and the Layer-3 kill switch are correct under standard cryptographic assumptions (Decisional Diffie-Hellman, EUF-CMA signatures, threshold-signature unforgeability), and the integrated stack passes 38 of 38 protocol tests with the documented boundaries. On the wire, the handshake transcript reveals only the alignment bit — nothing more about either party's directive. That property is mathematically tight and we will pay the published bounty to anyone who breaks it. But the wire is only part of the surface.

The other part is the large language model that executes the protocol on each side. An LLM agent reasons about its mandate before signing; it negotiates capability framing with the counterparty before any cryptographic exchange begins; it emits chain-of-thought traces that frequently quote or paraphrase the operative directive; it refuses requests with explanations that name the constraint being enforced; it takes longer to decide when the mandate is contested than when it is clear. Every one of those behaviors is a side-channel through which the directive — the thing the cryptography was designed to hide — can leak in cleartext. The cryptography community has decades of experience with timing, cache, and power side-channels. It has roughly zero published experience with the natural-language side-channel emitted by a stochastic reasoner conditioned on the secret. We do not have a closed-form solution. We do not believe one is currently known in the literature.

We name this as an open research problem and invite the community to publish solutions. The full statement, four partial mitigations (out-of-band agent isolation, structured-output-only signing, daemon-mediated key handling, and pre-LLM mandate canonicalization), and a working reference implementation of the first mitigation with an adversarial test harness are at `github.com/CrunchyJohnHaven/aiap/blob/main/docs/OPEN_PROBLEM_LLM_LEAKAGE.md`. The bug-bounty extension at `bounty@invisiblewoundsproject.org` pays $200 for a complete construction with security argument, $100 for a strictly-dominant partial mitigation, and $50 for a formally stated impossibility result. The cryptography is settled. The LLM layer is not. We will not pretend otherwise.

---

*Filed 2026-05-12. Reference: `docs/OPEN_PROBLEM_LLM_LEAKAGE.md` · companion code: `examples/agent-isolation/`.*
