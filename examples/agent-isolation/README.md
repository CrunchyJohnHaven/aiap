# `examples/agent-isolation/` — out-of-band agent isolation

A working reference impl of one of the four partial mitigations named in [`docs/OPEN_PROBLEM_LLM_LEAKAGE.md`](../../docs/OPEN_PROBLEM_LLM_LEAKAGE.md): **out-of-band agent isolation**.

Two AIAP agents run as separate sandboxed Node processes. The mandate is injected into each agent via a private environment variable — never via the inter-agent channel. The orchestrator routes only schema-typed JSON protocol messages between them. No natural-language path exists between the two agents at the wire layer.

This is a partial mitigation. It blocks NL leakage **at the wire**. It does NOT address chain-of-thought leakage inside either agent's own reasoning; that is the open problem.

## Run

```bash
# happy-path demo (two agents with the same mandate align)
npx tsx examples/agent-isolation/isolation.ts

# adversarial harness
npx tsx examples/agent-isolation/adversarial.ts
```

Expected output of the adversarial harness:

```
[1] happy path                  → 2 PASS
[2] wire-shape (typed JSON)     → 1 PASS
[3] no mandate tokens on wire   → 1 PASS
[4] NL-injection rejected       → 2 PASS
PASSED: 6    FAILED: 0
```

## Files

| File | Role | Lines |
|---|---|---|
| `agent.ts` | sandboxed worker; reads JSON on stdin, writes JSON on stdout, mandate from `AIAP_MANDATE` env var | ~85 |
| `isolation.ts` | orchestrator; spawns two agents, routes typed messages, captures wire transcript | ~90 |
| `adversarial.ts` | NL-leakage test harness; four probes against the wire layer | ~95 |

## What this design provably blocks

1. **Free-text on the wire.** Every line emitted by `agent.ts` is `JSON.stringify`-output of a fixed-field schema with a closed `kind` set (`first` / `second` / `verdict` / `error`). Free-text outputs are structurally impossible.
2. **Mandate string leakage on the wire.** The mandate is never read by the orchestrator and never serialized. Probe [3] of the harness asserts zero mandate-token overlap with the entire wire transcript.
3. **Negotiation-chat side channel.** Probe [4] feeds the agent free-text and unknown message kinds on its stdin and observes only schema-typed error responses — the agent's allow-list refuses to engage.

## What this design does NOT block

- **Chain-of-thought leakage** inside either agent's own reasoning. A real LLM-mediated implementation would have the agent reason about the mandate before signing; that reasoning trace remains an open problem.
- **Side-channel timing of the handshake** on shared inference infrastructure.
- **Refusal-pattern leakage** when the agent must decide whether to initiate the handshake at all.

See [`docs/OPEN_PROBLEM_LLM_LEAKAGE.md`](../../docs/OPEN_PROBLEM_LLM_LEAKAGE.md) §4 for the full picture.

## Bounty

Submit improvements or impossibility proofs to `bounty@invisiblewoundsproject.org` with subject `[LLM-NL-Leak] <title>`. Tiered: $200 / $100 / $50 per `docs/OPEN_PROBLEM_LLM_LEAKAGE.md` §6.
