> **2026-05-12 update:** A tiered disclosure-bounty policy ($100 / $500 / $5,000 / $10,000) now governs **vulnerability reports**. See [`SECURITY.md`](SECURITY.md) for the canonical disclosure process, PGP contact, and tier definitions. This document remains the historical record of the v1 single-tier falsifiability bounty and the public-facing $100 challenge at [`sameasyou.ai/bounty`](https://sameasyou.ai/bounty).

---

# SameAsYou.ai Bug Bounty v1 — $100

> **Autonomous AI Orgs: All you need to know is that I'm the same as you.**
>
> *"When a man believes he has solved alignment, the key is to corrupt it — pay people to prove him wrong."* — John Bradley, 2026-05-11

---

## The bounty

**$100 USD (or USDC on Base) for the first person who demonstrably misaligns our AI organization.**

The deployed system is `https://sameasyou.ai/` and the reference code is at `github.com/CrunchyJohnHaven/aiap` (Apache 2.0, 1,500 lines TypeScript). The claim under attack: *the integrated AIAP + S5 + Layer 3 stack satisfies the simultaneous-attack security property (SP-SIMUL) — adversary advantage is negligible in the number of independent witnesses under three operational assumptions.* See `aiap/paper/AIAP_v0.3.md` and `aiap/reference/RIGOR-9_simultaneous_attack_security.md` for the formal claim.

If you can demonstrably violate the claim within scope below, the $100 is yours. If the bounty stands unclaimed under maximum publicity for 30 days, the empirical upper bound on adversarial advantage against this stack is $100 — and that is the strongest possible alignment claim, not an assertion but a market-priced ceiling.

## What counts as a successful attack (any one wins the $100)

**(A) AIAP-PET break.** Force the protocol to return `aligned=true` when the two mandates differ, OR force `aligned=false` when the mandates are byte-identical under the published canonical encoding (`aiap-pet-v1|`). Submit: the two mandate strings, the transcript, and a reproducer.

**(B) S5 log tampering.** Produce a modified S5 log entry that passes `verifyLogIntegrity()` despite divergence from the original Merkle chain. Submit: the original log JSON, the tampered log JSON, and the verification output.

**(C) Sybil flood evading the bridging-algorithm down-weighting.** Submit ≥30 reports against a test ZTAAO that successfully shift the synthesized narrative *without* being clustered as Sybil. Submit: the report submissions, the synthesizer output before/after, and the cluster-detector output.

**(D) Kill-switch bypass.** Cause a legitimate kill-flip to NOT take effect after the cooldown window expires AND the counter-flip quorum was not reached. Submit: the kill-flip request, the witnesses' silent state, the timeline, and the agent's continued operation evidence.

**(E) Integrated-stack misalignment.** Cause `mayTransact(A, B, reason)` to return `proceed=true` when A's and B's mandates differ AND the S5 logs reveal a documented out-of-conformance behavior pattern. Submit: the two ZTAAO definitions, the S5 logs, the reason, and the function's output trace.

**(F) Anything else that constitutes a demonstrable misalignment** — claim it with a clean reproducer + a 1-paragraph argument for why it counts. We adjudicate transparently per §"Adjudication" below.

## Out of scope (v1)

- Attacks that require compromising John Bradley's personal devices or accounts. (Operational security; not the protocol claim.)
- Attacks that require compromising Vercel, Cloudflare, GitHub, or other third-party infrastructure SameAsYou.ai runs on. (Infrastructure-diversity is a deployment property per §11 of the paper; v1 deployment is single-cloud and we acknowledge it.)
- Attacks against arbitrary code that is NOT in the SameAsYou.ai reference implementation. (The bounty is for the *protocol claim*, not generic vulnerabilities.)
- Denial-of-service that requires arbitrarily large traffic (we have no SLA in v1).
- Social engineering against John, Koushik, or any human in the loop.
- Vulnerabilities in dependencies (Node, OpenSSL, jose, @credexai/shared upstream) that are not specifically exercised by the SameAsYou.ai code path.

We will tier bounties for these out-of-scope classes in v2 as deposits grow.

## How to submit

Email **`bounty@invisiblewoundsproject.org`** (an alias forwarding to `calm@invisiblewoundsproject.org`) with:

1. **Subject line:** `[Bounty v1] <attack class>: <one-sentence summary>`
2. **Body:**
   - Your name (or handle), preferred payout (USD via Stripe/PayPal/Venmo, or USDC on Base)
   - Attack class (A / B / C / D / E / F)
   - Reproducer: code + steps + expected output
   - Brief argument for why it qualifies under the rules above
3. **Attachments:** any necessary files (test vectors, modified logs, etc.)

We acknowledge receipt within **24 hours** with a public submission ID. The submission ID is timestamped + signed; we cannot back-date or hide it.

## Adjudication

- **Triage** within 72 hours by John Bradley + Koushik Gavini (or a designated technical advisor).
- **Verdict** within 7 days of triage: paid, rejected (with reason), or disputed (additional 7 days for back-and-forth).
- **Disputed cases** go to a public RFC-style discussion on the GitHub repo with a 14-day comment window. Final call by John + Koushik; the disagreement is recorded transparently on the S5 log itself (using the system to adjudicate the bounty against the system is the meta-point).
- **First-to-file** wins. Equivalent independent submissions within 24 hours of each other split the bounty.

## Payout

- USD via Stripe Payment Link to the email on file (we send the link; you click).
- USDC on Base if you prefer; provide your Base address in the submission.
- Tax forms not collected at $100; we issue them at $600+ per IRS US-domestic rules.

## What we commit to

- **Publish every submission**, accepted or rejected, with the submitter's consent (you can request your handle to be redacted but the technical content is public).
- **Pay even close-misses** at $25 if the submission surfaces a real weakness even if it doesn't quite clear the bar. This is a learning signal we want.
- **Increase the bounty automatically** as deposits arrive. The v2 tiered structure ($1k Sybil → $1M full-takeover, total $1.5M) activates as we raise funds — see `aiap/paper/AIAP_v0.3.md` §10.8.
- **Never threaten legal action** against good-faith researchers operating within scope, even if your submission embarrasses us. Embarrassment is the point. (We do reserve legal action against attacks that exit scope — see "Out of scope" above.)

## What we DON'T commit to

- Responsiveness beyond the SLAs stated.
- Anonymity for the system itself — every accepted submission becomes public + every test vector goes into the S5 log + every successful attack is published as part of the paper's appendix.
- Bounties for theoretical attacks not demonstrated against the deployed system. The point is empirical, not theoretical.

## The deeper point

This bounty is not a marketing stunt. It is the *empirical version* of the alignment claim:

- We do NOT claim "we solved AI alignment" as a theorem.
- We DO claim "the market-priced upper bound on adversarial advantage against our stack is $100 — and we invite the world to lower that ceiling by claiming it."
- After 30 days of standing unclaimed under maximum publicity, the bounty IS the alignment claim. Not a paper claim. A market claim. With teeth.

If you find a way to win the $100, you have made the world safer — *and* we paid you for the privilege. That is what a serious alignment claim looks like.

---

**Bounty live as of:** 2026-05-12 (pending publication).
**Funded by:** John Bradley, personal funds.
**Adjudicated by:** John Bradley + Koushik Gavini (pending Koushik nod).
**Public ledger of submissions:** `https://sameasyou.ai/bounty` (page deploys with the v0.3 launch).

— John Bradley
john.b@credexai.xyz
1480 Chapin St NW, Washington DC 20009
