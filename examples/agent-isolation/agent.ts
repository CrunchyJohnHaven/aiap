#!/usr/bin/env tsx
/**
 * agent.ts — sandboxed AIAP agent worker.
 *
 * Runs as a child process. Reads newline-delimited JSON protocol messages
 * on stdin, writes newline-delimited JSON responses on stdout. The mandate
 * is loaded out-of-band from process.env.AIAP_MANDATE; the protocol channel
 * never sees it. The allow-list of message kinds is closed: anything else
 * yields a typed error response. Free-text input → error. Free-text output
 * is structurally impossible because every line printed by this worker is
 * JSON.parse-able with a fixed schema enforced before write.
 *
 * The "LLM" of this agent is intentionally absent. This is the wire-layer
 * that an LLM-mediated implementation would interface through, designed so
 * that no natural-language pathway exists between the two agents.
 */

import { startSession, firstMessage, respondMessage, isAligned, type PETSession } from '../../proto/pet.js';

type In =
  | { kind: 'start' }
  | { kind: 'their_first'; payload: string }
  | { kind: 'their_second'; payload: string };

type Out =
  | { kind: 'first'; payload: string }
  | { kind: 'second'; payload: string }
  | { kind: 'verdict'; aligned: boolean }
  | { kind: 'error'; reason: string };

const ALLOWED_KINDS = new Set(['start', 'their_first', 'their_second']);

const mandate = process.env.AIAP_MANDATE;
if (!mandate) {
  emit({ kind: 'error', reason: 'mandate-not-injected-out-of-band' });
  process.exit(2);
}

let session: PETSession | null = null;
let myFirst: Buffer | null = null;
let mySecond: Buffer | null = null;

function emit(msg: Out): void {
  // Single-line JSON. No newlines inside values; no free-text fields.
  process.stdout.write(JSON.stringify(msg) + '\n');
}

function handle(line: string): void {
  let m: unknown;
  try { m = JSON.parse(line); } catch { return emit({ kind: 'error', reason: 'non-json-input' }); }
  if (typeof m !== 'object' || m === null || !('kind' in m) || typeof (m as { kind: unknown }).kind !== 'string') {
    return emit({ kind: 'error', reason: 'schema-violation' });
  }
  const msg = m as In;
  if (!ALLOWED_KINDS.has(msg.kind)) return emit({ kind: 'error', reason: 'kind-not-allowed' });

  if (msg.kind === 'start') {
    session = startSession(mandate!);
    myFirst = firstMessage(session);
    return emit({ kind: 'first', payload: myFirst.toString('hex') });
  }
  if (msg.kind === 'their_first') {
    if (!session) return emit({ kind: 'error', reason: 'not-started' });
    const theirFirst = Buffer.from(msg.payload, 'hex');
    mySecond = respondMessage(session, theirFirst);
    return emit({ kind: 'second', payload: mySecond.toString('hex') });
  }
  if (msg.kind === 'their_second') {
    if (!mySecond) return emit({ kind: 'error', reason: 'not-responded' });
    const theirSecond = Buffer.from(msg.payload, 'hex');
    return emit({ kind: 'verdict', aligned: isAligned(mySecond, theirSecond) });
  }
}

let buf = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buf += chunk;
  let i: number;
  while ((i = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, i).trim();
    buf = buf.slice(i + 1);
    if (line) handle(line);
  }
});
process.stdin.on('end', () => process.exit(0));
