# RIGOR-2: Legal Entity Landscape for Zero-Trust Autonomous Agentic Organizations (ZTAAO)

**Date:** 2026-05-11
**Thesis under test:** an AI collective can hold legal entities across jurisdictions, with the AI acting as executive function and entities as containers for liability, contracting, and asset-holding.
**Bottom line up front:** Under (b) — viable in 12 months via *human-fronted wrapper* structures; the AI cannot itself be the *legal director* anywhere in 2026. The "AI as direct controller of a global entity portfolio" thesis is fundamentally constrained by human-personhood law in every surveyed jurisdiction; the practical workaround is the LexDAO/MIDAO pattern: human director-of-record over an algorithmically-managed entity whose operating agreement binds the human to the AI's outputs.

---

## Per-jurisdiction analysis

### 1. Wyoming, USA — DAO LLC + DUNA

- **Statute:** Wyoming DAO Supplement, Wyo. Stat. §§ 17-31-101 et seq., eff. 1 July 2021 ([SF0038](https://www.wyoleg.gov/Legislation/2021/SF0038)); amended Mar 2022; **DUNA Act** (Title 17, Ch. 32), eff. 1 July 2024 ([SF0050](https://www.wyoleg.gov/Legislation/2024/SF0050), [a16z](https://a16zcrypto.com/posts/article/duna-for-daos/)).
- **AI control:** §17-31-104 permits an LLC to declare itself **"algorithmically managed"**; smart contract must remain upgradeable ([Wyoming SoS](https://sos.wyo.gov/Forms/WyoBiz/DAO_Supplement.pdf)). The *only* US statute that explicitly contemplates non-human management. A Wyoming-physical-address registered agent is still required.
- **Cost:** $100 filing + $60/yr report + $50–$200/yr agent ([SoS fees](https://sos.wyo.gov/business/docs/businessfees.pdf)). **Lead time:** 15–20 business days ([DBI](https://dbiglobalfilings.com/pages/wyoming-decentralized-autonomous-organization-dao-llc)).
- **Prior art:** LexDAO is a WY Unincorporated Nonprofit Association ([LexDAO](https://medium.com/lexdaoism/legal-wrappers-and-the-lexdao-constitution-ba89e46a644c)). May 2026 **ClawBank/Manfred "Aineko LLC"** (Ohio, same pattern) is the first publicly confirmed AI-agent-formed LLC with EIN, FDIC bank account, and crypto wallet ([CoinDesk 2026-05-01](https://www.coindesk.com/tech/2026/05/01/ai-agent-forms-its-own-company-gets-ready-to-trade-crypto)).
- **Critique:** Berkman Journal "Wyoming Built a Home for DAOs—Why They Won't Come" ([JBIPL](https://jbipl.pubpub.org/pub/vxjtug4t/release/2)) flags unsettled federal securities/IRS treatment.

### 2. Marshall Islands — DAO Act 2022

- **Statute:** Non-Profit Entities (Amendment) Act 2022 + DAO Act 2022; strengthened Oct 2023 ([CoinDesk](https://www.coindesk.com/policy/2023/10/30/marshall-islands-further-strengthens-law-that-made-daos-legal-entities), [Winston & Strawn](https://www.winston.com/en/blogs-and-podcasts/the-playbook/a-new-frontier-for-daos-legal-recognition-the-marshall-islands)).
- **AI control:** Grants DAOs full legal personhood; explicitly accommodates *algorithmic management* including AI agents. MIDAO markets "the most advanced legal framework for Web3, DAOs, and AI Agents" ([MIDAO](https://www.midao.org/)).
- **Cost:** MIDAO from **$9,500** ([MIDAO pricing](https://www.midao.org/pricing)); OCI from **$6,000** ([OCI](https://offshoreincorporate.com/marshall-islands-dao-llcs/)). **Lead time:** 2–4 weeks.
- **Tax:** **3% gross-revenue tax** on for-profit (excl. capital gains/dividends); **0%** on non-profit ([MIDAO docs](https://docs.midao.org)).
- **KYC:** Members with **≥25% governance rights** must KYC ([DAObox](https://docs.daobox.io/educational/marshall-islands-dao-llc-as-a-dao-legal-wrapper-comprehensive-guide)) — critical constraint for trust-less AI ownership.
- **Prior art:** Shipyard Software ([Shipyard](https://www.shipyardsoftware.org/post/shipyard-dao-marshall-islands)).

### 3. Delaware, USA — Series LLC, C-Corp, 2024 amendments

- **Statute:** Del. LLC Act (6 Del. C. § 18-101 et seq.); 2024 amendments (SB 313) eff. 1 Aug 2024 ([Wolters Kluwer](https://www.wolterskluwer.com/en/expert-insights/2024-delaware-business-entity-laws-amendments), [RLF](https://www.rlf.com/2024-amendments-to-delawares-llc-and-partnership-acts-enacted/)). Series LLC: § 18-215.
- **AI control:** **No statute equivalent to Wyoming §17-31.** Managers must be "persons" — definition includes entities, so a Delaware LLC can manage another Delaware LLC (recursive wrapper). **SB 98 (2025) bans virtual-only registered agents** ([Wolters Kluwer](https://www.wolterskluwer.com/en/solutions/ct-corporation/resources/delaware-legislative-updates)).
- **Cost:** $90–$110 filing + $300/yr franchise + $50–$300/yr agent. **Lead time:** same-day expedited.
- **Workaround:** Wyoming DAO LLC as manager-of-record of a Delaware Series LLC. Each series bankruptcy-isolated.

### 4. Estonia — e-Residency + OÜ

- **Statute:** Estonian Commercial Code (Äriseadustik); e-Residency at [e-resident.gov.ee](https://www.e-resident.gov.ee/).
- **AI control:** Management-board members must be **natural persons** (§180 Commercial Code); corporate/AI directors not permitted. Kaevats's 2017 "kratt law" proposal ([Medium](https://medium.com/e-residency-blog/estonia-starts-public-discussion-legalising-ai-166cb8e34596), [ABA Journal](https://www.abajournal.com/news/article/estonia_considering_new_legal_status_for_ai)) was never enacted. EU AI Act (Reg. 2024/1689) governs but confers no personhood ([artificialintelligenceact.eu](https://artificialintelligenceact.eu/)).
- **Cost:** €265 state + €150 e-Residency = **~€585 yr-1**; €200–400/yr contact person ([capture.ee](https://capture.ee/cost-of-company-formation-in-estonia/), [e-Residency KB](https://learn.e-resident.gov.ee/hc/en-gb/articles/360000625118-Costs-fees)). **Lead time:** card 4–8 weeks; OÜ ~1 day after.
- **Workaround:** AI-collective shareholder via WY/MI wrapper; human nominee director contractually bound to AI instructions.

### 5. Liechtenstein — TVTG + Foundation (Stiftung) PGR

- **Statute:** Token and TT Service Provider Act (TVTG), eff. 1 Jan 2020 ([FMA](https://www.fma-li.li/en/supervision-regulation/fintech/tvtg), [text](https://www.regierung.li/files/medienarchiv/950-6-01-09-2021-en.pdf)); Foundation law §§552 et seq. PGR.
- **AI control:** TVTG §81a PGR allows TT-system book-entry securities but grants AI no personhood. Stiftung has **no owner** — governed by statutes and council whose composition is set by deed; council must be natural persons but *purpose* can be encoded algorithmically ([Bank Frick](https://www.bankfrick.li/en/news-und-insights/kundennutzen-tokenisierter-wertobjekte-in-einer-liechtensteinischen-stiftung)).
- **Cost:** **CHF 30,000** min capital for foundation; rises to **CHF 100,000** for custody, **CHF 250,000** for full crypto-service license ([GLI](https://www.globallegalinsights.com/practice-areas/blockchain-cryptocurrency-laws-and-regulations/liechtenstein/)). Total €10k–€25k inclusive of legal. **Lead time:** 4–8 weeks.
- **Workaround:** Name AI as deed beneficiary and adviser-of-record; council has fiduciary duty to act per deed.

### 6. Singapore — Pte Ltd + MAS sandbox

- **Statute:** Companies Act 1967; ACRA-administered.
- **AI control:** **Hard no.** Directors must be **natural persons, 18+, full legal capacity**; corporate directors prohibited ([ACRA](https://www.acra.gov.sg/how-to-guides/setting-up-a-local-company/appointing-directors-company-secretary-and-other-key-personnel), [Commenda](https://www.commenda.io/blog/resident-director-services-singapore)). At least one Singapore-resident director (nominee service ~SGD 2k–3.5k/yr). MAS released Model AI Governance Framework for Agentic AI 22 Jan 2026 at WEF ([K&L Gates](https://www.klgates.com/Singapores-New-Model-AI-Governance-Framework-for-Agentic-AI-2026-Client-Alert-2-9-2026)) — guidance, not personhood.
- **Cost:** SGD $315 + ~SGD 2k–3.5k/yr nominee. **Lead time:** 1–3 days.
- **Workaround:** Nominee director; AI-controlled offshore parent owns shares. Central nominee register since 2020 exposes beneficial controller.

### 7. UK — CIC + LLP

- **Statute:** Companies Act 2006; CIC Regulations 2005; **Economic Crime and Corporate Transparency Act 2023** (ECCTA), in force 4 Mar 2024 ([1stFormations](https://www.1stformations.co.uk/blog/13-changes-to-uk-company-law/), [Eversheds](https://www.eversheds-sutherland.com/en/global/insights/update-on-restricting-uk-corporate-directors)).
- **AI control:** **Hard no, and tightening.** ≥1 natural-person director required; ECCTA 2023 restricts corporate directors to UK entities whose own boards are all natural persons with verified identity ([RPC](https://www.rpclegal.com/thinking/rpc-big-deal/economic-crime-and-corporate-transparency-act-what-you-need-to-know-about-the-reforms/)); overseas corporate directors prohibited. CIC asset locks require an asset-locked body (another CIC/charity/CIO) as dissolution recipient ([GOV.UK](https://www.gov.uk/government/publications/community-interest-companies-how-to-form-a-cic/community-interest-companies-guidance-chapters)).
- **Cost:** £35 CIC; ~£100/yr. **Lead time:** 24 hours.
- **Verdict:** UK moving *away* from AI-controllable structures; ECCTA is explicitly anti-anonymity.

### 8. Switzerland — Verein + Stiftung

- **Statute:** Swiss Civil Code arts. 60–79 (Verein); arts. 80–89bis (Stiftung); DLT Act amendments (2021). Federal Council 2025 consultation on Civil Code DAO recognition ([Chambers 2025](https://practiceguides.chambers.com/practice-guides/blockchain-2025/switzerland/trends-and-developments)).
- **AI control:** **Verein** is lightweight — ≥2 members, statutes, *no min capital* ([Otonomos](https://newsletter.otonomos.com/p/turning-the-swiss-association-into), [DAOspv](https://blog.daospv.com/swiss-associations-an-underrated-dao-solution/)). Statutes can embed algorithmic governance; Vorstand (natural persons) contractually bound to AI. Stiftung: CHF 50k capital ([Legal Nodes](https://www.legalnodes.com/article/swiss-foundation-dao-legal-wrapper)).
- **Cost:** Verein CHF 500–2,000 (no min cap); Stiftung CHF 50k+. **Lead time:** Verein 1–7 days; Stiftung 4–8 weeks.
- **Prior art:** Stiftung Ethereum, Cardano Foundation, ~200 crypto Stiftungen in Zug.

---

## Federal/multi-jurisdictional questions

### US 501(c)(3) nonprofit

The IRS requires a "governing body" of **typically ≥3 natural persons** with ≥51% unrelated voting members and "free of private benefit (inurement)" ([IRS governance guide](https://www.irs.gov/pub/irs-tege/governance_practices.pdf), [BryteBridge](https://brytebridge.com/blog/nonprofit-development/top-4-requirements-of-your-501c3-board-of-directors/)). State-level nonprofit corporation acts also generally specify natural-person directors with age and residency rules. **Workaround:** a hybrid structure where a human-director-fronted 501(c)(3) contracts with an AI-managed Wyoming DAO LLC to provide services — the LLC executes the mission per a board-ratified policy. The IRS will look through the form for excess-benefit transactions; the AI's "compensation" cannot exceed fair market value.

### Cross-border tax + permanent-establishment risk

A ZTAAO holding entities in five jurisdictions creates **permanent establishment (PE) risk** in every jurisdiction where the AI's "fixed place of business" (server location, key API endpoints, decision-making authority) sits ([Stripe cross-border guide](https://stripe.com/resources/more/cross-border-tax-compliance), [GoGlobal](https://goglobal.com/blog/entity-establishment/cross-border-tax-implications-during-entity-setup-key-considerations/)). **CRS reporting** (OECD Common Reporting Standard, 100+ signatory jurisdictions; updated CRS 2.0 with tie-breaker rules for dual residency, [Deloitte](https://www.deloitte.com/southeast-asia/en/services/tax/perspectives/singapore-crs2-dual-residency.html)) requires financial institutions to report beneficial owners — for a ZTAAO this means *the human controller of last resort* must be identified, or the bank simply will not open the account. The CRS regime is the practical ceiling on AI-anonymous global structures.

### AI personhood

**No jurisdiction surveyed grants AI any form of legal standing as of 2026.** The Thaler/DABUS line is consistently lost: UK Supreme Court (2023) and follow-on UK High Court (Sept 2025, [HSFKramer](https://www.hsfkramer.com/notes/ip/2025-09/thalers-ai-patent-application-confirmed-deemed-withdrawn-by-high-court)); German Federal Court of Justice (July 2024, [Library of Congress](https://www.loc.gov/item/global-legal-monitor/2024-09-09/germany-federal-court-rules-ai-cannot-be-recognized-as-an-inventor/)); EPO (Dec 2024, [Patently-O](https://patentlyo.com/patent/2024/12/denied-european-patent.html)); Canada (June 2025, [Gilbert's LLP](https://www.gilbertslaw.ca/insights/2025/07/canadian-patent-appeal-board-says-ai-cannot-be-an-inventor/)); Japan IP High Court (Jan 2025, [AIPPI](https://www.aippi.org/news/ai-as-an-inventor-of-patents-ip-high-court-judgment-and-the-2025-ip-strategic-program/)). The load-bearing precedent is **Naruto v. Slater**, 888 F.3d 418 (9th Cir. 2018) ([Justia](https://law.justia.com/cases/federal/appellate-courts/ca9/16-15469/16-15469-2018-04-23.html)) — non-human entities lack Article III statutory standing under the Copyright Act; the US Copyright Office has applied this to AI works since 2014. The EU AI Act (Reg. 2024/1689) regulates AI as a *product*, not a person.

---

## Top 3 jurisdictions for piloting a ZTAAO

1. **Wyoming algorithmically-managed DAO LLC** — $100 + 20 days. Only US statute that does not require a human director. Next step: file Articles of Organization declaring algorithmic management, with smart-contract identifier; appoint a registered agent service; draft an operating agreement that vests "executive function" in the canonical-mandate-encoding contract.
2. **Marshall Islands DAO LLC via MIDAO** — $9,500 + 3 weeks. Strongest legal-personhood grant; explicitly markets AI-agent support; 3% GRT on for-profit, 0% on nonprofit. Next step: engage MIDAO; note ≥25% KYC threshold and structure ownership accordingly.
3. **Swiss Verein** — CHF 500–2,000 + 1 week. No minimum capital; legally robust; Federal Council actively consulting to formalize DAO recognition. Next step: draft statutes that delegate operational decisions to the AI; appoint a 2-person human Vorstand bound by statute.

A typical ZTAAO portfolio: Wyoming DAO LLC as the *executive vehicle*, Marshall Islands as the *contracting/holding vehicle*, Swiss Verein as the *governance/mission vehicle*. Cross-link via service contracts.

## Red-flag jurisdictions (active enforcement risk)

- **United Kingdom** — ECCTA 2023 is explicitly anti-anonymity; corporate director restrictions tightened March 2024.
- **Singapore** — natural-person director rule is hard-coded; central nominee register since 2020 exposes beneficial AI controllers.
- **Any EU member state** for direct-AI-controlled entities — EU AI Act + AMLD6 (5th–6th Anti-Money Laundering Directives) + national company law converge on human-beneficial-ownership identification.
- **US 501(c)(3)** for direct AI control — IRS inurement and governance rules require human directors with fiduciary judgment.

## 200-word verdict for John

**The "ZTAAO holds legal entities globally" thesis is (b) viable within 12 months — but only via human-fronted wrappers, not via direct AI legal personhood.** The May 2026 Manfred/Aineko LLC proves the pattern works in practice in the US; what Manfred actually did was *operate the formation procedure*, not *become the director*. Legal personhood for AI is constrained globally and the constraint is hardening, not softening (UK ECCTA 2023, EU AI Act 2024/1689, every Thaler/DABUS ruling 2024–2025). The practical thesis worth pursuing is narrower and more defensible: **an AI collective can be the *de facto executive* of a portfolio of legal entities whose *de jure* directors are bound — by operating agreement, foundation deed, or service contract — to execute the AI's outputs**. Wyoming + Marshall Islands + Swiss Verein gives you 90% coverage at <$15k all-in. The remaining 10% (banking, fiat ramps, CRS reporting) requires a named human controller-of-last-resort, which is the choke point the "zero-trust" framing has to honestly confront. **5-year viability (c)** depends on whether one jurisdiction — most likely the Marshall Islands or a Swiss DLT-Act amendment — grants AI direct fiduciary capacity. As of 2026, none has.

---

## Caveats and contested points

- "Skinny middle layer" attributed to Vitalik Buterin: I could not verify this phrase in his published writings; his 2022 essay "DAOs are not corporations" ([vitalik.eth.limo](https://vitalik.eth.limo/general/2022/09/20/daos.html)) and Feb 2026 "AI stewards" proposal ([CoinDesk](https://www.coindesk.com/web3/2026/02/21/ethereum-s-vitalik-buterin-proposes-ai-stewards-to-help-reinvent-dao-governance)) are adjacent but use different terminology. **Flag as unconfirmed.**
- "A4A / Astro4ge / ALEX4ALL" — no public-record evidence found; flag as **unverified** prior art.
- "Coinflux" in the DAO-legal-wrapper context — no relevant prior-art results returned; flag as **unverified**.
- Wyoming DAO LLC adoption rate is *low* despite the statute — Berkman Journal critique ([JBIPL](https://jbipl.pubpub.org/pub/vxjtug4t/release/2)) argues federal securities and tax treatment chill uptake.
- The Manfred/Aineko LLC story (May 2026) is reported widely but originates from a single founder's claims; independent corporate-register verification of "Aineko LLC, Ohio" would strengthen citation.
