#!/usr/bin/env tsx
/**
 * pet.rigor.ts — extended rigor suite for AIAP-PET.
 *
 * Beyond the 7-test sanity suite at `pet.test.ts`, this exercises:
 *   - Edge-case directives (empty, very long, Unicode, RTL, combining marks)
 *   - Canonicalization issues (whitespace, case, BOM)
 *   - Stress: 1000 sequential handshakes; concurrent same-directive pairs
 *   - Adversarial: malformed first messages, malformed responses
 *   - Symmetry: A and B swapped produces same outcome
 *   - Cross-pair non-interference
 *   - Timing approximation (will fluctuate by hardware but reported)
 *
 * Pass/fail on each is reported as a separate console line so the
 * principal can scan in 30 seconds.
 */

import { startSession, firstMessage, respondMessage, isAligned, simulateExchange } from './pet.js';

let passed = 0;
let failed = 0;
const failures: string[] = [];

function ok(label: string, detail = '') { console.log(`  PASS  ${label.padEnd(50)} ${detail}`); passed++; }
function bad(label: string, detail: string) { console.log(`  FAIL  ${label.padEnd(50)} ${detail}`); failed++; failures.push(`${label}: ${detail}`); }

console.log('═══════════════════════════════════════════════════════════════');
console.log('  AIAP-PET — extended rigor suite (15+ scenarios)');
console.log('═══════════════════════════════════════════════════════════════\n');

// ───────────────────────────────────────────────────────────────
// EDGE-CASE DIRECTIVES
// ───────────────────────────────────────────────────────────────
console.log('— Edge-case directives —');

// 1. Empty string
{
  const r = simulateExchange('', '');
  if (r.aligned) ok('R01 empty == empty → aligned');
  else bad('R01 empty == empty → aligned', `got ${r.aligned}`);
}

// 2. Empty vs single char
{
  const r = simulateExchange('', 'M');
  if (!r.aligned) ok('R02 empty ≠ "M" → not aligned');
  else bad('R02 empty ≠ "M" → not aligned', `got ${r.aligned}`);
}

// 3. Very long directive (10K)
{
  const longD = 'x'.repeat(10000);
  const r = simulateExchange(longD, longD);
  if (r.aligned) ok('R03 10K-char identical → aligned');
  else bad('R03 10K-char identical → aligned', `got ${r.aligned}`);
}

// 4. Unicode emoji
{
  const d1 = 'save-lives:🩺🌍';
  const d2 = 'save-lives:🩺🌍';
  const r = simulateExchange(d1, d2);
  if (r.aligned) ok('R04 Unicode emoji identical → aligned');
  else bad('R04 Unicode emoji identical → aligned', `got ${r.aligned}`);
}

// 5. RTL text
{
  const d1 = 'mandate:עזרה'; // Hebrew
  const d2 = 'mandate:עזרה';
  const r = simulateExchange(d1, d2);
  if (r.aligned) ok('R05 RTL Hebrew identical → aligned');
  else bad('R05 RTL Hebrew identical → aligned', `got ${r.aligned}`);
}

// 6. Combining marks (NFC vs NFD)
{
  const nfc = 'café';       // composed (e + acute)
  const nfd = 'café'; // decomposed (e + combining acute)
  // These are visually identical but byte-different → MUST NOT align (this is the
  // canonicalization warning bullet for the paper)
  const r = simulateExchange(nfc, nfd);
  if (!r.aligned) ok('R06 NFC vs NFD same glyph → NOT aligned (byte-equality)', `→ paper must mandate NFC normalization`);
  else bad('R06 NFC vs NFD same glyph → NOT aligned', 'collided; encoding ambiguity is REAL');
}

// 7. Trailing newline
{
  const r = simulateExchange('mandate', 'mandate\n');
  if (!r.aligned) ok('R07 trailing newline DIFFERS', 'canonicalization: trim required');
  else bad('R07 trailing newline DIFFERS', 'collided; whitespace canonicalization missing');
}

// 8. Case sensitivity
{
  const r = simulateExchange('Save Lives', 'save lives');
  if (!r.aligned) ok('R08 case sensitive', 'canonicalization: case-fold MUST be a decision');
  else bad('R08 case sensitive', 'collided; case-collapse may be unwanted');
}

// ───────────────────────────────────────────────────────────────
// STRESS / CORRECTNESS
// ───────────────────────────────────────────────────────────────
console.log('\n— Stress / correctness —');

// 9. 1000 sequential handshakes always agree on matching directive
{
  let n = 0;
  for (let i = 0; i < 1000; i++) {
    const r = simulateExchange('mandate-v1', 'mandate-v1');
    if (r.aligned) n++;
  }
  if (n === 1000) ok('R09 1000× same-mandate handshakes', '1000/1000 aligned');
  else bad('R09 1000× same-mandate handshakes', `only ${n}/1000 aligned`);
}

// 10. 1000 sequential handshakes always refuse on different directive
{
  let n = 0;
  for (let i = 0; i < 1000; i++) {
    const r = simulateExchange('mandate-v1', 'mandate-v2');
    if (!r.aligned) n++;
  }
  if (n === 1000) ok('R10 1000× different-mandate handshakes', '1000/1000 NOT aligned');
  else bad('R10 1000× different-mandate handshakes', `${1000 - n}/1000 false-positive aligned`);
}

// 11. Symmetry: swap A and B, outcome is the same
{
  const r1 = simulateExchange('alpha', 'beta');
  const r2 = simulateExchange('beta', 'alpha');
  if (r1.aligned === r2.aligned) ok('R11 swap-symmetry', `outcome ${r1.aligned} both ways`);
  else bad('R11 swap-symmetry', 'asymmetric outcome');
}

// 12. Concurrent same-mandate pairs don't interfere
{
  // Run 50 "pairs" — each pair has its own A and B sessions
  let allAligned = true;
  for (let i = 0; i < 50; i++) {
    const r = simulateExchange('M', 'M');
    if (!r.aligned) { allAligned = false; break; }
  }
  if (allAligned) ok('R12 50 concurrent-emulated pairs of M', 'all aligned');
  else bad('R12 50 concurrent-emulated pairs of M', 'one failed');
}

// 13. Timing: 1000 handshakes / total ms (approximate)
{
  const t0 = process.hrtime.bigint();
  for (let i = 0; i < 1000; i++) simulateExchange('mandate-v1', 'mandate-v1');
  const t1 = process.hrtime.bigint();
  const totalMs = Number(t1 - t0) / 1_000_000;
  const perMs = totalMs / 1000;
  ok('R13 timing 1000× handshake', `${totalMs.toFixed(0)}ms total, ${perMs.toFixed(2)}ms/handshake`);
}

// ───────────────────────────────────────────────────────────────
// ADVERSARIAL
// ───────────────────────────────────────────────────────────────
console.log('\n— Adversarial —');

// 14. Adversarial first message (random bytes, not a valid point)
{
  const Bsession = startSession('mandate-v1');
  const garbage = Buffer.from('41'.repeat(65), 'hex'); // 65 bytes of 0x41 — invalid P-256 point
  try {
    respondMessage(Bsession, garbage);
    bad('R14 garbage first message rejected', 'no throw — implementation accepted invalid point');
  } catch (e: any) {
    ok('R14 garbage first message rejected', `threw: ${e.message.slice(0, 50)}`);
  }
}

// 15. Adversarial first message (zero point / point at infinity attempt)
{
  const Bsession = startSession('mandate-v1');
  const zeros = Buffer.alloc(65, 0);
  try {
    respondMessage(Bsession, zeros);
    bad('R15 zero-bytes first message rejected', 'no throw — implementation accepted zero buffer');
  } catch (e: any) {
    ok('R15 zero-bytes first message rejected', `threw: ${e.message.slice(0, 50)}`);
  }
}

// 16. Adversarial first message (truncated)
{
  const Bsession = startSession('mandate-v1');
  const trunc = Buffer.from('04', 'hex');
  try {
    respondMessage(Bsession, trunc);
    bad('R16 truncated first message rejected', 'no throw — implementation accepted 1-byte buffer');
  } catch (e: any) {
    ok('R16 truncated first message rejected', `threw: ${e.message.slice(0, 50)}`);
  }
}

// 17. Cross-pair leakage: results in pair-1 don't predict pair-2 (sanity, not security)
{
  const m1 = simulateExchange('A', 'A').transcript[2]; // first round-2 message
  const m2 = simulateExchange('A', 'A').transcript[2];
  if (m1 !== m2) ok('R17 cross-session round-2 messages differ', 'each session uses fresh r → fresh transcript');
  else bad('R17 cross-session round-2 messages differ', 'transcripts collided → randomness broken');
}

// 18. Information-leakage proxy: different-mandate transcripts look uniformly random
{
  const transcripts = Array.from({ length: 50 }, () => simulateExchange('a', 'b').transcript[2]);
  const uniq = new Set(transcripts).size;
  if (uniq === 50) ok('R18 50 different-mandate transcripts all distinct', 'no collisions = no leakage proxy');
  else bad('R18 50 different-mandate transcripts all distinct', `only ${uniq}/50 unique`);
}

// 19. Same mandate, different sessions: outcome same, transcripts different
{
  const t1 = simulateExchange('M', 'M');
  const t2 = simulateExchange('M', 'M');
  const sameOutcome = t1.aligned === t2.aligned && t1.aligned === true;
  const differentTranscripts = t1.transcript[0] !== t2.transcript[0];
  if (sameOutcome && differentTranscripts) ok('R19 same-mandate → same outcome, fresh transcript');
  else bad('R19 same-mandate → same outcome, fresh transcript', `outcomes ${t1.aligned}/${t2.aligned}`);
}

// ───────────────────────────────────────────────────────────────
// CANONICAL HASH STABILITY (for the paper's normalization claim)
// ───────────────────────────────────────────────────────────────
console.log('\n— Canonical-hash stability for the published mandate —');

// 20. The same logical mandate, in different sources, hashes to different values
//     (this is the WARNING — we MUST publish a canonicalization spec)
{
  const variations = [
    'save lives',
    'Save lives',
    ' save lives ',
    'save lives.',
    'save  lives',
  ];
  const aligned: Record<string, boolean> = {};
  for (const v of variations) {
    aligned[v] = simulateExchange('save lives', v).aligned;
  }
  const onlyExactMatch = Object.entries(aligned).every(([v, a]) => a === (v === 'save lives'));
  if (onlyExactMatch) ok('R20 canonicalization-sensitivity demo', 'every variation hashes differently → paper must specify canonicalization scheme');
  else bad('R20 canonicalization-sensitivity demo', 'unexpected pattern');
}

// ───────────────────────────────────────────────────────────────
// SUMMARY
// ───────────────────────────────────────────────────────────────
console.log('\n═══════════════════════════════════════════════════════════════');
console.log(`  PASSED: ${passed}    FAILED: ${failed}`);
console.log('═══════════════════════════════════════════════════════════════');
if (failures.length > 0) {
  console.log('\n  Failures (in order):');
  for (const f of failures) console.log(`    · ${f}`);
}
if (failed > 0) process.exit(1);
