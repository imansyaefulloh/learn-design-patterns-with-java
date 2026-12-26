#!/bin/sh
# Times sandbox runs one at a time, then two at a time.
# Usage: SANDBOX_RUNTIME=runsc sandbox/bench.sh [runs]
set -eu

IMAGE="${SANDBOX_IMAGE:-ldp-sandbox:local}"
RUNTIME="${SANDBOX_RUNTIME:-runc}"
RUNS="${1:-20}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

mkdir "$WORK/src"
echo 'public class Main { public static void main(String[] a) { System.out.println("ok"); } }' >"$WORK/src/Main.java"
tar -C "$WORK/src" -cf "$WORK/src.tar" .

# one_run <results file>: appends the duration in milliseconds, or "failed".
one_run() {
  start=$(date +%s%N)
  if docker run --rm -i --pull never --runtime "$RUNTIME" --network none --read-only \
    --tmpfs /tmp:rw,noexec,nosuid,nodev,size=32m,mode=1777 \
    --memory 512m --memory-swap 512m --cpus 1 --pids-limit 128 \
    --cap-drop ALL --security-opt no-new-privileges \
    "$IMAGE" <"$WORK/src.tar" >/dev/null 2>&1; then
    echo $((($(date +%s%N) - start) / 1000000)) >>"$1"
  else
    echo failed >>"$1"
  fi
}

report() {
  failed=$(grep -c failed "$2" || true)
  grep -v failed "$2" | sort -n | awk -v name="$1" -v failed="$failed" '
    { t[NR] = $1 }
    END {
      if (NR == 0) { print name ": every run failed"; exit 1 }
      p95 = int(NR * 0.95 + 0.999); p50 = int(NR * 0.5 + 0.999)
      printf "%s: median %d ms, p95 %d ms, max %d ms, failed %d\n", name, t[p50], t[p95], t[NR], failed
    }'
}

i=0
while [ $i -lt "$RUNS" ]; do one_run "$WORK/single"; i=$((i + 1)); done
report "$RUNTIME one at a time" "$WORK/single"

i=0
while [ $i -lt "$RUNS" ]; do
  one_run "$WORK/pair-a" & one_run "$WORK/pair-b" & wait
  i=$((i + 2))
done
cat "$WORK/pair-a" "$WORK/pair-b" >"$WORK/pairs"
report "$RUNTIME two at a time" "$WORK/pairs"
