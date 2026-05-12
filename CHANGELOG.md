# CHANGELOG

All notable changes to the AIAP protocol stack are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to a date-versioned scheme aligned with the same-day rigor-sprint methodology.

---

## [security-infra-2026-05-12] — 2026-05-12 (security disclosure infrastructure)

### Added
- **`SECURITY.md`** — GitHub-standard security policy. Tiered bounty ($100 docs / $500 impl / $5,000 cryptographic / $10,000 protocol-level), 90-day responsible-disclosure window with day-90 forced publication, formal out-of-scope list, RFC 9116-compliant `security.txt` reference, safe-harbor clause.
- **PGP key for `security@thecreativitymachine.ai`**: Ed25519 signing + Cv25519 encryption, fingerprint `2986 EAC8 4A95 0330 86F0 CD22 6000 CFB6 7508 8DE8`, expires 2028-05-11. Public key at `security-public.asc` and `https://sameasyou.ai/.well-known/security-public.asc`.
- **`scripts/generate-security-pgp-key.sh`** — regeneration script for rotation / new-maintainer handoff.
- **`crisis_comms/`** — five pre-staged disclosure templates: Tier 3 acceptance, Tier 4 protocol break + claim withdrawal, day-90 unpatched publication, PGP key compromise, bounty-payout dispute. Complements (does not duplicate) the launch-trajectory templates at `CrunchyJohnHaven/calm-vault/crisis_comms/`.

### Process
- `BUG_BOUNTY.md` retained as the historical record of the v1 single-tier ($100) falsifiability bounty. `SECURITY.md` supersedes for **vulnerability disclosures** reported after 2026-05-12.

---

## [v0.3.0-frozen] — 2026-05-11

### Major
- **Layer 3 universal kill switch** added. Stake-bonded any-witness flip with FROST-style threshold counter-flip. No single party — including the protocol authors — can fire alone.
- **§10 Simultaneous-Attack Security property (SP-SIMUL)** formalized. Distributed-trust property under joint witness / kill-share / reporter quorum compromise. Cites Lamport-Shostak-Pease (1982), Castro-Liskov (1999), FROST RFC 9591, Sigsum.
- **Carfax-for-AI-agents** retail framing adopted as the public-facing one-sentence model.

### Incorporated
- All findings from nine same-day adversarial reviews (RIGOR-1 through RIGOR-9) on disk in `reference/`.
- HKDF-derived nonces in PET (patches the correlated-PRNG attack found in RIGOR-1).
- Canonicalization scheme (NFC + lowercase + collapse-whitespace + trim + domain-separator) for mandate hashing.

### Tests
- 38 protocol tests passing across three functional suites (33 functional + 5 cryptographic-primitive).
- Fourth suite `attack-tests.ts` intentionally demonstrates §10 documented limitations.
- Test artifacts pinned to the v0.3.0-frozen git tag at 22:00 ET 2026-05-11.

### Substrate
- Public attribution to Koushik Gavini (Principal Blockchain Architect at Charles Schwab) recorded 2026-05-11 17:52 ET as inventor of the zero-trust verification technology AIAP applies.

---

## [v0.2] — 2026-05-11 (same day, post-rigor-sprint)

### Fixed
- 2 of 8 attack vectors found in RIGOR-1 patched: (a) dictionary attack against small directive spaces (operational mitigation at credentialing-layer rate limit), (b) correlated-PRNG attack against compromised entropy (HKDF-derived nonces).

---

## [v0.1] — 2026-05-11 (initial)

### Added
- AIAP DH-PET on NIST P-256 (Layer 1)
- S5 append-only Merkle log + Sybil-resistant reporter gate (Layer 2)
- Reference implementation in 1,500 lines TypeScript
- 9 same-day adversarial reviews conducted in parallel

---

## Future

### v0.4 — committed
- **Lean / Coq formal-verification of L3** kill-switch composition under §10's adversary model
- **Rust reference implementation** for production-side deployment
- **RIGOR-10** review (solicited externally; bounty open at $100, doubles for AI-lab staff)
- Privacy-preserving identity layer extension for the `<yourname>.ai` living-book-AI product

### v0.5 — under consideration
- Formal-verification report from an academic working group
- Integration test against a public AI lab's deployed agent (subject to lab consent)
- Cross-protocol bridge to MCP / A2A / AIP at the credentialing layer

---

— *governed by protocol · 38/38 tests passing*
