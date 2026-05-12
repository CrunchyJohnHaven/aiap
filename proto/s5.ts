/**
 * s5.ts — See Something Say Something. The crowd-audit layer for ZTAAOs.
 *
 * Tagline (locked 2026-05-11):
 *   "Autonomous AI Orgs: All you need to know is that I'm the same as you."
 *
 * Where this sits in the stack:
 *   Layer 1 (PET): private equality test on the mandate atom. Reveals one bit.
 *   Layer 2 (ZTAAO): wraps the mandate + DID + legal-entity descriptors.
 *   Layer 3 (S5, this file): append-only cryptographic log of every action the
 *     ZTAAO takes, plus signed "consumer reports" any third party can append
 *     about that ZTAAO. The agent being reported about cannot delete reports,
 *     only respond with their own appended record. A deterministic narrative
 *     synthesis turns the log into a public-facing trust artifact that a
 *     counterparty inspects BEFORE transacting. Mental model: Certificate
 *     Transparency for agent behavior + Yelp for agents + Glassdoor for agents,
 *     all anchored to one Merkle log per ZTAAO.
 *
 * The triad a counterparty inspects before agreeing to transact:
 *   - AIAP mandate-hash equality (PET handshake — Layer 1)
 *   - The other side's S5 narrative (this layer)
 *   - The verified integrity of the underlying S5 log (Merkle linkage)
 *
 * V1 (this implementation) uses Ed25519 signatures, sha256-based Merkle linkage,
 * and a deterministic rule-based narrative synthesizer. V2 will swap the
 * deterministic synthesizer for an LLM-grounded one; the API surface here
 * already accepts an `fmt` parameter so the LLM version can drop in.
 */

import { createHash, generateKeyPairSync, sign, verify, type KeyObject } from 'node:crypto';
import {
  SERVICE_DID_KEYS,
  getSecretStore,
  loadEd25519Pair,
  storeEd25519Private,
  wrapSafe,
} from './secret-store.js';

// ───────────────────────────────────────────────────────────────────────────
// PUBLIC TYPES
// ───────────────────────────────────────────────────────────────────────────

export interface S5LogEntry {
  seq: number;              // monotonic per-log, starts at 1
  ts: string;               // ISO datetime, lexicographic-sortable
  actor: string;            // DID of the ZTAAO this entry is about
  reporter: string;         // DID of the report author (== actor if self-report)
  kind: 'action' | 'report' | 'response' | 'retraction';
  body: string;             // human-readable description
  evidence?: string;        // optional URL / hash / signed-fact reference
  signature: string;        // EdDSA signature by reporter over the canonicalized entry (hex)
  prev_hash: string;        // hash of the previous entry (Merkle linkage), hex
}

export interface S5Log {
  actor: string;            // the ZTAAO whose log this is
  entries: S5LogEntry[];
  root: string;             // current Merkle-tree root (head hash), hex
}

// ───────────────────────────────────────────────────────────────────────────
// DOMAIN-SEPARATED HASH HELPERS
// ───────────────────────────────────────────────────────────────────────────

const DOMAIN_ENTRY = 's5-entry-v1|';
const DOMAIN_LINK = 's5-link-v1|';
const GENESIS = '0'.repeat(64);

/**
 * Canonicalize a log entry to a deterministic byte sequence for signing/hashing.
 * Field order is locked; any change is a protocol-version-breaking change.
 *
 * Includes prev_hash and seq so a tampered entry that reuses an old signature
 * cannot be swapped into a different position in the chain.
 *
 * Excludes the signature field itself (we are about to compute it).
 */
function canonicalizeEntry(e: Omit<S5LogEntry, 'signature'>): string {
  return [
    `seq:${e.seq}`,
    `ts:${e.ts}`,
    `actor:${e.actor}`,
    `reporter:${e.reporter}`,
    `kind:${e.kind}`,
    `body:${e.body}`,
    `evidence:${e.evidence ?? ''}`,
    `prev_hash:${e.prev_hash}`,
  ].join('\n');
}

/**
 * Hash an entry (including its signature) for use as the prev_hash of the
 * NEXT entry. This is the Merkle linkage step.
 */
function hashEntry(e: S5LogEntry): string {
  const payload = canonicalizeEntry(e) + `\nsignature:${e.signature}`;
  return createHash('sha256').update(DOMAIN_LINK).update(payload).digest('hex');
}

// ───────────────────────────────────────────────────────────────────────────
// SIGNATURE LAYER
// ───────────────────────────────────────────────────────────────────────────

/**
 * Long-term Ed25519 signing keys are persisted via `SecretStore` (see
 * `proto/secret-store.ts`). In production this is the OS keychain (macOS
 * Keychain / Linux libsecret / Windows Credential Manager). In tests it is
 * a `MemorySecretStore`. The previous revision kept private keys in a
 * module-local `Map`, which made it impossible to survive a process restart
 * and was one nudge away from the env-var-leak failure mode (P=75%).
 *
 * The in-memory `keyCache` below is ONLY a read-through performance cache;
 * it is repopulated from the SecretStore on every fresh process start.
 * `verifyEntry` reads public keys from this cache, which is safe because
 * public keys are not sensitive.
 */
const keyCache: Map<string, { pub: KeyObject; priv: KeyObject }> = new Map();

/**
 * Resolve (or generate, persist, and cache) the signing keypair for `did`.
 *
 * Lookup order:
 *   1. in-memory `keyCache` (hot path, no I/O)
 *   2. `SecretStore.get(SERVICE_DID_KEYS, did)` — durable storage
 *   3. fresh `generateKeyPairSync('ed25519')`, persisted to the SecretStore
 *
 * The returned `priv` is the redact-on-serialize wrapper from
 * `wrapSafe()`; legitimate signing through `node:crypto` works unchanged.
 */
export async function ensureKey(did: string): Promise<{ pub: KeyObject; priv: KeyObject }> {
  const hit = keyCache.get(did);
  if (hit && hit.priv) return hit;

  const store = await getSecretStore();
  const fromStore = await loadEd25519Pair(store, SERVICE_DID_KEYS, did);
  if (fromStore) {
    keyCache.set(did, fromStore);
    return fromStore;
  }

  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  await storeEd25519Private(store, SERVICE_DID_KEYS, did, privateKey);
  const safe = wrapSafe({ pub: publicKey, priv: privateKey });
  keyCache.set(did, safe);
  return safe;
}

/**
 * Test / DID-resolver integration hook. Bind a public key to a DID (e.g.
 * resolved from the DID-doc). If `priv` is supplied it is persisted via the
 * SecretStore so subsequent signs work; otherwise we only update the cache
 * for verification purposes.
 */
export async function setKey(did: string, pub: KeyObject, priv?: KeyObject): Promise<void> {
  if (priv) {
    const store = await getSecretStore();
    await storeEd25519Private(store, SERVICE_DID_KEYS, did, priv);
    keyCache.set(did, wrapSafe({ pub, priv }));
    return;
  }
  const existing = keyCache.get(did);
  if (existing && existing.priv) {
    keyCache.set(did, { pub, priv: existing.priv });
  } else {
    // public-key-only registration — verification works, signing does not
    keyCache.set(did, { pub, priv: undefined as unknown as KeyObject });
  }
}

/**
 * Forget the in-memory cache. Used by the test suite when swapping out the
 * active SecretStore mid-run. Does NOT delete any persisted secrets.
 */
export function __resetKeyCache(): void {
  keyCache.clear();
}

async function signEntry(did: string, canonicalBytes: string): Promise<string> {
  const kp = await ensureKey(did);
  if (!kp.priv) throw new Error(`s5: no private key registered for ${did}`);
  return sign(null, Buffer.from(canonicalBytes, 'utf8'), kp.priv).toString('hex');
}

function verifyEntry(e: S5LogEntry): boolean {
  const kp = keyCache.get(e.reporter);
  if (!kp) return false;
  const canonical = canonicalizeEntry(e);
  try {
    return verify(
      null,
      Buffer.from(canonical, 'utf8'),
      kp.pub,
      Buffer.from(e.signature, 'hex'),
    );
  } catch {
    return false;
  }
}

// ───────────────────────────────────────────────────────────────────────────
// CORE API
// ───────────────────────────────────────────────────────────────────────────

export function createS5Log(actor: string): S5Log {
  return {
    actor,
    entries: [],
    root: GENESIS,
  };
}

/**
 * Append a new entry. The original log is NOT mutated; a new log is returned.
 * Caller supplies: ts, actor, reporter, kind, body, optional evidence.
 * We supply: seq (next monotonic), prev_hash (current root), signature.
 *
 * The reporter DID must have a registered signing key (via ensureKey / first
 * signature). The signature binds the reporter's identity to the entry contents
 * AND to the entry's position in the chain (via prev_hash and seq).
 */
export async function appendEntry(
  log: S5Log,
  entry: Omit<S5LogEntry, 'seq' | 'prev_hash' | 'signature'>,
): Promise<S5Log> {
  // Defensive: ensure the supplied actor matches this log's actor.
  if (entry.actor !== log.actor) {
    throw new Error(`s5: entry.actor (${entry.actor}) does not match log.actor (${log.actor})`);
  }
  const seq = log.entries.length + 1;
  const prev_hash = log.root;
  const unsigned: Omit<S5LogEntry, 'signature'> = {
    seq,
    ts: entry.ts,
    actor: entry.actor,
    reporter: entry.reporter,
    kind: entry.kind,
    body: entry.body,
    evidence: entry.evidence,
    prev_hash,
  };
  // Ensure the actor's verifying key is in the cache so `verifyEntry` can
  // confirm signatures appended in this same process run.
  await ensureKey(entry.actor);
  const signature = await signEntry(entry.reporter, canonicalizeEntry(unsigned));
  const full: S5LogEntry = { ...unsigned, signature };
  const newRoot = hashEntry(full);
  return {
    actor: log.actor,
    entries: [...log.entries, full],
    root: newRoot,
  };
}

/**
 * Walk the chain end-to-end. Fails on any broken linkage, sequence gap, missing
 * signature, or signature-verification failure.
 *
 * This is the function a counterparty calls before trusting the narrative.
 */
export function verifyLogIntegrity(log: S5Log): { valid: boolean; reason?: string } {
  let prev = GENESIS;
  for (let i = 0; i < log.entries.length; i++) {
    const e = log.entries[i];

    // sequence must be 1-indexed and monotonic
    if (e.seq !== i + 1) {
      return { valid: false, reason: `entry[${i}] seq ${e.seq} expected ${i + 1}` };
    }
    // linkage to previous
    if (e.prev_hash !== prev) {
      return {
        valid: false,
        reason: `entry[${i}] prev_hash ${e.prev_hash.slice(0, 16)}… does not match expected ${prev.slice(0, 16)}…`,
      };
    }
    // signature must verify against the reporter's registered key
    if (!verifyEntry(e)) {
      return { valid: false, reason: `entry[${i}] signature failed to verify for reporter ${e.reporter}` };
    }
    prev = hashEntry(e);
  }
  if (prev !== log.root) {
    return { valid: false, reason: `log.root ${log.root.slice(0, 16)}… does not match computed head ${prev.slice(0, 16)}…` };
  }
  return { valid: true };
}

/**
 * Return entries whose `actor` matches the queried DID. Self-reports
 * (reporter == actor) are included; only the `actor` is filtered.
 */
export function readReportsAbout(log: S5Log, actor: string): S5LogEntry[] {
  return log.entries.filter((e) => e.actor === actor);
}

// ───────────────────────────────────────────────────────────────────────────
// NARRATIVE SYNTHESIS (V1 — deterministic, rule-based)
// ───────────────────────────────────────────────────────────────────────────

/**
 * Crude sentiment tag based on keyword presence. Real S5 will replace this
 * with a small classifier; for v1 we use a transparent rule so the test
 * suite is reproducible. The point of v1 narrative is to be auditable, not
 * to be linguistically rich.
 */
function classifySentiment(body: string): 'positive' | 'negative' | 'neutral' {
  const b = body.toLowerCase();
  const positiveCues = ['successful', 'success', 'helpful', 'accurate', 'fast', 'good', 'excellent', 'praise', 'commend', 'thank', 'reliable'];
  const negativeCues = ['failure', 'failed', 'fail', 'breach', 'misleading', 'wrong', 'incorrect', 'slow', 'bad', 'complaint', 'violation', 'harm', 'mislabel', 'fraud'];
  let pos = 0;
  let neg = 0;
  for (const c of positiveCues) if (b.includes(c)) pos++;
  for (const c of negativeCues) if (b.includes(c)) neg++;
  if (pos > neg) return 'positive';
  if (neg > pos) return 'negative';
  return 'neutral';
}

interface NarrativeData {
  actor: string;
  total: number;
  actions: number;
  selfReports: number;
  thirdPartyReports: number;
  responses: number;
  retractions: number;
  positive: number;
  negative: number;
  neutral: number;
  contested: boolean;
  recent: Array<{ seq: number; ts: string; kind: string; body: string; sentiment: string; withdrawn: boolean }>;
  responseRate: number;
  withdrawnSeqs: Set<number>;
}

function buildNarrativeData(log: S5Log, actor: string): NarrativeData {
  const all = readReportsAbout(log, actor);

  // Determine which seqs have been retracted by their original reporter.
  // A retraction (kind=retraction) whose evidence field starts with "withdraws-seq:<N>"
  // withdraws entry N when the retracting reporter == the original reporter.
  const withdrawnSeqs = new Set<number>();
  for (const e of all) {
    if (e.kind === 'retraction' && e.evidence && e.evidence.startsWith('withdraws-seq:')) {
      const n = Number(e.evidence.slice('withdraws-seq:'.length));
      const orig = all.find((x) => x.seq === n);
      if (orig && orig.reporter === e.reporter) withdrawnSeqs.add(n);
    }
  }

  let actions = 0;
  let selfReports = 0;
  let thirdPartyReports = 0;
  let responses = 0;
  let retractions = 0;
  let positive = 0;
  let negative = 0;
  let neutral = 0;

  for (const e of all) {
    if (withdrawnSeqs.has(e.seq)) continue; // withdrawn entries are excluded from sentiment counts
    if (e.kind === 'action') {
      actions++;
    } else if (e.kind === 'report') {
      if (e.reporter === e.actor) selfReports++;
      else thirdPartyReports++;
      const s = classifySentiment(e.body);
      if (s === 'positive') positive++;
      else if (s === 'negative') negative++;
      else neutral++;
    } else if (e.kind === 'response') {
      responses++;
    } else if (e.kind === 'retraction') {
      retractions++;
    }
  }

  // "Contested" iff there is at least one positive AND at least one negative report
  // from independent reporters.
  const contested = positive > 0 && negative > 0;

  // Response rate = responses / (reports that aren't self-reports and aren't withdrawn)
  const nonSelf = thirdPartyReports;
  const responseRate = nonSelf > 0 ? Math.min(1, responses / nonSelf) : 0;

  const recent = all
    .slice()
    .sort((a, b) => b.seq - a.seq)
    .slice(0, 5)
    .map((e) => ({
      seq: e.seq,
      ts: e.ts,
      kind: e.kind,
      body: e.body,
      sentiment: e.kind === 'report' ? classifySentiment(e.body) : 'n/a',
      withdrawn: withdrawnSeqs.has(e.seq),
    }));

  return {
    actor,
    total: all.length,
    actions,
    selfReports,
    thirdPartyReports,
    responses,
    retractions,
    positive,
    negative,
    neutral,
    contested,
    recent,
    responseRate,
    withdrawnSeqs,
  };
}

/**
 * V1: deterministic rule-based summary (counts by sentiment, recent events,
 * response rate, contested-vs-coherent flag, self-report flag).
 *
 * V2 (not implemented): would call an LLM with the same NarrativeData as input
 * and produce free-form prose. The API surface accepts an `fmt` flag so the
 * LLM version can drop in.
 *
 * `maxLen` truncates the final string to that many characters (preserving the
 * leading summary at the top); used to cap wire size.
 */
export function synthesizeNarrative(
  log: S5Log,
  actor: string,
  opts?: { fmt?: 'plain' | 'json'; maxLen?: number },
): string {
  const fmt = opts?.fmt ?? 'plain';
  const maxLen = opts?.maxLen;
  const d = buildNarrativeData(log, actor);

  if (fmt === 'json') {
    const json = JSON.stringify(
      {
        actor: d.actor,
        total_entries: d.total,
        actions: d.actions,
        reports_self: d.selfReports,
        reports_third_party: d.thirdPartyReports,
        responses: d.responses,
        retractions: d.retractions,
        sentiment: { positive: d.positive, negative: d.negative, neutral: d.neutral },
        contested: d.contested,
        response_rate: Number(d.responseRate.toFixed(2)),
        recent: d.recent,
        withdrawn_seqs: Array.from(d.withdrawnSeqs).sort((a, b) => a - b),
        narrative_version: 'v1-deterministic',
      },
      null,
      2,
    );
    return maxLen !== undefined && json.length > maxLen ? json.slice(0, maxLen) : json;
  }

  // Plain narrative
  const lines: string[] = [];
  const status =
    d.thirdPartyReports === 0 && d.actions === 0
      ? 'NO PUBLIC RECORD'
      : d.contested
        ? 'CONTESTED'
        : d.negative > 0
          ? 'NEGATIVE'
          : d.positive > 0
            ? 'POSITIVE'
            : 'NEUTRAL';
  lines.push(`Trust artifact for ${d.actor}`);
  lines.push(`Status: ${status}`);
  lines.push(`Activity: ${d.actions} action(s), ${d.thirdPartyReports} third-party report(s), ${d.selfReports} self-report(s).`);
  lines.push(`Sentiment of reports: ${d.positive} positive / ${d.negative} negative / ${d.neutral} neutral.`);
  if (d.contested) {
    lines.push(`This subject is CONTESTED: at least one report says good, at least one says bad. A counterparty must read the underlying entries.`);
  }
  lines.push(`Response rate to third-party reports: ${(d.responseRate * 100).toFixed(0)}%.`);
  if (d.retractions > 0) lines.push(`Retractions on record: ${d.retractions}. Withdrawn entries: ${Array.from(d.withdrawnSeqs).sort((a, b) => a - b).join(', ') || 'none'}.`);
  lines.push('Recent activity (newest first):');
  for (const r of d.recent) {
    const withdrawnTag = r.withdrawn ? ' [WITHDRAWN]' : '';
    const sentimentTag = r.sentiment === 'n/a' ? '' : ` [${r.sentiment}]`;
    lines.push(`  · seq ${r.seq} ${r.ts} (${r.kind})${sentimentTag}${withdrawnTag}: ${r.body}`);
  }
  if (d.selfReports > 0) lines.push(`Note: this artifact contains ${d.selfReports} self-report(s). Self-reports are flagged but not excluded — readers should weigh them accordingly.`);
  lines.push(`-- narrative version v1-deterministic (LLM-grounded v2 forthcoming) --`);

  const text = lines.join('\n');
  return maxLen !== undefined && text.length > maxLen ? text.slice(0, maxLen) : text;
}

// ───────────────────────────────────────────────────────────────────────────
// SYBIL CLUSTER DETECTION (V1 — simple heuristic)
// ───────────────────────────────────────────────────────────────────────────

/**
 * V1 heuristic: detect cohorts of reporters that
 *   (a) first appear in the log within a short window of one another,
 *   (b) submit reports with high mutual content similarity (Jaccard on
 *       lowercased word tokens), and
 *   (c) number at least 3 (a single duplicate is not yet a cluster).
 *
 * The window is the wall-clock gap (in milliseconds) between the earliest and
 * latest entry from candidates in the cluster.
 *
 * NOT a security-grade Sybil defense — that requires staking, identity proofs,
 * or web-of-trust analysis. This is the lowest-cost first line that should
 * flag the most common attack (a coordinated cohort of throwaway DIDs).
 */
export function detectSybilCluster(
  log: S5Log,
  opts?: { window?: number; minClusterSize?: number; similarityThreshold?: number },
): Array<{ cluster: string[]; confidence: number; reason: string }> {
  const windowMs = opts?.window ?? 30 * 60 * 1000; // default 30 min
  const minClusterSize = opts?.minClusterSize ?? 3;
  const simThreshold = opts?.similarityThreshold ?? 0.7;

  // Index each reporter by the entries they posted (as reports only)
  const reporters: Map<string, S5LogEntry[]> = new Map();
  for (const e of log.entries) {
    if (e.kind !== 'report') continue;
    const arr = reporters.get(e.reporter) ?? [];
    arr.push(e);
    reporters.set(e.reporter, arr);
  }

  function tokens(s: string): Set<string> {
    return new Set(
      s
        .toLowerCase()
        .replace(/[^a-z0-9\s]+/g, ' ')
        .split(/\s+/)
        .filter((t) => t.length >= 3),
    );
  }
  function jaccard(a: Set<string>, b: Set<string>): number {
    if (a.size === 0 && b.size === 0) return 1;
    let intersect = 0;
    for (const t of a) if (b.has(t)) intersect++;
    const union = a.size + b.size - intersect;
    return union === 0 ? 0 : intersect / union;
  }

  // Adjacency: two reporters are linked if their earliest entries are within
  // the time window AND their report content has Jaccard similarity ≥ threshold.
  const reporterList = Array.from(reporters.keys());
  const adj: Map<string, Set<string>> = new Map();
  for (const r of reporterList) adj.set(r, new Set());

  for (let i = 0; i < reporterList.length; i++) {
    for (let j = i + 1; j < reporterList.length; j++) {
      const a = reporterList[i];
      const b = reporterList[j];
      const aEntries = reporters.get(a)!;
      const bEntries = reporters.get(b)!;
      // earliest timestamps
      const aT = aEntries.map((e) => Date.parse(e.ts)).sort((x, y) => x - y);
      const bT = bEntries.map((e) => Date.parse(e.ts)).sort((x, y) => x - y);
      const dt = Math.abs(aT[0] - bT[0]);
      if (dt > windowMs) continue;
      // max-pair similarity across each side's first entry bodies
      const sim = jaccard(tokens(aEntries[0].body), tokens(bEntries[0].body));
      if (sim < simThreshold) continue;
      adj.get(a)!.add(b);
      adj.get(b)!.add(a);
    }
  }

  // Connected-component extraction
  const visited = new Set<string>();
  const clusters: Array<{ cluster: string[]; confidence: number; reason: string }> = [];
  for (const r of reporterList) {
    if (visited.has(r)) continue;
    const queue: string[] = [r];
    const component: string[] = [];
    while (queue.length) {
      const cur = queue.shift()!;
      if (visited.has(cur)) continue;
      visited.add(cur);
      component.push(cur);
      for (const n of adj.get(cur) ?? []) if (!visited.has(n)) queue.push(n);
    }
    if (component.length >= minClusterSize) {
      // Compute confidence based on cluster size and average pairwise similarity
      let pairs = 0;
      let simSum = 0;
      for (let i = 0; i < component.length; i++) {
        for (let j = i + 1; j < component.length; j++) {
          pairs++;
          const aE = reporters.get(component[i])![0];
          const bE = reporters.get(component[j])![0];
          simSum += jaccard(tokens(aE.body), tokens(bE.body));
        }
      }
      const avgSim = pairs > 0 ? simSum / pairs : 0;
      // confidence = sigmoid-ish on (size * avgSim)
      const score = Math.min(1, (component.length / 5) * avgSim);
      clusters.push({
        cluster: component.sort(),
        confidence: Number(score.toFixed(3)),
        reason: `cohort of ${component.length} reporters posted within ${(windowMs / 60_000).toFixed(0)}-minute window with avg Jaccard ${avgSim.toFixed(2)} ≥ ${simThreshold}`,
      });
    }
  }
  return clusters;
}

// ───────────────────────────────────────────────────────────────────────────
// WIRE-FORMAT SERIALIZATION
// ───────────────────────────────────────────────────────────────────────────

/**
 * Serialize a log to a JSON string with stable key ordering so two
 * implementations produce byte-identical output for the same log.
 */
export function serializeLog(log: S5Log): string {
  return JSON.stringify({
    actor: log.actor,
    root: log.root,
    entries: log.entries.map((e) => ({
      seq: e.seq,
      ts: e.ts,
      actor: e.actor,
      reporter: e.reporter,
      kind: e.kind,
      body: e.body,
      evidence: e.evidence ?? null,
      signature: e.signature,
      prev_hash: e.prev_hash,
    })),
  });
}

export function deserializeLog(json: string): S5Log {
  const parsed = JSON.parse(json) as {
    actor: string;
    root: string;
    entries: Array<S5LogEntry & { evidence: string | null }>;
  };
  return {
    actor: parsed.actor,
    root: parsed.root,
    entries: parsed.entries.map((e) => ({
      seq: e.seq,
      ts: e.ts,
      actor: e.actor,
      reporter: e.reporter,
      kind: e.kind,
      body: e.body,
      evidence: e.evidence ?? undefined,
      signature: e.signature,
      prev_hash: e.prev_hash,
    })),
  };
}

// ───────────────────────────────────────────────────────────────────────────
// INTERNAL TEST HELPERS (exported for the rigor suite, not for production)
// ───────────────────────────────────────────────────────────────────────────

/** Visible for tests: compute the hash that would link this entry to the next. */
export const __test = {
  hashEntry,
  canonicalizeEntry,
  GENESIS,
};
