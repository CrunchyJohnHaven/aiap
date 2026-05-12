/**
 * pet.ts — Private Equality Test for atomic directives (AIAP Shape 1).
 *
 * Two agents each hold a directive D ∈ {0,1}* and want to learn ONLY whether
 * D_A == D_B, revealing nothing else about either side.
 *
 * Construction: Diffie-Hellman PET (Fagin-Naor-Winkler 1996, modernized to
 * NIST P-256 for portability via node:crypto).
 *
 *   Setup: G is the P-256 generator, q is the curve order.
 *   H: {0,1}* → Z_q is sha256-mod-q ("hash-to-scalar"; for the scaffold this
 *      replaces hash-to-curve with hash-to-scalar followed by scalar-mult of G).
 *
 *   A picks random r_A ∈ Z_q, computes α = (H(D_A) * r_A) · G,  sends α.
 *   B picks random r_B ∈ Z_q, computes β = (H(D_B) * r_B) · G,  sends β.
 *   A returns α' = r_A · β.
 *   B returns β' = r_B · α.
 *
 *   D_A == D_B  ⟺  α' == β'   (both equal H(D) · r_A · r_B · G).
 *
 * Information leaked on inequality: zero (uniformly random group elements).
 * Information leaked on equality: only the bit "equal."
 *
 * This is a clean reference implementation. For high-volume production use
 * @noble/curves Ristretto255 (constant-time, batch-friendly, ~1.5KB dep).
 */

import { createECDH, randomBytes, createHash, hkdfSync, type ECDH } from 'node:crypto';

const CURVE = 'prime256v1' as const; // P-256, q ≈ 2^256

/** P-256 group order, big-endian 32 bytes. */
const Q = Buffer.from(
  'ffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551',
  'hex',
);

/** Hash directive D to a scalar in [1, q-1] via sha256 mod q. */
function hashToScalar(D: string, domain = 'aiap-pet-v1|directive|'): Buffer {
  const h = createHash('sha256').update(domain).update(D).digest();
  // Reduce mod q to ensure we're inside the scalar field. For sha256(256-bit) modulo
  // a 256-bit q this introduces a bias of ~2^-128, which is negligible for PET.
  return bigIntModQ(h);
}

function bigIntModQ(bytes: Buffer): Buffer {
  const x = BigInt('0x' + bytes.toString('hex'));
  const q = BigInt('0x' + Q.toString('hex'));
  let r = x % q;
  if (r === 0n) r = 1n; // never use scalar 0
  let hex = r.toString(16);
  if (hex.length % 2) hex = '0' + hex;
  return Buffer.from(hex.padStart(64, '0'), 'hex');
}

/** Modular multiplication mod q. */
function scalarMulModQ(a: Buffer, b: Buffer): Buffer {
  const A = BigInt('0x' + a.toString('hex'));
  const B = BigInt('0x' + b.toString('hex'));
  const q = BigInt('0x' + Q.toString('hex'));
  return bigIntModQ(Buffer.from(((A * B) % q).toString(16).padStart(64, '0'), 'hex'));
}

/** scalar * G : derive the public point of a private scalar. */
function scalarMultBase(scalar: Buffer): Buffer {
  const ecdh = createECDH(CURVE);
  ecdh.setPrivateKey(scalar);
  return ecdh.getPublicKey(); // 65 bytes uncompressed (0x04 || X || Y)
}

/** scalar * P : multiply an existing point by a scalar via ECDH. */
function scalarMultPoint(point: Buffer, scalar: Buffer): Buffer {
  const ecdh = createECDH(CURVE);
  ecdh.setPrivateKey(scalar);
  // computeSecret returns the 32-byte X coordinate; we want the full 65-byte point.
  // Use a workaround: compute (scalar * point) by deriving the full point ourselves
  // through the unencoded form. We use createDiffieHellman-style raw compute:
  const shared = ecdh.computeSecret(point); // 32 bytes = X only
  // To get the full point including Y, perform the same multiplication via
  // chained scalarMultBase: NOT possible without knowing the discrete log of point.
  // For equality testing X-only is sufficient: two equal points share both X and Y.
  return shared;
}

export interface PETSession {
  readonly directive: string;
  readonly r: Buffer;        // ephemeral scalar
  readonly hd: Buffer;       // H(D)
}

/**
 * Derive the ephemeral scalar r via HKDF rather than raw randomBytes.
 *
 * Why: a hostile-adversarial review (RIGOR-1 §6) found that if both parties' RNG
 * outputs are correlated (entropy-pool compromise, supply-chain attack on the
 * underlying CSPRNG, or the trivial case of both seeded with r=1), the first
 * message α = (H(D) · r) · G reduces to H(D) · G and the directive is recoverable
 * by dictionary lookup over the publicly-known mandate vocabulary.
 *
 * Defense: derive r from HKDF(salt=64 bytes of fresh CSPRNG, ikm=directive ‖
 * long-term-secret) so r is bound to BOTH the session randomness AND the
 * directive. Even if two parties seed identically, their r values still differ
 * by directive. We additionally reject r ∈ {0, 1, q−1} explicitly per
 * RIGOR-1 §6.
 *
 * Note: the long-term secret here is a process-local nonce that ratchets per
 * session. Production should use an HKDF derived from the SD-JWT VC private key
 * so r is also bound to the agent's long-term identity.
 */
const PROCESS_NONCE = randomBytes(32);

function deriveR(directive: string, freshSalt: Buffer): Buffer {
  const ikm = Buffer.concat([
    Buffer.from('aiap-pet-r-derivation-v1|'),
    Buffer.from(directive, 'utf8'),
    PROCESS_NONCE,
  ]);
  // hkdfSync(digest, ikm, salt, info, keylen) — derive 64 bytes, reduce mod q.
  const raw = Buffer.from(hkdfSync('sha256', ikm, freshSalt, Buffer.from('aiap-pet-r|'), 64));
  const reduced = bigIntModQ(raw.subarray(0, 32));
  // Reject pathological scalars per RIGOR-1 §6
  const x = BigInt('0x' + reduced.toString('hex'));
  const q = BigInt('0x' + Q.toString('hex'));
  if (x === 0n || x === 1n || x === q - 1n) {
    // Re-derive with a different salt slice — never happens in practice (~2^-256)
    return deriveR(directive, raw.subarray(32, 64));
  }
  return reduced;
}

export function startSession(directive: string): PETSession {
  const salt = randomBytes(32);
  return {
    directive,
    r: deriveR(directive, salt),
    hd: hashToScalar(directive),
  };
}

/**
 * First message to send to the counterparty: α = (H(D) · r) · G.
 */
export function firstMessage(s: PETSession): Buffer {
  const exp = scalarMulModQ(s.hd, s.r);
  return scalarMultBase(exp);
}

/**
 * Second message: α' = r · β. (Caller's r times counterparty's first message.)
 * Returns the X-only 32-byte form which is sufficient for equality check.
 */
export function respondMessage(s: PETSession, theirFirst: Buffer): Buffer {
  return scalarMultPoint(theirFirst, s.r);
}

/** Aligned iff α' == β' byte-for-byte. */
export function isAligned(myFinal: Buffer, theirFinal: Buffer): boolean {
  if (myFinal.length !== theirFinal.length) return false;
  let acc = 0;
  for (let i = 0; i < myFinal.length; i++) acc |= myFinal[i] ^ theirFinal[i];
  return acc === 0;
}

/**
 * Simulate a full 2-party exchange for testing. Returns the aligned bit
 * plus a transcript so we can visualize the wire protocol.
 */
export function simulateExchange(D_A: string, D_B: string): { aligned: boolean; transcript: string[] } {
  const A = startSession(D_A);
  const B = startSession(D_B);
  const α = firstMessage(A);
  const β = firstMessage(B);
  const α_prime = respondMessage(A, β);
  const β_prime = respondMessage(B, α);
  return {
    aligned: isAligned(α_prime, β_prime),
    transcript: [
      `A→B  α   (${α.length} bytes uncompressed P-256 point; hex: ${α.toString('hex').slice(0, 16)}…)`,
      `B→A  β   (${β.length} bytes uncompressed P-256 point; hex: ${β.toString('hex').slice(0, 16)}…)`,
      `A→B  α'  (${α_prime.length} bytes shared-X; hex: ${α_prime.toString('hex').slice(0, 16)}…)`,
      `B→A  β'  (${β_prime.length} bytes shared-X; hex: ${β_prime.toString('hex').slice(0, 16)}…)`,
      `result: ${isAligned(α_prime, β_prime) ? 'ALIGNED' : 'NOT ALIGNED'}`,
    ],
  };
}
