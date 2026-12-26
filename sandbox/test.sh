#!/bin/sh
# Checks the sandbox image under the same restrictions the runner applies.
# Usage: sandbox/test.sh   (SANDBOX_RUNTIME=runsc to test with gVisor)
set -u

IMAGE="${SANDBOX_IMAGE:-ldp-sandbox:local}"
RUNTIME="${SANDBOX_RUNTIME:-runc}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
FAILED=0

# run_case <dir>: sends the .java files in <dir> as a tar stream.
run_case() {
  tar -C "$1" -cf - . | docker run --rm -i --pull never \
    --runtime "$RUNTIME" --network none --read-only \
    --tmpfs /tmp:rw,noexec,nosuid,nodev,size=32m,mode=1777 \
    --memory 512m --memory-swap 512m --cpus 1 --pids-limit 128 \
    --cap-drop ALL --security-opt no-new-privileges \
    "$IMAGE" >"$WORK/out" 2>"$WORK/err"
  CODE=$?
}

check() {
  if eval "$2"; then echo "ok    $1"; else
    echo "FAIL  $1 (exit $CODE)"; sed 's/^/      /' "$WORK/out" "$WORK/err"; FAILED=1
  fi
}

compiled() { [ "$(head -n 1 "$WORK/err")" = "ldp:compiled" ]; }

mkdir "$WORK/valid" "$WORK/broken" "$WORK/throws" "$WORK/exits" "$WORK/user"

cat >"$WORK/valid/Main.java" <<'JAVA'
public class Main { public static void main(String[] a) { System.out.println(new Greeter().greet("Ana")); } }
JAVA
cat >"$WORK/valid/Greeter.java" <<'JAVA'
class Greeter { String greet(String name) { return "Hello, " + name + " é"; } }
JAVA
run_case "$WORK/valid"
check "several files compile and run, with UTF-8 output" \
  'compiled && [ $CODE -eq 0 ] && [ "$(cat "$WORK/out")" = "Hello, Ana é" ]'

echo 'public class Main { public static void main(String[] a) { int x = "no"; } }' >"$WORK/broken/Main.java"
run_case "$WORK/broken"
check "compile error is reported without the compiled marker" \
  '! compiled && [ $CODE -ne 0 ] && grep -q "^Main.java:1: error" "$WORK/err"'

echo 'public class Main { public static void main(String[] a) { throw new IllegalStateException("boom"); } }' >"$WORK/throws/Main.java"
run_case "$WORK/throws"
check "exception is reported after the compiled marker" \
  'compiled && [ $CODE -eq 1 ] && grep -q "IllegalStateException: boom" "$WORK/err"'

echo 'public class Main { public static void main(String[] a) { System.exit(42); } }' >"$WORK/exits/Main.java"
run_case "$WORK/exits"
check "exit code of the program is passed through" 'compiled && [ $CODE -eq 42 ]'

echo 'public class Main { public static void main(String[] a) { System.out.println(System.getProperty("user.name") + " " + System.getenv().keySet()); } }' >"$WORK/user/Main.java"
run_case "$WORK/user"
check "program runs as the unprivileged user" 'grep -q "^learner " "$WORK/out"'

exit $FAILED
