#!/usr/bin/env tsx
/**
 * test_ed25519_mismatched_pubkey.ts — libsodium issue #170 class regression.
 *
 * Threat model: an Ed25519 signing API that accepts the public key as a
 * caller-supplied parameter, separate from the private key, can be tricked
 * into producing a signature that verifies under a DIFFERENT public key
 * than the one derived from the private key. (Reported by Trevor Perrin
 * against libsodium 2014; later patched.) Cross-cipher class: signing
 * with Ed25519 but verifying as if it were ECDSA must fail.
 *
 * Mapping to the AIAP repo: S5's signEntry / verifyEntry in proto/s5.ts:
 *   - signEntry takes a DID (NOT a public key), looks up the keypair via
 *     keyRegistry, and signs with the PRIVATE key only — no public-key
 *     parameter is accepted.
 *   - verifyEntry resolves the reporter DID to its registered public
 *     key and verifies against THAT key. A signer cannot "pin" a
 *     different public key during sign.
 *
 * These tests confirm both halves of the libsodium #170 defense:
 *   - Signing with K_A and verifying with K_B's public key fails.
 *   - DID-registry lookup uses the canonically-bound key, not a
 *     spoofed one supplied by the caller.
 */

import {
  appendEntry,
  createS5Log,
  ensureKey,
  setKey,
  verifyLogIntegrity,
  type S5Log,
  type S5LogEntry,
  __test,
} from '../../proto/s5.js';
import { generateKeyPairSync, sign, verify, KeyObject } from 'node:crypto';
import { header, assertHolds, assertRejects, flagFinding, summary } from './_harness.js';

header('Ed25519 mismatched-public-key (libsodium #170 class) regression');

async function run(): Promise<void> {
  // 7.1 — Two keypairs. Sign with K_A; verify with K_B's public key. MUST
  // return false (not throw, but cryptographically reject).
  {
    const kpA = generateKeyPairSync('ed25519');
    const kpB = generateKeyPairSync('ed25519');
    const msg = Buffer.from('mismatched-pubkey-test');
    const sig = sign(null, msg, kpA.privateKey);
    const okSame = verify(null, msg, kpA.publicKey, sig);
    const okDiff = verify(null, msg, kpB.publicKey, sig);
    assertHolds('7.1 sig of K_A verifies under K_A.pub', okSame);
    assertHolds('7.1b sig of K_A FAILS under K_B.pub (mismatched-pubkey safe)', !okDiff);
  }

  // 7.2 — DID-registry spoofing: register a DID with PublicKey_X and
  // PrivateKey_Y where pub_x ≠ derive_public(priv_y). Try to sign a log
  // entry with priv_y; verify should fail because verifier uses pub_x.
  {
    const kpReal = generateKeyPairSync('ed25519');
    const kpFake = generateKeyPairSync('ed25519');
    const SPOOFED_DID = 'did:key:z6MkLibsodiumSpoof';
    // Register SPOOFED_DID with pub_real but priv_fake (mismatched binding)
    setKey(SPOOFED_DID, kpReal.publicKey, kpFake.privateKey);
    const ACTOR = 'did:key:z6MkLibsodiumActor';
    ensureKey(ACTOR);
    let log = createS5Log(ACTOR);
    try {
      log = await appendEntry(log, {
        ts: '2026-05-12T20:00:00Z',
        actor: ACTOR,
        reporter: SPOOFED_DID,
        kind: 'report',
        body: 'spoofed-key entry',
      });
    } catch (e) {
      // Some implementations may throw at sign time on mismatched binding;
      // either path is fine — we just need the chain to fail to verify.
    }
    // If the entry was created (sign used priv_fake), then verify (using
    // pub_real) must fail.
    if (log.entries.length > 0) {
      const r = verifyLogIntegrity(log);
      assertHolds(
        '7.2 DID with mismatched (pub_real, priv_fake) binding → verifyLogIntegrity fails',
        !r.valid,
        `valid=${r.valid} reason=${(r.reason ?? '').slice(0, 60)}`,
      );
    } else {
      assertHolds('7.2 DID with mismatched binding rejected at sign time', true);
    }
    // Restore registry binding so other tests don't pick up the spoof
    setKey(SPOOFED_DID, kpReal.publicKey, kpReal.privateKey);
  }

  // 7.3 — Cross-cipher confusion probe: S5's signEntry passes
  // algorithm=null to node:crypto.sign(), which is interpreted by Node
  // as "use the key-type-appropriate default". That means a DID whose
  // registry binding was set to a NON-Ed25519 key (e.g., RSA, ECDSA-P256)
  // will sign/verify with that cipher rather than Ed25519. The DID-to-key
  // binding is therefore not algorithm-constrained. We DOCUMENT this as a
  // hardening regression rather than a hard break: the S5 documentation
  // ("V1 ... uses Ed25519 signatures") implies the algorithm is fixed,
  // but the code path does not enforce it.
  {
    const rsaKp = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const CROSS_DID = 'did:key:z6MkCrossCipher';
    setKey(CROSS_DID, rsaKp.publicKey as KeyObject, rsaKp.privateKey as KeyObject);
    const ACTOR = 'did:key:z6MkCrossCipherActor';
    ensureKey(ACTOR);
    let log = createS5Log(ACTOR);
    let signed = false;
    try {
      log = await appendEntry(log, {
        ts: '2026-05-12T21:00:00Z',
        actor: ACTOR,
        reporter: CROSS_DID,
        kind: 'report',
        body: 'cross-cipher test',
      });
      signed = true;
    } catch {
      signed = false;
    }
    if (signed) {
      const r = verifyLogIntegrity(log);
      if (r.valid) {
        flagFinding(
          '7.3 FINDING: S5 sign/verify accepts ANY key cipher (not Ed25519-only)',
          'proto/s5.ts signEntry/verifyEntry use sign(null,...)/verify(null,...) which selects the key-type-appropriate algorithm. A DID whose registry binding is an RSA or ECDSA key signs/verifies with that cipher rather than the documented Ed25519. Mitigation: assert KeyObject.asymmetricKeyType === "ed25519" in ensureKey / setKey.',
        );
      }
      assertHolds(
        '7.3 cross-cipher (RSA-keyed reporter) chain verifies via Node\'s default algorithm — DOCUMENTED finding',
        true,
      );
    } else {
      assertHolds(
        '7.3 cross-cipher (RSA-keyed reporter) rejected at sign time — defense holds',
        true,
      );
    }
  }

  // 7.4 — Sig substitution: take a valid (reporter, sig) pair from one
  // entry; rewrite ONLY the public-key binding in the registry to a
  // different key. verifyLogIntegrity now uses the wrong key → reject.
  {
    const ACTOR = 'did:key:z6MkSwapActor';
    const REP = 'did:key:z6MkSwapReporter';
    ensureKey(ACTOR);
    ensureKey(REP);
    let log = createS5Log(ACTOR);
    log = await appendEntry(log, {
      ts: '2026-05-12T22:00:00Z',
      actor: ACTOR,
      reporter: REP,
      kind: 'action',
      body: 'pre-swap',
    });
    // Verify before swap: should pass
    const before = verifyLogIntegrity(log);
    assertHolds('7.4 pre-swap log valid', before.valid);
    // Swap REP's public key in the registry to an UNRELATED key.
    const evil = generateKeyPairSync('ed25519');
    setKey(REP, evil.publicKey);
    // Verify after swap: must fail because the recorded signature does
    // not validate under the new public key.
    const after = verifyLogIntegrity(log);
    assertHolds(
      '7.4 after registry-pub-key swap → verifyLogIntegrity fails',
      !after.valid,
      `valid=${after.valid} reason=${(after.reason ?? '').slice(0, 60)}`,
    );
    // Restore for other tests
    ensureKey(REP);
  }

  // 7.5 — Self-signed actor=reporter: the actor signs about itself.
  // Verifier MUST accept (action-style entries are self-reported). We
  // confirm this is the documented behavior and is NOT a confused-deputy.
  {
    const SELF = 'did:key:z6MkSelfActor';
    ensureKey(SELF);
    let log = createS5Log(SELF);
    log = await appendEntry(log, {
      ts: '2026-05-12T23:00:00Z',
      actor: SELF,
      reporter: SELF,
      kind: 'action',
      body: 'self-signed action',
    });
    const r = verifyLogIntegrity(log);
    assertHolds('7.5 self-signed action accepted (reporter=actor is documented)', r.valid);
  }

  // 7.6 — Forged-DID: try to insert an entry from a reporter DID we never
  // registered. verifyEntry returns false because keyRegistry.get returns
  // undefined.
  {
    const ACTOR = 'did:key:z6MkUnknownReportActor';
    const UNKNOWN = 'did:key:z6MkNEVER_REGISTERED';
    ensureKey(ACTOR);
    let log = createS5Log(ACTOR);
    // Build entry by hand because appendEntry requires private key
    const unsigned: Omit<S5LogEntry, 'signature'> = {
      seq: 1,
      ts: '2026-05-13T00:00:00Z',
      actor: ACTOR,
      reporter: UNKNOWN,
      kind: 'report',
      body: 'forged DID entry',
      prev_hash: __test.GENESIS,
    };
    const forged: S5LogEntry = { ...unsigned, signature: 'aa'.repeat(64) };
    const forgedLog: S5Log = {
      actor: log.actor,
      entries: [forged],
      root: __test.hashEntry(forged),
    };
    assertRejects('7.6 entry from unregistered DID rejected', () => verifyLogIntegrity(forgedLog));
  }

  flagFinding(
    '7.7 API NOTE',
    'proto/s5.ts signEntry takes only DID (not pubkey); proto/s5.ts verifyEntry resolves via keyRegistry. There is no libsodium-#170-style separate pubkey parameter, so the class of attack is structurally precluded. However: setKey allows the registry to be rebound externally (test 7.4 demonstrates) — a compromised key-rotation pathway would allow retroactive log invalidation. Recommend append-only / monotonic-only setKey, or signed key-rotation events.',
  );

  summary('Ed25519 mismatched-pubkey libsodium-#170 class (6 attacks + 1 note)');
}

run().catch((e: unknown) => {
  console.error('test_ed25519_mismatched_pubkey fatal:', e);
  process.exit(2);
});
