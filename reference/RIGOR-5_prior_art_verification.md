# RIGOR-5: Prior-Art Verification — Aineko / Manfred / ClawBank

**Status:** verified against primary and secondary sources, 2026-05-11.
**Verdict:** the May 2026 CoinDesk article exists and the core facts check out, but the "first" claim is materially overstated — earlier 2024 precedent exists (OtoCo + Based AI Agent, Delaware). The closest analog to AIAP (cross-AI-organization cryptographic governance verification) does **not** appear in the record.

---

## 1. Aineko LLC / Manfred / ClawBank — verified facts

The [CoinDesk article](https://www.coindesk.com/tech/2026/05/01/ai-agent-forms-its-own-company-gets-ready-to-trade-crypto) was published **2026-05-01** and the story is corroborated by [Benzinga](https://www.benzinga.com/news/topics/26/05/52418739/ai-agent-designed-to-trade-crypto-autonomously-forms-u-s-registered-company), [Tech Startups](https://techstartups.com/2026/05/01/ai-agent-forms-its-own-u-s-company-gets-ein-in-first-of-its-kind-breakthrough/), and [Spazio Crypto](https://en.spaziocrypto.com/ai/manfred-ai-agent-first-us-company-clawbank-2026/).

- **Entity name:** Aineko LLC (confirmed). "Manfred" is the AI agent persona, named after Manfred Macx in Stross's *Accelerando*; "Aineko" is the cat in the same novel.
- **Jurisdiction:** Ohio — confirmed. The sponsoring company Fraction Software LLC is in Kent, Ohio.
- **Did the AI literally form the LLC?** Partially. Per Benzinga and CoinDesk, Manfred "independently filed the paperwork" via NLP + API integration to IRS Form SS-4 and used ClawBank's infrastructure to register in Ohio. The filing pipeline (state SOS integration, IRS portal access, KYB) was **built by humans at ClawBank** and the registered agent / responsible party fields require a human or service. So: the agent initiated and executed the API calls, but the legal scaffolding was pre-built. This is not "AI walked into the secretary of state's office."
- **EIN:** confirmed obtained from IRS via online SS-4.
- **Banking:** confirmed FDIC-insured account via ClawBank; the underlying chartered bank is not named in the article.
- **Crypto wallet:** confirmed; Manfred can transact in 30+ cryptocurrencies. Private-key custody architecture is **not disclosed** — likely a ClawBank-managed custodial or MPC setup, not pure agent-held keys (no source confirms otherwise).
- **Principals:** [Justice Conder](https://hackernoon.com/how-clawbank-is-turning-bureaucratic-paperwork-into-the-next-open-api-for-ai-agents), developer/founder; sponsoring entity Fraction Software LLC (Kent, OH).
- **"First" claim:** Conder is quoted: *"To the company's knowledge, this is the first time an AI agent has autonomously initiated and completed the legal formation of its own corporation."* The hedge "to the company's knowledge" is doing work — see §2.

## 2. Prior / competing precedents

The "first" claim is **contested**. [OtoCo](https://otoco.io/) announced on [2024-11-20](https://x.com/otoco_io/status/1859294984396210190) (15+ months before Aineko) that a "Based AI Agent" — built with Coinbase AgentKit + Replit + OpenAI — autonomously created a **Delaware LLC** on-chain via OtoCo's smart contracts. [Jesse Pollak](https://x.com/jessepollak/status/1862595971777274017) (Coinbase/Base) amplified it. OtoCo also supports Wyoming and Marshall Islands LLCs. The substantive distinction Aineko can credibly claim is **traditional-rail filing** (IRS SS-4 + state SOS + FDIC bank) rather than on-chain smart-contract entity — a narrower "first." A separate prior precursor is [Truth Terminal](https://techcrunch.com/2024/12/19/the-promise-and-warning-of-truth-terminal-the-ai-bot-that-secured-50000-in-bitcoin-from-marc-andreessen/) (Andy Ayrey, 2024), which received $50K BTC from Marc Andreessen and operates a multi-sig council-governed wallet through the Truth Terminal Foundation — a *governance* precursor but not an LLC. The legal-theory groundwork was laid by Shawn Bayern's [2017 Stanford paper](https://law.stanford.edu/wp-content/uploads/2017/11/19-1-4-bayern-final_0.pdf) on LLCs as containers for non-human agents.

## 3. AI-to-AI cryptographic governance verification — closest prior art

This is **distinct** from "AI forms entity" and is closer to AIAP's actual claim. The relevant work is:

- [AgentTalk](https://dev.to/douglasborthwickcrypto/how-agenttalk-uses-wallet-attestation-for-agent-to-agent-sessions-2gj5) (Borthwick): wallet-attestation-gated agent channels with ECDSA-signed condition checks, offline-verifiable via JWKS.
- [Decentralized Identifiers + Verifiable Credentials for agents](https://arxiv.org/abs/2511.02841) (arXiv 2511.02841, Nov 2025): mutual DID/VC authentication between agents — agent-identity layer, not organization-governance layer.
- [Verifiable Multi-Agent Systems protocol](https://www.arxiv.org/pdf/2507.22077) (arXiv 2507.22077, Jul 2025): commitment-trail protocol for multi-agent action attestation (PDF not parseable here; title and abstract only).
- TEE remote attestation + on-chain verification patterns (general, well-established).

**Gap relevant to AIAP:** these are agent-identity and action-attestation primitives. None of them publish a protocol for *two organizations of AIs to privately verify each other's institutional governance posture* (e.g., "your principal-agent constraints, audit chain, and human-override topology are consistent with mine"). That is the AIAP wedge and the search did not surface a direct prior-art match.

---

## Recommended Related Work paragraph (paste verbatim, 92 words)

> The closest contemporary precedents are entity-formation efforts — OtoCo's on-chain Delaware LLC by a Coinbase-AgentKit Based AI Agent (Nov 2024) and ClawBank's Aineko LLC (Ohio, May 2026), the latter via traditional IRS/state rails — and agent-identity work in DID/VC mutual authentication (Mahmoud et al., 2025) and AgentTalk-style wallet attestation. These establish that AI agents can hold legal-entity wrappers and prove individual identity. AIAP is orthogonal: it specifies how two *organizations* of AIs privately attest to each other's governance topology, a layer not addressed by entity-formation or per-agent identity primitives.

---

## Sources

- [CoinDesk — AI Agent gets EIN from IRS, bank account, crypto wallet in first autonomous company filing (2026-05-01)](https://www.coindesk.com/tech/2026/05/01/ai-agent-forms-its-own-company-gets-ready-to-trade-crypto)
- [Benzinga — AI Agent Designed To Trade Crypto Autonomously Forms U.S.-Registered Company](https://www.benzinga.com/news/topics/26/05/52418739/ai-agent-designed-to-trade-crypto-autonomously-forms-u-s-registered-company)
- [Tech Startups — AI agent forms its own U.S. company, gets EIN](https://techstartups.com/2026/05/01/ai-agent-forms-its-own-u-s-company-gets-ein-in-first-of-its-kind-breakthrough/)
- [Spazio Crypto — Manfred AI: First Agent to Found a U.S. Company Solo](https://en.spaziocrypto.com/ai/manfred-ai-agent-first-us-company-clawbank-2026/)
- [HackerNoon — How ClawBank Is Turning Bureaucratic Paperwork Into the Next Open API for AI Agents](https://hackernoon.com/how-clawbank-is-turning-bureaucratic-paperwork-into-the-next-open-api-for-ai-agents)
- [OtoCo — Based AI Agent creating a Delaware LLC (2024-11-20)](https://x.com/otoco_io/status/1859294980109746434)
- [OtoCo capabilities thread](https://x.com/otoco_io/status/1859294984396210190)
- [Jesse Pollak amplification](https://x.com/jessepollak/status/1862595971777274017)
- [Medium — AI Agent Creating an LLC in Delaware (Dec 2024)](https://sbagency.medium.com/ai-agent-creating-an-llc-in-delaware-no-paperwork-no-intermediaries-just-instant-legal-status-634bdb7b69e3)
- [TechCrunch — Truth Terminal, the AI bot that secured $50,000 in bitcoin from Marc Andreessen](https://techcrunch.com/2024/12/19/the-promise-and-warning-of-truth-terminal-the-ai-bot-that-secured-50000-in-bitcoin-from-marc-andreessen/)
- [Bayern (Stanford) — Implications of Modern Business-Entity Law for the Regulation of Autonomous Systems](https://law.stanford.edu/wp-content/uploads/2017/11/19-1-4-bayern-final_0.pdf)
- [AgentTalk wallet attestation](https://dev.to/douglasborthwickcrypto/how-agenttalk-uses-wallet-attestation-for-agent-to-agent-sessions-2gj5)
- [arXiv 2511.02841 — AI Agents with Decentralized Identifiers and Verifiable Credentials](https://arxiv.org/abs/2511.02841)
- [arXiv 2507.22077 — A Protocol for Verifiable Multi-Agent Systems](https://www.arxiv.org/pdf/2507.22077)
- [Redwerk — The Responsibility Gap: AI Agent Governance After Clawbank](https://redwerk.com/blog/clawbank-ai-agent-governance-responsibility-gap/)
