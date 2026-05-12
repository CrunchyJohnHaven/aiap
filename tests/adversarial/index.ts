#!/usr/bin/env tsx
/**
 * tests/adversarial/index.ts — aggregator for the adversarial corpus.
 *
 * Runs every test_*.ts file in this directory as a child process and
 * aggregates results. Exit codes:
 *   0 — all adversarial assertions held (every attack was rejected; only
 *       flagFinding-level notes were emitted, which do not fail the run)
 *   1 — at least one attack succeeded somewhere; bounty-qualifying
 *
 * To run a single category:
 *   npx tsx tests/adversarial/test_<name>.ts
 */

import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const HERE = __dirname;
const tests = readdirSync(HERE).filter((f) => f.startsWith('test_') && f.endsWith('.ts')).sort();

console.log('');
console.log('═══════════════════════════════════════════════════════════════');
console.log(`  AIAP adversarial corpus — running ${tests.length} test files`);
console.log('═══════════════════════════════════════════════════════════════');

interface Result {
  file: string;
  passed: number;
  failed: number;
  notes: number;
  exitCode: number;
}

const results: Result[] = [];

for (const t of tests) {
  const full = join(HERE, t);
  const r = spawnSync('npx', ['tsx', full], { encoding: 'utf8', stdio: 'pipe' });
  const out = (r.stdout || '') + (r.stderr || '');
  // Parse summary line: "    rejected: X    leaked: Y    notes: Z"
  const m = out.match(/rejected:\s*(\d+)\s+leaked:\s*(\d+)\s+notes:\s*(\d+)/);
  const passed = m ? parseInt(m[1], 10) : 0;
  const failed = m ? parseInt(m[2], 10) : 0;
  const notes = m ? parseInt(m[3], 10) : 0;
  const exitCode = r.status ?? 1;
  results.push({ file: t, passed, failed, notes, exitCode });
  // Echo each test's output for visibility (gives the user the per-attack
  // diagnostic they need to triage findings).
  process.stdout.write(out);
}

console.log('');
console.log('═══════════════════════════════════════════════════════════════');
console.log('  ADVERSARIAL CORPUS — AGGREGATE RESULTS');
console.log('═══════════════════════════════════════════════════════════════');
let totalPassed = 0;
let totalFailed = 0;
let totalNotes = 0;
for (const r of results) {
  const status = r.exitCode === 0 ? 'OK   ' : 'FAIL ';
  console.log(`  ${status}  ${r.file.padEnd(48)}  rejected=${r.passed}  leaked=${r.failed}  notes=${r.notes}`);
  totalPassed += r.passed;
  totalFailed += r.failed;
  totalNotes += r.notes;
}
console.log('───────────────────────────────────────────────────────────────');
console.log(`  TOTAL: rejected=${totalPassed}  leaked=${totalFailed}  notes=${totalNotes}`);
console.log('═══════════════════════════════════════════════════════════════');
if (totalFailed > 0) {
  console.log('  BOUNTY-QUALIFYING FINDINGS DETECTED — see "leaked" rows above.');
  process.exit(1);
} else {
  console.log('  All attacks rejected. Findings (notes) flagged for review.');
}
