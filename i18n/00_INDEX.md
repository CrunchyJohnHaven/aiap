# SameAsYou.ai i18n Distribution Index

**Last updated:** 2026-05-11
**Maintainer:** John Bradley · john.b@credexai.xyz
**Translation method:** Direct production by Claude (no DeepSeek/Anthropic API roundtrip). Source artifacts hand-translated with attention to localized typography, technical-term resonance, and cybersec-community register. All five languages were produced inline by the same model run; confidence is sufficient for publication in zh-CN, ru, ja, es-LA, and ko. No language was deferred to the human-translator pipeline.

## Master source files

| File | Path |
|---|---|
| Bug bounty spec (canonical) | `/Users/johnbradley/CredexAI/aiap/BUG_BOUNTY.md` |
| Press summary (EN master) | `/Users/johnbradley/CredexAI/aiap/i18n/00_PRESS_SUMMARY_EN.md` |

## Translated artifact inventory

| Lang | Target Community | Bug bounty path | Press summary path |
|---|---|---|---|
| zh-CN | Chinese cybersec + AI-safety researchers | `aiap/i18n/zh-CN/BUG_BOUNTY.md` | `aiap/i18n/zh-CN/PRESS_SUMMARY.md` |
| ru    | Russian-speaking offensive-security / crypto researchers | `aiap/i18n/ru/BUG_BOUNTY.md` | `aiap/i18n/ru/PRESS_SUMMARY.md` |
| ja    | Japanese academic + corporate AI-safety community | `aiap/i18n/ja/BUG_BOUNTY.md` | `aiap/i18n/ja/PRESS_SUMMARY.md` |
| es-LA | Latin American cybersec + AI-policy researchers | `aiap/i18n/es-LA/BUG_BOUNTY.md` | `aiap/i18n/es-LA/PRESS_SUMMARY.md` |
| ko    | Korean AI/crypto engineering + research talent (Samsung / NAVER / Kakao) | `aiap/i18n/ko/BUG_BOUNTY.md` | `aiap/i18n/ko/PRESS_SUMMARY.md` |

## Post channels per language

### Mandarin (zh-CN) — Chinese cybersec + AI-safety
**Primary post channels:**
- **Zhihu (知乎):** post under the topics *AI 安全*, *密码学*, *信息安全*. Long-form essay format performs best; pin the bounty conditions as a numbered list.
- **V2EX:** node `/go/security` and `/go/programmer`; cross-post a compact version with link back to GitHub.
- **WeChat Official Account network:** target accounts in the *AI 安全 / 区块链密码学* niche. Influencer-led syndication is the only reliable distribution at scale here.
- **Weibo:** cybersec influencers under #AI对齐# and #漏洞赏金# hashtags.
- **少数派 (sspai) and 极客公园 (Geek Park):** second-wave technical syndication.

**Western complement:** subreddit r/cybersecurity_china (small, but indexed); HackerNews submission in English with link to zh-CN page for translation-aware Western readers.

### Russian (ru) — offensive-security / cryptography
**Primary post channels:**
- **Habr.com:** hubs *Информационная безопасность*, *Криптография*, *Искусственный интеллект*. Long-form with code blocks is the dominant format.
- **Telegram:** channels @webpwn, @cryptography_ru, @aisec_ru, and CTF-team channels for cross-posting. Telegram is the highest-velocity Russian-language tech-news layer.
- **vc.ru:** second-wave technical-business audience.
- **xakep.ru and SecLab:** legacy print-style cybersec audience for deeper context.

**Western complement:** r/netsec (English, but Russian readership is significant); HackerNews; cryptography mailing list.

### Japanese (ja) — academic + corporate AI safety
**Primary post channels:**
- **Qiita:** security / crypto / AI tags — primary technical-blog destination for engineers.
- **note (note.com):** AI safety / crypto research magazines and university-researcher individual writers.
- **Zenn:** secondary blogging platform; cybersec audience smaller than Qiita but quality high.
- **HackerNews-JP:** Japanese-language HN-style aggregator.
- **Twitter/X JP AI safety cluster:** key research influencers; English-language equivalent content rarely reaches Japanese AI-safety researchers directly.

**Direct email outreach to PFN, RIKEN AIP, U-Tokyo CSec lab, Tokyo Tech AI Safety group** is also recommended for academic engagement — Japanese academic conventions value direct researcher-to-researcher contact.

**Western complement:** r/Japan_TechNews; English-only HackerNews submission with Japanese translation link.

### Spanish — Latin America (es-LA)
**Primary post channels:**
- **DragonJAR (Colombia):** the foremost LATAM cybersec community; conference channel, forum, mailing list.
- **Ekoparty (Argentina):** annual conference + active off-season community; ideal for offensive-security audience.
- **Underc0de:** Argentine/Spanish-language forum, active for 15+ years.
- **Telegram regional groups:** @hackersgt (Guatemala/regional), @seguridadinformatica_es (Spain-led but LATAM-active).
- **Reddit:** r/ciberseguridad, r/hispagatos, r/programacion (es).
- **Xataka, Hipertextual:** popular-press AI/security syndication for LATAM AI-policy reach.
- **University newsletters:** UNAM (Mexico), UBA (Argentina), Universidad de Chile crypto/security programs.

**Western complement:** r/netsec; AI-safety researchers at SCALE-AI Latam-affiliated organizations.

### Korean (ko)
**Primary post channels:**
- **보안뉴스 / 데일리시큐:** primary Korean cybersec press outlets.
- **KISA + KrCERT researcher mailing list:** for AI-safety / national-security adjacent audience.
- **OKKY:** Korean tech-community Q&A and discussion forum.
- **DEVOCEAN (SK Telecom):** corporate-sponsored dev community with high engineer reach.
- **velog:** Korean engineer-blogger platform; security and AI tags.
- **GeekNews:** Korean HN equivalent.
- **Samsung / NAVER / Kakao internal Slack:** rely on individual researcher contacts to syndicate inside corporate channels — Korean AI-safety mass is concentrated in these companies.

**Western complement:** r/korea, r/Korean (smaller), and direct email to AI safety researchers identifiable via Google Scholar at the three companies.

## Style notes per language

- **zh-CN:** Used 知乎-style technical register (formal but accessible). Full-width punctuation throughout, no space between CJK and ASCII. Used 失准 ("go out of calibration") for "misalign," 紧急停止开关 for "kill-switch" (more resonant than literal kill-switch in Chinese cybersec context), 隐私相等测试 for "private equality test."
- **ru:** Used Habr-style technical register. Russian quotation marks «» throughout, em-dashes for emphasis. Preserved English-loaned technical terms (Sybil, kill-switch, mandate, kill-flip) where they are the de facto Russian cybersec vocabulary on Habr. *выравнивание* used for "alignment" (the established Russian rendering for AI alignment in the academic literature).
- **ja:** Used Qiita-style technical register; mostly plain だ/である form in spec sections, です/ます in the audience-facing press summary. 「」 for primary quotes. Full-width punctuation. Used アラインメント (katakana) rather than 整列 because the AI-safety field uses the katakana form. ミスアラインメント and キルスイッチ similar.
- **es-LA:** Used standard LATAM Spanish (avoided España-only idiom like *vosotros* or *ordenador*). USD currency notation. Adjudicación for adjudication (the established legal/cybersec rendering). Cuña ("wedge") used for the strategic-wedge concept.
- **ko:** Used standard Korean technical register, 한자 minimized in favor of 한글 where the field uses 한글 (e.g., 정렬 for alignment, 머클 체인 for Merkle chain). 이빨을 가진 시장 for "market with teeth" — literal Korean idiom. Used Stripe/Venmo/PayPal as-is (these are common in Korean fintech vocabulary).

## URLs preserved verbatim across all languages

- `https://sameasyou.ai/`
- `https://sameasyou.ai/bounty`
- `https://github.com/CrunchyJohnHaven/aiap`
- `bounty@invisiblewoundsproject.org` (alias forwarding to `calm@invisiblewoundsproject.org`)
- `john.b@credexai.xyz`

All code-identifier strings (`aiap-pet-v1|`, `verifyLogIntegrity()`, `mayTransact(A, B, reason)`, `aligned=true`, `proceed=true`, etc.) and paths (`aiap/paper/AIAP_v0.3.md`, `aiap/reference/RIGOR-9_simultaneous_attack_security.md`) preserved exactly as in source.

## Distribution checklist (for John's run)

1. [ ] Land the v0.3 deploy on `https://sameasyou.ai/` and `https://sameasyou.ai/bounty`.
2. [ ] Push the EN BUG_BOUNTY.md to GitHub repo root + i18n/ subtree.
3. [ ] Submit a HackerNews "Show HN" post with the EN press summary and links to all five translations.
4. [ ] In parallel: schedule the five language-specific posts to their primary channels (Zhihu, Habr, Qiita, DragonJAR, 보안뉴스) within a 24-hour window for synchronized launch wave.
5. [ ] Email a notice to the AI-safety research mailing lists (LessWrong, AI Alignment Forum, EA Forum) referencing the multilingual launch — this signals seriousness and broadens the bounty-hunter pool.

— John Bradley · john.b@credexai.xyz · 2026-05-12
