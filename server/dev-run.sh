#!/bin/sh
# Starts a module and restarts it whenever its source changes.
# Usage: dev-run api|runner
set -u
MODULE="$1"

fingerprint() { find "$MODULE/src/main" -type f -exec stat -c '%n %Y %s' {} + | sort | md5sum; }

stop() { [ -n "${PID:-}" ] && kill "$PID" 2>/dev/null && wait "$PID"; }
trap 'stop; exit 0' TERM INT

while true; do
  BEFORE="$(fingerprint)"
  PID=""
  if ./mvnw -q -B -o -pl "$MODULE" compile dependency:build-classpath -Dmdep.outputFile=/tmp/classpath; then
    java -cp "$MODULE/target/classes:$(cat /tmp/classpath)" \
      "dev.ldp.$MODULE.$(echo "$MODULE" | cut -c1 | tr a-z A-Z)$(echo "$MODULE" | cut -c2-)Application" &
    PID=$!
  fi
  while [ "$(fingerprint)" = "$BEFORE" ]; do
    sleep 1
  done
  echo "Source changed, restarting $MODULE"
  stop
done
