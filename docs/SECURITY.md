# Security — Private-key storage

This document describes how AIAP's reference implementation handles
long-term Ed25519 private key material for DID signing keys (S5 layer)
and how operators should deploy it.

If you are reading this because you are about to deploy AIAP in
production, the short version is:

1. Build with `NODE_ENV=production`.
2. Install `keytar` (`npm install keytar`) and ensure your platform's
   secret store is reachable (macOS Keychain, Linux Secret Service,
   Windows Credential Manager).
3. Never put DID private keys in `process.env` or `.env`. If you have
   ever done so, run `tsx bin/migrate-keys.ts` once to import them
   into the keychain and zero the source file.
4. Read [§ Threat model](#threat-model) below.

---

## Background — what the protocol actually signs

AIAP layer 3 (S5, "See Something Say Something") is a per-actor
append-only Merkle log of governance events. Every entry in an S5 log
is signed by its reporter using an Ed25519 keypair whose public half is
the reporter's `did:key:` identifier. Long-term means: a particular
reporter DID must use the same keypair forever, or every entry it
previously signed becomes unverifiable.

There is exactly one private-key-bearing surface in the reference
implementation:

```
proto/s5.ts
  ensureKey(did) → { pub, priv }
  signEntry(did, canonical) → hex signature  (Ed25519 over canonicalEntry)
```

The Layer-1 PET handshake (`proto/pet.ts`) is symmetric Diffie–Hellman
on session-ephemeral scalars; those scalars are HKDF-derived per
session and *do not* persist. There is no long-term key in the PET
layer that this document needs to cover.

---

## Threat model

The mitigation target is **failure-mode #3** in the project's risk
register: an LLM-driven agent or co-resident tool with shell / file /
env access on the same host can read every environment variable and
every file the host process can read. If long-term DID private keys
are persisted as env-vars or in `.env` files, that surface is one
`os.environ` read away from total compromise.

We assume:

- The host operating system is trusted.
- The OS-native keychain (macOS Keychain / Linux Secret Service
  /libsecret / Windows Credential Manager) is the trust root for
  at-rest storage of secrets.
- Other processes on the host that do **not** share the AIAP process
  user account cannot read keychain entries scoped to that user.
- Co-resident tools, sub-processes spawned by the AIAP process, and
  LLM-driven file readers running under the AIAP user account *can*
  read `process.env` and arbitrary readable files. They cannot read
  keychain entries without going through the keychain API, which is
  audited and (on macOS) prompts the user on first cross-application
  use.

We do **not** defend against:

- Root or admin compromise of the host.
- An attacker with the AIAP user account's interactive password (they
  could ask the keychain for entries themselves).
- A malicious dependency that explicitly calls `keytar.getPassword`
  for our service names. Supply-chain auditing is out of scope here.

---

## Architecture

```
                        ┌──────────────────────────────┐
proto/s5.ts             │ SecretStore (interface)      │
 ensureKey(did) ──────► │   .get(svc, account)         │
 setKey(did, pub, priv?)│   .set(svc, account, bytes)  │
                        │   .delete / .list            │
                        │   .isAvailable()             │
                        └──────────────────────────────┘
                                   ▲
                ┌──────────────────┼────────────────────┐
                │                  │                    │
        KeychainSecretStore   MemorySecretStore   MockSecretStore
        (keytar →             (in-process Map,    (used in the
         OS keychain)          ephemeral)          test suite)
```

Source: `proto/secret-store.ts`.

### Selection at boot

`createSecretStoreFromEnv()` chooses the right backing store based on
`NODE_ENV`:

| `NODE_ENV`        | keychain reachable | result                                  |
|-------------------|--------------------|-----------------------------------------|
| `production`      | yes                | `KeychainSecretStore`                   |
| `production`      | no                 | **`ProductionBootRefusedError`**        |
| `test`            | (ignored)          | `MemorySecretStore`                     |
| `development`     | yes                | `KeychainSecretStore`                   |
| `development`     | no                 | `MemorySecretStore` (warning printed)   |
| *(unset)*         | yes                | `KeychainSecretStore`                   |
| *(unset)*         | no                 | `MemorySecretStore` (warning printed)   |

Two important properties:

1. **No env-var fallback exists in production code paths.** If the
   keychain is not reachable while `NODE_ENV=production`, the process
   throws on boot rather than silently using a less-secure store. The
   error message tells the operator how to install `keytar` and how to
   verify the platform keychain.
2. **`AIAP_FORCE_MEMORY_SECRET_STORE=1` is rejected in production.**
   The escape hatch only works in development / test. This is
   deliberate: a forgotten test env-var should never quietly downgrade
   a production deployment.

### Serialization guards

Long-term `KeyObject`s returned from `ensureKey()` and `setKey()` are
wrapped via `wrapSafe()`:

- `String(priv)` → `"[REDACTED Ed25519 private key]"`
- `JSON.stringify(priv)` → `"\"[REDACTED Ed25519 private key]\""`
- `util.inspect(priv)` → `"[REDACTED Ed25519 private key]"`
- `crypto.sign(null, msg, priv)` still works — the wrapper preserves
  the underlying `KeyObject` for legitimate native consumers.

Note that Node's default `KeyObject` already returns `"[object
KeyObject]"` / `"{}"` / a metadata-only `util.inspect` representation.
The wrapper is defense in depth.

`proto/secret-store.test.ts` enforces all three of:

- T08 — `wrapSafe` redacts through every default-serialization path.
- T11 — `SecretStore.set()` / `.get()` never write key bytes to
  stdout / stderr.
- T13 — the canonical S5 wire-format JSON of a populated log does
  not contain the private bytes anywhere.

---

## Deployment story

### Development (local)

```bash
# Either:
#   - install keytar and let it write to your login keychain; or
#   - accept the MemorySecretStore fallback for local hacking only.
npm install                # installs the optional keytar dep
npm test                   # uses MemorySecretStore under NODE_ENV=test
```

If you skip the keytar install, AIAP will print a one-time warning to
stderr and fall back to `MemorySecretStore` for the dev process. Keys
will not persist across restarts.

### Production (the only supported path)

#### macOS

```bash
NODE_ENV=production npm ci                    # installs keytar
NODE_ENV=production node --experimental-network-imports proto/integrated.demo.js
```

The first run will prompt for the login keychain. After that, AIAP
processes running as the same user account read and write keychain
entries under the service name `aiap.did-keys.v1` without further
interaction.

#### Linux (libsecret / GNOME Keyring)

```bash
sudo apt-get install -y libsecret-1-dev gnome-keyring
NODE_ENV=production npm ci

# Headless servers: run a per-user gnome-keyring-daemon
eval "$(gnome-keyring-daemon --start --components=secrets,ssh)"
export GNOME_KEYRING_CONTROL GNOME_KEYRING_PID SSH_AUTH_SOCK
```

For containerized deployments, mount a unix socket from the host's
Secret Service into the container, or use a process-scoped session
keyring (`keyctl session aiap`). The key point is that the keychain
must be reachable at boot — otherwise AIAP refuses to start.

#### Windows

```powershell
$env:NODE_ENV = 'production'
npm ci
```

`keytar` writes to the Windows Credential Manager (`vault`) under the
service name `aiap.did-keys.v1`. The credentials are scoped to the
user that started the AIAP process; running under a service account
(recommended) isolates them from interactive sessions.

### Migration from a previous env-var deployment

If you had previously been storing DID private keys in `.env` (this is
the failure mode the refactor closes), use the one-time migration
script:

```bash
NODE_ENV=production tsx bin/migrate-keys.ts ./production.env
```

The script:

1. Reads `process.env` and the supplied env-file for any of:
   - `AIAP_DID_<hex(did)>_PRIVKEY_PKCS8_B64` (PKCS#8-DER base64)
   - `AIAP_DID_<safe_did>_PRIVKEY_HEX` + `AIAP_DID_<safe_did>_DID`
     (raw 32-byte Ed25519 seed in hex)
   - `AIAP_DID_KEYS_JSON` = `{ "<did>": "<pkcs8-b64>", ... }`
2. Imports each key into the keychain via `SecretStore.set`.
3. Replaces the line in the env-file with
   `KEY=MIGRATED_TO_OS_KEYCHAIN_DO_NOT_REUSE` (mode 0600 after
   write).
4. Deletes the live `process.env` entries so the rest of the process
   cannot read them.

Idempotent: re-running the script with the same keys is a no-op
(detected via SecretStore probe). Exit codes:

- `0` — success or nothing to migrate.
- `1` — keychain unavailable (refuses to migrate into memory in
  production).
- `2` — parse error in env-file.
- `3` — at least one key failed to import; env-file is not zeroed.

### Container-image hygiene

- Do **not** bake DID private keys into images. Inject at runtime via
  a mounted secret-volume that the entrypoint pipes to
  `bin/migrate-keys.ts` once on first boot.
- Add `.env` to `.dockerignore` and `.gitignore` (already done at the
  repo root).

---

## Operational guidance

### Auditing your deployment

The fast check that you are NOT in the env-var failure mode:

```bash
env | grep AIAP_DID
# expected output: nothing
# anything that prints raw key bytes is a bug — run migrate-keys.ts
```

### Rotating a DID's signing key

The current API does not support key rotation in-place (a DID is bound
to one keypair for the life of its S5 log). The rotation pattern is:

1. Mint a fresh DID with a new keypair.
2. Issue a final S5 entry on the old log of kind `retraction` with
   `evidence` pointing to the new DID.
3. Publish the new DID in the DID resolver.
4. Delete the old keypair from the keychain with
   `SecretStore.delete(SERVICE_DID_KEYS, '<old-did>')` once the
   retraction is broadcast.

### Backup

DID private keys in the keychain are critical-path for log
verifiability. Back up via the platform's native export mechanism
(macOS: Keychain Access export → `.p12`; Linux: `secret-tool` →
encrypted file; Windows: `Export-Credential`). Store the backup in
the same locker you keep your HSM-backed organizational keys.

### Incident response

If you suspect a DID private key has been exposed:

1. Mint a replacement DID immediately.
2. File a `kind: 'retraction'` entry against the compromised DID's
   S5 log pointing to the replacement.
3. Notify counterparties out of band — the retraction will not
   invalidate past signatures by the compromised key, only mark the
   identity as deprecated.
4. Delete the compromised key from the keychain so it can no longer
   be used to forge new entries:
   ```bash
   tsx -e "import { getSecretStore, SERVICE_DID_KEYS } from './proto/secret-store.js'; (async () => { const s = await getSecretStore(); await s.delete(SERVICE_DID_KEYS, 'did:key:z6Mk...'); })()"
   ```

### Reporting a vulnerability

Bug-bounty terms and contact are in [`BUG_BOUNTY.md`](../BUG_BOUNTY.md).
Please send anything touching key handling to
`bounty@invisiblewoundsproject.org` rather than filing a public issue.
