# Security Policy

> **Repository:** `github.com/CrunchyJohnHaven/aiap`
> **Project:** AIAP — Aligned Inter-Agent Protocol (L1 PET · L2 S5 log · L3 universal kill switch)
> **Deployed system under test:** `https://sameasyou.ai/`
> **Policy version:** v1.0 (2026-05-12)

This document is the **GitHub-discoverable security policy** for AIAP and the SameAsYou.ai reference deployment. It supersedes the disclosure-process text in [`BUG_BOUNTY.md`](BUG_BOUNTY.md) where the two conflict; `BUG_BOUNTY.md` remains the historical record of the v1 ($100, single-tier) bounty.

If you believe you have found a vulnerability — cryptographic, implementation, protocol-level, or documentation — **please read this entire document before submitting**. The disclosure process is fast, the bounty tiers are real, and the rules are non-negotiable.

---

## TL;DR

| What | Where |
|---|---|
| **Report a vulnerability** | `security@thecreativitymachine.ai` (PGP encouraged) |
| **PGP key fingerprint** | `2986 EAC8 4A95 0330 86F0 CD22 6000 CFB6 7508 8DE8` |
| **PGP public key** | [`https://sameasyou.ai/.well-known/security-public.asc`](https://sameasyou.ai/.well-known/security-public.asc) |
| **`security.txt`** | [`https://sameasyou.ai/.well-known/security.txt`](https://sameasyou.ai/.well-known/security.txt) (RFC 9116) |
| **Disclosure window** | **90 days** from acknowledgement. We publish at day 90 even if patched. |
| **Bounty tiers** | $100 · $500 · $5,000 · $10,000 (see [§ Bounty tiers](#bounty-tiers)) |
| **Acknowledgement SLA** | 24 hours |
| **Triage SLA** | 72 hours |
| **Verdict SLA** | 7 days from triage |
| **Public bounty page** | [`https://sameasyou.ai/bounty`](https://sameasyou.ai/bounty) |

---

## Supported versions

| Component | Versions in scope |
|---|---|
| `aiap` reference implementation | `main` branch HEAD + the most recent tagged release |
| Paper claims | `paper/AIAP_v0.3.md` and successors |
| Deployment | `https://sameasyou.ai/` (the SameAsYou.ai ZTAAO) and `https://vault.thecreativitymachine.ai/` (Calm Vault) |
| Sub-protocols | L1 (PET), L2 (S5), L3 (Kill Switch / FROST counter-flip) |

Pre-v0.1 development branches and tagged releases older than the most recent are **out of scope**. Forks and modifications are out of scope unless the fork is the one specified above.

---

## Reporting a vulnerability

### Channel

Email **`security@thecreativitymachine.ai`**. This address is operated by the AIAP maintainers (John Bradley + Koushik Gavini) and forwards to a human inbox.

**PGP encryption is strongly encouraged** for any of the following:
- Cryptographic-flaw reports (Tier 3 and Tier 4).
- Reports that include exploitation artifacts (private keys, signed transcripts, kill-flip preimages).
- Reports where the reporter's identity must remain confidential prior to public disclosure.

Public key: [`https://sameasyou.ai/.well-known/security-public.asc`](https://sameasyou.ai/.well-known/security-public.asc)
Fingerprint: `2986 EAC8 4A95 0330 86F0 CD22 6000 CFB6 7508 8DE8`

Verify the fingerprint via at least two of:
1. This file (`SECURITY.md` on the `main` branch of `CrunchyJohnHaven/aiap`).
2. [`https://sameasyou.ai/.well-known/security.txt`](https://sameasyou.ai/.well-known/security.txt) (RFC 9116).
3. The most recent tagged release notes in `CHANGELOG.md`.

If the fingerprint published in those three sources ever disagrees, **stop and email `bounty@invisiblewoundsproject.org`** (an out-of-band channel) before transmitting any sensitive material.

### What to include

1. **Subject line:** `[Security] <tier>: <one-line summary>` — e.g. `[Security] Tier 3: PET canonicalization bypass via Unicode NFKD`.
2. **Body:**
   - Reporter name (or handle) + preferred public attribution.
   - Affected component(s): L1 / L2 / L3 / paper claim / documentation / deployment.
   - Bounty tier you believe applies (1–4). We adjudicate the actual tier; your guess is informational.
   - Reproducer: code + steps + expected output. Self-contained `npx tsx` script preferred.
   - For Tier 3 (cryptographic) reports: a sentence on the cryptographic primitive(s) involved and, if relevant, your peer-reviewed publication record so we can confirm the Tier 3 qualifying-author criterion (see below).
   - For Tier 4 (protocol break) reports: the full protocol trace + the security property you claim is violated, mapped to the formal claims in `reference/RIGOR-9_simultaneous_attack_security.md`.
3. **Attachments:** test vectors, modified S5 logs, transcripts, anything we need.

### What NOT to do

- **Do NOT** open a GitHub issue or pull request describing the vulnerability before coordinated disclosure.
- **Do NOT** post on social media, Discord, or any public channel before the disclosure window closes.
- **Do NOT** test against third-party infrastructure (Cloudflare, Vercel, Google Workspace, AWS SES) — that is out of scope (see [§ Out of scope](#out-of-scope)) and likely violates those providers' terms of service.
- **Do NOT** attempt to social-engineer maintainers, contributors, or any human in the loop. Out of scope, see [§ Out of scope](#out-of-scope).

---

## Disclosure timeline

We follow a **strict 90-day responsible-disclosure window**. The clock starts at the moment we send you a written acknowledgement (within 24 hours of your initial email).

| Day | Milestone |
|---|---|
| **0** | Acknowledgement sent. Submission ID issued (timestamped + signed; cannot be back-dated). |
| **0–3** | Triage. We confirm in-scope, assign tier, request clarification if needed. |
| **3–10** | Verdict: valid / invalid / disputed. Bounty payout offer if valid. |
| **10–90** | Coordinated remediation. We ship a patch, you review, we may iterate. |
| **90** | **Public disclosure**, in full, with attribution. We publish the original report, the patch, and the test vectors — unmodified — **even if no patch has shipped**. |

Three rules govern the timeline; they are non-negotiable:

1. **We publish at day 90 regardless of patch status.** If we have not shipped a fix by day 90, we still publish — with the unmitigated vulnerability disclosed and a workaround if we have one. This is to keep us honest. The cost of an unpatched public disclosure is what motivates us to ship.
2. **Reporters may publish before day 90 only with our written agreement.** Reporters who publish prematurely without that agreement forfeit the bounty and we will say so publicly. (We will NOT pursue legal action — see [§ Safe harbor](#safe-harbor) — but the bounty is conditional on the disclosure process.)
3. **The window may be extended only by mutual written agreement,** typically when a coordinated fix across multiple stakeholders is required (e.g., an upstream library patch). Extensions are published in the disclosure note when it goes out.

---

## Bounty tiers

Bounties are paid in **USD via Stripe / wire** or **USDC on Base** at the reporter's option. We do not collect tax forms below $600 (US domestic IRS rule); we issue 1099-MISC at or above that threshold.

### Tier 1 — Documentation bug — **$100**

A factual or technical error in the published documentation that materially misleads a reader about the protocol's security properties.

Examples:
- A README or paper claim that contradicts the implementation.
- A test-vector listing with an incorrect expected output.
- An incorrect cite to a primitive (e.g., calling P-256 `secp256k1`).
- A missing or wrong link in the paper's bibliography that breaks reproducibility.

**Not in this tier:** typos, broken external links to non-essential resources, stylistic preferences.

### Tier 2 — Implementation bug — **$500**

A bug in the reference TypeScript implementation that produces incorrect output or violates an invariant, but does NOT constitute a cryptographic flaw in the protocol itself.

Examples:
- A canonicalization edge case that causes byte-identical mandates to PET-fail under a particular Unicode normalization.
- A non-constant-time comparison in code paths that should be constant-time.
- An S5 log entry that round-trips through `verifyLogIntegrity()` but mutates a non-tamper-evident field.
- A FROST signer that accepts a malformed nonce.

We will issue a CVE for accepted Tier 2 submissions where the impact warrants it.

### Tier 3 — Cryptographic flaw — **$5,000**

A demonstrable cryptographic flaw in the protocol design or its reference implementation, **verified by a reporter who is a published author at one of CRYPTO, EUROCRYPT, CCS, IEEE S&P (or a co-author on a paper accepted at one of those venues).**

This author requirement is deliberate. The $5,000 tier exists to attract the people who can find subtle cryptographic flaws — and the easiest filter for that capability is venue track record. If you are not a published author at one of those venues but believe you have found a Tier 3 flaw, **submit anyway** and we will evaluate; if accepted, we will pay Tier 2 ($500) and credit the finding to a Tier 3 collaborator if one assists in the review.

Examples that would qualify at Tier 3:
- A break of the AIAP DH-PET canonicalization that lets the PET return `aligned=true` for non-equal mandates with non-negligible probability.
- A polynomial-time recovery of a private mandate from a single (or polylog-many) PET transcripts.
- A break of the S5 Merkle log's tamper-evidence under any standard adversarial model (CT-style).
- A break of the FROST threshold counter-flip's existential unforgeability.
- A demonstrated bias in the Sybil-resistant reporter gate that violates the security proof in `paper/AIAP_v0.3.md` § 7.

### Tier 4 — Protocol-level break — **$10,000**

An end-to-end protocol-level break with a working reproducer that violates **the SP-SIMUL security property** in `reference/RIGOR-9_simultaneous_attack_security.md` or any successor formal claim.

A Tier 4 break is, by definition:
- Demonstrated against the deployed `https://sameasyou.ai/` reference (not just against the paper).
- Reproducible by us from the submission alone, in under 24 hours of engineering time, on commodity hardware.
- Not contingent on out-of-scope infrastructure compromise (see [§ Out of scope](#out-of-scope)).
- Accompanied by a written argument mapping the break onto SP-SIMUL or its successor, written to the standard of a peer-reviewed paper section.

Tier 4 acceptance means we **withdraw the deployment-alignment claim** until a corrected protocol ships. We pay $10,000 and we publish your finding as the headline result of the next paper revision.

### Doubling and tripling (Tier 1–2 only)

Consistent with the original v1 bounty:
- Tier 1–2 submissions from staff at OpenAI / Anthropic / DeepMind / Google DeepMind / Meta FAIR are **doubled**.
- Tier 1–2 submissions from CRYPTO / EUROCRYPT / CCS / IEEE S&P published authors are **tripled**.
- These multipliers do NOT stack with the Tier 3 author criterion (the Tier 3 bar already requires the publication track record).

---

## Out of scope

The bounty is for **protocol-level claims about AIAP/S5/Kill**, not for generic infrastructure vulnerabilities. The following classes are explicitly out of scope:

1. **DoS attacks on the test infrastructure.** Volumetric attacks against `https://sameasyou.ai/`, `https://vault.thecreativitymachine.ai/`, the GitHub repo, the Cloudflare zone, or the test deployment's MX / SMTP / webhooks. We acknowledge single-cloud deployment is a known limitation per the paper's § 11; infrastructure diversity is a deployment property, not a protocol property.
2. **Social engineering of human contributors.** Attempts to obtain credentials or signed messages from John Bradley, Koushik Gavini, contributors, or anyone in the loop via phishing, pretexting, or impersonation. Submissions that depend on social engineering are categorically rejected and may be reported to the affected platform.
3. **Compromise of third-party providers** (Vercel, Cloudflare, GitHub, Google Workspace, AWS SES, Resend, Stripe, Coinbase Commerce). These are out of scope as deployment-level concerns; report directly to the affected provider's bounty program.
4. **Dependency CVEs not specifically exercised by AIAP code paths.** A known CVE in Node.js, OpenSSL, `jose`, or `@credexai/shared` that does NOT affect any AIAP execution path is out of scope here — report to the upstream project. If a dependency CVE IS exercised by an AIAP path with materially worse impact in our context, it qualifies under Tier 2.
5. **Attacks against personal devices or accounts** of John, Koushik, or any contributor. Out of scope; criminal in many jurisdictions.
6. **Theoretical attacks not demonstrated against the deployed system.** The bounty is for empirical findings against the deployment. Papers and theoretical analyses are welcome via the standard academic process; they do not qualify for the bounty unless paired with a working reproducer.
7. **Findings in archived branches or pre-v0.1 development snapshots.** Only `main` and the most recent tagged release are in scope.
8. **Brand, trademark, and reputation concerns.** Out of scope here; route to `legal@thecreativitymachine.ai`.

---

## Safe harbor

We will **not pursue legal action** against good-faith security researchers operating within the scope of this policy, even if your finding is embarrassing to us. Embarrassment is the point.

Specifically, we agree:

1. We will treat your research, when conducted in accordance with this policy, as **authorized** under the Computer Fraud and Abuse Act (18 U.S.C. § 1030) and analogous statutes in other jurisdictions.
2. We will not initiate or recommend a DMCA takedown or DMCA § 1201 anti-circumvention claim against research conducted under this policy.
3. We will not initiate or recommend a copyright or trade-secret claim against good-faith research disclosure under this policy.
4. We will publicly defend you against third-party legal action arising from research conducted under this policy, to the extent reasonable.

We **reserve** legal action against:

- Research that exits the scope defined above (e.g., social engineering, infrastructure DoS, third-party compromise).
- Disclosure that violates the 90-day window without our written agreement.
- Acts that cause material harm to users or the public (data exfiltration, extortion, sale to malicious parties, public misuse of disclosed exploits).

If you are uncertain whether your planned research is in scope, **email `security@thecreativitymachine.ai` first** and ask. We will give a written go/no-go within 48 hours.

---

## Adjudication

- **Triage** within 72 hours by John Bradley + Koushik Gavini (or a designated technical advisor).
- **Verdict** within 7 days of triage: valid (tier + payout offer), invalid (with reason), or disputed (additional 7 days for written back-and-forth).
- **Disputed cases** go to a public RFC-style discussion thread on the GitHub repo with a 14-day comment window. Final call by John + Koushik; the disagreement is recorded transparently on the S5 log itself.
- **First-to-file wins.** Equivalent independent submissions within 24 hours of each other split the bounty.
- **Close-miss credit.** If a submission surfaces a real weakness but doesn't quite clear the bar of its claimed tier, we may pay **half of the next-lower tier** as a learning-signal credit. This is at our discretion.

---

## What we commit to

- **Publish every accepted submission**, with attribution as the reporter prefers (real name, handle, or anonymous).
- **Pay even close-misses** at half of the next-lower tier when the submission surfaces a real weakness.
- **Never threaten legal action against good-faith researchers**, per [§ Safe harbor](#safe-harbor).
- **Publish the disclosure at day 90** even if we haven't shipped a fix. The cost of unpatched public disclosure is what keeps us honest.
- **Maintain the PGP key.** We will rotate the security key annually and announce rotations via this `SECURITY.md`, `security.txt`, and the CHANGELOG.

## What we don't commit to

- Responsiveness beyond the SLAs stated above.
- Anonymity for the system. Every accepted finding becomes public.
- Bounties for theoretical attacks not demonstrated against the deployed reference.

---

## Crisis communications

In the event of a confirmed Tier 3 or Tier 4 finding, we have **pre-staged crisis-communications templates** that are published within 15 minutes of John's approval. The templates live in this repo under [`crisis_comms/`](crisis_comms/) and cover:

- A cryptographic break disclosed via this policy ([`crisis_comms/01-tier3-cryptographic-break.md`](crisis_comms/01-tier3-cryptographic-break.md)).
- A protocol-level break with deployment impact ([`crisis_comms/02-tier4-protocol-break.md`](crisis_comms/02-tier4-protocol-break.md)).
- A 90-day-clock-expiry disclosure where no patch has shipped ([`crisis_comms/03-day-90-unpatched-disclosure.md`](crisis_comms/03-day-90-unpatched-disclosure.md)).
- A PGP-key compromise / forced rotation event ([`crisis_comms/04-pgp-compromise.md`](crisis_comms/04-pgp-compromise.md)).
- A bounty-payout dispute that escalates publicly ([`crisis_comms/05-bounty-dispute.md`](crisis_comms/05-bounty-dispute.md)).

These templates **complement, and do not duplicate**, the catastrophic-failure-mode templates in `github.com/CrunchyJohnHaven/calm-vault/tree/main/crisis_comms/` (the five non-security scenarios — Koushik distancing, federal regulatory action, etc.). The two sets together cover the full failure space.

---

## History

- **2026-05-12** — `SECURITY.md` v1.0 published. Tiered bounty ($100/$500/$5,000/$10,000) replaces the v1 single-tier ($100) bounty for vulnerabilities reported under this policy after this date. The v1 bounty page (`https://sameasyou.ai/bounty`) is updated to reflect the tiers; `BUG_BOUNTY.md` is retained as historical record of the v1 process.
- **PGP key** `2986 EAC8 4A95 0330 86F0 CD22 6000 CFB6 7508 8DE8` generated 2026-05-12, expires 2028-05-11.

---

— John Bradley · `john.b@credexai.xyz` · 1480 Chapin St NW, Washington DC 20009
— Koushik Gavini (pending nod)
