"""Killer.ai Android signing key from one secret password (2.58.1).

The same password always gives the same key and certificate, so every new APK installs over the old one.
Nothing secret is stored anywhere but the repository secret ANDROID_SIGNING_PASSWORD.

  python3 tools/signing-key.py OUT.p12        (password in the ANDROID_SIGNING_PASSWORD environment variable)

Writes a PKCS#12 keystore (alias "killer", store and key password = the same password) and prints the certificate's
SHA-256 fingerprint, which stays the same from build to build.
"""
import datetime, hashlib, hmac, os, sys
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.serialization import pkcs12
from cryptography.x509.oid import NameOID

pw = os.environ.get("ANDROID_SIGNING_PASSWORD", "")
if len(pw) < 12:
    sys.exit("ANDROID_SIGNING_PASSWORD must be at least 12 characters")

# private key: a P-256 scalar from the password (PBKDF2, then HMAC counter until it is in range)
N = 0xFFFFFFFF00000000FFFFFFFFFFFFFFFFBCE6FAADA7179E84F3B9CAC2FC632551
seed = hashlib.pbkdf2_hmac("sha256", pw.encode(), b"killer.ai android signing key v1", 600_000)
for i in range(100):
    d = int.from_bytes(hmac.new(seed, i.to_bytes(4, "big"), hashlib.sha256).digest(), "big")
    if 0 < d < N:
        break
key = ec.derive_private_key(d, ec.SECP256R1())

# certificate: every field fixed, signed with deterministic ECDSA (RFC 6979), so it is byte-for-byte the same each time
name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, "Killer.ai"), x509.NameAttribute(NameOID.ORGANIZATION_NAME, "Killer.ai")])
cert = (x509.CertificateBuilder()
        .subject_name(name).issuer_name(name).public_key(key.public_key())
        .serial_number(int.from_bytes(hashlib.sha256(b"serial" + seed).digest()[:16], "big") >> 1)
        .not_valid_before(datetime.datetime(2026, 1, 1, tzinfo=datetime.timezone.utc))
        .not_valid_after(datetime.datetime(2126, 1, 1, tzinfo=datetime.timezone.utc))
        .sign(key, hashes.SHA256(), ecdsa_deterministic=True))

out = sys.argv[1]
with open(out, "wb") as f:
    f.write(pkcs12.serialize_key_and_certificates(b"killer", key, cert, None, serialization.BestAvailableEncryption(pw.encode())))
print("certificate SHA-256:", cert.fingerprint(hashes.SHA256()).hex(":"))
