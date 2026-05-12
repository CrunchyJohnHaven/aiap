# Crisis comms · Scenario 02 · Tier 4 protocol-level break

**Trigger:** A Tier 4 ($10,000) end-to-end protocol-level break is accepted by adjudication. The SP-SIMUL property is violated in the deployed reference. The deployment-alignment claim is being withdrawn.

**Severity:** Highest. This is the scenario the bounty is most designed to surface — and most designed to publish honestly when it fires.

**Speed:** Within **24 hours of triage acceptance.** Do not delay.

**Approval:** John Bradley **only** (Koushik can veto but not block). The point of Tier 4 is that it is dispositive; we publish the moment we confirm.

---

## Variant 2A — protocol break confirmed, paper retraction in progress

> **We have accepted a Tier 4 protocol-level break of AIAP. The deployment-alignment claim is withdrawn. We are paying the $10,000 bounty to [REPORTER] and beginning the v0.4 paper revision.**
>
> Finding: [ONE-SENTENCE TECHNICAL DESCRIPTION OF THE BREAK]. The reporter demonstrated, against the deployed `https://sameasyou.ai/`, that [SPECIFIC SP-SIMUL VIOLATION]. The reproducer is at [LINK] and we have replicated it in [N] hours on commodity hardware.
>
> What we are withdrawing: the empirical-alignment claim made in `paper/AIAP_v0.3.md` § 10 — that the deployment-alignment subset is tractable under SP-SIMUL with the published parameter regime. The break shows it is not, in that regime.
>
> What we are NOT withdrawing: the architectural thesis (L1 / L2 / L3 stack), the falsifiability mechanism (the bounty itself), or the existence-claim that some integrated AI-organization-alignment protocols can pass SP-SIMUL. The break is to the specific instantiation, not the framework.
>
> Bounty payout: $10,000 USDC to [REPORTER] is on-chain at [TX HASH], in addition to a public credit as the first Tier 4 awardee in the project's history.
>
> Next steps:
> - **`https://sameasyou.ai/` is suspended from autonomous operation** until v0.4 ships.
> - The S5 log is frozen at the pre-break entry; we publish the freeze block on-chain.
> - The paper is being revised; v0.4 will include the break as § 11 and the redesigned protocol as the new § 10.
> - Bounty program continues. Tier 4 remains open. We expect — and welcome — additional Tier 3/4 attempts against v0.4.
>
> The point of this bounty was always to be able to make this statement honestly when it fires. It fired. The system worked.
>
> — John Bradley · 2026-MM-DD

**Distribution:**
1. Disclosure page (`https://sameasyou.ai/security/disclosures/[ID]/`).
2. **Immediately freeze the SameAsYou.ai deployment** (status page reads "Suspended — Tier 4 finding under review").
3. Tweet from `@sameasyou_ai` linking the disclosure.
4. Email the AIAP mailing list + any known downstream forks. Explicitly direct downstream operators to pause.
5. Update `SECURITY.md`, `BUG_BOUNTY.md`, `bounty.html` with the payout + the new "Days unclaimed" reset.
6. File on the S5 log.

**24-hour follow-up actions:**
- Draft `paper/AIAP_v0.4.md` skeleton with the break as § 11.
- Engage Koushik for verbal/written endorsement of the retraction.
- Schedule a follow-up post for day +7 (technical deep-dive) and day +30 (v0.4 draft).

**14-day follow-up:**
- v0.4 draft public. Either: (a) the redesigned protocol passes a re-reviewed SP-SIMUL, or (b) we publish a more honest claim ("the deployment-alignment subset is NOT tractable in this parameter regime; here is what is").

---

## Variant 2B — protocol break is accepted but the reporter is the one demanding silence

Reporter wants to publish first (an academic-style scoop). We agree provided their venue accepts the timeline. Publish within 24 hours of their public posting; do NOT preempt them. The bounty still pays.

> **A Tier 4 protocol-level break of AIAP has been reported, validated, and is being published by the reporter at [VENUE/LINK]. We are paying the $10,000 bounty. The deployment-alignment claim is withdrawn pending v0.4.**

[Body adapted from 2A, with reporter as the principal narrator and us as the responder.]

---

## Variant 2C — internal dissent (Koushik refuses to co-sign the retraction)

A Tier 4 finding is dispositive on its face but a co-author dissents on the retraction language. **The break is still public; the disagreement is also public.**

> **A Tier 4 protocol-level break of AIAP has been reported and validated. John Bradley is withdrawing the deployment-alignment claim. Koushik Gavini disagrees with the scope of the retraction; his statement is at [LINK]. The bounty is paid. The protocol is suspended. The disagreement is being adjudicated transparently per `BUG_BOUNTY.md` § Disputed cases.**

We do not paper over the dissent. This is the only way the bounty's adjudication promise survives the worst case.
