#!/bin/bash
# Cold whole suite in the isolated clone; full log to evidence, only summary to stdout.
TAG="${1:-run}"
C=/tmp/oopTester-c3c4
EV=/tmp/oopTester-c3c4-ev
mkdir -p "$EV"
cd "$C" || exit 1
LOG="$EV/suite-$TAG.log"
export PATH=/opt/node22/bin:$PATH
start=$(date +%s)
npm test > "$LOG" 2>&1
rc=$?
end=$(date +%s)
sed 's/\x1b\[[0-9;]*m//g' "$LOG" | grep -E 'Test Files|Tests  |CHECKED|SKIPPED|TOTAL|FAIL |Error:' | cut -c1-160 | sed -n '1,25p'
echo "rc=$rc secs=$((end-start)) tree-changes-after-run=$(git status --porcelain | grep -v '^?? node_modules$' | wc -l)"
