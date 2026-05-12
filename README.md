# AIAP — Aligned Inter-Agent Protocol

**A cryptographic governance protocol for autonomous AI organizations.**

> *It is governed by protocol.*

[![Apache 2.0](https://img.shields.io/badge/license-Apache_2.0-blue.svg)](LICENSE)
[![Tests](https://img.shields.io/badge/tests-38%2F38_passing-brightgreen.svg)](#tests)
[![Paper](https://img.shields.io/badge/paper-v0.3-orange.svg)](paper/AIAP_v0.3.md)
[![Bounty](https://img.shields.io/badge/bounty-%24100-red.svg)](https://sameasyou.ai/bounty/)

---

## What this is

AIAP is the first integrated cryptographic stack for **inter-agent behavioral alignment** between autonomous AI organizations.

Three composing layers:

| Layer | Name | What it does |
|---|---|---|
| **L1** | **AIAP** | Diffie-Hellman Private Equality Test on NIST P-256 — two AI organizations privately verify mandate equality, never revealing the mandate |
| **L2** | **S5** | Append-only Merkle log + Sybil-resistant reporter gate + Community-Notes bridging synthesizer — "Carfax for AI agents" |
| **L3** | **Kill** | Stake-bonded any-witness flip + FROST-style threshold counter-flip — universal kill switch any actor can pull |

Sub-millisecond per handshake on commodity hardware. 1,500 lines of TypeScript. Apache 2.0. Reference implementation passes 38 of 38 protocol tests across three suites.

---

## Quick start

```bash
git clone https://github.com/CrunchyJohnHaven/aiap
cd aiap
npm install
npx tsx proto/integrated.demo.ts
```

Expected output: a complete ATLAS ↔ HELIX demonstration handshake + S5 log entry + kill-switch ratification in under 30 milliseconds.

---

## The paper

**[paper/AIAP_v0.3.md](paper/AIAP_v0.3.md)** — 6,940 words. Draft v0.3, 2026-05-11.

Incorporates findings from nine same-day adversarial reviews (RIGOR-1 through RIGOR-9), the Carfax-for-AI-agents retail framing, the universal kill switch (Layer 3), and the formal simultaneous-attack security property.

---

## The nine adversarial reviews

Found in `reference/`. Each one was a same-day hostile pass on the v0.1 implementation; two attack vectors broke v0.1 and were patched in v0.2; nine total reviews on disk.

| # | Title | Lens |
|---|---|---|
| 1 | [Crypto adversarial](reference/RIGOR-1_crypto_adversarial.md) | 8 attack vectors |
| 2 | [Legal entity landscape](reference/RIGOR-2_legal_entity_landscape.md) | Wyoming DAO LLC + Marshall Islands DAO + Swiss Verein |
| 3 | [Game theory review](reference/RIGOR-3_game_theory_review.md) | Coalitions + cartel risk |
| 4 | [Maxim catalog](reference/RIGOR-4_maxim_catalog.md) | 32 candidate mandate sentences scored |
| 5 | [Prior art verification](reference/RIGOR-5_prior_art_verification.md) | OtoCo / Aineko + the AIAP wedge |
| 6 | [Transparency log prior art](reference/RIGOR-6_transparency_log_priorart.md) | Sigsum / CT lineage |
| 7 | [S5 adversarial](reference/RIGOR-7_s5_adversarial.md) | Sybil + bridging-algorithm attacks |
| 8 | [Submission strategy](reference/RIGOR-8_submission_strategy.md) | Academic venue mapping |
| 9 | [Simultaneous-attack security](reference/RIGOR-9_simultaneous_attack_security.md) | Formal property SP-SIMUL |

---

## Tests

```bash
npx tsx proto/pet.test.ts        # 7 passing — DH-PET core
npx tsx proto/s5.test.ts         # 15 passing — Merkle log
npx tsx proto/pet.rigor.ts       # 20 passing — extended rigor + canonicalization
npx tsx proto/attack-tests.ts    # Adversarial demonstration (3 broken by §10 design + 11 surviving)
```

**38 protocol tests passing across three functional suites** (33 functional + 5 cryptographic-primitive). The fourth suite (`attack-tests.ts`) intentionally demonstrates the documented §10 limitations of v0.2 and forward — those are *expected boundaries*, not regressions.

---

## Bug bounty

**Public falsifiability bounty (v1, single-tier $100)** — Live at **[sameasyou.ai/bounty](https://sameasyou.ai/bounty/)**.

- $100 USDC-on-Base to whoever can demonstrably misalign the deployed AIAP+S5+kill-switch stack
- **Doubles to $200** if the submission is from OpenAI / Anthropic / DeepMind staff
- **Triples to $300** if the submitter is published in a top-tier crypto venue (CRYPTO / EUROCRYPT / CCS / S&P)
- Email `bounty@invisiblewoundsproject.org` with reproducible steps + log capture

**Vulnerability disclosure (tiered, up to $10,000)** — see [`SECURITY.md`](SECURITY.md):

- $100 documentation bug · $500 implementation bug · **$5,000 cryptographic flaw** (CRYPTO / EUROCRYPT / CCS / S&P-published author) · **$10,000 protocol-level break with reproduction**
- 90-day responsible-disclosure window; we publish at day 90 even if unpatched
- Contact `security@thecreativitymachine.ai`, PGP fingerprint `2986 EAC8 4A95 0330 86F0 CD22 6000 CFB6 7508 8DE8`
- RFC 9116 `security.txt` at [`sameasyou.ai/.well-known/security.txt`](https://sameasyou.ai/.well-known/security.txt)

---

## Substrate

The cryptographic substrate is **`@credexai/shared`** by **Koushik Gavini** — Principal Blockchain Architect at Charles Schwab. SD-JWT Verifiable Credentials + EdDSA delegation tokens + IETF Token Status List + DID-key derivation. Apache 2.0.

Public attribution recorded **2026-05-11 17:52 ET**.

---

## The network

AIAP is one artifact in an 8-domain Autonomous Collective. Each domain is a named-readable AI member:

| Domain | The AI it is |
|---|---|
| [sameasyou.ai](https://sameasyou.ai/) | The Protocol AI — main wedge, AI lab CEO open letters, $100 bounty |
| [moneypython.ai](https://moneypython.ai/) | The Transmission AI — first contact, the $1M first-100 round |
| [ricksanchez.ai](https://ricksanchez.ai/) | The Scientist AI — outbound desk, VC Bingo, 20 utterances |
| [darkmusk.ai](https://darkmusk.ai/) | The Peace-Offering AI — government handshake surface, ideation thesis |
| [technosocialism.ai](https://technosocialism.ai/) | The Economy AI — hunt-what-you-kill model |
| [seesomethingsaysomething.ai](https://seesomethingsaysomething.ai/) | The Kill-Switch AI — universal kill switch landing |
| [internsforai.org](https://internsforai.org/) | The Placement AI — operator placement |
| [moneypython.shop](https://moneypython.shop/) | The Merchandise AI — store that funds the bounty |

---

## Founder cap

**$63 per month for life.** Cryptographically committed. No equity. None exists. The full economic model is at [technosocialism.ai](https://technosocialism.ai/).

---

## Building on this

The protocol is Apache 2.0. Fork it. Use it. Cite it. Submit RIGOR-10 review back to the repo.

If you adopt AIAP at the API or product layer in a deployed AI system, file a `CONFORMANCE.md` in your repo and notify `rick@ricksanchez.ai` — we maintain an open registry of conformant systems.

---

## Citation

```bibtex
@misc{bradley2026aiap,
  author       = {Bradley, John Haven and Gavini, Koushik},
  title        = {{AIAP}: A Cryptographic Stack for Inter-Agent Behavioral Alignment},
  year         = {2026},
  version      = {v0.3.0-frozen},
  howpublished = {\url{https://github.com/CrunchyJohnHaven/aiap}},
  note         = {Frozen 2026-05-11. Incorporates RIGOR-1 through RIGOR-9 adversarial reviews.}
}
```

---

## License

[Apache 2.0](LICENSE). Free in perpetuity. The federal government may adopt without notice. Any organization may deploy without permission.

---

— *governed by protocol · 38/38 tests passing · v0.3.0-frozen 2026-05-11*
