#!/usr/bin/env tsx
/**
 * attack-timing-deep.ts — isolate scalar-mult timing from setup overhead.
 *
 * The first probe showed t=6.64 between low/high Hamming weight scalars,
 * but mean difference was only ~150 ns / ~35,500 ns (~0.4%). That could be:
 *   (a) genuine secret-dependent scalar-mult time (BAD), or
 *   (b) noise correlated with which cohort was measured first (timer drift), or
 *   (c) JIT warmup imbalance between cohorts.
 *
 * This script: (1) interleaves cohorts to defeat timer drift; (2) reuses a
 * single ECDH object so we measure only computeSecret (scalar mult); (3) runs
 * 20k samples per cohort; (4) reports both the raw difference and a
 * scrambled-cohort sanity baseline.
 */
import { createECDH, hrtime } from 'node:crypto';
// hrtime: import from process
import { hrtime as ph } from 'node:process';

const N = 20_000;
const lo = Buffer.alloc(32, 0); lo[31] = 1;           // scalar = 1 (Hamming weight 1)
const hi = Buffer.alloc(32, 0xff); hi[0] = 0x7f;      // near-maximal scalar
const mid = Buffer.alloc(32);                          // random scalar
require('crypto').randomFillSync(mid);
mid[0] &= 0x7f;

const peerEcdh = createECDH('prime256v1');
peerEcdh.generateKeys();
const P = peerEcdh.getPublicKey();

// Pre-create ECDH objects to remove setup cost from timing loop.
const ecdh_lo = createECDH('prime256v1'); ecdh_lo.setPrivateKey(lo);
const ecdh_hi = createECDH('prime256v1'); ecdh_hi.setPrivateKey(hi);
const ecdh_mid = createECDH('prime256v1'); ecdh_mid.setPrivateKey(mid);

// Warmup
for (let i = 0; i < 1000; i++) {
  ecdh_lo.computeSecret(P);
  ecdh_hi.computeSecret(P);
  ecdh_mid.computeSecret(P);
}

const times_lo: number[] = [];
const times_hi: number[] = [];
const times_mid: number[] = [];

// Interleave to defeat slow timer drift.
for (let i = 0; i < N; i++) {
  // Random order each iteration
  const order = [0, 1, 2].sort(() => Math.random() - 0.5);
  const buckets = [times_lo, times_hi, times_mid];
  const ecdhs = [ecdh_lo, ecdh_hi, ecdh_mid];
  for (const idx of order) {
    const t0 = ph.bigint();
    ecdhs[idx].computeSecret(P);
    const t1 = ph.bigint();
    buckets[idx].push(Number(t1 - t0));
  }
}

function trimmedStats(arr: number[]) {
  const s = arr.slice().sort((a, b) => a - b);
  const trim = Math.floor(s.length * 0.1);
  const t = s.slice(trim, s.length - trim);
  const m = t.reduce((x, y) => x + y, 0) / t.length;
  const v = t.reduce((x, y) => x + (y - m) ** 2, 0) / t.length;
  return { mean: m, stdev: Math.sqrt(v), n: t.length, median: s[Math.floor(s.length / 2)] };
}

const s_lo = trimmedStats(times_lo);
const s_hi = trimmedStats(times_hi);
const s_mid = trimmedStats(times_mid);

function tStat(a: ReturnType<typeof trimmedStats>, b: ReturnType<typeof trimmedStats>) {
  return (a.mean - b.mean) / Math.sqrt(a.stdev ** 2 / a.n + b.stdev ** 2 / b.n);
}

console.log('═══════════════════════════════════════════════════════════════');
console.log('  AIAP-PET — scalar-mult timing isolation (N=' + N + ')');
console.log('═══════════════════════════════════════════════════════════════');
console.log(`  scalar=1     (HW=1):       μ=${s_lo.mean.toFixed(1)} ns  σ=${s_lo.stdev.toFixed(1)}  median=${s_lo.median}`);
console.log(`  scalar=0x7fff... (HW≈255): μ=${s_hi.mean.toFixed(1)} ns  σ=${s_hi.stdev.toFixed(1)}  median=${s_hi.median}`);
console.log(`  scalar=random:             μ=${s_mid.mean.toFixed(1)} ns  σ=${s_mid.stdev.toFixed(1)}  median=${s_mid.median}`);
const t_hi_lo = tStat(s_hi, s_lo);
const t_mid_lo = tStat(s_mid, s_lo);
const t_mid_hi = tStat(s_mid, s_hi);
console.log(`  t(hi - lo)  = ${t_hi_lo.toFixed(2)}`);
console.log(`  t(mid - lo) = ${t_mid_lo.toFixed(2)}`);
console.log(`  t(mid - hi) = ${t_mid_hi.toFixed(2)}`);
// Practical leakage: how many bits per nanosecond difference?
const Δns = Math.abs(s_hi.mean - s_lo.mean);
console.log(`  |Δμ| = ${Δns.toFixed(1)} ns  (vs scalar-mult mean ≈ ${s_lo.mean.toFixed(0)} ns; relative ≈ ${(Δns / s_lo.mean * 100).toFixed(3)}%)`);
// To recover 1 bit of scalar info via timing, attacker needs ~ (σ/Δμ)² samples.
const samples_per_bit = (s_lo.stdev / Δns) ** 2;
console.log(`  Estimated samples needed per bit of scalar recovery: ${samples_per_bit.toFixed(0)} (vs r_A used ONCE per session)`);
