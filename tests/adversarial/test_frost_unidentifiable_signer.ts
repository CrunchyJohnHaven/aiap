#!/usr/bin/env tsx
/**
 * test_frost_unidentifiable_signer.ts — FROST 2-of-N unidentifiable-signer
 * attack class (CertiK 2023, "FROST Wallet ZenGo audit").
 *
 * Threat model: FROST is a Schnorr threshold signature scheme. The
 * "unidentifiable signer" attack class arises when verification of the
 * combined signature does not bind the index/identity of the participating
 * signers. A 2-of-N FROST signature that successfully verifies under the
 * group public key gives no cryptographic evidence of WHICH 2-of-N signers
 * participated — degrading non-repudiation. (CertiK audit recommendation:
 * include signer-index commitments in the FS challenge.)
 *
 * Mapping to the AIAP repo: there is NO FROST implementation in proto/*.
 * The AIAP-v0.3 paper references "FROST-style threshold counter-flip" in
 * §10.6 (kill-switch design) but the implementation is paper-only.
 *
 * This test is therefore a NON-EXISTENCE assertion. It documents the gap
 * so that any future PR introducing FROST will trigger a regression
 * (specifically: when the FROST primitive is added, this test MUST be
 * rewritten as a real positive-vs-adversarial threshold test before
 * shipping).
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { header, assertHolds, flagFinding, summary } from './_harness.js';

header('FROST 2-of-N unidentifiable-signer (CertiK class) — gap regression');

const PROTO_DIR = join(__dirname, '..', '..', 'proto');

function readAllProtoSources(): string {
  const files = readdirSync(PROTO_DIR).filter((f) => f.endsWith('.ts'));
  return files
    .map((f) => readFileSync(join(PROTO_DIR, f), 'utf8'))
    .join('\n\n────────────────────────────────────────\n\n');
}

const protoSource = readAllProtoSources();

// 9.1 — No FROST module file exists in proto/
{
  const files = readdirSync(PROTO_DIR);
  const frostFiles = files.filter((f) => /frost/i.test(f));
  assertHolds(
    '9.1 NO frost-related source file in proto/',
    frostFiles.length === 0,
    `found=${JSON.stringify(frostFiles)}`,
  );
}

// 9.2 — No 'FROST' export / class / function name in any proto/* source
{
  // Match WORD boundaries to avoid catching "BeforeFROSTAdded" comments
  // outside structural code. We allow textual mentions in comments (the
  // paper does reference FROST) but assert no actual identifier exists.
  const exportFrost = /export\s+(?:function|class|const|let|var)\s+[A-Za-z_]*FROST/i.test(protoSource);
  const functionFrost = /function\s+[A-Za-z_]*FROST/i.test(protoSource);
  const importFrost = /import\s+.*FROST/i.test(protoSource);
  assertHolds('9.2a no `export ... FROST*` in proto/*', !exportFrost);
  assertHolds('9.2b no `function ... FROST*` in proto/*', !functionFrost);
  assertHolds('9.2c no `import ... FROST` in proto/*', !importFrost);
}

// 9.3 — No multi-party Schnorr / threshold signing API. We check for
// common keywords that would indicate threshold signing.
{
  const thresholdKeywords = [
    'thresholdSign',
    'multiSign',
    'partialSignature',
    'aggregateSignature',
    'frostRound',
    'shamirShare',
    'shamirSecret',
  ];
  const found: string[] = [];
  for (const kw of thresholdKeywords) {
    if (new RegExp(`\\b${kw}\\b`).test(protoSource)) found.push(kw);
  }
  assertHolds(
    '9.3 no multi-party / threshold signing keywords in proto/*',
    found.length === 0,
    `found keywords: ${JSON.stringify(found)}`,
  );
}

// 9.4 — Paper-reference exists. The README or paper/*.md SHOULD reference
// FROST somewhere (Class F design accountability — the design discussion
// must exist if the threat model is to be tractable).
{
  const ROOT = join(__dirname, '..', '..');
  const docs: string[] = [];
  function walk(dir: string): void {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      const s = statSync(p);
      if (s.isDirectory() && !f.startsWith('.') && f !== 'node_modules' && f !== 'tests') walk(p);
      else if (s.isFile() && (f.endsWith('.md') || f.endsWith('.txt'))) docs.push(p);
    }
  }
  walk(ROOT);
  const corpus = docs.map((p) => readFileSync(p, 'utf8')).join('\n');
  const mentionsFROST = /FROST/.test(corpus);
  assertHolds(
    '9.4 docs reference FROST (design exists even if impl does not)',
    mentionsFROST,
    mentionsFROST ? '' : 'no FROST reference in any *.md / *.txt',
  );
}

// 9.5 — Per-signer commitment property: when FROST is added, the FS
// challenge MUST bind the signer-index set. We document the requirement
// here so an implementer adding FROST has the regression entry point.
flagFinding(
  '9.5 FROST DESIGN REQUIREMENT',
  'When implementing the AIAP-v0.3 §10.6 FROST-style threshold counter-flip, the Fiat-Shamir challenge MUST commit to BOTH (a) the message and (b) the participating signer index set. Failing to bind the index set produces the CertiK-class "unidentifiable signer" regression: a verifying signature gives no evidence of which 2-of-N participated. Test entry: rewrite this file with a 2-of-3 threshold positive test plus 1-of-3 negative test plus signer-substitution adversarial test.',
);

// 9.6 — Until FROST is implemented, the kill-switch (AIAP §10.6) is
// effectively single-party — a single signer can flip the kill-switch
// counter unilaterally. This is the CURRENT exploitable state; document
// it.
flagFinding(
  '9.6 KILL-SWITCH SAFETY GAP',
  'AIAP-v0.3 §10.6 describes a 2-of-N FROST kill-switch as a safety primitive against ZTAAO compromise. NO IMPLEMENTATION exists — the safety property is paper-only. In the current code, there is no threshold gate on safety-critical operations; any holder of the actor private key can append arbitrary log entries (including kill-switch claims, if such an entry kind is later added). Recommend (a) implement FROST or VSS-Pedersen before claiming the kill-switch in product literature, OR (b) explicitly mark §10.6 as future work in user-facing documentation.',
);

summary('FROST gap regression (3 attacks + 2 design-gap findings)');
