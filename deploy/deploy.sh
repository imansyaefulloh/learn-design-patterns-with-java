#!/bin/sh
# Releases one commit, and returns to the previous one if it doesn't become healthy.
# Usage: deploy/deploy.sh <full commit SHA>
#
# On the server, the deploy key can only run this script. SSH then passes the
# requested command in SSH_ORIGINAL_COMMAND, which must be nothing but a SHA.
set -u

APP="$(cd "$(dirname "$0")/.." && pwd)"
STATE="$APP/.deployed"
HEALTH_URL="http://127.0.0.1:${HTTP_PORT:-3200}/api/health"
HEALTH_ATTEMPTS="${HEALTH_ATTEMPTS:-15}"

fail() {
  echo "$1" >&2
  exit 1
}

compose() { docker compose -f compose.yaml -f compose.prod.yaml "$@"; }

is_sha() {
  case "$1" in
    *[!0-9a-f]* | "") return 1 ;;
  esac
  [ ${#1} -eq 40 ]
}

# download <sha>: gets the files and every image, without touching what is running.
download() {
  git checkout --quiet --detach "$1" && IMAGE_TAG="$1" compose --profile sandbox pull --quiet
}

# start <sha>: starts a downloaded version and waits until learners can run code.
start() {
  IMAGE_TAG="$1" compose up --detach --no-build --remove-orphans --wait --wait-timeout 120 || return 1
  attempt=0
  while [ "$attempt" -lt "$HEALTH_ATTEMPTS" ]; do
    curl -fsS -m 5 -o /dev/null "$HEALTH_URL" && return 0
    attempt=$((attempt + 1))
    sleep 1
  done
  return 1
}

# In a function, so the whole script is read before git replaces this file.
main() {
  sha="${SSH_ORIGINAL_COMMAND:-${1:-}}"
  is_sha "$sha" || fail "Expected a full 40-character commit SHA"
  export IMAGE_TAG="$sha"
  cd "$APP" || exit 1

  exec 9>"$APP/.deploy.lock"
  flock -n 9 || fail "Another deployment is running"

  previous="$(cat "$STATE" 2>/dev/null)"
  git fetch --quiet origin main || fail "Could not fetch from GitHub"
  git merge-base --is-ancestor "$sha" origin/main || fail "$sha is not on main"

  if ! download "$sha"; then
    [ -n "$previous" ] && git checkout --quiet --detach "$previous"
    fail "Could not download $sha. The running version was not changed."
  fi
  if start "$sha"; then
    echo "$sha" >"$STATE"
    echo "Released $sha"
    exit 0
  fi

  [ -n "$previous" ] || fail "$sha is not healthy, and there is no earlier version to return to"
  echo "$sha is not healthy. Returning to $previous." >&2
  git checkout --quiet --detach "$previous" && start "$previous" ||
    fail "Could not return to $previous either. The site needs attention."
  fail "Release of $sha failed. $previous is running again."
}

main "$@"
