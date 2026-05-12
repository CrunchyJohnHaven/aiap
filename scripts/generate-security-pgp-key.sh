#!/usr/bin/env bash
# generate-security-pgp-key.sh
#
# Regenerate the `security@thecreativitymachine.ai` PGP key from scratch.
# Use this script when:
#   - The existing key is compromised (per crisis_comms/04-pgp-compromise.md)
#   - The existing key is approaching its expiry (every ~2 years)
#   - A new maintainer is taking over key custody
#
# Usage:
#   ./scripts/generate-security-pgp-key.sh [-o output-dir]
#
# After running this script:
#   1. Copy the public key (security-public.asc) to
#      sameasyou-site/.well-known/security-public.asc on the live deployment.
#   2. Update SECURITY.md and .well-known/security.txt with the new fingerprint.
#   3. Publish the OLD key's revocation certificate to keys.openpgp.org
#      and keyserver.ubuntu.com (only if rotating, not on first generation).
#   4. Store the secret key + revocation cert in your password manager / HSM.
#      DO NOT commit the secret key. DO NOT commit the revocation cert.
#
# Required:
#   - gpg >= 2.2
#   - GNUPGHOME default or pass --homedir (we use a temp homedir by default
#     so this script does not pollute your personal gpg keyring).

set -euo pipefail

OUT_DIR="$(pwd)/security-key-output"
while getopts "o:" opt; do
  case $opt in
    o) OUT_DIR="$OPTARG" ;;
    *) echo "Usage: $0 [-o output-dir]" >&2; exit 1 ;;
  esac
done

EMAIL="security@thecreativitymachine.ai"
NAME="AIAP Security Team"
COMMENT="AIAP / SameAsYou.ai security disclosure"
EXPIRE="2y"

if ! command -v gpg >/dev/null 2>&1; then
  echo "error: gpg is required" >&2
  exit 1
fi

mkdir -p "$OUT_DIR"
chmod 700 "$OUT_DIR"

GNUPGHOME="$(mktemp -d)"
chmod 700 "$GNUPGHOME"
export GNUPGHOME

trap 'rm -rf "$GNUPGHOME"' EXIT

echo "==> Generating key (this may take a moment)..."

CFG="$(mktemp)"
cat > "$CFG" <<EOF
%no-protection
Key-Type: EDDSA
Key-Curve: ed25519
Key-Usage: sign,cert
Subkey-Type: ECDH
Subkey-Curve: cv25519
Subkey-Usage: encrypt
Name-Real: $NAME
Name-Email: $EMAIL
Name-Comment: $COMMENT
Expire-Date: $EXPIRE
%commit
EOF

gpg --batch --generate-key "$CFG"
rm -f "$CFG"

FP=$(gpg --list-keys --with-colons "$EMAIL" | awk -F: '/^fpr:/ {print $10; exit}')
if [ -z "$FP" ]; then
  echo "error: failed to extract fingerprint" >&2
  exit 1
fi

echo "==> Fingerprint: $FP"

# Public key (commit this)
gpg --armor --export "$EMAIL" > "$OUT_DIR/security-public.asc"

# Revocation certificate (DO NOT commit; store offline)
cp "$GNUPGHOME/openpgp-revocs.d/$FP.rev" "$OUT_DIR/security-revocation.asc"

# Encrypted secret-key export, prompted for transport passphrase.
# DO NOT commit. Transport to maintainer's secure storage; they re-encrypt
# with their own passphrase via `gpg --edit-key $FP passwd` after import.
echo "==> Exporting secret key. You will be prompted for a TRANSPORT passphrase."
echo "    Use a random one (e.g., from a password manager) and share it with the"
echo "    recipient maintainer out-of-band. The maintainer re-encrypts with their"
echo "    own passphrase after importing."
gpg --armor --export-secret-keys "$EMAIL" > "$OUT_DIR/security-secret.asc"

chmod 600 "$OUT_DIR/security-secret.asc" "$OUT_DIR/security-revocation.asc"
chmod 644 "$OUT_DIR/security-public.asc"

cat <<EOF

==> Done. Output in $OUT_DIR:

    security-public.asc        commit to repo + .well-known/security-public.asc
    security-secret.asc        DO NOT commit. Transport to maintainer.
    security-revocation.asc    DO NOT commit. Store offline. Publish to keyservers
                               ONLY when rotating or revoking the key.

Fingerprint to publish in SECURITY.md, security.txt, and bounty.html:

    $(echo $FP | sed 's/.\{4\}/& /g')

Next steps:
    1. Copy security-public.asc into the deployment:
         sameasyou-site/.well-known/security-public.asc
    2. Update the fingerprint in SECURITY.md and .well-known/security.txt.
    3. Import the secret key on a secure host:
         gpg --import security-secret.asc
         gpg --edit-key $EMAIL passwd       # set your own passphrase
    4. Store security-revocation.asc OFFLINE (USB drive, paper backup, safe).
    5. Securely delete this output directory once steps 1-4 are complete.

EOF
