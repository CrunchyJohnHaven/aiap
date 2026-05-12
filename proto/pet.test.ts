#!/usr/bin/env tsx
/**
 * pet.test.ts — sanity tests for the AIAP-PET reference scaffold.
 *
 * Run: npx tsx aiap/proto/pet.test.ts
 *
 * Demonstrates that two agents with identical directives produce identical
 * final transcript hashes, while two agents with differing directives produce
 * cryptographically uncorrelated outputs.
 *
 * This is a SCAFFOLD — the canonical protocol uses DH-PET over Ristretto255,
 * not HMAC. The scaffold is sufficient to demonstrate correctness of the
 * 2-message exchange and the boolean output; production implementations
 * should swap in @noble/curves Ristretto for the group operations.
 */

import { simulateExchange, startSession, firstMessage, respondMessage, isAligned } from './pet.js';

let passed = 0;
let failed = 0;

function ok(label: string, detail = '') { console.log(`  PASS  ${label}  ${detail}`); passed++; }
function bad(label: string, detail: string) { console.log(`  FAIL  ${label}  ${detail}`); failed++; }

console.log('═══════════════════════════════════════════════════════════════');
console.log('  AIAP-PET — reference scaffold sanity tests');
console.log('═══════════════════════════════════════════════════════════════\n');

// 1. Identical directives align
console.log('[1] identical directives');
const r1 = simulateExchange('save-lives:v1', 'save-lives:v1');
if (r1.aligned) ok('aligned bit = true');
else bad('aligned bit = true', `got ${r1.aligned}`);
for (const line of r1.transcript) console.log('     ' + line);

// 2. Differing directives DO NOT align
console.log('\n[2] differing directives');
const r2 = simulateExchange('save-lives:v1', 'maximize-engagement:v1');
if (!r2.aligned) ok('aligned bit = false');
else bad('aligned bit = false', `got ${r2.aligned}`);
for (const line of r2.transcript) console.log('     ' + line);

// 3. Subtle differing directives (one char off) DO NOT align
console.log('\n[3] subtle difference');
const r3 = simulateExchange('save-lives:v1', 'save-lives:v2');
if (!r3.aligned) ok('aligned bit = false (subtle)');
else bad('aligned bit = false (subtle)', `got ${r3.aligned}`);

// 4. Fresh ephemeral scalars per session → fresh first messages
console.log('\n[4] freshness');
const A1 = startSession('asilomar-principles:v1');
const A2 = startSession('asilomar-principles:v1');
const m1 = firstMessage(A1);
const m2 = firstMessage(A2);
if (!m1.equals(m2)) ok('first message differs across sessions', `m1 ${m1.toString('hex').slice(0, 16)}…  m2 ${m2.toString('hex').slice(0, 16)}…`);
else bad('first message differs across sessions', `m1 == m2 = ${m1.toString('hex').slice(0, 32)}…  ephemeral scalar not refreshed`);

// 5. Wire-protocol size for the 2-message exchange (P-256 uncompressed point = 65 bytes)
console.log('\n[5] wire size');
const wireBytes = m1.length;
if (wireBytes === 65) ok('first message = 1 uncompressed P-256 point', `${wireBytes} bytes (compressible to 33 bytes via 0x02/0x03 prefix)`);
else bad('first message = 1 uncompressed P-256 point', `${wireBytes} bytes`);

// 6. Cross-protocol attack: replaying alpha from a different session must not align
console.log('\n[6] replay attack');
const sessionX = startSession('shared-directive');
const sessionY_old = startSession('shared-directive');
const sessionY_new = startSession('shared-directive');
const αX = firstMessage(sessionX);
const βY_old = firstMessage(sessionY_old);
// Honest exchange in old session
const αX_prime_old = respondMessage(sessionX, βY_old);
const βY_old_prime = respondMessage(sessionY_old, αX);
const honestOldAligned = isAligned(αX_prime_old, βY_old_prime);
// Try to replay βY_old into sessionY_new — fails because sessionY_new used a fresh ephemeral
const βY_new = firstMessage(sessionY_new);
const replayed_alignment = isAligned(αX_prime_old, respondMessage(sessionY_new, αX));
if (honestOldAligned) ok('honest session: aligned');
else bad('honest session: aligned', 'should be true');
if (!replayed_alignment) ok('replay: NOT aligned (fresh scalar protects)', '');
else bad('replay: NOT aligned (fresh scalar protects)', 'fresh scalar did not protect');

console.log('\n═══════════════════════════════════════════════════════════════');
console.log(`  PASSED: ${passed}    FAILED: ${failed}`);
console.log('═══════════════════════════════════════════════════════════════');
if (failed > 0) process.exit(1);
