# Crisis comms · Scenario 03 · Day-90 unpatched disclosure

**Trigger:** A Tier 3 or Tier 4 finding has been accepted, the 90-day disclosure window has expired, and we have NOT shipped a patch.

**This is the scenario that makes the policy credible.** The whole 90-day commitment in `SECURITY.md` is meaningful only if we are willing to fire this statement when it applies. If we ever silently extend the window beyond 90 days without the reporter's written agreement, the policy is a lie.

**Speed:** Statement goes out **on day 90**, calibrated to the timestamp of acknowledgement. Not day 91. Not "later that week." Day 90.

**Approval:** John Bradley. If John is unreachable, Koushik. If both are unreachable, **publish anyway** — this is the one template that fires autonomously, with an explicit pre-authorization recorded in this file.

---

## Standing pre-authorization

I, John Bradley, hereby pre-authorize the publication of this template at day 90 of any accepted Tier 3 or Tier 4 disclosure window for which neither John nor Koushik has issued a written extension OR a written patch-shipped notice. The pre-authorization is necessary because the policy commitment ("we publish at day 90 regardless of patch status") is only credible if it cannot be silently revoked by the principal disappearing.

If a future maintainer of this repo wishes to revoke this pre-authorization, the revocation MUST be:
1. Filed as a commit to this file with the revocation reason in the commit message.
2. Announced via `SECURITY.md` § History at least 30 days before any active disclosure window's day 90.

Signed: John Bradley · `john.b@credexai.xyz` · 2026-05-12

---

## Variant 3A — day 90 fires, no patch, no extension

> **Day 90 of disclosure window [ID] has expired. AIAP has NOT shipped a patch for the finding reported by [REPORTER] on [DATE]. We are publishing the unmitigated finding now, per § Disclosure timeline in `SECURITY.md`.**
>
> Finding: [ONE-SENTENCE TECHNICAL DESCRIPTION]. The reproducer is at [LINK]. The full report from [REPORTER], as originally submitted, is at [LINK]. We have not modified the report.
>
> Status: **Unpatched.** The flaw remains exploitable in the deployed `https://sameasyou.ai/` and in the reference implementation at HEAD of `main`. The S5 log is being [frozen / migrated to v0.4-pre / TBD].
>
> Why we did not patch: [HONEST REASON, EXAMPLES: engineering capacity exhausted by other priorities; the fix requires a redesign we have not completed; we attempted a fix that introduced a regression and have not converged on the right approach; reporter has refused to engage in patch review and we cannot ship without their sign-off; etc.]. The honest reason matters. Do not euphemize.
>
> What you should do as an operator of an AIAP fork or downstream deployment: [SPECIFIC RECOMMENDATION — e.g., disable the affected primitive; suspend autonomous operation; pin to a pre-flaw version with an out-of-band workaround.]
>
> What we are doing now:
> - Publishing the finding publicly with full reproducer and the original report.
> - Paying the bounty if we have not already. [REPORTER] is owed $[AMOUNT] under the tier originally accepted.
> - Resuming work on the patch with the day-90 deadline now past. We will publish the patch when it ships, with a follow-up statement, and we will publish the engineering postmortem at the same time.
> - Documenting this disclosure in `SECURITY.md` § History and the v0.4 paper.
>
> The point of the 90-day commitment is that it costs us — the principals — to miss the deadline. We missed it. The cost is this statement. We accept the cost.
>
> — John Bradley (or, in his absence, the senior maintainer present) · 2026-MM-DD

**Distribution:**
1. Disclosure page (`https://sameasyou.ai/security/disclosures/[ID]/`).
2. Tweet from `@sameasyou_ai` linking the page.
3. **Update `SECURITY.md` § History with the day-90 firing event.**
4. Email the AIAP mailing list. Direct-email any known downstream operators of AIAP forks.
5. File the disclosure on the S5 log.

**7-day follow-up:**
- Engineering postmortem published.
- A revised patch ETA (in writing, with the costs of missing the new ETA also in writing).
