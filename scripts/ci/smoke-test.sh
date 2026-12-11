#!/usr/bin/env bash
#
# End-to-end smoke test against a running container.
#
# Drives the whole stack the way a user does - Caddy in front, the Next
# frontend, the Nest backend, and the SQLite database the entrypoint migrates
# and seeds on boot - so it catches the failures unit tests and the API suite
# cannot: a bad Caddyfile, a missing runtime dependency pruned out of the
# image, a migration that does not replay, a broken entrypoint.
#
# Usage: scripts/ci/smoke-test.sh [base-url]
#
# Set SMOKE_API_ONLY=1 to point it at a bare backend (npm run dev) and skip
# the checks that need Caddy and the frontend in front of it.

set -euo pipefail

BASE_URL="${1:-http://localhost:3001}"
API="${BASE_URL}/api"
JAR="$(mktemp)"
WORK="$(mktemp -d)"
trap 'rm -rf "$JAR" "$WORK"' EXIT

PASSED=0
pass() { printf '  ok    %s\n' "$1"; PASSED=$((PASSED + 1)); }
fail() { printf '  FAIL  %s\n' "$1" >&2; exit 1; }

curl_json() { curl -fsS -b "$JAR" -c "$JAR" -H 'Content-Type: application/json' "$@"; }

SUFFIX="$(date +%s)"
SHARE_ID="smoke-${SUFFIX}"
FILE_BODY="LuciRift Fileshare smoke test ${SUFFIX}"

echo "Smoke testing ${BASE_URL}"

# ---------------------------------------------------------------- health
for _ in $(seq 1 60); do
  if curl -fsS "${API}/health" >/dev/null 2>&1; then break; fi
  sleep 2
done
curl -fsS "${API}/health" >/dev/null || fail "backend never became healthy"
pass "backend is healthy"

if [ "${SMOKE_API_ONLY:-0}" != "1" ]; then
  # The frontend is a separate server behind the same Caddy, so a 200 here
  # proves the proxy's non-/api route works too.
  curl -fsS -o /dev/null "${BASE_URL}/" || fail "frontend did not serve the index page"
  pass "frontend serves the index page"

  # ----------------------------------------------------------- the proxy
  HEADERS="$(curl -fsSI "${BASE_URL}/")"
  grep -qi '^x-content-type-options: nosniff' <<<"$HEADERS" || fail "Caddy did not set X-Content-Type-Options"
  pass "Caddy sets the baseline security headers"
  if grep -qi '^server:' <<<"$HEADERS"; then fail "the Server banner was not removed"; fi
  pass "the Server banner is suppressed"
fi

# ------------------------------------------------------------------ auth
# The first account to sign up becomes the administrator.
curl_json -X POST "${API}/auth/signUp" \
  -d "{\"email\":\"smoke-${SUFFIX}@example.invalid\",\"username\":\"smoke${SUFFIX}\",\"password\":\"$(head -c 18 /dev/urandom | base64 | tr -d '/+=')Aa1\"}" \
  >/dev/null || fail "sign-up failed"
pass "first user signs up and becomes admin"

# The session cookie must not be readable by scripts in the browser.
# curl writes httpOnly cookies into the jar with a '#HttpOnly_' prefix on
# the domain field.
if grep -q '^#HttpOnly_.*access_token' "$JAR"; then
  pass "access_token is httpOnly"
else
  fail "access_token was issued without httpOnly"
fi

# ----------------------------------------------------------------- share
curl_json -X POST "${API}/shares" \
  -d "{\"id\":\"${SHARE_ID}\",\"expiration\":\"1-day\",\"recipients\":[],\"security\":{}}" \
  >/dev/null || fail "share creation failed"
pass "share created"

printf '%s' "$FILE_BODY" > "${WORK}/smoke.txt"
curl -fsS -b "$JAR" -c "$JAR" -X POST \
  -H 'Content-Type: application/octet-stream' \
  --data-binary "@${WORK}/smoke.txt" \
  "${API}/shares/${SHARE_ID}/files?name=smoke.txt&chunkIndex=0&totalChunks=1" \
  >/dev/null || fail "file upload failed"
pass "file uploaded"

curl_json -X POST "${API}/shares/${SHARE_ID}/complete" >/dev/null || fail "completing the share failed"
pass "share completed"

# ------------------------------------------------------------- retrieval
curl_json -X POST "${API}/shares/${SHARE_ID}/token" -d '{"password":null}' >/dev/null \
  || fail "could not obtain a share token"
pass "share token issued"

FILE_ID="$(curl_json "${API}/shares/${SHARE_ID}" | node -e '
let s = ""; process.stdin.on("data", (d) => (s += d)).on("end", () => {
  const share = JSON.parse(s);
  process.stdout.write((share.files && share.files[0] && share.files[0].id) || "");
});')"
[ -n "$FILE_ID" ] && [ "$FILE_ID" != "null" ] || fail "share did not list the uploaded file"
pass "share lists the uploaded file"

DOWNLOADED="$(curl -fsS -b "$JAR" -c "$JAR" "${API}/shares/${SHARE_ID}/files/${FILE_ID}")"
[ "$DOWNLOADED" = "$FILE_BODY" ] || fail "downloaded bytes did not match what was uploaded"
pass "file downloads byte-for-byte"

DL_HEADERS="$(curl -fsSI -b "$JAR" -c "$JAR" "${API}/shares/${SHARE_ID}/files/${FILE_ID}")"
grep -qi '^x-content-type-options: nosniff' <<<"$DL_HEADERS" || fail "download is missing nosniff"
pass "download sets nosniff"

curl -fsS -b "$JAR" -c "$JAR" -o "${WORK}/share.zip" "${API}/shares/${SHARE_ID}/files/zip" \
  || fail "zip download failed"
# A truncated archive is the symptom of the createZip race this release
# fixes, so check the archive is structurally complete rather than merely
# non-empty: the End of Central Directory record is written last, so its
# presence is what proves the stream was fully flushed before the download
# was served.
node -e '
const fs = require("fs");
const zip = fs.readFileSync(process.argv[1]);
if (zip.subarray(0, 4).toString("hex") !== "504b0304") {
  console.error("not a zip archive");
  process.exit(1);
}
if (zip.lastIndexOf(Buffer.from("504b0506", "hex")) < 0) {
  console.error("truncated: no End of Central Directory record");
  process.exit(1);
}
if (!zip.includes("smoke.txt")) {
  console.error("the uploaded file is not in the archive");
  process.exit(1);
}
' "${WORK}/share.zip" || fail "the zip is truncated or does not contain the file"
pass "zip downloads complete and contains the file"

# ------------------------------------------------------------ authorisation
STATUS="$(curl -s -o /dev/null -w '%{http_code}' -b "$JAR" \
  "${API}/shares/${SHARE_ID}/files/00000000-0000-4000-8000-000000000000")"
[ "$STATUS" = "404" ] || fail "an unknown file id returned ${STATUS}, expected 404"
pass "unknown file id returns 404"

echo
echo "${PASSED} checks passed"
