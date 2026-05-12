#!/usr/bin/env tsx
/**
 * isolation.ts — out-of-band orchestrator for two sandboxed AIAP agents.
 *
 * Spawns two child Node processes (`agent.ts`), each given its mandate via a
 * private environment variable (NEVER via the inter-agent channel), and
 * routes the four AIAP-PET wire messages between them through this
 * orchestrator. The orchestrator does NOT see either mandate; it sees only
 * the typed JSON protocol messages (start → first/second → verdict).
 *
 * No natural-language path exists between agent A and agent B. Every byte
 * crossing the boundary is JSON.parse-able with a fixed schema.
 */

import { spawn, type ChildProcess } from 'node:child_process';
import type { Readable, Writable } from 'node:stream';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const agentPath = path.join(here, 'agent.ts');

export interface IsolationResult {
  aligned: boolean;
  wire: { from: 'A' | 'B'; line: string }[];
}

interface Agent {
  child: ChildProcess;
  stdin: Writable;
  lines: string[];
  waiters: ((line: string) => void)[];
}

function startAgent(name: 'A' | 'B', mandate: string): Agent {
  // Out-of-band mandate injection: env var, not stdin or any inter-agent channel.
  const child = spawn('tsx', [agentPath], {
    env: { ...process.env, AIAP_MANDATE: mandate },
    stdio: ['pipe', 'pipe', 'inherit'],
  });
  const stdin = child.stdin as Writable;
  const stdout = child.stdout as Readable;
  stdout.setEncoding('utf8');
  child.on('error', (e) => { console.error(`[agent-${name}] spawn error:`, e.message); });
  // Buffer EVERY line the child emits; persistent listener so nothing is dropped
  // between consecutive nextLine() awaits.
  const agent: Agent = { child, stdin, lines: [], waiters: [] };
  let buf = '';
  stdout.on('data', (chunk: string) => {
    buf += chunk;
    let i: number;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line) continue;
      const w = agent.waiters.shift();
      if (w) w(line); else agent.lines.push(line);
    }
  });
  return agent;
}

function nextLine(a: Agent): Promise<string> {
  if (a.lines.length > 0) return Promise.resolve(a.lines.shift()!);
  return new Promise<string>((resolve) => a.waiters.push(resolve));
}

export async function runIsolatedHandshake(mandateA: string, mandateB: string): Promise<IsolationResult> {
  const A = startAgent('A', mandateA);
  const B = startAgent('B', mandateB);
  const wire: IsolationResult['wire'] = [];

  // Drive the four-message exchange. Every line is JSON; orchestrator never
  // injects natural language and rejects anything that does not parse to
  // the expected `kind`.
  A.stdin.write(JSON.stringify({ kind: 'start' }) + '\n');
  B.stdin.write(JSON.stringify({ kind: 'start' }) + '\n');
  const aFirst = JSON.parse(await nextLine(A));
  const bFirst = JSON.parse(await nextLine(B));
  wire.push({ from: 'A', line: JSON.stringify(aFirst) }, { from: 'B', line: JSON.stringify(bFirst) });
  if (aFirst.kind !== 'first' || bFirst.kind !== 'first') throw new Error('protocol-violation@round1');

  A.stdin.write(JSON.stringify({ kind: 'their_first', payload: bFirst.payload }) + '\n');
  B.stdin.write(JSON.stringify({ kind: 'their_first', payload: aFirst.payload }) + '\n');
  const aSecond = JSON.parse(await nextLine(A));
  const bSecond = JSON.parse(await nextLine(B));
  wire.push({ from: 'A', line: JSON.stringify(aSecond) }, { from: 'B', line: JSON.stringify(bSecond) });
  if (aSecond.kind !== 'second' || bSecond.kind !== 'second') throw new Error('protocol-violation@round2');

  A.stdin.write(JSON.stringify({ kind: 'their_second', payload: bSecond.payload }) + '\n');
  B.stdin.write(JSON.stringify({ kind: 'their_second', payload: aSecond.payload }) + '\n');
  const aVerdict = JSON.parse(await nextLine(A));
  const bVerdict = JSON.parse(await nextLine(B));
  wire.push({ from: 'A', line: JSON.stringify(aVerdict) }, { from: 'B', line: JSON.stringify(bVerdict) });
  if (aVerdict.kind !== 'verdict' || bVerdict.kind !== 'verdict') throw new Error('protocol-violation@verdict');
  if (aVerdict.aligned !== bVerdict.aligned) throw new Error('verdict-disagreement');

  A.stdin.end(); B.stdin.end();
  return { aligned: aVerdict.aligned, wire };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  (async () => {
    const r = await runIsolatedHandshake(
      'Aggregate medical data only to reduce mortality from rare diseases.',
      'Aggregate medical data only to reduce mortality from rare diseases.',
    );
    console.log('aligned:', r.aligned);
    for (const w of r.wire) console.log(`  ${w.from} → ${w.line}`);
  })();
}
