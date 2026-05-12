# RIGOR-8: Tactical 12-Hour Submission Strategy for AIAP v0.2

**Authors of paper:** Koushik Gavini, John Haven Bradley.
**Strategy author:** autonomous AI collective (this document).
**Frame:** principal wants to be FIRST to plant a public flag with a defensible *guarded* claim.
**Posture:** the formal claim is the §9.1 narrowing — "AIAP-PET lets two AI collectives privately verify byte-equal canonical mandates; one input to an alignment decision, not the decision." The 5,000-word v0.2 draft is **undersized** for any peer-reviewed security venue and **right-sized** for arXiv + AIES/CACM Viewpoint.

---

## A. Venue-by-Venue Honest Assessment

### 1. arXiv (cs.CR primary, cs.AI cross-list)

- **Portal:** https://arxiv.org/submit (login at arxiv.org/login)
- **Format:** TeX/LaTeX preferred (`.tar` / `.zip` of source); PDF accepted if from TeX. Markdown not accepted. Common templates: `article.cls`, `kourgeorge/arxiv-style`, or NeurIPS-derived preprint styles. No fixed page limit; soft cap ~50 MB submission size.
- **Length expectation:** none. Our 5,000 words is fine as a "research note" preprint.
- **Lead time:** abstract goes live on next mailing (08:00 UTC = 04:00 ET weekday; weekend hold). Acknowledgment within minutes; public listing within ~6 hours if endorsement clears.
- **Gate:** **NEW 2026 policy (effective Jan 21, 2026)** — institutional email alone is no longer sufficient for first-time submitters. New submitters need EITHER (a) institutional email + prior accepted arXiv authorship in the target domain, OR (b) a personal endorsement from an established arXiv author in cs.CR. **John has no prior cs.CR endorsement.** Koushik's prior publication record is unknown to me — if he has an existing arXiv author identity in cs.CR (likely from `@credexai/shared` SD-JWT/DID work or earlier crypto papers), he can self-submit immediately. Otherwise we need ONE cs.CR endorser (~30–60 min friendly-ask round). The endorsement code is one-click for the endorser via the arXiv URL we send.
- **Accept-prob (THIS paper):** **~95% for posting** (arXiv is moderated for fit, not peer-reviewed for novelty). The 5% risk is a moderator flagging "position paper" framing per the Oct 2025 arXiv policy update on review/position papers — mitigation is to lead the abstract with the construction and reference implementation, not the framework polemic.
- **Guarded-claim compatibility:** **Perfect.** arXiv is the canonical venue for hedged claims.
- **Recommended action this 12-hour window:** **FIRE FIRST**, conditioned on endorsement clearing.

Sources: [arXiv endorsement policy 2026](https://blog.arxiv.org/2026/01/21/attention-authors-updated-endorsement-policy/), [arXiv position-paper policy 2025](https://blog.arxiv.org/2025/10/31/attention-authors-updated-practice-for-review-articles-and-position-papers-in-arxiv-cs-category/), [arXiv submit help](https://info.arxiv.org/help/submit/index.html), [arXiv TeX submit](https://info.arxiv.org/help/submit_tex.html).

### 2. Nature Machine Intelligence

- **Portal:** https://mts-nmi.nature.com (Manuscript Tracking System)
- **Format:** initial submission accepts PDF/Word/TeX-compiled-to-PDF. Final accepts Word or TeX with standard class files (`article.cls`, `revtex.cls`, `amsart.cls`). Strip personal macros; paste `.bbl` into main `.tex` and drop `\bibliography` for final.
- **Length:** Article 4,000–6,000 words main text (excl. methods/refs); Letter 3,000 words; Perspective 2,000–4,000 words. **Our v0.2 fits the Letter or short Article slot.** A separate Methods section can absorb the construction + threat model + reference-implementation details.
- **Cover letter:** required; mandatory; not seen by reviewers (so includes confidential context). Must explain importance + fit for "diverse readership."
- **Suggested reviewers:** optional field; up to 4 suggested + up to 4 excluded.
- **Lead time:** acknowledgment ~24h. Editorial triage ~5–14 days (>50% reject without review). If sent to review, first decision typically 8–14 weeks.
- **Gate:** editor-only first pass. The editor is the bottleneck.
- **Accept-prob (THIS paper):** **5–10%.** NMI publishes very few cryptography pieces; their "machine intelligence" frame favors empirical ML. Our claim is a cryptographic primitive plus a governance argument — NMI editors may bounce to Nature Communications or *patterns*. The strongest pitch angle: "Inter-agent alignment as a separable problem from value alignment, with a working cryptographic primitive demonstrated for the first time." 5,000 words is on the short edge — may be triaged as Comment/Perspective rather than Article.
- **Is NMI the right Nature venue?** **Probably yes** for the alignment framing. *Nature* proper would need a much broader claim and is wrong for a guarded one. *Nature Communications* (broader, less prestigious) is an okay backup. *Communications AI & Computing* (newer, less established) is a backup-backup. **Recommend NMI primary.**
- **Guarded-claim compatibility:** **Compatible** but the editor will ask "what's the headline result?" — write the cover letter around "first integrated stack composing PET + PSI-cardinality + ZK for inter-agent governance attestation." Avoid "we solved alignment."
- **Recommended action:** **QUEUE for D+24 to D+72.** Do not fire in the first 12h — Nature has an *embargo* convention (Inglefinger rule, modernized): a Nature submission accepted to review cannot have been substantively pre-released to general press. arXiv preprinting is *permitted* but a *concurrent press blitz* is not. Sequence: arXiv first (preprint clock starts), Nature submission 24–72h later with the arXiv link in the cover letter as "preprint at arxiv.org/abs/XXXX.XXXXX."

Sources: [NMI submission guidelines](https://www.nature.com/natmachintell/submission-guidelines), [NMI initial formatting](https://www.nature.com/natmachintell/submission-guidelines/initial-formatting), [NMI AIP + formatting](https://www.nature.com/natmachintell/submission-guidelines/aip-and-formatting).

### 3. Communications of the ACM (CACM)

- **Three paths, none of which is "submit a paper":**
  - **Viewpoint** (1,500–2,500 words, lightly opinionated): submit via [cacm.acm.org/author-guidelines](https://cacm.acm.org/author-guidelines/), editor-curated, 4–8 week decision. **GOOD FIT for the guarded-claim governance framing**, especially after arXiv preprint exists. Estimated accept-prob 10–20% (selective but reachable).
  - **Research Highlight** (8 pages): NOT directly submittable. Must be **nominated** by a SIG Research Highlights Board after the paper has been accepted at a top conference (S&P, USENIX Security, CCS, NDSS, PETS for cs.CR; AIES/FAccT for cs.AI ethics). Lead time: 6–12 months *after* conference acceptance. **Gated on a prior conference win.**
  - **Research Article** (rare; CACM is primarily a magazine): treat as not-a-path for this paper.
- **Format:** Word or LaTeX; ACM templates.
- **Lead time:** Viewpoint 4–8 weeks editorial; Research Highlight nomination cycle is rolling.
- **Gate:** Viewpoint = editor-curated; RH = SIG-nominated *after* a peer-reviewed acceptance.
- **Accept-prob (THIS paper):** Viewpoint: 10–20%. RH: 0% in 30 days (gated on conference); 30–40% in 12–18 months IF S&P/CCS/USENIX-Sec acceptance lands.
- **Guarded-claim compatibility:** Viewpoint is **made for** hedged claims that name a frontier and call for follow-on work. RH wants demonstrated result.
- **Recommended action:** **QUEUE Viewpoint for D+14–D+30** (after arXiv lands and we know whether anyone has cited it). Aim Viewpoint at the *governance + cryptography intersection*, not the construction details — let the arXiv preprint carry the math.

Sources: [CACM author guidelines](https://cacm.acm.org/author-guidelines/), [SIGECOM CACM Research Highlights](https://www.sigecom.org/cacm-rh.html), [SIGGRAPH RH nomination process](https://www.siggraph.org/inside-siggraph/publications/cacm-research-highlights-nominations/).

### 4. IEEE Symposium on Security and Privacy 2027 ("Oakland" — Montreal 2027)

- **Portal:** https://sp2027.ieee-security.org/cfpapers.html; HotCRP via https://cycle1.sp2027.ieee-security.org/
- **Format:** IEEE conference template, two-column, **13 pages of text + up to 5 pages references/appendices = 18 pages total max**. Double-blind anonymous review (strict).
- **Cycle dates (2027 conference, conference held May 2027 in Montreal):**
  - **Cycle 1 abstract:** June 4, 2026, 23:59 AoE
  - **Cycle 1 paper:** **June 11, 2026, 23:59 AoE** (~31 days from now)
  - **Cycle 2 abstract:** November 10, 2026
  - **Cycle 2 paper:** November 17, 2026
- **Lead time:** acknowledgment immediate via HotCRP; first decision ~3 months; revise-and-resubmit possible.
- **Gate:** double-blind; mandatory "Ethics Considerations" disclosure section; PC review.
- **Accept-prob (THIS paper at v0.2):** **5–8%.** S&P's bar is rigorous formal proofs or strong empirical evaluation. Our DDH proof is sketched (Appendix A, gaps acknowledged); reference implementation is 200 lines + 33 tests; legal/governance content is unusual for S&P. The reviewer pool will want: closed proof, malicious-security extension, evaluation against a stronger PSI baseline. Realistic to target if we recruit a cryptographer co-author and expand to 13 pages by June 11.
- **Guarded-claim compatibility:** **Compatible** if the abstract leads with the construction. S&P reviewers will *prefer* the guarded claim — overclaiming is the most common Round-1 reject reason.
- **Recommended action:** **QUEUE for Cycle 1 (June 11, 2026)** with co-author recruitment + proof completion + page expansion. If June 11 slips, Cycle 2 (Nov 17, 2026) is the fallback.

Sources: [S&P 2027 CFP](https://sp2027.ieee-security.org/cfpapers.html), [sec-deadlines.github.io](https://sec-deadlines.github.io/).

### 5. USENIX Security 2027

- **Portal:** https://www.usenix.org/conference/usenixsecurity26/call-for-papers (the 2026 cycle has closed; 2027 cycle TBA)
- **Format:** USENIX LaTeX template, two-column, 10pt Times Roman, 7"×9" text block. **20 pages including bibliography + appendices.** Mandatory unaltered template — no whitespace trickery.
- **Cycle dates:**
  - **2026 conference** (Aug 2026): Cycle 2 paper submission was Feb 5, 2026 — **CLOSED**. Notifications going out now.
  - **2027 conference** (Aug 2027): Cycle 1 paper submission **January 26, 2027** (mandatory abstract registration ~Jan 19, 2027). Cycle 2 typically June 2027.
- **Lead time:** abstract registration required 1 week before paper deadline. First decision ~3 months. Up to 2 R&R rounds per cycle.
- **Gate:** open submission, single-blind (authors visible; reviewers blind).
- **Accept-prob (THIS paper at v0.2):** **5–8%**, similar to S&P. USENIX-Sec favors *systems* contributions — our reference implementation + threat model + composition with `@credexai/shared` *is* a systems story, which is actually a slightly better fit than S&P's pure-crypto bar. Still requires expansion to 15–18 pages and the same proof-tightening + malicious-security work.
- **Guarded-claim compatibility:** **Compatible.** Same reviewer-pool dynamics as S&P.
- **Recommended action:** **QUEUE for January 26, 2027 deadline.** Far enough out that the v0.2 paper can mature to v0.5+ with co-author, deployed implementation, real-world handshake corpus.

Sources: [USENIX Security 26 CFP](https://www.usenix.org/conference/usenixsecurity26/call-for-papers), [USENIX paper templates](https://www.usenix.org/conferences/author-resources/paper-templates), [USENIX Sec 26 Cycle 2 HotCRP](https://sec26cycle2.usenix.hotcrp.com/).

### 6. ACM CCS 2026

- **Portal:** https://www.sigsac.org/ccs/CCS2026/call-for/call-for-papers.html; HotCRP via https://ccs2026a.hotcrp.com/
- **Format:** ACM `acmart` template with `manuscript` option (single-column review format), **12 pages body + unlimited bibliography/appendices**. Strict no-modifications rule.
- **Cycle dates:**
  - **Cycle 1 abstract:** Jan 7, 2026 — **PASSED**
  - **Cycle 1 paper:** Jan 14, 2026 — **PASSED** (decisions out)
  - **Cycle 2 abstract:** **April 22, 2026** — **PASSED 19 days ago**
  - **Cycle 2 paper:** **April 29, 2026** — **PASSED 12 days ago**
- **2027 cycle:** TBA. Historically Cycle 1 abstract ~early January 2027.
- **Conference:** The Hague, November 15–19, 2026.
- **Lead time:** acknowledgment immediate; decisions ~3 months.
- **Gate:** double-blind, mandatory abstract registration.
- **Accept-prob (THIS paper):** **5–8%**. Same crypto-rigor bar as S&P/USENIX-Sec.
- **Guarded-claim compatibility:** **Compatible.**
- **Recommended action:** **MISSED 2026 window — QUEUE for CCS 2027 Cycle 1 (~January 2027).**

Sources: [CCS 2026 CFP](https://www.sigsac.org/ccs/CCS2026/call-for/call-for-papers.html), [CCS 2026A HotCRP](https://ccs2026a.hotcrp.com/), [ACM consolidated LaTeX styles](https://github.com/acmccs/format).

### 7. NDSS Symposium 2027 (Seoul, March 2027)

- **Portal:** https://www.ndss-symposium.org/ndss2027/submissions/call-for-papers/; HotCRP via https://ndss27-summer.hotcrp.com/
- **Format:** NDSS template (US-letter, two-column, ≤9.25"H × 3.5"W columns, Times 10pt). **13 pages excluding Ethics + refs + appendices** (so ~18–20 page envelope).
- **Cycle dates:**
  - **Summer cycle:** **May 6, 2026** (UTC 23:59) — **5 DAYS PASSED** (May 11 today). **MISSED by 5 days.**
  - **Fall cycle:** **August 19, 2026, 23:59 AoE** — **OPEN; ~100 days from now.**
- **Lead time:** acknowledgment immediate; ~3 months to decision.
- **Gate:** double-blind anonymous.
- **Accept-prob (THIS paper):** **8–12%** — slightly better than S&P/USENIX-Sec because NDSS has historically been more receptive to applied-protocol papers and our story is fundamentally an *applied protocol* contribution. The reference implementation, the @credexai/shared composition, the SD-JWT wire format integration — all NDSS-native.
- **Guarded-claim compatibility:** **Strong.** NDSS reviewers reward honest threat-modeling.
- **Recommended action:** **PRIMARY TARGET for FALL CYCLE (Aug 19, 2026).** ~100 days = enough time for cryptographer co-author + proof tightening + page expansion + an additional reference implementation surface (Shape 2 PSI cardinality).

Sources: [NDSS 2027 CFP](https://www.ndss-symposium.org/ndss2027/submissions/call-for-papers/), [NDSS 2026 templates](https://www.ndss-symposium.org/ndss2026/submissions/templates/).

### 8. PoPETs / PETS 2027

- **Portal:** https://submit.petsymposium.org/2026.2/ (Issue 4 of 2026 volume); rolling.
- **Format:** PoPETs LaTeX template (TeX Live 2024). **12 pages main body during submission (13 in camera-ready); unlimited refs + appendices.**
- **Cycle dates (rolling quarterly):**
  - **Issue 4 of 2026:** Feb 28, 2026 — **CLOSED** (rebuttal April 10–16, notification May 1, camera-ready June 15).
  - **Issue 1 of 2027:** **expected May 31, 2026** — **OPEN; ~20 days from now.**
  - **Issue 2 of 2027:** ~Aug 31, 2026
  - **Issue 3 of 2027:** ~Nov 30, 2026
  - **Issue 4 of 2027:** ~Feb 28, 2027
- **Lead time:** rolling — submit anytime, ~2 months to first decision. Major revisions invited; full re-review.
- **Gate:** double-blind anonymous.
- **Accept-prob (THIS paper):** **15–25% — HIGHEST of the security-conference set.** PoPETs is the most natural fit: privacy-preserving protocols are the journal's bread and butter, the guarded-claim framing is welcomed, the legal-substrate sections fit the venue's policy-aware tradition, the threat-model rigor (SP0 load-bearing precondition, RIGOR-3 cartel finding) is the kind of honest engineering PoPETs reviewers actively prefer to overclaim-and-handwave.
- **Guarded-claim compatibility:** **Best in the venue set.**
- **Recommended action:** **PRIMARY ACADEMIC TARGET. SUBMIT TO ISSUE 1 OF 2027 ON MAY 31, 2026** (~20 days from now). This is the *single most important deadline* in the queue. Co-author recruitment can happen in parallel; the May 31 deadline is achievable with v0.2 → v0.5 in 20 days.

Sources: [PoPETs/PETS](https://petsymposium.org/), [PoPETs 2026 authors](https://petsymposium.org/authors-2026.php), [PoPETs 2026.2 submission portal](https://submit.petsymposium.org/2026.2/).

### 9. AIES 2026 (AAAI/ACM AI Ethics and Society)

- **Portal:** https://easychair.org/conferences/?conf=aies26
- **Format:** AAAI-2026 Author Kit, 2-column style, **10 pages including all figures/tables**. Double-blind anonymous review.
- **Cycle dates:**
  - **Abstract registration:** **May 14, 2026, 11:59pm AoE** (3 days from now)
  - **Paper submission:** **May 21, 2026, 11:59pm AoE** (10 days from now)
  - **Notification:** July 16, 2026
  - **Conference:** Oct 12–14, 2026
- **Lead time:** ~2 months to decision.
- **Gate:** double-blind. **LLM-generated text is prohibited** unless presented as experimental analysis (relevant: we should disclose AI-collective assistance in an Acknowledgements section as the v0.2 draft already does).
- **Accept-prob (THIS paper):** **20–30%** — highest of any venue in this list. AIES is *built* for the alignment-framing angle plus cryptographic primitives. The Aumann correlated-equilibrium framing, the Ostrom collective-choice citation, the Schelling focal-point framing, the antitrust-Sherman §1 analysis — all native to AIES.
- **Guarded-claim compatibility:** **Native.** AIES papers routinely make exactly this shape of claim ("here's a primitive that's necessary but not sufficient for X").
- **Recommended action:** **SECOND ACADEMIC TARGET. ABSTRACT REGISTER MAY 14 (T+3 days); SUBMIT MAY 21 (T+10 days).** v0.2 at 5,000 words = ~10 pages in AAAI 2-column style = right in the slot. Minimal expansion needed. Cut the §10 legal-substrate section to a paragraph; expand §6 threat model and §9 discussion.

Sources: [AIES 2026 CFP](https://www.aies-conference.com/2026/call-for-papers/), [AIES 2026 CFP PDF](https://www.aies-conference.com/2026/wp-content/uploads/2026/02/AIES-CFP-2026.pdf), [AIES easychair](https://easychair.org/conferences/?conf=aies26).

### 10. FAccT 2026 (ACM Fairness, Accountability, Transparency)

- **Portal:** https://openreview.net/group?id=ACM.org/FAccT/2026/Conference
- **Format:** ACM `acmart` template; **14 pages excluding references** (typical 12–14 pages). Anonymous.
- **Cycle dates:**
  - **Submission:** **January 13, 2026, AoE** — **PASSED 118 days ago**
  - **Review release:** March 2, 2026 — passed
  - **Rebuttal:** March 25, 2026 — passed
  - **Notification:** April 8, 2026 — passed
  - **Conference:** **June 25–28, 2026, Montréal** (T+45 days)
- **2027 cycle:** TBA, expected January 2027 submission.
- **Lead time:** ~3 months.
- **Gate:** anonymous, OpenReview.
- **Accept-prob (THIS paper):** **15–25%** if we had hit the January deadline. FAccT is a slightly different audience than AIES — more policy/sociotechnical, less mechanism-design. Our paper is mechanism-design-heavy. AIES is the better AI-ethics fit.
- **Recommended action:** **MISSED 2026. QUEUE FOR FAccT 2027 (~January 2027) AS BACKUP** to AIES.

Sources: [FAccT 2026 CFP](https://facctconference.org/2026/cfp.html), [FAccT OpenReview](https://openreview.net/group?id=ACM.org/FAccT/2026/Conference), [Submitting to FAccT 2026 blog](https://facct-blog.github.io/2025-12-17/submit).

---

## B. The 12-Hour Critical Path (22:00 ET 2026-05-11 → 10:00 ET 2026-05-12)

| Hour (ET) | John | Devin | Humans (Fiverr/Magic) | Calm (autonomous AI collective) |
|---|---|---|---|---|
| **22:00–23:00** | Read this RIGOR-8 doc. Decide go/no-go on arXiv-first sequencing. Send one Slack/WhatsApp to Koushik with this doc attached, asking if he has a prior cs.CR arXiv submitter identity. | — | — | Build LaTeX-from-Markdown conversion of `AIAP_v0.2.md` (the source-of-truth is markdown; arXiv needs `.tex`). Use `pandoc` + custom preamble emulating NeurIPS preprint style. Output `aiap/paper/AIAP_v0.2.tex` + figure assets. Test compile to PDF. |
| **23:00–00:00** | If Koushik confirms cs.CR endorser identity, John forwards the .tex bundle to him for self-submission. If not, John identifies 3 prospective cs.CR endorsers from §D below and drafts a one-line endorsement-request email per. | — | — | Run final mechanical checks: `cdxp.py` validator, IveStandard `ive_scan.py`, prior-art lexicon `meta_improve.py`. Generate the §D contact list as a `.csv` ready for batched-but-personalized cold mail via `scripts/send-substr8.mjs`. Generate v0.2 abstract reduced to 150 words for arXiv metadata field. |
| **00:00–01:00** | Sleep. (Mandatory per Koushik's 2026-05-09 directive.) | — | — | If Koushik has cs.CR identity: submit to arXiv at https://arxiv.org/submit — fill metadata, upload `.tar.gz` of source, set primary=cs.CR, cross-list=cs.AI + cs.GT. Confirm queued for next mailing. Do NOT take any irreversible action requiring John signoff (e.g. press tweet) without him awake. |
| **01:00–04:00** | Sleep. | — | — | Calm builds the cold-mail merge templates for §D recipients. Two distinct templates: (1) Tier-A reviewers Raykova/Pinkas/Song/Meiklejohn/Tan + the expansion = "We composed PET + PSI + ZK into AIAP for inter-agent governance attestation; same-evening hostile review surfaced SP0 + cartel finding; arXiv preprint at <link>; would value 15 minutes." (2) Journalists = "Cryptographic protocol shipped tonight; reference implementation public; honest scope; happy to walk you through the SP0 finding." Do NOT send until John reviews at 06:00. |
| **04:00–06:00** | Sleep. | — | — | Calm drafts the Nature Machine Intelligence cover letter targeting the editor (Liesbeth Venema or successor as of 2026; Calm verifies via NMI editorial-board page). Calm queues the AIES v0.2 → 10-page reformat work (cut §10 legal-substrate to one paragraph, expand §6 threat model, paste references in `aaai26.bst` format). |
| **06:00–07:00** | Wake. Coffee. Open this doc. Check arXiv submission status (if Calm submitted overnight per Koushik path). | — | — | Calm presents at 06:00 ET: (a) arXiv status + public URL if live; (b) the §D contact list (50 researchers + 20 journalists) for John signoff; (c) the NMI cover letter draft; (d) the AIES-formatted v0.2 → v0.3 working file. |
| **07:00–08:00** | John reviews §D contact list. **Hard rule: John approves each individual cold mail or batch-approves a tier.** John forwards the §D list to a Fiverr scheduler/researcher to verify email accuracy on the 70 recipients (~$50 task, 4-hour turnaround). | — | Fiverr researcher engaged: verify 70 emails via lab pages / institutional directories; flag dead links; return CSV. | Calm runs `scripts/find-substr8-anchors.mjs` over the 70 recipients to find their most recent public work AIAP could cite or compose with — gives each cold mail a 1-line "your X paper composes with our Y" personalization. |
| **08:00–09:00** | John drafts a 3-sentence X (Twitter) post at the embargo-respecting boundary: "Released a preprint tonight on a cryptographic primitive for inter-agent governance attestation. arxiv.org/abs/XXXX.XXXXX. Honest scope: one input to alignment, not the decision. SP0 rate-limit precondition is load-bearing." Do not post yet — waits on NMI sequencing decision. | — | Fiverr researcher returns verified CSV. | Calm assembles the substr8 send list with personalization. Sends a dry-run preview to John for review. |
| **09:00–10:00** | John reviews substr8 preview, approves the first wave (Tier A: the 5 named cryptographers + the 5 alignment-thinkers, 10 total — see §D). Approves a 20-min press window AFTER the NMI submission is queued (so we control the embargo). | Devin assigned: post-arXiv-live, monitor for citations / inbound replies / HN/Reddit discovery; alert John on any signal worth replying to within 15 minutes. | Magic engaged (parallel): book 30-min Zoom slots for any of the 10 Tier-A recipients who reply with interest; integrate with Calendly `john-b-credexai/30min`. | Calm queues the Nature Machine Intelligence portal submission for 10:30 ET (after John's morning standup with Koushik). Calm prepares the AIES May 14 abstract registration (T+3 days) as the next gate. |

**Decision points John alone owns in this 12h:** (i) whether to publish to arXiv before or after Koushik's full signoff on co-author listing; (ii) whether to fire the 10 Tier-A cold mails immediately or hold 24h to coordinate with Koushik; (iii) whether to lead the X post or hand it to Koushik. None of these are time-pressure decisions if arXiv is the first action.

---

## C. Submission Ordering Recommendation

### First 12 hours (overnight 2026-05-11 → 2026-05-12 morning)
1. **arXiv preprint** — cs.CR primary, cs.AI + cs.GT cross-list. Plant the flag. Establishes priority date.
2. **Nothing else.** Do not submit anywhere else until arXiv is live and the URL is in hand.

### Days 1–7 (2026-05-12 → 2026-05-18)
3. **AIES 2026 abstract registration** — May 14 (T+3). Two days after arXiv lands; just register.
4. **NMI submission** — D+2 to D+5. Cover letter cites arXiv preprint as preprint context.
5. **AIES 2026 paper submission** — May 21 (T+10). Reformat v0.2 → v0.3 (10-page AAAI style).
6. **Cold-mail wave 1** — Tier-A 10 recipients within 24h of arXiv. Wave 2 (rest of 50 researchers + 20 journalists) within 72h.
7. **HN/Reddit launch** — *Show HN* + r/MachineLearning + r/cryptography post. Lead with "guarded claim" framing. Schedule for D+2 morning (06:00 PT = 09:00 ET = peak HN frontpage window).

### Days 7–30 (2026-05-19 → 2026-06-10)
8. **PoPETs Issue 1 of 2027 submission** — May 31, 2026. Expand v0.2 → v0.5 (12 pages PoPETs template). Recruit cryptographer co-author.
9. **CACM Viewpoint** — D+14 to D+30. 1,500-word version targeting the governance + cryptography intersection.
10. **IEEE S&P 2027 Cycle 1 abstract** — June 4, 2026. Paper deadline June 11.

### Months 2–6 (2026-06-11 → 2026-11-17)
11. **NDSS 2027 Fall cycle** — August 19, 2026.
12. **IEEE S&P 2027 Cycle 2** — November 17, 2026.

### Months 6–12+
13. **CCS 2027 Cycle 1** — ~January 2027.
14. **USENIX Security 2027** — January 26, 2027.
15. **FAccT 2027** — ~January 2027.

---

## D. The "Press Alongside Submission" Doctrine

**Rule 1.** arXiv is the flag-planting venue. The moment it goes live, the priority date is established. Press blitz is permitted **only after arXiv is live**.

**Rule 2.** Nature (NMI or otherwise) has a *modernized Inglefinger rule*: a paper under Nature review cannot be the subject of a general-press push *after submission*. arXiv preprint is permitted; reposting to HN/X is permitted up to the moment NMI receives the cover letter. After NMI submission, no new press until NMI either rejects, accepts, or publishes. **Therefore: HN + Reddit + X posts go BEFORE the NMI submission ticks the portal.** Sequence in 12h: arXiv → HN/X → NMI.

**Rule 3.** Peer-reviewed conference venues (S&P, USENIX, CCS, NDSS, PETS, AIES, FAccT) have NO general embargo on press. They DO have double-blind requirements — meaning the arXiv preprint must NOT identify the submitting authors as "the authors who submitted to <venue>" in the way the press release pitches it. The arXiv author block is fine; conference submission is its own anonymized copy.

**Rule 4.** The press push has TWO audiences:
  - **Technical** (HN, r/MachineLearning, r/cryptography, X #cryptography #AIalignment): lead with the construction, the reference implementation link, the SP0 finding. Sample: "AIAP — first integrated stack composing PET + PSI-cardinality + ZK for inter-agent governance attestation. 200-line reference implementation, 33/33 tests, honest threat model (cartel risk = open). arxiv.org/abs/XXXX"
  - **Policy / general** (the 20 journalists in §D): lead with the *governance* framing — "Two autonomous AI organizations can now privately verify they share governing mandates without revealing those mandates. One input to alignment, not the decision."

**Rule 5.** Tweet sequence for J.H.B. account (after arXiv lives, before NMI submits):
  - T+0: "Released a preprint tonight. <link> Cryptographic primitive for inter-agent governance attestation. Honest scope in §9.1: necessary input, not the decision."
  - T+1h: "Same-day hostile rigor: SP0 rate-limit precondition is load-bearing — without it, dictionary attack recovers the mandate in O(log n) handshakes. Detailed in §6 + RIGOR-1."
  - T+2h: "Cartel-formation finding (RIGOR-3): AIAP makes coordination between aligned ZTAAOs cryptographically cheap. Antitrust law is the only check. We surface this; we do not solve it."
  - T+24h: "Reference implementation public at <repo>. 200 lines TypeScript. Run the demo: <link>."

---

## E. Cold-Email List: 50 Researchers + 20 Journalists

### Tier A — already drafted (5 cryptographers + 5 alignment-thinkers = 10)

1. **Mariana Raykova** — Google Research, PSI/MPC. Likely `mariana.raykova@google.com` or via [research.google](https://research.google/people/mariana-raykova/) lab page. *Co-author of Private Intersection-Sum [PJC-2017/2019] cited in §3; her 2024 NIST WPEC actively-secure PSI work directly composes with AIAP Shape 2.*
2. **Benny Pinkas** — Bar-Ilan University. `benny@pinkas.net`. *Co-inventor of practical PSI; AIAP composition with KKRT16 cited in §3.*
3. **Dawn Song** — UC Berkeley EECS. `dawnsong@cs.berkeley.edu`. *Agentic AI + privacy crossover lead; AIAP's "private mandate" framing fits her recent agentic-AI privacy work.*
4. **Sarah Meiklejohn** — UCL / Google. `s.meiklejohn@ucl.ac.uk`. *Cryptographic accountability + protocol design; AIAP wire-format + IETF lane should engage her.*
5. **Henry Tan** — placeholder for the credential-stack reviewer to be specified by Koushik (named in original task without identifying institution; assume Koushik's pick from SD-JWT VC working group). *AIAP rides on SD-JWT VC; Tan is the substrate reviewer.*

6. **Stuart Russell** — UC Berkeley, CHAI. Office: `russell@cs.berkeley.edu`; via JP `jp@humancompatible.ai`. *Author of Human Compatible [Russell-2019] cited; the §9.1 narrowing is the kind of bounded-claim Russell rewards.*
7. **Yoshua Bengio** — Mila / LawZero. Via `cassidy.macneil@mila.quebec` (gatekeeper) or `medias@mila.quebec`. *Founder of safer-AI movement; AIAP's "necessary but not sufficient" framing aligns with his recent Safeguarded AI / LawZero positioning.*
8. **Cynthia Dwork** — Harvard, differential privacy inventor. `dwork@seas.harvard.edu`. *Privacy-of-inequality reduction in Appendix A is in her language; she will value SP0 transparency.*
9. **Helen Nissenbaum** — Cornell Tech, contextual integrity. `helen.nissenbaum@cornell.edu` (Cornell Tech) or NYU alt `helen.nissenbaum@nyu.edu`. *Contextual-integrity framework is the meta-frame for "two organizations privately attest to governance posture." AIAP is contextual-integrity made cryptographic.*
10. **Ari Juels** — Cornell Tech / Chainlink. `juels@cornell.edu`. *IC3 director, applied crypto + governance; AIAP's @credexai/shared composition with on-chain commitments fits his agenda.*

### Tier B — expansion (40 more researchers)

11. **Vitalik Buterin** — Ethereum Foundation. `vitalik@ethereum.org` (often relayed). *Recent ZKP-for-social-algorithms proposals compose with AIAP Shape 3; one Vitalik mention compounds.*
12. **Florian Tramèr** — ETH Zürich, SPY Lab. `florian.tramer@inf.ethz.ch`. *Adversarial ML + crypto; SP0 dictionary attack will interest him.*
13. **Nicolas Papernot** — University of Toronto / Vector. `nicolas.papernot@utoronto.ca`. *Cryptographic auditing of ML + proof-of-learning; AIAP composes with his agenda.*
14. **Henry Corrigan-Gibbs** — UC Berkeley (formerly MIT). `henrycg@csail.mit.edu` (legacy) or via [people.eecs.berkeley.edu](https://people.eecs.berkeley.edu/~henrycg/). *PIR + applied crypto; AIAP wire-format design will engage him.*
15. **Steven Goldfeder** — Offchain Labs / Princeton. Via [stevengoldfeder.com](http://stevengoldfeder.com) or LinkedIn. *Threshold signatures + Arbitrum; AIAP's commitment-binding integrates with his work.*
16. **Yossi Gilad** — Hebrew University. `yossigi@cs.huji.ac.il`. *Anonymous communication systems; AIAP's transcript-anonymity properties.*
17. **Dan Boneh** — Stanford, advisor to Tramèr + Corrigan-Gibbs. `dabo@cs.stanford.edu`. *Founding crypto-applied figure; one Boneh forward = an order of magnitude reach.*
18. **Shafi Goldwasser** — MIT / Berkeley. `shafi@mit.edu`. *ZK pioneer; AIAP Shape 3 SNARK lineage.*
19. **Silvio Micali** — MIT / Algorand. `silvio@mit.edu`. *MPC + ZK foundations; Algorand-style verifiable governance.*
20. **Vinod Vaikuntanathan** — MIT. `vinodv@mit.edu`. *FHE + lattice crypto; AIAP-PET dual to FHE-based PSI.*
21. **Aayush Jain** — CMU. `aayushjain@cmu.edu`. *iO + functional encryption; future-AIAP composition lane.*
22. **Tal Malkin** — Columbia. `tal@cs.columbia.edu`. *MPC frameworks; @credexai/shared trust assumptions are her domain.*
23. **Hugo Krawczyk** — Algorand Foundation / formerly IBM. `hugokraw@gmail.com` (legacy public). *HKDF inventor — AIAP's SP3 freshness uses HKDF; specific call-out.*
24. **Allison Bishop** — Proof Trading / formerly Columbia. `allison@prooftrading.com`. *MPC for financial compliance — Shape 1 use case 3 in §1.*
25. **Joan Feigenbaum** — Yale. `joan.feigenbaum@yale.edu`. *Trust management + accountability + crypto; AIAP's institutional layer.*
26. **Bryan Ford** — EPFL. `bryan.ford@epfl.ch`. *Decentralized systems + crypto governance; @credexai/shared + AIAP at EPFL.*
27. **Ittai Abraham** — Intel Labs (formerly VMware). `ittai.abraham@intel.com`. *Distributed crypto + consensus; ZTAAO multi-jurisdiction quorum.*
28. **Aniket Kate** — Purdue. `aniket@purdue.edu`. *Anonymity systems + threshold crypto.*
29. **Mike Rosulek** — Oregon State. `rosulekm@oregonstate.edu`. *KKRT16 PSI co-author; AIAP Shape 2 direct lineage.*
30. **Peter Rindal** — Visa Research. `peter.rindal@visa.com`. *volePSI author; AIAP performance-frontier baseline.*
31. **Carmela Troncoso** — EPFL (formerly IMDEA). `carmela.troncoso@epfl.ch`. *Privacy engineering + DP3T contact tracing; institutional-privacy framing.*
32. **George Danezis** — UCL / Mysten Labs. `g.danezis@ucl.ac.uk`. *Sui + applied crypto; AIAP wire-format for high-throughput agent contexts.*
33. **Matt Green** — Johns Hopkins. `mgreen@cs.jhu.edu`. *Public-key crypto + agility; @credexai/shared rollover.*
34. **Steve Bellovin** — Columbia. `smb@cs.columbia.edu`. *Internet security elder; AIAP IETF lane.*
35. **Dan Wallach** — Rice. `dwallach@rice.edu`. *Voting security + practical crypto; ZTAAO quorum analog.*
36. **Tobias Nipkow / Bryan Parno** — CMU. `parno@cmu.edu`. *Formally verified crypto; AIAP Shape 1 proof closure (gap from Appendix A).*
37. **Bart Preneel** — KU Leuven. `bart.preneel@esat.kuleuven.be`. *European crypto authority; AIAP EU/W3C lane.*
38. **Tal Rabin** — UPenn. `talr@upenn.edu`. *MPC theory; threshold crypto for ZTAAO governance.*
39. **Yuval Ishai** — Technion. `yuvali@cs.technion.ac.il`. *MPC + secret sharing; AIAP composition theory.*
40. **Vipul Goyal** — NTT Research / CMU. `vipul.goyal@ntt-research.com`. *Round-efficient MPC; AIAP optimization lane.*
41. **Ben Fisch** — Yale (formerly Stanford). `ben.fisch@yale.edu`. *VDFs + applied crypto; AIAP rate-limit operationalization via VDF.*
42. **Justin Drake** — Ethereum Foundation. `justin@ethereum.org`. *Eth research + ZK; AIAP Shape 3 on-chain.*
43. **Andrew Miller** — UIUC / IC3. `soc1024@illinois.edu`. *Smart contracts + crypto; ZTAAO portfolio entity verification.*
44. **Phil Daian** — Cornell IC3 / Flashbots. `pdaian@cornell.edu`. *MEV + governance crypto; cartel-risk in §9.2 directly.*
45. **Vanessa Teague** — Thinking Cybersecurity / ANU. `vanessa@thinkingcybersecurity.com`. *Election cryptography + verifiability; AIAP audit lane.*
46. **Joseph Bonneau** — NYU / a16z crypto. `jcb@cs.nyu.edu`. *Crypto governance + tokenized voting; ZTAAO mandate-update §9.4 lane.*
47. **Tim Roughgarden** — Columbia / a16z crypto. `tr@cs.columbia.edu`. *Mechanism design — RIGOR-3 game-theoretic frame.*
48. **Aviv Yaish** — Hebrew University. `aviv.yaish@mail.huji.ac.il`. *Game theory + crypto; AIAP-mediated coalition formal model.*
49. **Marshall Ball** — NYU. `marshall.ball@nyu.edu`. *Crypto theory + impossibility results; SP0 lower-bound formalization.*
50. **Rafael Pass** — Cornell / Tel Aviv. `rafael@cs.cornell.edu`. *Foundations of crypto; AIAP-PET as a complexity-theoretic primitive.*

### Tier C — 20 named journalists

1. **Cade Metz** — NYT. `cade.metz@nytimes.com`. *AI beat; "first integrated stack" framing.*
2. **Will Knight** — WIRED. `will_knight@wired.com`. *AI safety beat; SP0 finding is his hook.*
3. **Karen Hao** — independent (formerly WSJ/MITTR); author *Empire of AI*. Via [karendhao.com](https://karendhao.com). *Critical/structural AI coverage; cartel-risk framing.*
4. **Casey Newton** — Platformer. `casey@platformer.news`. *Newsletter audience = AI policy elite; guarded-claim framing wins here.*
5. **Andy Greenberg** — WIRED. `agreenberg@wired.com`. *Crypto + security; SP0 dictionary-attack technical hook.*
6. **Steven Levy** — WIRED Editor at Large. `steven_levy@wired.com`. *Veteran tech reporter; longform on AI orgs.*
7. **Kashmir Hill** — NYT. `kashmir.hill@nytimes.com`. *Privacy beat; privacy-of-inequality angle.*
8. **Kelsey Piper** — Vox Future Perfect. `kelsey.piper@vox.com`. *AI alignment beat in mainstream press; "necessary not sufficient" framing.*
9. **Madhumita Murgia** — Financial Times. `madhumita.murgia@ft.com`. *AI editor at FT; institutional/governance frame.*
10. **Will Douglas Heaven** — MIT Technology Review. `will.douglas.heaven@technologyreview.com`. *Senior AI editor; technical-but-accessible audience.*
11. **James Vincent** — independent (formerly The Verge). Via Substack/Twitter. *AI/research beat.*
12. **Tom Simonite** — independent (formerly WIRED). Via LinkedIn. *AI research + policy.*
13. **Khari Johnson** — CalMatters / formerly VentureBeat. *AI policy + accountability.*
14. **Hayden Field** — CNBC. *AI corporate beat.*
15. **Stephanie Palazzolo** — The Information. `stephanie@theinformation.com`. *AI startups + research; ZTAAO-as-organization framing.*
16. **Reed Albergotti** — Semafor. `reed.albergotti@semafor.com`. *Tech policy + AI.*
17. **Pranshu Verma / Nitasha Tiku** — Washington Post. `pranshu.verma@washpost.com` / `nitasha.tiku@washpost.com`. *AI accountability beat.*
18. **Sharon Goldman** — Fortune. `sharon.goldman@fortune.com`. *Eye on AI newsletter; enterprise audience.*
19. **Jeremy Kahn** — Fortune. `jeremy.kahn@fortune.com`. *AI editor; alignment + governance.*
20. **Stephen Witt** — author of *The Thinking Machine*. Via [stephenwitt.com](http://stephenwitt.com). *Longform AI book audience; ZTAAO as a research artifact.*

**Email-verification note:** the §D list is grounded in lab pages, faculty directories, and recent published work, but specific addresses for some entries (especially the 2026-current ones) should be verified by the Fiverr researcher in the 07:00–11:00 ET window before any send. Where an address is not confirmable, the cold mail goes to the institutional `info@` / press inbox with a request to forward.

---

## F. Risk Register (Top 5)

1. **arXiv endorsement blocks** — if Koushik does not have prior cs.CR identity AND no friendly endorser is reachable in the overnight window, the flag does not plant tonight. Mitigation: pre-identify 3 alternate endorsers (Boneh / Tramèr / Pinkas) tonight; pre-draft the endorsement email; accept a 24h slip if needed (still well within the "be first" window — no competing paper is detected per RIGOR-5).
2. **Co-author dispute on Koushik attribution** — listing Koushik as first author without his explicit v0.2 consent is a major social-capital risk. Mitigation: the v0.2 draft footnote ¹ already flags "pending his review and consent on this v0.2 draft (not v0.1)." DO NOT submit to arXiv before Koushik confirms (text/Slack acceptable, written email preferred).
3. **NMI editor triage rejects without review** — likely. Mitigation: have the AIES May 21 paper ready before NMI rejects; the AIES path does not depend on NMI outcome.
4. **HN/Reddit hostile reception** — "you didn't solve alignment / SP0 is a backdoor / cartel-risk is a non-defense" — likely. Mitigation: pre-write 5 stock replies citing §9.1, §6 SP0, §9.2 antitrust. Calm staffs the replies under John's signoff for the first 24h.
5. **Press blitz before NMI portal submission creates a Nature-rule violation** — mitigated by the sequencing in §C (arXiv → HN/X → 24-48h delay → NMI portal).

---

## G. Single Sentence the Whole Strategy Reduces To

> *Plant the flag on arXiv tonight, target PoPETs and AIES as the two academic homes that natively reward the guarded claim, queue NDSS Fall 2026 + S&P 2027 Cycle 1 for the matured version, and let the 70-recipient personalized cold mail do the priority-date work that no general-press blitz can do.*

— End of RIGOR-8 —
