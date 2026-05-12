#!/usr/bin/env tsx
/**
 * test_sha256_chain_domain_sep.ts — second-preimage / domain-separation
 * attack analog on the S5 Merkle hash chain.
 *
 * Threat model (RFC 6962 §2.1, "Certificate Transparency leaf prefix"):
 * a Merkle tree that hashes leaves and internal nodes with the SAME
 * function allows a second-preimage where an internal node is interpreted
 * as a leaf (or vice versa). RFC 6962 fixes this with byte-prefix
 * domain separators: 0x00 for leaves, 0x01 for internal.
 *
 * Mapping to the AIAP repo: S5's hash chain (proto/s5.ts) is a linear
 * chain (not a binary Merkle tree), but the same domain-separation
 * principle applies. We verify:
 *   - hashEntry prepends DOMAIN_LINK = 's5-link-v1|' to the input
 *   - distinct entries produce distinct chain-link hashes
 *   - cross-log entry insertion is detected (chain integrity)
 *   - empty entries don't collide with zero-padded entries
 */

import {
  appendEntry,
  createS5Log,
  ensureKey,
  verifyLogIntegrity,
  serializeLog,
  deserializeLog,
  type S5Log,
  type S5LogEntry,
  __test,
} from '../../proto/s5.js';
import { createHash } from 'node:crypto';
import { header, assertRejects, assertHolds, flagFinding, summary } from './_harness.js';

header('SHA-256 hash-chain second-preimage / domain-separation regression');

const ACTOR_X = 'did:key:z6MkSHAActorX';
const ACTOR_Y = 'did:key:z6MkSHAActorY';
const REP = 'did:key:z6MkSHAReporter';
ensureKey(ACTOR_X);
ensureKey(ACTOR_Y);
ensureKey(REP);

async function run(): Promise<void> {
  // 6.1 — hashEntry is domain-separated by 's5-link-v1|' (verified by
  // recomputing with and without the prefix and asserting they differ).
  {
    const e: S5LogEntry = {
      seq: 1,
      ts: '2026-05-12T10:00:00Z',
      actor: ACTOR_X,
      reporter: REP,
      kind: 'action',
      body: 'a',
      prev_hash: '0'.repeat(64),
      signature: 'a'.repeat(128),
    };
    const observed = __test.hashEntry(e);
    const preimage = __test.canonicalizeEntry(e) + `\nsignature:${e.signature}`;
    const undomained = createHash('sha256').update(preimage).digest('hex');
    assertHolds(
      '6.1 hashEntry differs from raw-SHA256(preimage) — domain separator applied',
      observed !== undomained,
      `domained=${observed.slice(0, 12)}… raw=${undomained.slice(0, 12)}…`,
    );
  }

  // 6.2 — Cross-log insertion: entry validly signed in log_A (chain head H_A)
  // cannot be replayed into log_B (chain head H_B). The signature binds
  // prev_hash, so changing prev_hash invalidates the signature.
  {
    let logA = createS5Log(ACTOR_X);
    logA = await appendEntry(logA, {
      ts: '2026-05-12T11:00:00Z',
      actor: ACTOR_X,
      reporter: REP,
      kind: 'report',
      body: 'A-entry-1',
    });
    let logB = createS5Log(ACTOR_Y);
    logB = await appendEntry(logB, {
      ts: '2026-05-12T11:00:00Z',
      actor: ACTOR_Y,
      reporter: REP,
      kind: 'report',
      body: 'B-entry-1',
    });
    // Try to splice logA.entries[0] into logB at position 2
    const spliced: S5Log = {
      actor: logB.actor,
      entries: [logB.entries[0], { ...logA.entries[0], seq: 2 }],
      root: __test.hashEntry({ ...logA.entries[0], seq: 2 }),
    };
    assertRejects('6.2 cross-log entry splice rejected (prev_hash + actor mismatch)', () =>
      verifyLogIntegrity(spliced),
    );
  }

  // 6.3 — Distinct entries → distinct prev_hashes (1000 sequential appends
  // produce 1000 unique chain heads).
  {
    let log = createS5Log(ACTOR_X);
    const seen = new Set<string>();
    for (let i = 0; i < 1000; i++) {
      log = await appendEntry(log, {
        ts: '2026-05-12T12:00:00.' + String(i).padStart(3, '0') + 'Z',
        actor: ACTOR_X,
        reporter: REP,
        kind: 'action',
        body: 'body-' + i,
      });
      seen.add(log.root);
    }
    assertHolds(
      '6.3 1000 distinct entries → 1000 distinct chain-head hashes',
      seen.size === 1000,
      `unique heads=${seen.size}/1000`,
    );
  }

  // 6.4 — Empty-string body vs whitespace body: distinct hashes (no
  // ambiguity in canonical preimage).
  {
    const eEmpty: S5LogEntry = {
      seq: 1, ts: 'T', actor: ACTOR_X, reporter: REP, kind: 'action',
      body: '', prev_hash: '0'.repeat(64), signature: 'a'.repeat(128),
    };
    const eSpace: S5LogEntry = { ...eEmpty, body: ' ' };
    const h1 = __test.hashEntry(eEmpty);
    const h2 = __test.hashEntry(eSpace);
    assertHolds('6.4 empty body ≠ whitespace body — no canonical collision', h1 !== h2);
  }

  // 6.5 — Newline injection in body MUST NOT canonicalize-collide with a
  // different field. body="a\nfield:value" should not produce the same
  // preimage as body="a" + field=value.
  {
    const eInj: S5LogEntry = {
      seq: 1, ts: 'T', actor: ACTOR_X, reporter: REP, kind: 'action',
      body: 'a\nevidence:fake', prev_hash: '0'.repeat(64), signature: 'a'.repeat(128),
    };
    const eClean: S5LogEntry = {
      seq: 1, ts: 'T', actor: ACTOR_X, reporter: REP, kind: 'action',
      body: 'a', evidence: 'fake', prev_hash: '0'.repeat(64), signature: 'a'.repeat(128),
    };
    const h1 = __test.hashEntry(eInj);
    const h2 = __test.hashEntry(eClean);
    if (h1 === h2) {
      flagFinding(
        '6.5 FINDING: newline injection in body collides with separate evidence field',
        'Canonical preimage uses unescaped newlines as separators. A body containing literal "\\nevidence:..." text is parsed identically to a separate evidence field by anyone who re-splits the preimage. SHA-256 will not collide because field ordering still differs, but any downstream consumer that field-parses the preimage will misattribute. Recommend tag-length-value encoding (TLV) instead of newline-joined fields.',
      );
    }
    assertHolds(
      '6.5 newline injection in body produces a different SHA-256 hash than separate fields',
      h1 !== h2,
      `inj=${h1.slice(0, 12)}… clean=${h2.slice(0, 12)}…`,
    );
  }

  // 6.6 — Wire round-trip stability: serialize → deserialize → hashEntry
  // produces the same chain-head hash as the original log.root.
  {
    let log = createS5Log(ACTOR_X);
    log = await appendEntry(log, {
      ts: '2026-05-12T13:00:00Z',
      actor: ACTOR_X,
      reporter: REP,
      kind: 'report',
      body: 'wire-roundtrip',
    });
    const json = serializeLog(log);
    const reborn = deserializeLog(json);
    assertHolds(
      '6.6 serialize→deserialize is byte-stable (root preserved)',
      reborn.root === log.root,
      `before=${log.root.slice(0, 12)}… after=${reborn.root.slice(0, 12)}…`,
    );
  }

  // 6.7 — Direct SHA-256 second-preimage attempt on the chain link. We
  // cannot find an actual second preimage (~2^256 work) but we can verify
  // the output length is full 32 bytes (no truncation that would weaken
  // it to 2^128).
  {
    const h = __test.hashEntry({
      seq: 1, ts: 'T', actor: ACTOR_X, reporter: REP, kind: 'action',
      body: 'x', prev_hash: '0'.repeat(64), signature: 'a'.repeat(128),
    });
    assertHolds('6.7 hash output is full 64-hex (32-byte SHA-256, not truncated)', h.length === 64, `len=${h.length}`);
  }

  // 6.8 — Domain-separator HARDENING (xref test_fiat_shamir_frozen_heart §4.11):
  // `DOMAIN_ENTRY = 's5-entry-v1|'` is declared but unused in
  // canonicalizeEntry; only DOMAIN_LINK is applied in hashEntry. The
  // signed preimage therefore lacks the entry-level domain separator.
  // Repeated finding for this regression class.
  {
    const e = {
      seq: 1, ts: 'T', actor: ACTOR_X, reporter: REP, kind: 'action' as const,
      body: 'x', prev_hash: '0'.repeat(64),
    };
    const preimage = __test.canonicalizeEntry(e);
    if (!preimage.startsWith('s5-entry-v1|')) {
      flagFinding(
        '6.8 DOMAIN_ENTRY xref',
        'Same hardening gap as 4.11: signed preimage is missing the declared "s5-entry-v1|" prefix.',
      );
    }
    assertHolds(
      '6.8 (regression of 4.11) entry preimage starts with declared DOMAIN_ENTRY',
      preimage.startsWith('s5-entry-v1|'),
      `actual prefix="${preimage.slice(0, 20)}…"`,
    );
  }

  summary('SHA-256 chain second-preimage / domain-sep (8 attacks + 1 finding)');
}

run().catch((e: unknown) => {
  console.error('test_sha256_chain_domain_sep fatal:', e);
  process.exit(2);
});
