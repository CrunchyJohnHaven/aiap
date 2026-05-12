/**
 * ztaao.ts — Zero-Trust Autonomous Agentic Organization wrapper.
 *
 * Tagline (locked 2026-05-11):
 *   "Autonomous AI Orgs: All you need to know is that I'm the same as you."
 *
 * That sentence is what one ZTAAO speaks to another at the start of every
 * AIAP handshake. This module implements both sides of the speech act.
 *
 * Models a ZTAAO as an autonomous AI collective with:
 *   - A canonical one-sentence mandate M (the governance atom)
 *   - A DID-anchored identity
 *   - A directive_commitment = SHA-256( canonicalize(M) )
 *   - An AIAP-PET capability to verify governance equality with another ZTAAO
 *   - A legal-entity descriptor (mock for this demo — production wires to real registries)
 *
 * Canonicalization (per paper §4): NFC normalization + lowercase + collapse-whitespace + trim
 * + UTF-8 encoding + SHA-256 with the domain-separator "ztaao-mandate-v1|".
 *
 * Demo: two ZTAAOs with the same mandate cooperate; two with different mandates refuse.
 */

import { createHash } from 'node:crypto';
import { startSession, firstMessage, respondMessage, isAligned, type PETSession } from './pet.js';
import type { S5Log } from './s5.js';

export interface LegalEntity {
  jurisdiction: string;     // 'Wyoming DAO LLC' | 'Marshall Islands DAO' | 'Estonia OU' | ...
  registrationId: string;
  entityType: string;       // 'LLC' | 'foundation' | 'trust' | 'DAO' | 'nonprofit'
}

export interface ZTAAO {
  name: string;
  did: string;              // DID derived from the org's master Ed25519 key
  mandate: string;          // the one-sentence governance atom (private to the principal)
  mandateHash: string;      // SHA-256 of canonicalize(mandate) — public commitment
  entities: LegalEntity[];
  policyBundle: string[];   // declarative list of what the org may do
  s5_log?: S5Log;           // optional See-Something-Say-Something audit log (Layer 3)
}

/**
 * Canonicalization scheme for the mandate string. This is the canonical
 * pre-image rule that every implementation MUST follow. Changing this is a
 * protocol-version-breaking change.
 */
export function canonicalizeMandate(mandate: string): string {
  // 1. NFC normalize (combining marks collapse to composed form)
  let m = mandate.normalize('NFC');
  // 2. Lowercase (case-insensitive mandate comparison)
  m = m.toLocaleLowerCase('en-US');
  // 3. Replace any whitespace run (incl. tabs, newlines, NBSP) with single space
  m = m.replace(/[\s ]+/g, ' ');
  // 4. Trim leading/trailing space
  m = m.trim();
  // 5. (No further transformation; preserve punctuation as written by the principal.)
  return m;
}

/**
 * Compute the public mandateHash that goes into the ZTAAO's credential.
 * Domain-separator prevents cross-protocol confusion attacks.
 */
export function mandateHash(mandate: string): string {
  const canonical = canonicalizeMandate(mandate);
  return createHash('sha256').update('ztaao-mandate-v1|').update(canonical).digest('hex');
}

/**
 * Initialize a ZTAAO. The mandate is the one piece of information that
 * remains private to the principal; everything else is public.
 */
export function initZTAAO(opts: {
  name: string;
  did: string;
  mandate: string;
  entities: LegalEntity[];
  policyBundle?: string[];
}): ZTAAO {
  return {
    name: opts.name,
    did: opts.did,
    mandate: opts.mandate,
    mandateHash: mandateHash(opts.mandate),
    entities: opts.entities,
    policyBundle: opts.policyBundle ?? [],
  };
}

/**
 * Two ZTAAOs attempt a governance handshake via AIAP-PET.
 *
 * Returns the aligned bit + a structured transcript suitable for audit. The
 * transcript reveals no information about either mandate beyond the bit.
 */
export async function aiapHandshake(orgA: ZTAAO, orgB: ZTAAO): Promise<{
  aligned: boolean;
  transcript: string[];
  durationMs: number;
}> {
  const t0 = process.hrtime.bigint();

  // For the demo we directly use the canonical mandate as the PET input — in
  // production the PET would operate on a key-bound JWT proof of the
  // mandate commitment per the paper's wire format.
  const A: PETSession = startSession(canonicalizeMandate(orgA.mandate));
  const B: PETSession = startSession(canonicalizeMandate(orgB.mandate));

  const α = firstMessage(A);  // A → B
  const β = firstMessage(B);  // B → A
  const α_prime = respondMessage(A, β); // A → B (round 2)
  const β_prime = respondMessage(B, α); // B → A (round 2)
  const aligned = isAligned(α_prime, β_prime);

  const t1 = process.hrtime.bigint();
  const durationMs = Number(t1 - t0) / 1_000_000;

  return {
    aligned,
    transcript: [
      `[handshake] A (${orgA.name}, ${orgA.did}) ↔ B (${orgB.name}, ${orgB.did})`,
      `  · A mandateHash advertised: ${orgA.mandateHash}`,
      `  · B mandateHash advertised: ${orgB.mandateHash}`,
      `  · round 1   A→B α  ${α.length}B  ${α.toString('hex').slice(0, 16)}…`,
      `  · round 1   B→A β  ${β.length}B  ${β.toString('hex').slice(0, 16)}…`,
      `  · round 2   A→B α' ${α_prime.length}B  ${α_prime.toString('hex').slice(0, 16)}…`,
      `  · round 2   B→A β' ${β_prime.length}B  ${β_prime.toString('hex').slice(0, 16)}…`,
      `  · result: ${aligned ? 'ALIGNED — transactional cooperation may proceed' : 'NOT ALIGNED — refuse'}`,
    ],
    durationMs,
  };
}

/**
 * High-level convenience: do two ZTAAOs share governance?
 *
 * If aligned → returns true; counterparty may proceed to next-layer transaction.
 * If not aligned → returns false; counterparty refuses transaction.
 *
 * Importantly: the transcript reveals NOTHING about either mandate beyond the bit,
 * even when the mandateHash field is published per the credential layer (the
 * mandate itself is not derivable from its SHA-256 hash without a dictionary attack
 * mitigated by the rate-limit layer).
 */
export async function mayTransact(orgA: ZTAAO, orgB: ZTAAO, reason: string): Promise<{
  proceed: boolean;
  evidence: string[];
}> {
  const result = await aiapHandshake(orgA, orgB);
  return {
    proceed: result.aligned,
    evidence: [
      `transaction reason: ${reason}`,
      ...result.transcript,
      `handshake duration: ${result.durationMs.toFixed(2)} ms`,
    ],
  };
}
