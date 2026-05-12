# Crisis comms · Scenario 05 · Bounty-payout dispute escalates publicly

**Trigger:** A reporter publicly alleges that AIAP has acted in bad faith on a bounty submission. Examples:
- Reporter claims their submission was rejected on a technicality after we silently shipped a patch matching their finding.
- Reporter claims we downgraded their tier from Tier 3 to Tier 2 to avoid the $5,000 payout.
- Reporter alleges adjudication bias (e.g., that Koushik has a conflict of interest with the affected primitive).
- Reporter shares evidence of a slow or non-existent triage and demands public adjudication.

**Severity:** Reputational, not technical. The technical posture of the protocol is unchanged. What's at stake is whether the bounty program survives the dispute as a credible falsifiability mechanism.

**Speed:** Within **24 hours of the reporter's public statement.** Do not let the reporter's narrative own the story for a full news cycle.

**Approval:** John Bradley + Koushik Gavini (both required). If one of the two is the subject of the bias allegation, that person recuses and the dispute moves to a designated technical advisor before any statement issues.

---

## Variant 5A — dispute is valid; we made a mistake

> **A bounty dispute by [REPORTER] is valid. We made a mistake in the adjudication of submission [ID]. We are paying the correct tier ($[CORRECT AMOUNT]) and publishing a postmortem.**
>
> What happened: [REPORTER] submitted [ONE-SENTENCE FINDING] on [DATE]. We initially adjudicated it as Tier [LOWER] and paid $[LOWER AMOUNT]. After [REPORTER]'s public response on [DATE+N], we reviewed the submission with [DESIGNATED TECHNICAL ADVISOR / NEW ADJUDICATOR] and concluded the correct tier is [HIGHER]. We are paying the difference of $[DIFF] today and crediting [REPORTER] at the corrected tier in the public bounty page.
>
> Why the mistake: [HONEST EXPLANATION. Examples: "The submission required deeper review than the 72-hour triage window allowed and we should have requested an extension." or "John and Koushik disagreed at triage and the disagreement was resolved in the more conservative direction without explicitly engaging [REPORTER]."]
>
> What we are changing: [SPECIFIC PROCESS FIX. Examples: "We are committing to engage the reporter directly when triage moves a submission down a tier." or "We are adding a designated technical advisor with a recusal protocol for tier-3+ submissions where John or Koushik has a primitive-level conflict of interest."]
>
> The bounty exists to be credible. Acknowledging when we have been wrong is more important than defending the original ruling. [REPORTER], thank you for forcing this correction publicly.
>
> — John Bradley + Koushik Gavini · 2026-MM-DD

**Distribution:**
1. Disclosure page (`https://sameasyou.ai/security/disclosures/[ID]/`) updated with the dispute resolution.
2. Tweet from `@sameasyou_ai` directly addressing [REPORTER] by handle (if they have one and they consent).
3. **Reply directly under [REPORTER]'s public statement** if it was on a public platform.
4. Update `BUG_BOUNTY.md` § Adjudication with the process change.
5. File on the S5 log.

**7-day follow-up:**
- Process-change PR opened against `SECURITY.md`.

---

## Variant 5B — dispute is invalid, but the reporter has a public platform

> **A bounty dispute by [REPORTER] regarding submission [ID] has been escalated publicly. We disagree with their characterization and are publishing our adjudication record in full.**
>
> [REPORTER] alleges [ONE-SENTENCE SUMMARY OF THE ALLEGATION]. The adjudication record at `https://sameasyou.ai/security/disclosures/[ID]/adjudication.json` contains the full timeline: the submission, the triage notes, the verdict, the payout (if any), and the back-and-forth correspondence (with [REPORTER]'s consent or with their identifying information redacted at their request).
>
> Our position: [HONEST TECHNICAL EXPLANATION. Stick to facts, do not characterize the reporter's motives.]
>
> Our offer to [REPORTER]: per `BUG_BOUNTY.md` § Disputed cases, we will open a public RFC-style thread on the GitHub repo with a 14-day comment window. We will abide by the consensus reading by a [DESIGNATED TECHNICAL ADVISOR / mutually-agreed third party]. If that reading favors [REPORTER], we pay the correct tier and the close-miss-credit difference. If it favors us, the matter is closed publicly with the full record preserved.
>
> We are not going to escalate beyond this. We are not going to threaten legal action. We are not going to disparage [REPORTER]. We are going to publish the record and abide by the RFC.
>
> — John Bradley + Koushik Gavini · 2026-MM-DD

**Distribution:**
1. Adjudication record (`adjudication.json`) published first.
2. Disclosure page updated with the dispute summary and a link to the adjudication record.
3. Tweet from `@sameasyou_ai` linking the adjudication record. Tag [REPORTER] if they consent.
4. RFC thread opened on the GitHub repo.
5. File on the S5 log.

**14-day follow-up:**
- RFC thread closes. Publish the result (whatever it is). Either we pay or the matter is closed.

---

## Variant 5C — dispute is invalid, reporter is acting in clear bad faith

(For example: reporter is a known fabricator, has refused all reasonable adjudication channels, or is attempting to use the dispute as a leverage point for an unrelated grievance.)

Same as 5B, but **shorter** and **without** the offer to engage in a 14-day RFC. Publish the adjudication record, state our position, decline to engage further. Do not name-call. Do not litigate. Let the record stand.

> **A bounty dispute by [REPORTER] regarding submission [ID] has been raised. We have published the full adjudication record. We have nothing further to add publicly. The record stands.**

This variant is for cases where engagement has higher cost than silence. It is rare. Defaulting to 5B is almost always better.
