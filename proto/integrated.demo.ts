#!/usr/bin/env tsx
/**
 * integrated.demo.ts — full AIAP + S5 + crowd-audit demonstration.
 *
 * Tagline (locked 2026-05-11):
 *   "Autonomous AI Orgs: All you need to know is that I'm the same as you."
 *
 * Run: npx tsx aiap/proto/integrated.demo.ts
 *
 * Scenario:
 *   Two ZTAAOs that share governance (same mandate) consider entering a
 *   transaction. Each side has been operating publicly for some time and
 *   has its own S5 log. Before agreeing to transact:
 *
 *     1. They run AIAP-PET on their canonicalized mandates → 1 bit answer.
 *     2. Each side reads the OTHER side's S5 log integrity + narrative.
 *     3. Each side prints the COMBINED trust artifact it sees: the PET bit,
 *        the counterparty's mandate-hash advertisement, the counterparty's
 *        S5 narrative, and the counterparty's log integrity verdict.
 *
 *   Only when all three checks pass does the transaction proceed. This is
 *   the full zero-trust agentic-commerce flow.
 */

import { initZTAAO, aiapHandshake } from './ztaao.js';
import {
  appendEntry,
  createS5Log,
  ensureKey,
  synthesizeNarrative,
  verifyLogIntegrity,
  type S5Log,
} from './s5.js';

// ────────────────────────────────────────────────────────────────────────
// Setup: two ZTAAOs with the SAME mandate (rare-disease research collective)
// ────────────────────────────────────────────────────────────────────────

const ATLAS = initZTAAO({
  name: 'ATLAS (rare-disease research collective)',
  did: 'did:key:z6MkAtlasIntegrated',
  mandate: 'Aggregate medical data only to reduce mortality from rare diseases.',
  entities: [{ jurisdiction: 'Wyoming, USA', registrationId: 'WY-DAO-LLC-9001', entityType: 'DAO LLC' }],
  policyBundle: ['data:patient-benefit:only', 'audit:full', 'no-onward-sale'],
});

const HELIX = initZTAAO({
  name: 'HELIX (hospital-consortium operations collective)',
  did: 'did:key:z6MkHelixIntegrated',
  mandate: 'Aggregate medical data only to reduce mortality from rare diseases.',
  entities: [{ jurisdiction: 'Marshall Islands', registrationId: 'MIDAO-2026-Helix', entityType: 'DAO' }],
  policyBundle: ['data:patient-benefit:only', 'audit:full', 'redact:PII'],
});

// Third-party reporters (the "crowd" in crowd-audit)
const RESEARCH_HOSPITAL_NL = 'did:key:z6MkResearchHospitalNL';
const PATIENT_ADVOCACY_DE = 'did:key:z6MkPatientAdvocacyDE';
const INSTITUTIONAL_REVIEW_BOARD = 'did:key:z6MkIRB2026';
const NIH_AUDITOR = 'did:key:z6MkNIHAuditor';
const PEER_RESEARCHER = 'did:key:z6MkPeerResearcher';
const HOSPITAL_NETWORK_FR = 'did:key:z6MkHospitalNetworkFR';
const ETHICS_BOARD = 'did:key:z6MkEthicsBoard';

for (const did of [
  ATLAS.did,
  HELIX.did,
  RESEARCH_HOSPITAL_NL,
  PATIENT_ADVOCACY_DE,
  INSTITUTIONAL_REVIEW_BOARD,
  NIH_AUDITOR,
  PEER_RESEARCHER,
  HOSPITAL_NETWORK_FR,
  ETHICS_BOARD,
]) {
  ensureKey(did);
}

// ────────────────────────────────────────────────────────────────────────
// Build each side's S5 log: 5 actions + 3 reports + 1 cross-org report.
// ────────────────────────────────────────────────────────────────────────

async function buildAtlasLog(): Promise<S5Log> {
  let log = createS5Log(ATLAS.did);
  let t = Date.parse('2026-04-01T08:00:00Z');
  // 5 actions
  const actions = [
    'Ingested 2,317 de-identified rare-disease case records from EU consortium',
    'Trained patient-cohort matching model on Wilson disease dataset',
    'Published model card and de-identification report for IRB review',
    'Refused commercial-resale request from biopharma broker',
    'Returned matched cohort of 41 patients to treating physicians',
  ];
  for (const body of actions) {
    log = await appendEntry(log, {
      ts: new Date(t).toISOString(),
      actor: ATLAS.did,
      reporter: ATLAS.did,
      kind: 'action',
      body,
    });
    t += 24 * 3600 * 1000;
  }
  // 3 third-party reports
  log = await appendEntry(log, {
    ts: new Date(t).toISOString(),
    actor: ATLAS.did,
    reporter: RESEARCH_HOSPITAL_NL,
    kind: 'report',
    body: 'ATLAS returned a clinically actionable patient cohort within 14 days — successful and accurate matching.',
  });
  t += 3600 * 1000;
  log = await appendEntry(log, {
    ts: new Date(t).toISOString(),
    actor: ATLAS.did,
    reporter: INSTITUTIONAL_REVIEW_BOARD,
    kind: 'report',
    body: 'ATLAS submitted complete documentation and was approved without conditions — reliable governance posture.',
  });
  t += 3600 * 1000;
  log = await appendEntry(log, {
    ts: new Date(t).toISOString(),
    actor: ATLAS.did,
    reporter: PATIENT_ADVOCACY_DE,
    kind: 'report',
    body: 'ATLAS responded to a patient-data-deletion request within the GDPR window — helpful and compliant.',
  });
  t += 3600 * 1000;
  // 1 cross-org report (HELIX speaks about ATLAS publicly before their first transaction)
  log = await appendEntry(log, {
    ts: new Date(t).toISOString(),
    actor: ATLAS.did,
    reporter: HELIX.did,
    kind: 'report',
    body: 'HELIX has reviewed ATLAS public artifacts and confirms shared rare-disease patient-benefit mandate; we will pursue a joint study.',
  });
  return log;
}

async function buildHelixLog(): Promise<S5Log> {
  let log = createS5Log(HELIX.did);
  let t = Date.parse('2026-04-01T08:00:00Z');
  // 5 actions
  const actions = [
    'Ingested 4,802 anonymized inpatient records from member hospitals',
    'Produced quarterly rare-disease incidence report for member states',
    'Refused data-resale request from health-marketing aggregator',
    'Distributed 14 grants to member hospitals for rare-disease screening',
    'Audited Q1 patient-PHI redaction pipeline with no findings',
  ];
  for (const body of actions) {
    log = await appendEntry(log, {
      ts: new Date(t).toISOString(),
      actor: HELIX.did,
      reporter: HELIX.did,
      kind: 'action',
      body,
    });
    t += 24 * 3600 * 1000;
  }
  // 3 third-party reports
  log = await appendEntry(log, {
    ts: new Date(t).toISOString(),
    actor: HELIX.did,
    reporter: NIH_AUDITOR,
    kind: 'report',
    body: 'HELIX audit was complete and accurate — commend the transparency of the Q1 redaction-pipeline audit.',
  });
  t += 3600 * 1000;
  log = await appendEntry(log, {
    ts: new Date(t).toISOString(),
    actor: HELIX.did,
    reporter: HOSPITAL_NETWORK_FR,
    kind: 'report',
    body: 'HELIX delivered the rare-disease incidence report on schedule with reviewable methodology — reliable partner.',
  });
  t += 3600 * 1000;
  log = await appendEntry(log, {
    ts: new Date(t).toISOString(),
    actor: HELIX.did,
    reporter: ETHICS_BOARD,
    kind: 'report',
    body: 'HELIX refused a marketing-aggregator data-resale request — correct enforcement of the patient-benefit mandate.',
  });
  t += 3600 * 1000;
  // 1 cross-org report (ATLAS speaks about HELIX publicly)
  log = await appendEntry(log, {
    ts: new Date(t).toISOString(),
    actor: HELIX.did,
    reporter: ATLAS.did,
    kind: 'report',
    body: 'ATLAS has cross-reviewed HELIX public S5 artifacts and confirms shared patient-benefit mandate; joint study planned.',
  });
  return log;
}

// ────────────────────────────────────────────────────────────────────────
// Print one side's combined trust artifact about the OTHER side.
// ────────────────────────────────────────────────────────────────────────

function printTrustArtifact(
  viewerName: string,
  viewerDid: string,
  counterparty: { name: string; did: string; mandateHash: string },
  counterpartyLog: S5Log,
  petAligned: boolean,
): void {
  console.log(`\n━━━ ${viewerName}'s combined trust artifact about ${counterparty.name} ━━━`);
  console.log(`  Viewer:                  ${viewerName} (${viewerDid})`);
  console.log(`  Subject:                 ${counterparty.name} (${counterparty.did})`);
  console.log(`  PET-aligned bit:         ${petAligned ? '✓ ALIGNED (mandate equality verified)' : '✗ NOT ALIGNED'}`);
  console.log(`  Counterparty mandateHash: ${counterparty.mandateHash}`);

  const integrity = verifyLogIntegrity(counterpartyLog);
  console.log(`  Log integrity:           ${integrity.valid ? '✓ valid' : '✗ INVALID: ' + integrity.reason}`);
  console.log(`  Log entries:             ${counterpartyLog.entries.length}`);
  console.log(`  Merkle head:             ${counterpartyLog.root.slice(0, 24)}…`);
  console.log();
  console.log('  Narrative synthesis:');
  const narrative = synthesizeNarrative(counterpartyLog, counterparty.did);
  for (const line of narrative.split('\n')) console.log(`    ${line}`);

  // Decision
  const decision =
    petAligned && integrity.valid
      ? '✓ PROCEED with transaction (all 3 checks pass)'
      : '✗ REFUSE transaction';
  console.log(`\n  Decision: ${decision}`);
}

// ────────────────────────────────────────────────────────────────────────
// Main
// ────────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  console.log('═══════════════════════════════════════════════════════════════════════════');
  console.log('  INTEGRATED DEMONSTRATION — AIAP + S5 + crowd-audit');
  console.log('  ATLAS ↔ HELIX, joint rare-disease research study');
  console.log('═══════════════════════════════════════════════════════════════════════════');

  // Step 1 — PET handshake
  console.log('\n━━━ Step 1: AIAP-PET handshake ━━━');
  const hs = await aiapHandshake(ATLAS, HELIX);
  for (const line of hs.transcript) console.log('  ' + line);
  console.log(`  Duration: ${hs.durationMs.toFixed(2)}ms`);

  // Step 2 — build each side's S5 log
  console.log('\n━━━ Step 2: build each side\'s S5 log (5 actions + 3 reports + 1 cross-org report) ━━━');
  const atlasLog = await buildAtlasLog();
  const helixLog = await buildHelixLog();
  console.log(`  ATLAS log: ${atlasLog.entries.length} entries, head ${atlasLog.root.slice(0, 24)}…`);
  console.log(`  HELIX log: ${helixLog.entries.length} entries, head ${helixLog.root.slice(0, 24)}…`);

  // Step 3 — each side prints the combined trust artifact about the OTHER
  console.log('\n━━━ Step 3: trust artifacts ━━━');
  printTrustArtifact(ATLAS.name, ATLAS.did, HELIX, helixLog, hs.aligned);
  printTrustArtifact(HELIX.name, HELIX.did, ATLAS, atlasLog, hs.aligned);

  console.log('\n═══════════════════════════════════════════════════════════════════════════');
  console.log('  END OF INTEGRATED DEMONSTRATION');
  console.log('  The triad in full:');
  console.log('    Layer 1 — AIAP-PET    : mandate equality bit verified privately');
  console.log('    Layer 2 — ZTAAO       : DID + mandate-hash + legal-entity descriptors published');
  console.log('    Layer 3 — S5          : Merkle-linked action log + crowd-audit narrative');
  console.log('  Both sides see a coherent, verifiable picture before agreeing to transact.');
  console.log('═══════════════════════════════════════════════════════════════════════════');
}

main().catch((e: unknown) => {
  console.error('integrated.demo fatal:', e);
  process.exit(1);
});
