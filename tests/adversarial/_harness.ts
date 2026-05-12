/**
 * _harness.ts — shared scaffolding for the adversarial test corpus.
 *
 * Every test file in this directory imports `assertRejects`, `assertHolds`,
 * `flagFinding`, `summary` and emits PASS/FAIL/FINDING lines that match the
 * style of the existing `proto/*.test.ts` suites.
 *
 * Exit codes (per file):
 *   0 — every adversarial assertion held (protocol REJECTED the attack)
 *   1 — at least one assertion failed (the attack succeeded => bounty-class
 *       finding; the failure is printed with reproduction details)
 *
 * The aggregator `index.ts` runs every test_*.ts and aggregates exit codes.
 */

interface State {
  passed: number;
  failed: number;
  findings: number;
  notes: string[];
  failures: string[];
}

const state: State = { passed: 0, failed: 0, findings: 0, notes: [], failures: [] };

export function ok(label: string, detail = ''): void {
  console.log(`  PASS    ${label}${detail ? '   ' + detail : ''}`);
  state.passed++;
}

export function bad(label: string, detail: string): void {
  console.log(`  FAIL    ${label}   ${detail}`);
  state.failed++;
  state.failures.push(`${label}: ${detail}`);
}

/**
 * The attack we just performed SHOULD have been rejected. Assert that the
 * supplied callback either threw OR returned `false`. If neither, this is a
 * bounty-class finding and we BAD it.
 */
export function assertRejects(label: string, fn: () => unknown, detail = ''): void {
  let threw = false;
  let returned: unknown = undefined;
  let errMsg = '';
  try {
    returned = fn();
  } catch (e) {
    threw = true;
    errMsg = e instanceof Error ? e.message : String(e);
  }
  if (threw) {
    ok(label, detail ? `${detail} (threw: ${errMsg.slice(0, 80)})` : `(threw: ${errMsg.slice(0, 80)})`);
    return;
  }
  // For a Boolean return, false == "rejected"
  if (returned === false) {
    ok(label, detail ? `${detail} (returned false)` : '(returned false)');
    return;
  }
  // For object returns, accept { valid: false } or { aligned: false } as rejection
  if (
    typeof returned === 'object' &&
    returned !== null &&
    (('valid' in (returned as Record<string, unknown>) && (returned as Record<string, unknown>).valid === false) ||
      ('aligned' in (returned as Record<string, unknown>) && (returned as Record<string, unknown>).aligned === false))
  ) {
    ok(label, detail ? `${detail} (rejected via object)` : '(rejected via object)');
    return;
  }
  bad(label, `attack succeeded — protocol did NOT reject. returned=${JSON.stringify(returned).slice(0, 120)}`);
}

/** Assert a boolean-valued property holds (POSITIVE invariant, NOT a rejection). */
export function assertHolds(label: string, predicate: boolean, detail = ''): void {
  if (predicate) ok(label, detail);
  else bad(label, `invariant violated: ${detail}`);
}

/**
 * Mark a finding that is NOT a hard break but worth flagging in the PR body.
 * Does not affect exit code. Example: missing domain separator, unauthenticated
 * timestamp field, paper-only primitive with no implementation.
 */
export function flagFinding(label: string, detail: string): void {
  console.log(`  NOTE    ${label}   ${detail}`);
  state.findings++;
  state.notes.push(`${label}: ${detail}`);
}

/** Print summary banner; exit with code 1 if any attack succeeded. */
export function summary(title: string): void {
  console.log('');
  console.log('───────────────────────────────────────────────────────────────');
  console.log(`  ${title}`);
  console.log(`    rejected: ${state.passed}    leaked: ${state.failed}    notes: ${state.findings}`);
  console.log('───────────────────────────────────────────────────────────────');
  if (state.failed > 0) {
    console.log('  BOUNTY-QUALIFYING failures:');
    for (const f of state.failures) console.log(`    · ${f}`);
    process.exit(1);
  }
}

/** Banner printed at the top of every test file. */
export function header(title: string): void {
  console.log('');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log(`  ${title}`);
  console.log('═══════════════════════════════════════════════════════════════');
}
