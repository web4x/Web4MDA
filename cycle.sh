#!/bin/bash
# seed -> gate (expect RED by name) -> revert -> gate (expect GREEN). usage: cycle.sh <seed> <test-file>...
S="$1"; shift
D=/tmp/oopTester-c3c4-scripts
echo "### $S"
node "$D/seed.mjs" "$S" || exit 1
bash "$D/gate.sh" "$S-red" "$@" | grep -vE '^rc=' | grep -E 'files=|FAILED|why:' | cut -c1-230
node "$D/seed.mjs" revert
bash "$D/gate.sh" "$S-green" "$@" | grep -E 'files=' | sed 's/^/after revert: /'
