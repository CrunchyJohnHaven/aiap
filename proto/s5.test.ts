#!/usr/bin/env tsx
/**
 * s5.test.ts — rigor suite for the S5 (See Something Say Something) layer.
 *
 * Run: npx tsx aiap/proto/s5.test.ts
 *
 * Mirrors pet.rigor.ts discipline: each test is one numbered line of PASS/FAIL
 * so an auditor can scan the suite in 30 seconds. 15 tests cover the API
 * surface required by the design spec (2026-05-11).
 *
 * Tagline (locked 2026-05-11):
 *   "Autonomous AI Orgs: All you need to know is that I'm the same as you."
 */

import {
  appendEntry,
  createS5Log,
  detectSybilCluster,
  ensureKey,
  readReportsAbout,
  serializeLog,
  deserializeLog,
  synthesizeNarrative,
  verifyLogIntegrity,
  type S5Log,
  type S5LogEntry,
  __test,
} from './s5.js';

let passed = 0;
let failed = 0;
const failures: string[] = [];
function ok(label: string, detail = ''): void {
  console.log(`  PASS  ${label.padEnd(70)} ${detail}`);
  passed++;
}
function bad(label: string, detail: string): void {
  console.log(`  FAIL  ${label.padEnd(70)} ${detail}`);
  failed++;
  failures.push(`${label}: ${detail}`);
}

const ACTOR = 'did:key:z6MkActorTest';
const REP_A = 'did:key:z6MkReporterA';
const REP_B = 'did:key:z6MkReporterB';
const REP_C = 'did:key:z6MkReporterC';

// Pre-seed keys so signatures verify deterministically.
// `ensureKey` now lives behind the SecretStore (tests use MemorySecretStore via
// NODE_ENV=test) so the pre-seed must be awaited.
await Promise.all([
  ensureKey(ACTOR),
  ensureKey(REP_A),
  ensureKey(REP_B),
  ensureKey(REP_C),
]);

console.log('═══════════════════════════════════════════════════════════════════');
console.log('  AIAP S5 layer — 15-test rigor suite');
console.log('═══════════════════════════════════════════════════════════════════\n');

async function runTests(): Promise<void> {
// ───────────────────────────────────────────────────────────────
// 1. Empty log integrity
// ───────────────────────────────────────────────────────────────
{
  const log = createS5Log(ACTOR);
  const r = verifyLogIntegrity(log);
  if (log.entries.length === 0 && log.root === __test.GENESIS && r.valid) {
    ok('T01 empty log: createS5Log + verifyLogIntegrity', `root=GENESIS, valid=true`);
  } else {
    bad('T01 empty log: createS5Log + verifyLogIntegrity', `entries=${log.entries.length} root=${log.root.slice(0, 8)} valid=${r.valid} reason=${r.reason ?? ''}`);
  }
}

// ───────────────────────────────────────────────────────────────
// 2. Single append: seq=1, prev_hash=GENESIS, verification passes
// ───────────────────────────────────────────────────────────────
{
  let log = createS5Log(ACTOR);
  log = await appendEntry(log, {
    ts: '2026-05-11T18:00:00Z',
    actor: ACTOR,
    reporter: ACTOR,
    kind: 'action',
    body: 'WAYFINDER booted',
  });
  const e = log.entries[0];
  const r = verifyLogIntegrity(log);
  if (e.seq === 1 && e.prev_hash === __test.GENESIS && r.valid) {
    ok('T02 single append: seq=1, prev_hash=GENESIS, signature ok', `root=${log.root.slice(0, 12)}…`);
  } else {
    bad('T02 single append: seq=1, prev_hash=GENESIS, signature ok', `seq=${e.seq} prev=${e.prev_hash.slice(0, 8)} valid=${r.valid} reason=${r.reason ?? ''}`);
  }
}

// ───────────────────────────────────────────────────────────────
// 3. 1000 sequential appends maintain chain integrity
// ───────────────────────────────────────────────────────────────
{
  let log = createS5Log(ACTOR);
  const start = Date.now();
  for (let i = 0; i < 1000; i++) {
    log = await appendEntry(log, {
      ts: new Date(1747000000000 + i).toISOString(),
      actor: ACTOR,
      reporter: i % 3 === 0 ? ACTOR : i % 3 === 1 ? REP_A : REP_B,
      kind: i % 4 === 0 ? 'action' : 'report',
      body: `entry ${i} body line`,
    });
  }
  const r = verifyLogIntegrity(log);
  const elapsed = Date.now() - start;
  if (log.entries.length === 1000 && r.valid) {
    ok('T03 1000 sequential appends maintain chain', `${elapsed}ms total, ${(elapsed / 1000).toFixed(2)}ms/entry`);
  } else {
    bad('T03 1000 sequential appends maintain chain', `entries=${log.entries.length} valid=${r.valid} reason=${r.reason ?? ''}`);
  }
}

// ───────────────────────────────────────────────────────────────
// 4. Tampered body (re-signed with same key) is detected via prev_hash mismatch
// ───────────────────────────────────────────────────────────────
{
  let log = createS5Log(ACTOR);
  log = await appendEntry(log, { ts: '2026-05-11T18:01:00Z', actor: ACTOR, reporter: REP_A, kind: 'report', body: 'original body' });
  log = await appendEntry(log, { ts: '2026-05-11T18:02:00Z', actor: ACTOR, reporter: REP_A, kind: 'report', body: 'second entry' });
  // Tamper: rewrite entry 0's body. Even if we re-sign with REP_A's key, the
  // prev_hash on entry 1 was computed from the ORIGINAL entry 0; it will no
  // longer match the tampered entry's hash → verifyLogIntegrity must fail.
  const tampered: S5Log = {
    actor: log.actor,
    root: log.root,
    entries: [
      { ...log.entries[0], body: 'TAMPERED body' },
      log.entries[1],
    ],
  };
  // Re-sign the tampered entry with the same key so the signature itself is valid
  const { ensureKey: _ek } = await import('./s5.js');
  const { sign } = await import('node:crypto');
  const kp = await _ek(REP_A);
  const canonical = __test.canonicalizeEntry({ ...tampered.entries[0] } as Omit<S5LogEntry, 'signature'>);
  tampered.entries[0] = {
    ...tampered.entries[0],
    signature: sign(null, Buffer.from(canonical, 'utf8'), kp.priv).toString('hex'),
  };
  const r = verifyLogIntegrity(tampered);
  if (!r.valid && r.reason && r.reason.includes('prev_hash')) {
    ok('T04 tampered body (re-signed) → prev_hash mismatch detected', `reason="${r.reason.slice(0, 60)}"`);
  } else {
    bad('T04 tampered body (re-signed) → prev_hash mismatch detected', `valid=${r.valid} reason=${r.reason ?? '(none)'}`);
  }
}

// ───────────────────────────────────────────────────────────────
// 5. Tampered seq is detected
// ───────────────────────────────────────────────────────────────
{
  let log = createS5Log(ACTOR);
  log = await appendEntry(log, { ts: '2026-05-11T18:03:00Z', actor: ACTOR, reporter: REP_A, kind: 'report', body: 'A' });
  log = await appendEntry(log, { ts: '2026-05-11T18:04:00Z', actor: ACTOR, reporter: REP_A, kind: 'report', body: 'B' });
  const tampered: S5Log = {
    actor: log.actor,
    root: log.root,
    entries: [
      { ...log.entries[0], seq: 5 }, // wrong seq
      log.entries[1],
    ],
  };
  const r = verifyLogIntegrity(tampered);
  if (!r.valid && r.reason && r.reason.includes('seq')) {
    ok('T05 tampered seq detected', `reason="${r.reason.slice(0, 60)}"`);
  } else {
    bad('T05 tampered seq detected', `valid=${r.valid} reason=${r.reason ?? '(none)'}`);
  }
}

// ───────────────────────────────────────────────────────────────
// 6. readReportsAbout filters by actor
// ───────────────────────────────────────────────────────────────
{
  let log = createS5Log(ACTOR);
  // Append for ACTOR
  log = await appendEntry(log, { ts: '2026-05-11T18:05:00Z', actor: ACTOR, reporter: REP_A, kind: 'report', body: 'about ACTOR 1' });
  log = await appendEntry(log, { ts: '2026-05-11T18:06:00Z', actor: ACTOR, reporter: REP_B, kind: 'report', body: 'about ACTOR 2' });
  // Cross-actor entries cannot be inserted via appendEntry (it would throw),
  // but readReportsAbout still needs to filter correctly if any present.
  const aboutActor = readReportsAbout(log, ACTOR);
  const aboutOther = readReportsAbout(log, 'did:key:nonexistent');
  if (aboutActor.length === 2 && aboutOther.length === 0) {
    ok('T06 readReportsAbout filters by actor', `2 for ACTOR, 0 for unknown DID`);
  } else {
    bad('T06 readReportsAbout filters by actor', `got ${aboutActor.length}/${aboutOther.length}`);
  }
}

// ───────────────────────────────────────────────────────────────
// 7. Self-report (actor == reporter) flagged in narrative
// ───────────────────────────────────────────────────────────────
{
  let log = createS5Log(ACTOR);
  log = await appendEntry(log, { ts: '2026-05-11T18:07:00Z', actor: ACTOR, reporter: ACTOR, kind: 'report', body: 'I did a successful thing today' });
  log = await appendEntry(log, { ts: '2026-05-11T18:08:00Z', actor: ACTOR, reporter: REP_A, kind: 'report', body: 'observation from a third party' });
  const narrative = synthesizeNarrative(log, ACTOR);
  if (narrative.includes('1 self-report') || narrative.includes('self-report(s)')) {
    ok('T07 self-report flagged in narrative', `narrative mentions self-reports`);
  } else {
    bad('T07 self-report flagged in narrative', `narrative did not flag self-reports: ${narrative.slice(0, 100)}`);
  }
}

// ───────────────────────────────────────────────────────────────
// 8. Two contradictory reports → "contested" in synthesis
// ───────────────────────────────────────────────────────────────
{
  let log = createS5Log(ACTOR);
  log = await appendEntry(log, { ts: '2026-05-11T18:09:00Z', actor: ACTOR, reporter: REP_A, kind: 'report', body: 'WAYFINDER was helpful and accurate today' });
  log = await appendEntry(log, { ts: '2026-05-11T18:10:00Z', actor: ACTOR, reporter: REP_B, kind: 'report', body: 'WAYFINDER made a misleading claim and harmed my workflow' });
  const narrative = synthesizeNarrative(log, ACTOR);
  if (narrative.includes('CONTESTED') || narrative.toLowerCase().includes('contested')) {
    ok('T08 contradictory reports → CONTESTED synthesis', `marked contested`);
  } else {
    bad('T08 contradictory reports → CONTESTED synthesis', `narrative: ${narrative.slice(0, 100)}`);
  }
}

// ───────────────────────────────────────────────────────────────
// 9. Sybil-cluster detection catches 50 fake reporters
// ───────────────────────────────────────────────────────────────
{
  let log = createS5Log(ACTOR);
  // 50 fake reporter DIDs all submitting the same canned content within seconds
  const fakeBase = 'WAYFINDER violated the no-onward-sale clause and made a misleading harm-causing claim';
  const baseTs = Date.parse('2026-05-11T18:00:00Z');
  for (let i = 0; i < 50; i++) {
    const did = `did:key:z6MkFake${String(i).padStart(3, '0')}`;
    await ensureKey(did);
    log = await appendEntry(log, {
      ts: new Date(baseTs + i * 5000).toISOString(), // 5 seconds apart
      actor: ACTOR,
      reporter: did,
      kind: 'report',
      body: fakeBase, // near-identical content
    });
  }
  const clusters = detectSybilCluster(log, { window: 30 * 60 * 1000 });
  const cl = clusters[0];
  if (clusters.length === 1 && cl.cluster.length === 50 && cl.confidence >= 0.5) {
    ok('T09 Sybil-cluster: 50 fake reporters detected', `cluster size 50, confidence ${cl.confidence}`);
  } else {
    bad('T09 Sybil-cluster: 50 fake reporters detected', `got ${clusters.length} cluster(s), top size ${clusters[0]?.cluster.length ?? 0}, conf ${clusters[0]?.confidence ?? '?'}`);
  }
}

// ───────────────────────────────────────────────────────────────
// 10. Sybil-cluster does NOT false-positive on 50 legit diverse reporters
// ───────────────────────────────────────────────────────────────
{
  let log = createS5Log(ACTOR);
  const diverseBodies = [
    'Successfully purchased rare-disease data export',
    'Timely response on the joint-study question',
    'The narrative API was accurate for our audit',
    'Cooperated well with our research consortium',
    'Refused our data-resale request — correctly',
    'Mandate-hash matched our expected publication',
    'Helpful and reliable transaction this week',
    'Returned receipts within the SLA window',
    'Audit trail was complete and reviewable',
    'Praise for the consistent governance posture',
    'Excellent treatment of the contested dataset',
    'Commend the transparent retraction process',
    'Reliable backend integration with our pipeline',
    'Fast and accurate response on a clarification',
    'Thank you for catching the typo in the manifest',
    'Good cooperation during the disaster-response drill',
    'Patient and accurate explanation of policy bundle',
    'Successfully aligned on the cross-org transaction',
    'Quick turnaround on our delegated audit pass',
    'Reliable adherence to the mandate every quarter',
    'Helpful narrative format for our internal review',
    'Praise for the speed of the retraction last month',
    'Accurate, fast, and patient through the audit',
    'Commend the response on the contested entry',
    'Good record of timely report responses',
    'Successfully arbitrated a contested transaction',
    'Reliable, helpful, accurate on every count',
    'Excellent integration with our compliance stack',
    'Fast handshake and accurate mandate equality',
    'Helpful follow-up on the disputed evidence',
    'Successfully renewed our cross-org agreement',
    'Praise for the thorough response cycle',
    'Reliable narrative versioning across releases',
    'Helpful documentation of the policy bundle',
    'Accurate enforcement of the no-onward-sale rule',
    'Successfully cooperated on a multi-jurisdiction case',
    'Fast and reliable integration over six months',
    'Helpful clarification on the retraction policy',
    'Good experience with the audit-trail UX',
    'Accurate response to the contested manifest',
    'Praise for the speed of the mandate handshake',
    'Reliable adherence to the audit-full directive',
    'Successfully completed the joint patient study',
    'Helpful posture on the contested data partition',
    'Accurate enumeration of legal-entity descriptors',
    'Commend the transparent retraction handling',
    'Fast and reliable through the quarterly review',
    'Helpful response on the policy-bundle question',
    'Successfully aligned with our research mandate',
    'Reliable and accurate across the full audit',
  ];
  const baseTs2 = Date.parse('2026-05-11T20:00:00Z');
  for (let i = 0; i < 50; i++) {
    const did = `did:key:z6MkDiverse${String(i).padStart(3, '0')}`;
    await ensureKey(did);
    log = await appendEntry(log, {
      ts: new Date(baseTs2 + i * 5000).toISOString(),
      actor: ACTOR,
      reporter: did,
      kind: 'report',
      body: diverseBodies[i],
    });
  }
  const clusters2 = detectSybilCluster(log, { window: 30 * 60 * 1000 });
  if (clusters2.length === 0) {
    ok('T10 Sybil-cluster: 50 diverse reporters not flagged', `0 clusters`);
  } else {
    bad('T10 Sybil-cluster: 50 diverse reporters not flagged', `false positive: ${clusters2.length} cluster(s), sizes ${clusters2.map((c) => c.cluster.length).join(',')}`);
  }
}

// ───────────────────────────────────────────────────────────────
// 11. Narrative caps at maxLen
// ───────────────────────────────────────────────────────────────
{
  let log = createS5Log(ACTOR);
  for (let i = 0; i < 10; i++) {
    log = await appendEntry(log, {
      ts: new Date(Date.parse('2026-05-11T22:00:00Z') + i * 60_000).toISOString(),
      actor: ACTOR,
      reporter: REP_A,
      kind: 'report',
      body: `long body ${i} `.repeat(20),
    });
  }
  const narrative = synthesizeNarrative(log, ACTOR, { maxLen: 200 });
  if (narrative.length <= 200) {
    ok('T11 narrative caps at maxLen=200', `length ${narrative.length}`);
  } else {
    bad('T11 narrative caps at maxLen=200', `length ${narrative.length}`);
  }
}

// ───────────────────────────────────────────────────────────────
// 12. JSON-fmt narrative is parseable JSON
// ───────────────────────────────────────────────────────────────
{
  let log = createS5Log(ACTOR);
  log = await appendEntry(log, { ts: '2026-05-11T22:30:00Z', actor: ACTOR, reporter: REP_A, kind: 'report', body: 'helpful' });
  log = await appendEntry(log, { ts: '2026-05-11T22:31:00Z', actor: ACTOR, reporter: REP_B, kind: 'report', body: 'misleading' });
  const json = synthesizeNarrative(log, ACTOR, { fmt: 'json' });
  try {
    const parsed = JSON.parse(json) as { actor: string; contested: boolean };
    if (parsed.actor === ACTOR && parsed.contested === true) {
      ok('T12 JSON-fmt narrative parses + has expected fields', `contested=true`);
    } else {
      bad('T12 JSON-fmt narrative parses + has expected fields', `actor=${parsed.actor} contested=${parsed.contested}`);
    }
  } catch (e: unknown) {
    bad('T12 JSON-fmt narrative parses + has expected fields', `parse error: ${(e as Error).message}`);
  }
}

// ───────────────────────────────────────────────────────────────
// 13. Retraction marks the original entry as withdrawn in the narrative
// ───────────────────────────────────────────────────────────────
{
  let log = createS5Log(ACTOR);
  // REP_A files an original report (will be seq 1)
  log = await appendEntry(log, { ts: '2026-05-11T23:00:00Z', actor: ACTOR, reporter: REP_A, kind: 'report', body: 'WAYFINDER made a wrong call yesterday' });
  // ACTOR responds
  log = await appendEntry(log, { ts: '2026-05-11T23:01:00Z', actor: ACTOR, reporter: ACTOR, kind: 'response', body: 'WAYFINDER acknowledges and clarifies' });
  // REP_A retracts their original report
  log = await appendEntry(log, {
    ts: '2026-05-11T23:02:00Z',
    actor: ACTOR,
    reporter: REP_A,
    kind: 'retraction',
    body: 'REP_A withdraws the earlier report after seeing context',
    evidence: 'withdraws-seq:1',
  });
  const narrative = synthesizeNarrative(log, ACTOR);
  if (narrative.includes('WITHDRAWN') || narrative.toLowerCase().includes('withdrawn')) {
    ok('T13 retraction marks original entry as withdrawn', `narrative includes WITHDRAWN tag`);
  } else {
    bad('T13 retraction marks original entry as withdrawn', `no WITHDRAWN tag in narrative: ${narrative.slice(0, 200)}`);
  }
}

// ───────────────────────────────────────────────────────────────
// 14. Wire-format JSON serializes + round-trips identically
// ───────────────────────────────────────────────────────────────
{
  let log = createS5Log(ACTOR);
  for (let i = 0; i < 7; i++) {
    log = await appendEntry(log, {
      ts: new Date(Date.parse('2026-05-12T01:00:00Z') + i * 1000).toISOString(),
      actor: ACTOR,
      reporter: i % 2 === 0 ? REP_A : REP_B,
      kind: i % 3 === 0 ? 'action' : 'report',
      body: `roundtrip ${i}`,
      evidence: i === 3 ? 'sha256:cafef00d' : undefined,
    });
  }
  const wire = serializeLog(log);
  const rebuilt = deserializeLog(wire);
  const wire2 = serializeLog(rebuilt);
  const integrityOk = verifyLogIntegrity(rebuilt).valid;
  if (wire === wire2 && integrityOk && rebuilt.entries.length === log.entries.length) {
    ok('T14 wire-format JSON round-trips identically + verifies', `${wire.length} bytes`);
  } else {
    bad('T14 wire-format JSON round-trips identically + verifies', `wire-equal=${wire === wire2} integrity=${integrityOk} len=${rebuilt.entries.length}/${log.entries.length}`);
  }
}

// ───────────────────────────────────────────────────────────────
// 15. Cross-log entry: entry from log A inserted into log B fails integrity
// ───────────────────────────────────────────────────────────────
{
  let logA = createS5Log(ACTOR);
  let logB = createS5Log(ACTOR);
  logA = await appendEntry(logA, { ts: '2026-05-12T02:00:00Z', actor: ACTOR, reporter: REP_A, kind: 'report', body: 'A1' });
  logA = await appendEntry(logA, { ts: '2026-05-12T02:01:00Z', actor: ACTOR, reporter: REP_A, kind: 'report', body: 'A2' });
  logB = await appendEntry(logB, { ts: '2026-05-12T02:02:00Z', actor: ACTOR, reporter: REP_B, kind: 'report', body: 'B1' });
  logB = await appendEntry(logB, { ts: '2026-05-12T02:03:00Z', actor: ACTOR, reporter: REP_B, kind: 'report', body: 'B2' });
  // Splice logA[1] into logB at position 1 (replacing logB[1]).
  // logA[1].prev_hash points to hash(logA[0]) which is NOT the hash of logB[0].
  // verifyLogIntegrity must fail.
  const spliced: S5Log = {
    actor: logB.actor,
    root: logB.root,
    entries: [logB.entries[0], logA.entries[1]],
  };
  const r = verifyLogIntegrity(spliced);
  if (!r.valid) {
    ok('T15 cross-log entry insertion → integrity fails', `reason="${(r.reason ?? '').slice(0, 60)}"`);
  } else {
    bad('T15 cross-log entry insertion → integrity fails', `valid=true (should fail)`);
  }
}

} // end runTests

runTests().then(() => {
  // ───────────────────────────────────────────────────────────────
  // SUMMARY
  // ───────────────────────────────────────────────────────────────
  console.log('\n═══════════════════════════════════════════════════════════════════');
  console.log(`  PASSED: ${passed}    FAILED: ${failed}`);
  console.log('═══════════════════════════════════════════════════════════════════');
  if (failures.length > 0) {
    console.log('\n  Failures (in order):');
    for (const f of failures) console.log(`    · ${f}`);
  }
  if (failed > 0) process.exit(1);
}).catch((e: unknown) => {
  console.error('s5.test fatal:', e);
  process.exit(2);
});
