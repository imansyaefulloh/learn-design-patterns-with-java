#!/bin/sh
# Checks a running production stack from the outside.
# Usage: deploy/test-stack.sh [base URL]
# Sends about 20 requests in a burst and adds one to a lesson total, so avoid the live site.
set -u

BASE="${1:-http://127.0.0.1:3200}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
FAILED=0

check() {
  if eval "$2"; then echo "ok    $1"; else echo "FAIL  $1"; FAILED=1; fi
}
get() { STATUS=$(curl -s -m 40 -o "$WORK/body" -D "$WORK/headers" -w '%{http_code}' "$@"); }
header() { grep -i "^$1:" "$WORK/headers" | tr -d '\r'; }
body() { cat "$WORK/body"; }

get "$BASE/api/health"
check "api and runner are healthy" '[ "$STATUS" = 200 ] && body | grep -q "\"runner\":\"UP\""'

get "$BASE/"
check "home page loads and is always revalidated" '[ "$STATUS" = 200 ] && header cache-control | grep -q no-cache'
check "security headers are set" 'header content-security-policy | grep -q "frame-ancestors .none" && header x-content-type-options | grep -q nosniff && header referrer-policy | grep -q .'
check "server version is hidden" '! header server | grep -q "/"'
ASSET=$(grep -o '/assets/[^"]*\.js' "$WORK/body" | head -n 1)

get "$BASE$ASSET"
check "assets are cached for a long time" '[ "$STATUS" = 200 ] && header cache-control | grep -q immutable && header x-content-type-options | grep -q nosniff'
get -H 'Accept-Encoding: gzip' "$BASE$ASSET"
check "assets are compressed" 'header content-encoding | grep -q gzip'

get "$BASE/patterns/strategy"
check "a lesson address opens directly" '[ "$STATUS" = 200 ] && body | grep -q "id=\"root\""'
get "$BASE/assets/missing.js"
check "a missing asset is not answered with the page" '[ "$STATUS" = 404 ]'
get "$BASE/missing.txt"
check "a missing file is not answered with the page" '[ "$STATUS" = 404 ]'
get "$BASE/internal/health"
check "the runner's internal address is not reachable" '! body | grep -q "\"status\""'

RUN='{"files":[{"name":"Main.java","content":"public class Main { public static void main(String[] a) { System.out.println(40 + 2); } }"}]}'
get -H 'Content-Type: application/json' -d "$RUN" "$BASE/api/runs"
check "code runs" '[ "$STATUS" = 200 ] && body | grep -q "\"stdout\":\"42"'

BEFORE=$(curl -s "$BASE/api/lessons/done" | grep -o '"total":[0-9]*' | cut -d: -f2)
get -X POST "$BASE/api/lessons/strategy/done"
AFTER=$(curl -s "$BASE/api/lessons/done" | grep -o '"total":[0-9]*' | cut -d: -f2)
check "a finished lesson is counted" '[ "$STATUS" = 204 ] && [ "$AFTER" -eq $((BEFORE + 1)) ]'

head -c 600000 /dev/zero | tr '\0' 'x' >"$WORK/big"
get -H 'Content-Type: application/json' --data-binary "@$WORK/big" "$BASE/api/runs"
check "an oversized request gets a JSON 413" '[ "$STATUS" = 413 ] && header content-type | grep -q json && body | grep -q "\"status\":413"'

i=0
while [ $i -lt 20 ]; do
  curl -s -m 40 -o /dev/null -w '%{http_code}\n' -H 'Content-Type: application/json' -d '{"files":[]}' "$BASE/api/runs" >>"$WORK/burst"
  i=$((i + 1))
done
check "a burst from one address is limited" 'grep -q 429 "$WORK/burst" && grep -q 400 "$WORK/burst"'
get -H 'Content-Type: application/json' -d '{"files":[]}' "$BASE/api/runs"
check "the limit is explained as JSON" '[ "$STATUS" = 429 ] && body | grep -q "\"status\":429"'


# Only possible on the machine that runs the stack.
if [ -n "${WEB_CONTAINER:-}" ]; then
  check "logs contain no full address" '! docker logs "$WEB_CONTAINER" 2>&1 | grep -q "client: "'
fi

exit $FAILED
