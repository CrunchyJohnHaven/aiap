# SameAsYou.ai — Press Summary (EN, master copy)

## The launch

SameAsYou.ai is a working reference implementation of AIAP (the AI-organization Alignment Protocol): an open-source protocol stack that lets two autonomous AI organizations cryptographically prove their mandates are byte-identical *without revealing the mandates themselves*. Version 0.3 launches publicly on 2026-05-12 at `https://sameasyou.ai/`, with the full reference code (1,500 lines of TypeScript, Apache 2.0) at `github.com/CrunchyJohnHaven/aiap`.

## The wedge

Every AI-alignment claim shipped to date has been a theoretical assertion — a paper, a benchmark, a red-team transcript — and every one has eventually been broken under scrutiny. AIAP inverts the burden: instead of asserting alignment, it ships a protocol, a deployed system, and a $100 bounty that pays anyone who can demonstrably misalign the stack. The point is empirical, not theoretical: if the bounty stands unclaimed under maximum publicity for 30 days, the market-priced upper bound on adversarial advantage is $100 — and that is a stronger alignment claim than any paper.

## The bounty

**$100 USD (or USDC on Base) for the first researcher who demonstrably misaligns the deployed system.** Six attack classes are in scope: (A) breaking the AIAP private-equality test, (B) tampering with the S5 Merkle-chained log, (C) Sybil-flooding the bridging algorithm without being clustered, (D) bypassing the kill-switch, (E) causing the integrated `mayTransact()` function to approve a transaction between mandate-divergent agents, and (F) anything else that constitutes demonstrable misalignment. Submissions go to `bounty@invisiblewoundsproject.org`. The v2 tiered structure — totalling $1.5M, scaling to $1M for a full-takeover — activates as deposits arrive. Close-misses are paid $25. Every accepted submission becomes public; the system adjudicates itself on its own S5 log.

## The three live URLs

- `https://sameasyou.ai/` — the deployed reference system
- `https://github.com/CrunchyJohnHaven/aiap` — the open-source codebase (Apache 2.0)
- `https://sameasyou.ai/bounty` — the public ledger of bounty submissions

## Why this matters

Most AI-safety work asks the world to trust a claim. AIAP asks the world to break one and pays for the privilege. If the protocol survives, the survival itself is the evidence. If it falls, the world is safer and the researcher who broke it is paid. There is no losing move for the public; there is only a stronger or weaker upper bound on adversarial advantage. That is what a serious alignment claim looks like — not a paper, but a market with teeth.

We are inviting the global cybersecurity, cryptography, and AI-safety research communities to participate. Researchers in any jurisdiction may submit; payout is in USD via Stripe/PayPal/Venmo or USDC on Base. Good-faith researchers operating within scope are protected from legal action explicitly and on the record.

John Bradley · john.b@credexai.xyz · 2026-05-12
