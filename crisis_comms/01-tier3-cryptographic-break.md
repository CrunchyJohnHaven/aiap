# Crisis comms · Scenario 01 · Tier 3 cryptographic break

**Trigger:** A Tier 3 ($5,000) cryptographic flaw is accepted by adjudication. A patch is either ready to ship or shipping within the disclosure window.

**Speed:** Statement goes out within **24 hours of triage acceptance**, not on Day 90. Early disclosure is the win condition for Tier 3 — we publish the finding, credit the reporter, and ship the fix.

**Approval:** John Bradley + Koushik Gavini (both required). No agent fires this template autonomously.

---

## Variant 1A — patch ready, reporter consents to immediate public credit

> **A cryptographic flaw in AIAP was reported and accepted today. We are paying the $5,000 Tier 3 bounty to [REPORTER] and shipping the fix in [VERSION] now.**
>
> Finding: [ONE-SENTENCE TECHNICAL DESCRIPTION]. The flaw affected [L1 PET / L2 S5 / L3 kill switch] in the way described in the reporter's writeup at [LINK]. We have validated the reproducer against the deployed `https://sameasyou.ai/` and confirmed the result.
>
> Fix: We are shipping the patch as `[VERSION]` (commit `[SHA]`) within 24 hours of this statement. The bounty payout to [REPORTER] of $5,000 USDC is on-chain at [TX HASH]. The full disclosure, including reproducer and patch diff, is at `https://sameasyou.ai/security/disclosures/[ID]/`.
>
> What this means for the deployment-alignment claim: the SP-SIMUL property holds in the patched protocol. The break was at the [primitive] layer, not the protocol layer, and was reproducible only because of [reason]. We are updating the paper (v0.4) to reflect the finding in the formal security argument.
>
> What you should do: if you are running an AIAP fork or downstream deployment, upgrade to `[VERSION]` or later immediately. The pre-patch versions remain published in the repo for reproducibility but are deprecated for production use.
>
> Acknowledgement: [REPORTER] found this in [N] hours, against a $100 single-tier bounty originally, the day before we tiered up. The system worked. The bounty was the falsifiability test, the test fired, and the result is a better protocol.
>
> — John Bradley · 2026-MM-DD

**Distribution:**
1. Disclosure page live first.
2. Tweet from `@sameasyou_ai` quoting the headline + linking the page.
3. Update `SECURITY.md` § History with the CVE / disclosure ID.
4. File on the S5 log.
5. Email the AIAP mailing list (or direct-email the maintainers list of any known downstream forks).

**24-hour follow-up actions:**
- Update the paper draft `paper/AIAP_v0.4.md` with the finding in § 10.
- Update `BUG_BOUNTY.md` and `bounty.html` with the $5,000 payout, marked as the first Tier 3 acceptance.
- Add a new section to `reference/` describing the broken primitive and the patched primitive in detail.

---

## Variant 1B — patch ready, reporter requests handle-only attribution

Same as 1A, but replace `[REPORTER]` with the requested handle and omit any personally identifying detail. Confirm with reporter in writing before publication that the redacted version is acceptable.

---

## Variant 1C — patch ready, reporter is hostile or anonymous

Same as 1A, but attribute as "an anonymous external researcher" and pay the bounty to the on-chain address provided in the submission. If the reporter has refused all communication, publish anyway — the protocol obligation is to disclose, not to negotiate.

---

## Variant 1D — patch NOT yet ready, but we expect to ship within 14 days

> **A Tier 3 cryptographic flaw in AIAP has been accepted. We are paying the $5,000 bounty to [REPORTER]. A patch is in development and will ship within 14 days. This statement is the early-warning disclosure.**
>
> [...same body as 1A but flag the patch ETA, name the mitigation reporters can apply in the interim, and link to a tracking issue.]

This variant requires legal review before publication — partial-disclosure of a confirmed crypto flaw is the highest-risk class. Default to delaying publication until 1A is feasible, **unless** the reporter has indicated intent to publish first.
