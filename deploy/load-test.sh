#!/bin/sh
# Measures runs on the machine that hosts the production stack. Takes about a minute.
# Requests start inside the web container, so they skip the limit per visitor.
# Watch the server's other apps meanwhile, for example with `docker stats`.
# Usage: deploy/load-test.sh
set -eu

WEB="${WEB_CONTAINER:-learn-design-patterns-web-1}"
SINGLE_RUNS=20
SIMULTANEOUS=10
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

BODY='{"files":[{"name":"Main.java","content":"public class Main { public static void main(String[] a) { System.out.println(40 + 2); } }"}]}'

# one_run <results file>: appends "<milliseconds> <ok|busy|failed>".
one_run() {
  start=$(date +%s%N)
  answer=$(docker exec "$WEB" wget -q -T 40 -O - --header 'Content-Type: application/json' \
    --post-data "$BODY" http://api:8080/api/runs 2>&1) || true
  ms=$((($(date +%s%N) - start) / 1000000))
  case "$answer" in
    *'"stdout":"42'*) echo "$ms ok" >>"$1" ;;
    *503*) echo "$ms busy" >>"$1" ;;
    *) echo "$ms failed" >>"$1" ;;
  esac
}

report() {
  sort -n "$2" | awk -v name="$1" '
    { t[NR] = $1; count[$2]++ }
    END {
      p50 = int(NR * 0.5 + 0.999); p95 = int(NR * 0.95 + 0.999)
      printf "%s: median %d ms, p95 %d ms, max %d ms (ok %d, busy %d, failed %d)\n",
        name, t[p50], t[p95], t[NR], count["ok"], count["busy"], count["failed"]
      exit count["failed"] > 0
    }'
}

i=0
while [ "$i" -lt "$SINGLE_RUNS" ]; do one_run "$WORK/single"; i=$((i + 1)); done
report "one at a time" "$WORK/single"

i=0
while [ "$i" -lt "$SIMULTANEOUS" ]; do one_run "$WORK/many" & i=$((i + 1)); done
wait
report "$SIMULTANEOUS at once" "$WORK/many"

left=$(docker ps -aq --filter label=ldp.sandbox | wc -l)
echo "sandbox containers left behind: $left"
[ "$left" -eq 0 ]
