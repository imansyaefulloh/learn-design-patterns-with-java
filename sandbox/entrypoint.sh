#!/bin/sh
# Reads .java files as a tar stream from standard input, compiles them and runs Main.
#
# The first line on stderr is "ldp:compiled" once compilation succeeds. Learner code
# only starts after that line, so it can't make a runtime failure look like a compile error.
set -u

JVM_FLAGS="-XX:+UseSerialGC -XX:TieredStopAtLevel=1 -XX:-UsePerfData -Xss512k"
mkdir -p /tmp/src /tmp/classes
tar -xf - -C /tmp/src || exit 70
cd /tmp/src || exit 70

# Word splitting of the flags is intended.
# shellcheck disable=SC2086
javac $(printf -- '-J%s ' $JVM_FLAGS) -J-Xmx192m -encoding UTF-8 -proc:none -d /tmp/classes ./*.java 2>/tmp/javac.log
STATUS=$?
if [ $STATUS -ne 0 ]; then
  sed 's|^\./||' /tmp/javac.log >&2
  exit $STATUS
fi

echo "ldp:compiled" >&2
# shellcheck disable=SC2086
exec java $JVM_FLAGS -Xmx192m -XX:+ExitOnOutOfMemoryError \
  -Dfile.encoding=UTF-8 -Dstdout.encoding=UTF-8 -Dstderr.encoding=UTF-8 \
  -cp /tmp/classes Main </dev/null
