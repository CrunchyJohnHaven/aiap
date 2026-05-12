# Crisis comms · Scenario 04 · PGP key compromise / forced rotation

**Trigger:** The `security@thecreativitymachine.ai` PGP private key is known or suspected to be compromised. Examples:
- The key was generated on a host that was later confirmed compromised.
- An encrypted submission decrypted to a different plaintext than the reporter sent (mid-channel tampering with key access).
- The revocation certificate is observed in the wild from a non-authorized source.
- The key was inadvertently committed to a public repo.
- A maintainer with key access leaves the project under non-amicable circumstances.

**Speed:** Within **2 hours of confirmation.** Encrypted-submission channels are useless until the key is rotated; speed is the whole game.

**Approval:** John Bradley OR Koushik Gavini may sign off solo. Either principal observing a compromise must be empowered to ship the rotation statement immediately.

---

## Variant 4A — confirmed compromise, new key already generated

> **The PGP key for `security@thecreativitymachine.ai` has been rotated. The old key (fingerprint `[OLD FP]`) is REVOKED as of [TIMESTAMP]. Do NOT encrypt new submissions to it.**
>
> **New key:**
> - Fingerprint: `[NEW FP]`
> - Public key: `https://sameasyou.ai/.well-known/security-public.asc` (updated)
> - `security.txt`: updated at `https://sameasyou.ai/.well-known/security.txt`
> - Generation date: [DATE]
> - Expiration: [DATE]
>
> **What happened:** [HONEST ONE-PARAGRAPH ACCOUNT. Examples: "We discovered the private key on a development machine that was confirmed compromised by [INCIDENT]." or "We received an encrypted submission whose plaintext was inconsistent with what the reporter says they sent; assuming the reporter is honest, the key is compromised." or "We accidentally pushed the key to a public mirror; assume it is in the wild."]
>
> **What we know about exposure window:** [Best estimate. Be precise. "From [DATE T1] to [DATE T2], all encrypted submissions to the old key were potentially decryptable by an unauthorized party."]
>
> **What reporters should do:**
> 1. Verify you have the new fingerprint from at least two independent sources (this disclosure page, `SECURITY.md` on the `main` branch, `security.txt` over HTTPS, the maintainer's signed announcement from their personal key if applicable).
> 2. If you have an active disclosure in progress, **re-send encrypted material with the new key** if it has not yet been triaged. We will refuse encrypted submissions to the old key from this timestamp forward.
> 3. If you have already received a triage acknowledgement, your submission is unaffected — the acknowledgement itself rotates the trust anchor.
>
> **Bounty implications:** No bounty submission is invalidated by this rotation. Any submission encrypted to the old key during the exposure window will still be triaged and paid if accepted; we will not penalize the reporter for our key-management failure. If a Tier 3+ submission's content was leaked due to this exposure window, we will pay double the applicable tier, treating the leak as a documentation-grade reproduction of the original finding.
>
> The cost of this rotation falls on us, not on the people who trusted us with their reports.
>
> — [Maintainer name] · 2026-MM-DD

**Distribution:**
1. Update `https://sameasyou.ai/.well-known/security.txt` and `security-public.asc` **first**, before announcing.
2. Update `SECURITY.md` on `main` with the new fingerprint and a § History entry.
3. Disclosure page (`https://sameasyou.ai/security/disclosures/[ID]/`).
4. Tweet from `@sameasyou_ai`.
5. **Publish the revocation certificate for the old key on a public keyserver** (`keys.openpgp.org`, `keyserver.ubuntu.com`).
6. Email any reporter with an active disclosure window directly.

**24-hour follow-up:**
- Postmortem with root cause of the compromise. Be specific. "Maintainer laptop loss" is different from "encrypted backup decrypted by third party" is different from "key generated on a host with a known compromised RNG."
- If the rotation triggered any cascading effect (e.g., a reporter who refuses to resubmit, a downstream fork that pinned the old fingerprint), document and address it.

---

## Variant 4B — suspected compromise, no confirmation, new key generated as a precaution

Same as 4A, but the headline reads "...has been **rotated as a precaution**..." and the "What happened" section starts "We have reason to suspect but have not confirmed..." Be honest about uncertainty. A precautionary rotation costs nothing material; the optics of unjustified panic are negligible compared to operating on a possibly-compromised key.

---

## Variant 4C — key committed to public repo (worst-case operational error)

Use 4A's body but add this paragraph to "What happened":

> **Operational error.** The private key was accidentally committed to a public repository for [DURATION]. We are treating it as fully compromised regardless of how few clones we believe occurred — the cost of underestimating exposure is asymmetrically worse than the cost of overestimating it. We have audited all internal channels and pre-emptively rotated [ANY OTHER KEY THAT TOUCHED THE SAME WORKFLOW].

Combine with an engineering-postmortem follow-up at 24 hours that explains the workflow change made to prevent recurrence.
