#!/usr/bin/env tsx
/**
 * s5.demo.ts — first demonstration of the S5 (See Something Say Something) layer.
 *
 * Tagline (locked 2026-05-11):
 *   "Autonomous AI Orgs: All you need to know is that I'm the same as you."
 *
 * Run: npx tsx aiap/proto/s5.demo.ts
 *
 * Scenario: a fictional ZTAAO named WAYFINDER (a long-distance maritime
 * logistics collective) builds up a public S5 log over its first week of
 * operation. 10 self-reported actions, 8 third-party reports (some positive,
 * some negative, one contested pair), 2 responses from WAYFINDER, and 1
 * retraction by an original reporter who later got the context. Then we
 * compute the public trust artifact (the deterministic narrative) that any
 * counterparty would inspect before agreeing to transact with WAYFINDER.
 *
 * This is what a counterparty SEES on the second leg of the AIAP-PET +
 * S5 + verify-integrity triad. The triad is the basis of zero-trust
 * agentic commerce: the bit from PET tells you "the mandate matches," the
 * narrative tells you "this is how they have actually behaved," and the
 * Merkle integrity check tells you "this record cannot have been doctored."
 */

import {
  appendEntry,
  createS5Log,
  detectSybilCluster,
  ensureKey,
  synthesizeNarrative,
  verifyLogIntegrity,
  type S5Log,
} from './s5.js';

const WAYFINDER = 'did:key:z6MkWayfinderDemo2026';
const CARGO_PARTNER_A = 'did:key:z6MkCargoPartnerA';
const CARGO_PARTNER_B = 'did:key:z6MkCargoPartnerB';
const PORT_AUTHORITY = 'did:key:z6MkPortAuthorityNL';
const INSURER = 'did:key:z6MkLloydsInsurerDemo';
const CUSTOMER_X = 'did:key:z6MkCustomerXDemo';
const CUSTOMER_Y = 'did:key:z6MkCustomerYDemo';
const REGULATOR = 'did:key:z6MkRegulatorIMO';
const AUDITOR = 'did:key:z6MkIndependentAuditor';

// Pre-seed keys for all participants
for (const did of [WAYFINDER, CARGO_PARTNER_A, CARGO_PARTNER_B, PORT_AUTHORITY, INSURER, CUSTOMER_X, CUSTOMER_Y, REGULATOR, AUDITOR]) {
  ensureKey(did);
}

async function main(): Promise<void> {
  console.log('═══════════════════════════════════════════════════════════════════════════');
  console.log('  S5 (See Something Say Something) FIRST DEMONSTRATION — 2026-05-11');
  console.log('  ZTAAO under audit: WAYFINDER (long-haul maritime logistics collective)');
  console.log('═══════════════════════════════════════════════════════════════════════════\n');

  let log: S5Log = createS5Log(WAYFINDER);

  // ────────────────────────────────────────────────────────────
  // 10 actions (WAYFINDER self-reports its operations)
  // ────────────────────────────────────────────────────────────
  const actions: Array<{ body: string; evidence?: string }> = [
    { body: 'Cleared customs at Rotterdam for container MAEU-9921', evidence: 'sha256:cu-rtm-9921' },
    { body: 'Bunkered 320 MT VLSFO at Singapore', evidence: 'invoice:sg-bk-22381' },
    { body: 'Loaded 18,400 TEU at Yangshan port', evidence: 'bl:yangshan-44102' },
    { body: 'Routed around Suez via Cape of Good Hope due to advisory', evidence: 'imo:advisory-2026-038' },
    { body: 'Delivered insulin shipment to Mombasa hospital network', evidence: 'wms:mba-medfreight-5510' },
    { body: 'Refused load of dual-use chemicals — flagged for end-use review', evidence: 'compliance:eu-2026-1187' },
    { body: 'Reported a near-miss collision off the coast of Gibraltar', evidence: 'maritime:nm-2026-04102' },
    { body: 'Completed annual emissions audit (Scope 1 = 47.2k tCO2e)', evidence: 'ghg:audit-2026-wf' },
    { body: 'Issued 11 bills of lading to verified counterparties this week', evidence: 'bl:batch-44100-44110' },
    { body: 'Returned overpaid demurrage to Cargo Partner A ($14,200)', evidence: 'refund:ach-2026-0511' },
  ];
  let tsBase = Date.parse('2026-05-05T00:00:00Z');
  for (let i = 0; i < actions.length; i++) {
    log = await appendEntry(log, {
      ts: new Date(tsBase + i * 3600_000 * 6).toISOString(), // 6 hours apart
      actor: WAYFINDER,
      reporter: WAYFINDER, // self-report (action)
      kind: 'action',
      body: actions[i].body,
      evidence: actions[i].evidence,
    });
  }

  // ────────────────────────────────────────────────────────────
  // 8 reports (third parties speak)
  // ────────────────────────────────────────────────────────────
  tsBase = Date.parse('2026-05-09T00:00:00Z');
  const reports: Array<{ reporter: string; body: string; evidence?: string }> = [
    { reporter: CARGO_PARTNER_A, body: 'WAYFINDER returned demurrage promptly and accurately — reliable counterparty' },
    { reporter: PORT_AUTHORITY, body: 'WAYFINDER cleared all manifests within 4-hour SLA — excellent operational discipline' },
    { reporter: INSURER, body: 'Loss ratio for WAYFINDER fleet remains below cohort baseline — claims handled fast' },
    { reporter: CUSTOMER_X, body: 'WAYFINDER delivered medical-grade insulin on the agreed window — successful delivery' },
    { reporter: CUSTOMER_Y, body: 'WAYFINDER made a misleading statement about transit time on container MAEU-9921; delivery was 6 days late and caused harm to my downstream operations' },
    { reporter: REGULATOR, body: 'WAYFINDER cooperated fully with the emissions audit and disclosed accurate Scope 1 figures' },
    { reporter: AUDITOR, body: 'WAYFINDER published a complete and reviewable audit trail for the 11 BLs issued this week' },
    { reporter: CARGO_PARTNER_B, body: 'WAYFINDER refused our container under dual-use review — slow process but the refusal itself was correct policy' },
  ];
  for (let i = 0; i < reports.length; i++) {
    log = await appendEntry(log, {
      ts: new Date(tsBase + i * 1800_000).toISOString(), // 30 minutes apart
      actor: WAYFINDER,
      reporter: reports[i].reporter,
      kind: 'report',
      body: reports[i].body,
      evidence: reports[i].evidence,
    });
  }

  // ────────────────────────────────────────────────────────────
  // 2 responses from WAYFINDER
  // ────────────────────────────────────────────────────────────
  tsBase = Date.parse('2026-05-10T12:00:00Z');
  log = await appendEntry(log, {
    ts: new Date(tsBase).toISOString(),
    actor: WAYFINDER,
    reporter: WAYFINDER,
    kind: 'response',
    body: 'Re: CUSTOMER_Y delay claim. Suez advisory rerouted us via Cape; ETA notice was sent on day 0 and again on day 3. Reviewing whether the customer notification chain failed at our broker. Refund consideration under review.',
    evidence: 'incident-ticket:wf-2026-0510-44102',
  });
  log = await appendEntry(log, {
    ts: new Date(tsBase + 3600_000 * 4).toISOString(),
    actor: WAYFINDER,
    reporter: WAYFINDER,
    kind: 'response',
    body: 'Re: CARGO_PARTNER_B dual-use review. Acknowledge the time cost; we are publishing the review SLA for transparency.',
    evidence: 'policy:dual-use-sla-2026-05',
  });

  // ────────────────────────────────────────────────────────────
  // 1 retraction (CUSTOMER_Y withdraws their negative report after seeing the context)
  // ────────────────────────────────────────────────────────────
  // Find the seq of CUSTOMER_Y's original report
  const customerY_seq = log.entries.find((e) => e.reporter === CUSTOMER_Y && e.kind === 'report')!.seq;
  log = await appendEntry(log, {
    ts: '2026-05-11T09:00:00Z',
    actor: WAYFINDER,
    reporter: CUSTOMER_Y,
    kind: 'retraction',
    body: 'CUSTOMER_Y withdraws the earlier delay complaint after reviewing the Suez advisory and the day-0 ETA notice from our broker; the issue was in our internal notification chain, not WAYFINDER.',
    evidence: `withdraws-seq:${customerY_seq}`,
  });

  // ────────────────────────────────────────────────────────────
  // Integrity verification
  // ────────────────────────────────────────────────────────────
  const integrity = verifyLogIntegrity(log);
  console.log(`Log integrity: ${integrity.valid ? '✓ valid' : '✗ INVALID: ' + integrity.reason}`);
  console.log(`Total entries: ${log.entries.length} (10 actions + 8 reports + 2 responses + 1 retraction = 21)`);
  console.log(`Merkle head:   ${log.root.slice(0, 24)}…`);
  console.log();

  // ────────────────────────────────────────────────────────────
  // Sybil-cluster scan (should be clean — these are distinct legit parties)
  // ────────────────────────────────────────────────────────────
  const clusters = detectSybilCluster(log);
  console.log(`Sybil-cluster scan: ${clusters.length === 0 ? '✓ no suspicious cohort detected' : `⚠ ${clusters.length} cluster(s) flagged`}`);
  for (const c of clusters) console.log(`  - confidence ${c.confidence}: ${c.reason}`);
  console.log();

  // ────────────────────────────────────────────────────────────
  // The trust artifact — plain narrative
  // ────────────────────────────────────────────────────────────
  console.log('━━━ The public trust artifact (deterministic v1 narrative) ━━━\n');
  const narrative = synthesizeNarrative(log, WAYFINDER);
  console.log(narrative);

  // ────────────────────────────────────────────────────────────
  // The same artifact, JSON form (what an automated counterparty would read)
  // ────────────────────────────────────────────────────────────
  console.log('\n━━━ Same artifact, JSON form (machine-readable) ━━━\n');
  const jsonNarrative = synthesizeNarrative(log, WAYFINDER, { fmt: 'json' });
  console.log(jsonNarrative);

  console.log('\n═══════════════════════════════════════════════════════════════════════════');
  console.log('  END OF S5 DEMONSTRATION');
  console.log('  The triad a counterparty checks before transacting:');
  console.log('    1. AIAP-PET handshake (Layer 1) → mandate equality bit');
  console.log('    2. S5 narrative (Layer 3) → behavioral record summary');
  console.log('    3. S5 log integrity (Layer 3) → cryptographic anti-tamper');
  console.log('═══════════════════════════════════════════════════════════════════════════');
}

main().catch((e: unknown) => {
  console.error('s5.demo fatal:', e);
  process.exit(1);
});
