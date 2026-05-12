# crisis_comms/ — pre-staged security disclosure templates

This folder contains **pre-drafted public statements** for the five security-disclosure crisis scenarios most likely to fire under the AIAP/SameAsYou.ai bug-bounty program.

These templates are **complementary** to, not a duplicate of, the catastrophic-failure-mode templates at:

> [`github.com/CrunchyJohnHaven/calm-vault/tree/main/crisis_comms/`](https://github.com/CrunchyJohnHaven/calm-vault/tree/main/crisis_comms/)

The calm-vault folder covers the five **launch-trajectory** scenarios (cryptographic break that is NOT cleanly disclosed through this policy, Koushik distances, federal regulatory action, outbound-email collapse, high-profile takedown). This folder covers the five **policy-aligned** scenarios — events that fire **through** the disclosure process defined in `SECURITY.md` rather than around it.

| # | Scenario | When it fires | Template |
|---|---|---|---|
| 1 | A Tier 3 (cryptographic) finding is accepted and we have a patch ready | Day-of acknowledgement | [`01-tier3-cryptographic-break.md`](01-tier3-cryptographic-break.md) |
| 2 | A Tier 4 (protocol-level) break is accepted and we are withdrawing the deployment-alignment claim | Day-of acknowledgement | [`02-tier4-protocol-break.md`](02-tier4-protocol-break.md) |
| 3 | Day 90 hits and we have NOT shipped a patch — we publish the unmitigated finding | Day 90 of the disclosure window | [`03-day-90-unpatched-disclosure.md`](03-day-90-unpatched-disclosure.md) |
| 4 | The `security@` PGP key is compromised or suspected compromised; forced rotation | Day-of evidence | [`04-pgp-compromise.md`](04-pgp-compromise.md) |
| 5 | A bounty-payout dispute escalates publicly (reporter alleges bad-faith adjudication) | Within 24h of the public escalation | [`05-bounty-dispute.md`](05-bounty-dispute.md) |

## Usage protocol

Every send requires **John's explicit written approval**. No template here is intended for unilateral firing by Calm, by Devin, or by any other autonomous agent. Copy the relevant template, fill in the placeholders (`[REPORTER]`, `[CVE-XXXX]`, `[FINGERPRINT]`, etc.), get John's sign-off, then publish.

Distribution checklist for every template (in order):
1. Update `SECURITY.md` on `main` with the disclosure note + CVE link if applicable.
2. Publish the statement at `https://sameasyou.ai/security/disclosures/[ID]/` (new subpath, one per disclosure).
3. Tweet from `@sameasyou_ai` linking the disclosure page.
4. Email the AIAP mailing list (if it exists by then; otherwise direct-email the maintainers list).
5. File the disclosure on the S5 log itself — using the system to record its own failure modes is part of the design.

## Cross-references

- `SECURITY.md` — the disclosure policy these templates implement.
- `BUG_BOUNTY.md` — historical record of the v1 ($100) bounty.
- `paper/AIAP_v0.3.md` § 10.8 — the planned v2 tiered structure these templates assume in production.
- `reference/RIGOR-9_simultaneous_attack_security.md` — the SP-SIMUL property that Tier 4 templates reference.
- `github.com/CrunchyJohnHaven/calm-vault/tree/main/crisis_comms/` — the launch-trajectory failure-mode templates (different scope; do not duplicate here).
