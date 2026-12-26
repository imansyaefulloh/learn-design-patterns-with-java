#!/bin/sh
# Tests deploy.sh with stand-ins for git, docker and curl. Nothing real is deployed.
set -u

SCRIPT="$(cd "$(dirname "$0")" && pwd)/deploy.sh"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
FAILED=0
OLD=1111111111111111111111111111111111111111
NEW=2222222222222222222222222222222222222222

mkdir "$WORK/bin" "$WORK/app" "$WORK/app/deploy"
cp "$SCRIPT" "$WORK/app/deploy/deploy.sh"

# Every stand-in writes down how it was called. $BROKEN is the version whose health check fails.
cat >"$WORK/bin/git" <<'SH'
#!/bin/sh
echo "git $*" >>"$CALLS"
case "$*" in *merge-base*) [ "${NOT_ON_MAIN:-}" != 1 ] ;; esac
SH
cat >"$WORK/bin/docker" <<'SH'
#!/bin/sh
echo "docker[$IMAGE_TAG] $*" >>"$CALLS"
case "$*" in
  *pull*) [ "${PULL_FAILS:-}" != 1 ] ;;
  *" up "*) echo "$IMAGE_TAG" >"$RUNNING"; [ "${BROKEN:-}" != "$IMAGE_TAG" ] ;;
esac
SH
cat >"$WORK/bin/curl" <<'SH'
#!/bin/sh
[ "${BROKEN:-}" != "$(cat "$RUNNING")" ]
SH
chmod +x "$WORK/bin/"*

deploy() {
  : >"$WORK/calls"
  env PATH="$WORK/bin:$PATH" CALLS="$WORK/calls" RUNNING="$WORK/running" HEALTH_ATTEMPTS=1 "$@" \
    >"$WORK/out" 2>&1
  CODE=$?
}
check() {
  if eval "$2"; then echo "ok    $1"; else
    echo "FAIL  $1 (exit $CODE)"; sed 's/^/      /' "$WORK/out" "$WORK/calls"; FAILED=1
  fi
}
line() { grep -n "$1" "$WORK/calls" | head -n 1 | cut -d: -f1; }
D="$WORK/app/deploy/deploy.sh"

for bad in "" "abc" "main" "abc; rm -rf /" "$NEW extra" "$(printf '%s\n%s' $NEW $NEW)" "--help" "2222222222222222222222222222222222222222Z" "../../etc"; do
  deploy "$D" "$bad"
  check "refuses \"$(echo "$bad" | tr '\n' ' ')\" without running anything" '[ $CODE -ne 0 ] && [ ! -s "$WORK/calls" ]'
done

deploy SSH_ORIGINAL_COMMAND="bash -i" "$D"
check "refuses another command sent over SSH" '[ $CODE -ne 0 ] && [ ! -s "$WORK/calls" ]'

deploy "$D" $OLD
check "first release succeeds and is recorded" '[ $CODE -eq 0 ] && [ "$(cat "$WORK/app/.deployed")" = $OLD ]'
check "pulls every image, including the sandbox, before starting" \
  '[ "$(line pull)" -lt "$(line " up ")" ] && grep pull "$WORK/calls" | grep -q -- "--profile sandbox"'

deploy SSH_ORIGINAL_COMMAND=$NEW "$D"
check "accepts a version sent over SSH" '[ $CODE -eq 0 ] && [ "$(cat "$WORK/app/.deployed")" = $NEW ]'

deploy BROKEN=$OLD "$D" $OLD
check "a broken release fails and the previous one runs again" \
  '[ $CODE -ne 0 ] && [ "$(cat "$WORK/running")" = $NEW ] && [ "$(cat "$WORK/app/.deployed")" = $NEW ]'

deploy PULL_FAILS=1 "$D" $OLD
check "a failed download leaves the running version alone" \
  '[ $CODE -ne 0 ] && ! grep -q " up " "$WORK/calls" && [ "$(cat "$WORK/app/.deployed")" = $NEW ]'

deploy NOT_ON_MAIN=1 "$D" $OLD
check "refuses a commit that is not on main" '[ $CODE -ne 0 ] && ! grep -q docker "$WORK/calls"'

exit $FAILED
