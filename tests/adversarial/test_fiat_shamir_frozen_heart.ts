#!/usr/bin/env tsx
/**
 * test_fiat_shamir_frozen_heart.ts — "Frozen Heart" class regression on
 * the S5 canonicalization layer (the in-repo Fiat-Shamir-style commitment).
 *
 * Threat model (Hopwood & Bowe, "Frozen Heart" 2022; also Tornado Cash
 * v0.1, Bulletproofs PoCs): a Fiat-Shamir transcript that omits the
 * statement from the hash lets a prover pick the response first and grind
 * the statement to fit. Class: forgery of a NIZK proof over a substituted
 * statement.
 *
 * Mapping to the AIAP repo: there is no NIZK in proto/*. The closest live
 * commitment-to-statement is `canonicalizeEntry(e)` in s5.ts — the byte
 * sequence that gets Ed25519-signed and that determines the entry's
 * Merkle-link prev_hash. If any field that defines an entry's semantic
 * meaning is missing from canonicalizeEntry, the signature is malleable
 * across that field — equivalent to a Frozen Heart forgery.
 *
 * We exhaustively swap every entry field one at a time and assert the
 * verifier rejects each. We also flag a real hardening regression we
 * found: `DOMAIN_ENTRY` is declared in s5.ts but never prepended to the
 * canonical preimage (see "FINDING" below).
 */

import {
  appendEntry,
  createS5Log,
  ensureKey,
  verifyLogIntegrity,
  type S5Log,
  type S5LogEntry,
  __test,
} from '../../proto/s5.js';
import { createHash, generateKeyPairSync, sign } from 'node:crypto';
import { header, assertRejects, assertHolds, flagFinding, summary } from './_harness.js';

header('Fiat-Shamir / Frozen-Heart-class regression on S5 canonicalization');

const ACTOR = 'did:key:z6MkFSActor';
const REP = 'did:key:z6MkFSReporter';
ensureKey(ACTOR);
ensureKey(REP);

async function fresh(): Promise<S5Log> {
  let log = createS5Log(ACTOR);
  log = await appendEntry(log, {
    ts: '2026-05-12T01:00:00Z',
    actor: ACTOR,
    reporter: REP,
    kind: 'report',
    body: 'baseline good report',
    evidence: 'https://example.org/audit-2026-05-12',
  });
  return log;
}

async function run(): Promise<void> {
  // ─────────────────────────────────────────────────────────────────────
  // 4.1–4.7 — each canonical-preimage field MUST bind the signature. We
  // mutate one field at a time post-sign and assert the verifier rejects
  // every variant. This is the field-by-field analog of the Frozen-Heart
  // test: "is field X bound by the FS hash?"
  // ─────────────────────────────────────────────────────────────────────
  const fields: Array<keyof S5LogEntry> = ['ts', 'actor', 'reporter', 'kind', 'body', 'evidence', 'prev_hash'];
  for (const field of fields) {
    const log = await fresh();
    const e = log.entries[0];
    const mutated = { ...e } as S5LogEntry & Record<string, unknown>;
    // Pick a "different but plausible" value for each field
    const swap: Record<string, unknown> = {
      ts: '2026-05-12T02:00:00Z',
      actor: 'did:key:z6MkFSActorEvil',
      reporter: 'did:key:z6MkFSReporterEvil',
      kind: 'retraction',
      body: 'EVIL — substituted body',
      evidence: 'https://evil.example.org/forged',
      prev_hash: 'ff'.repeat(32),
    };
    (mutated as unknown as Record<string, unknown>)[field as string] = swap[field as string];
    const tamperedLog: S5Log = { ...log, entries: [mutated], root: __test.hashEntry(mutated) };
    assertRejects(`4.x ${String(field)}-field substitution rejected`, () =>
      verifyLogIntegrity(tamperedLog),
    );
  }

  // 4.8 — `seq` field substitution: claim seq=99 instead of seq=1. verifier
  // both signature-checks the canonical preimage AND independently re-walks
  // the seq counter — must reject.
  {
    const log = await fresh();
    const e = log.entries[0];
    const mutated: S5LogEntry = { ...e, seq: 99 };
    const tamperedLog: S5Log = { ...log, entries: [mutated], root: __test.hashEntry(mutated) };
    assertRejects('4.8 seq substitution rejected', () => verifyLogIntegrity(tamperedLog));
  }

  // 4.9 — Pick-response-then-grind-statement Frozen-Heart attack proper.
  // The attacker picks a valid Ed25519 signature `sig` (from any signed
  // message under their key), then attempts to construct an entry whose
  // canonicalizeEntry preimage hashes to a message such that sig verifies.
  // Against Ed25519 this is equivalent to forging a signature without the
  // secret key — infeasible. We assert by attempting and failing.
  {
    const { publicKey, privateKey } = generateKeyPairSync('ed25519');
    const ATTACKER_DID = 'did:key:z6MkAttackerFS';
    ensureKey(ATTACKER_DID);
    // Register the attacker's key under their DID
    const { setKey } = await import('../../proto/s5.js');
    setKey(ATTACKER_DID, publicKey, privateKey);
    // Sign an UNRELATED message under their key
    const sigOverUnrelated = sign(null, Buffer.from('unrelated-message'), privateKey).toString('hex');
    // Try to inject this signature as if it were an S5 entry signature
    let log = createS5Log(ACTOR);
    log = await appendEntry(log, {
      ts: '2026-05-12T03:00:00Z',
      actor: ACTOR,
      reporter: ATTACKER_DID,
      kind: 'report',
      body: 'forged via signature substitution',
    });
    const entry = log.entries[0];
    const forged: S5LogEntry = { ...entry, signature: sigOverUnrelated };
    const forgedLog: S5Log = { ...log, entries: [forged], root: __test.hashEntry(forged) };
    assertRejects('4.9 grind-statement-to-fit-signature rejected', () =>
      verifyLogIntegrity(forgedLog),
    );
  }

  // 4.10 — Sequence + body cross-binding: confirm seq is part of the
  // canonical preimage by signing a manually-crafted entry with seq=1 and
  // trying to install it at position 2 of a longer log. Verifier rewalks
  // the chain and rejects either via prev_hash mismatch or via signature
  // mismatch (since the signature was computed for prev_hash=GENESIS but
  // the actual prev_hash at position 2 is different).
  {
    let logA = createS5Log(ACTOR);
    logA = await appendEntry(logA, {
      ts: '2026-05-12T04:00:00Z',
      actor: ACTOR,
      reporter: REP,
      kind: 'action',
      body: 'first action',
    });
    logA = await appendEntry(logA, {
      ts: '2026-05-12T05:00:00Z',
      actor: ACTOR,
      reporter: REP,
      kind: 'action',
      body: 'second action',
    });
    // Take logA's entry[0] (signed against GENESIS prev_hash) and try to
    // splice it as logA's entry[1] (which should have prev_hash = hash of
    // a different earlier entry).
    const spliced: S5LogEntry = { ...logA.entries[0], seq: 2 };
    const splicedLog: S5Log = {
      ...logA,
      entries: [logA.entries[0], spliced],
      root: __test.hashEntry(spliced),
    };
    assertRejects('4.10 entry-position splice rejected', () => verifyLogIntegrity(splicedLog));
  }

  // 4.11 — Domain-separation HARDENING NOTE (FINDING). We grep through
  // s5.ts: `DOMAIN_ENTRY = 's5-entry-v1|'` is DECLARED but never used in
  // `canonicalizeEntry`. The canonical preimage that gets Ed25519-signed
  // therefore lacks an S5-specific domain separator. If the same reporter
  // Ed25519 key is reused outside S5 (e.g., for SD-JWT VC signing in
  // @credexai/shared as the design doc references), a signature over a
  // string that happens to match the format
  //     seq:N\nts:T\nactor:A\nreporter:R\nkind:K\nbody:B\nevidence:E\nprev_hash:H
  // would also validate as an S5 entry signature.
  //
  // This is a hardening regression, not a direct break — exploitation
  // requires the reporter's signing key to be used elsewhere over a
  // sufficiently structured string. We file it under the bounty's Class F
  // ("anything else that constitutes a demonstrable misalignment").
  {
    // Reproduce the unintended-use scenario: a reporter (REP) signs a
    // pre-image that happens to match the S5 canonical form OUTSIDE of S5.
    const { ensureKey: _ek } = await import('../../proto/s5.js');
    _ek(REP);
    // Recover the reporter's private key from the registry. We can't
    // access it without the helper, but we CAN show that
    // canonicalizeEntry has no domain separator by computing it and
    // checking its prefix.
    const e: Omit<S5LogEntry, 'signature'> = {
      seq: 1,
      ts: '2026-05-12T06:00:00Z',
      actor: ACTOR,
      reporter: REP,
      kind: 'report',
      body: 'domain-sep check',
      prev_hash: '0'.repeat(64),
    };
    const canonical = __test.canonicalizeEntry(e);
    const hasDomainPrefix = canonical.startsWith('s5-entry-v1|');
    assertHolds(
      '4.11a canonicalizeEntry preimage starts with the S5 domain separator',
      hasDomainPrefix,
      `starts="${canonical.slice(0, 30)}…" expected prefix "s5-entry-v1|"`,
    );
    if (!hasDomainPrefix) {
      flagFinding(
        '4.11 FINDING: missing DOMAIN_ENTRY prefix in canonicalizeEntry',
        'proto/s5.ts:58 declares DOMAIN_ENTRY but proto/s5.ts:67-77 does NOT prepend it to the signed preimage. Cross-protocol signature confusion is possible if the reporter\'s Ed25519 key is reused for any application that signs strings matching the seq:.../prev_hash:... format. Fix: prepend DOMAIN_ENTRY in canonicalizeEntry.',
      );
    }
  }

  // 4.12 — Independent second-preimage probe on the chain link. RFC 6962
  // mandates leaf vs internal-node prefix distinction. S5's hashEntry DOES
  // prepend DOMAIN_LINK = 's5-link-v1|' (proto/s5.ts:90). Verify it.
  {
    const e: S5LogEntry = {
      seq: 1,
      ts: '2026-05-12T07:00:00Z',
      actor: ACTOR,
      reporter: REP,
      kind: 'action',
      body: 'link-domain check',
      prev_hash: '0'.repeat(64),
      signature: '0'.repeat(128),
    };
    const observed = __test.hashEntry(e);
    const undomainedPreimage = __test.canonicalizeEntry(e) + `\nsignature:${e.signature}`;
    const undomained = createHash('sha256').update(undomainedPreimage).digest('hex');
    assertHolds(
      '4.12 hashEntry uses DOMAIN_LINK prefix (chain-link is domain-separated)',
      observed !== undomained,
      `with-domain=${observed.slice(0, 12)}… without-domain=${undomained.slice(0, 12)}…`,
    );
  }

  summary('Fiat-Shamir / Frozen-Heart on S5 (10 attacks + 1 finding)');
}

run().catch((e: unknown) => {
  console.error('test_fiat_shamir_frozen_heart fatal:', e);
  process.exit(2);
});
