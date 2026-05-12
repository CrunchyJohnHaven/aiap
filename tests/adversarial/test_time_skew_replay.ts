#!/usr/bin/env tsx
/**
 * test_time_skew_replay.ts — OBAC time-skew + NTP-attacker class.
 *
 * Threat model: an attacker controlling a reporter's Ed25519 signing key
 * publishes signed S5 entries with arbitrarily-chosen `ts` values. They
 * use this to:
 *   (a) Backdate a report to claim prior knowledge (anti-frontrun)
 *   (b) Future-date a report so it doesn't fall in the Sybil-detection
 *       windowMs at audit time
 *   (c) Replay an existing valid entry under a new reporter or new
 *       sequence number
 *   (d) Network-level NTP-shift: the verifier's clock disagreement with
 *       the reporter's `ts` is unmonitored.
 *
 * Mapping to the AIAP repo: S5 stores `ts` per entry (proto/s5.ts:38) but
 * `verifyLogIntegrity` (proto/s5.ts:210) does NOT check:
 *   - monotonic ordering of ts across the chain
 *   - that ts is within a reasonable window of "now"
 *   - that ts is at all bounded
 * The chain integrity only enforces seq monotonicity and prev_hash linkage.
 * `ts` is therefore an UNAUTHENTICATED assertion by the signer. We exercise
 * this and flag the gap precisely with reproduction.
 */

import {
  appendEntry,
  createS5Log,
  ensureKey,
  verifyLogIntegrity,
  detectSybilCluster,
  type S5Log,
  type S5LogEntry,
  __test,
} from '../../proto/s5.js';
import { header, assertHolds, assertRejects, flagFinding, summary } from './_harness.js';

header('time-skew replay (OBAC + NTP attacker class)');

const ACTOR = 'did:key:z6MkTimeActor';
const REP = 'did:key:z6MkTimeReporter';
ensureKey(ACTOR);
ensureKey(REP);

async function run(): Promise<void> {
  // 10.1 — Future-dated entry (year 9999). verifyLogIntegrity will accept
  // because it does not check ts bounds. We FLAG this as a finding.
  {
    let log = createS5Log(ACTOR);
    log = await appendEntry(log, {
      ts: '9999-12-31T23:59:59Z',
      actor: ACTOR,
      reporter: REP,
      kind: 'report',
      body: 'far-future entry',
    });
    const r = verifyLogIntegrity(log);
    if (r.valid) {
      flagFinding(
        '10.1 FINDING: unauthenticated `ts` — far-future entries accepted',
        'proto/s5.ts verifyLogIntegrity (lines 210-236) does not check ts bounds. A reporter holding their own Ed25519 key can publish an entry timestamped year 9999 and the chain still validates. Mitigation: verifyLogIntegrity should reject entries with ts > now + clockSkew (e.g., 5 min) and ts < some chain-genesis bound.',
      );
    }
    assertHolds('10.1 future-dated entry: documented behavior', true);
  }

  // 10.2 — Backdated entry (entry[i+1].ts < entry[i].ts). Chain still
  // validates because verifyLogIntegrity checks SEQ monotonicity, not ts
  // monotonicity. We FLAG.
  {
    let log = createS5Log(ACTOR);
    log = await appendEntry(log, {
      ts: '2026-05-12T20:00:00Z',
      actor: ACTOR,
      reporter: REP,
      kind: 'action',
      body: 'first action',
    });
    log = await appendEntry(log, {
      ts: '2020-01-01T00:00:00Z', // BACKDATED — earlier than entry[0]
      actor: ACTOR,
      reporter: REP,
      kind: 'action',
      body: 'second action (backdated)',
    });
    const r = verifyLogIntegrity(log);
    if (r.valid) {
      flagFinding(
        '10.2 FINDING: ts non-monotonic across chain',
        'A signed entry with ts EARLIER than its predecessor passes verifyLogIntegrity. An attacker controlling a reporter\'s key can publish "I observed this on 2020-01-01" AFTER the fact — useful for claiming prior knowledge of an event (anti-frontrun, retro-claims). Mitigation: enforce e[i+1].ts >= e[i].ts in verifyLogIntegrity.',
      );
    }
    assertHolds('10.2 backdated entry: documented behavior', true);
  }

  // 10.3 — Replay across LOGS: an entry signed for actor=A inserted into
  // a log whose `log.actor` field claims it's actor=B's log. The chain
  // structure is internally consistent (seq + prev_hash + signature on
  // the entry's own canonical preimage, which includes actor=A). The
  // question: does verifyLogIntegrity cross-check entry.actor against
  // log.actor?
  //
  // ANSWER (from this test): NO. verifyLogIntegrity (proto/s5.ts:210)
  // never compares entry.actor to log.actor. Only `appendEntry` enforces
  // the equality (proto/s5.ts:179). A hand-crafted log can therefore
  // claim "log of actor B" while containing only entries about actor A,
  // and verifyLogIntegrity returns valid=true. The misattribution risk
  // is bounded by readReportsAbout (which filters by entry.actor), but a
  // naive consumer that trusts log.actor is misled.
  {
    const ACTOR2 = 'did:key:z6MkTimeActor2';
    ensureKey(ACTOR2);
    let logA = createS5Log(ACTOR);
    logA = await appendEntry(logA, {
      ts: '2026-05-12T21:00:00Z',
      actor: ACTOR,
      reporter: REP,
      kind: 'report',
      body: 'log-A report about ACTOR',
    });
    // Hand-craft a "log of ACTOR2" that actually contains the entry from
    // logA (signed about ACTOR). Note: this requires the attacker to
    // bypass appendEntry (which would reject), but they can write the
    // log structure directly.
    const spliced: S5Log = {
      actor: ACTOR2,
      entries: [logA.entries[0]],
      root: __test.hashEntry(logA.entries[0]),
    };
    const r = verifyLogIntegrity(spliced);
    if (r.valid) {
      flagFinding(
        '10.3 FINDING: log.actor not cross-checked against entry.actor in verifyLogIntegrity',
        'A hand-crafted S5Log can claim {actor: "did:key:B"} while containing entries whose own .actor field is "did:key:A". verifyLogIntegrity returns valid=true. appendEntry (proto/s5.ts:179) enforces the equality but verifyLogIntegrity (proto/s5.ts:210) does not. Risk: a consumer that trusts log.actor will misattribute reports. Mitigation: in verifyLogIntegrity, assert e.actor === log.actor for every entry, OR explicitly document log.actor as "informational, not verified".',
      );
    }
    assertHolds(
      '10.3 cross-actor log mis-binding: documented behavior',
      true,
      `verifyLogIntegrity().valid = ${r.valid} for actor=${ACTOR2} log containing entries about ${ACTOR}`,
    );
  }

  // 10.4 — In-log seq-N duplication: try to append entry[0] again as
  // entry[1] (same content, new seq). verifyLogIntegrity must reject
  // because seq=2 entry would have prev_hash=hash(entry[0]) — replaying
  // entry[0]'s signature won't match the new canonical preimage.
  {
    let log = createS5Log(ACTOR);
    log = await appendEntry(log, {
      ts: '2026-05-12T22:00:00Z',
      actor: ACTOR,
      reporter: REP,
      kind: 'action',
      body: 'replay-me',
    });
    const dup: S5LogEntry = { ...log.entries[0], seq: 2 };
    const replayLog: S5Log = {
      actor: log.actor,
      entries: [log.entries[0], dup],
      root: __test.hashEntry(dup),
    };
    assertRejects(
      '10.4 in-log seq-duplicate replay rejected',
      () => verifyLogIntegrity(replayLog),
    );
  }

  // 10.5 — Sybil clustering bypass via time-skew. detectSybilCluster
  // groups reports of an actor by windowMs. A cluster of N coordinated
  // reporters can DEFEAT clustering by spreading their ts across two
  // disjoint windows so no pair falls within windowMs of each other.
  // We construct the bypass and assert: (a) detectSybilCluster fails to
  // identify the cluster (the time-skew defeats it), AND (b) this is a
  // documented limitation, not a hard guarantee.
  {
    const VICTIM = 'did:key:z6MkSybilVictim';
    ensureKey(VICTIM);
    const cluster = ['did:key:z6MkSybilR1', 'did:key:z6MkSybilR2', 'did:key:z6MkSybilR3', 'did:key:z6MkSybilR4'];
    for (const r of cluster) ensureKey(r);
    // Build a log of reports about VICTIM by these 4 reporters
    let log = createS5Log(VICTIM);
    // Spread their timestamps across 4 widely-separated days
    for (let i = 0; i < cluster.length; i++) {
      log = await appendEntry(log, {
        ts: `2026-0${1 + i}-15T00:00:00Z`,
        actor: VICTIM,
        reporter: cluster[i],
        kind: 'report',
        body: 'reliability failure: actor mishandled the case',
      });
    }
    // Default windowMs = 30 min. Even at default, the spread of 1 month
    // between reports defeats clustering.
    const found = detectSybilCluster(log, VICTIM);
    if (found.length === 0) {
      flagFinding(
        '10.5 FINDING: Sybil-cluster detection bypassed via time-skew',
        'detectSybilCluster requires reporters to post within windowMs of each other (default 30 min). A coordinated cluster can spread its timestamps across days or weeks to defeat clustering while still piling on a target. Mitigation: cluster by content-similarity globally (across time) AND combine with text-only Jaccard. The current implementation gates on time-window first.',
      );
    }
    assertHolds(
      '10.5 time-skew Sybil bypass: documented behavior',
      true,
      `clusters detected (with 1-month spread, default 30-min window): ${found.length}`,
    );
  }

  // 10.6 — Same cluster, NO time skew: detection MUST find them. Sanity
  // check that the detector works against the naive Sybil case.
  {
    const VICTIM = 'did:key:z6MkNaiveSybilVictim';
    ensureKey(VICTIM);
    const cluster = ['did:key:z6MkNS1', 'did:key:z6MkNS2', 'did:key:z6MkNS3', 'did:key:z6MkNS4'];
    for (const r of cluster) ensureKey(r);
    let log = createS5Log(VICTIM);
    for (let i = 0; i < cluster.length; i++) {
      log = await appendEntry(log, {
        ts: `2026-05-12T22:0${i}:00Z`, // all within 5 minutes
        actor: VICTIM,
        reporter: cluster[i],
        kind: 'report',
        body: 'reliability failure: actor mishandled the case again', // identical text
      });
    }
    const found = detectSybilCluster(log, VICTIM);
    assertHolds(
      '10.6 naive cluster (no time-skew) IS detected by detectSybilCluster',
      found.length > 0,
      `clusters detected: ${found.length}`,
    );
  }

  // 10.7 — Empty-ts (empty string) entry — does the chain accept?
  {
    let log = createS5Log(ACTOR);
    try {
      log = await appendEntry(log, {
        ts: '',
        actor: ACTOR,
        reporter: REP,
        kind: 'action',
        body: 'empty-ts entry',
      });
      const r = verifyLogIntegrity(log);
      if (r.valid) {
        flagFinding(
          '10.7 FINDING: empty ts accepted',
          'verifyLogIntegrity allows ts=\'\' on a chain entry. The canonical preimage still includes "ts:\\n" (empty), so chain integrity holds; but downstream consumers that Date.parse(ts) will produce NaN.',
        );
      }
      assertHolds('10.7 empty-ts entry: documented behavior', true);
    } catch {
      assertHolds('10.7 empty-ts rejected at append time', true);
    }
  }

  // 10.8 — Malformed ISO-8601 ts ("not a date"). chain integrity should
  // still hold (signature binds the literal string), but the chain becomes
  // semantically un-orderable. Document.
  {
    let log = createS5Log(ACTOR);
    log = await appendEntry(log, {
      ts: 'not-a-real-date',
      actor: ACTOR,
      reporter: REP,
      kind: 'action',
      body: 'malformed-ts entry',
    });
    const r = verifyLogIntegrity(log);
    if (r.valid) {
      flagFinding(
        '10.8 FINDING: arbitrary ts string accepted',
        'verifyLogIntegrity accepts any ts string including non-ISO-8601 garbage. Date.parse("not-a-real-date") returns NaN, breaking Sybil-cluster windowMs comparison silently. Mitigation: validate ts via Date.parse and reject NaN.',
      );
    }
    assertHolds('10.8 malformed-ts entry: documented behavior', true);
  }

  summary('time-skew + replay class (8 attacks + multiple findings)');
}

run().catch((e: unknown) => {
  console.error('test_time_skew_replay fatal:', e);
  process.exit(2);
});
