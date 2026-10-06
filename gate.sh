#!/bin/bash
# Run one test file (or pattern) in the isolated clone; JSON to evidence; print counts + every non-passed title + its first error line.
TAG="$1"; shift
C=/tmp/oopTester-c3c4
EV=/tmp/oopTester-c3c4-ev
cd "$C" || exit 1
export PATH=/opt/node22/bin:$PATH
npx vitest run "$@" --reporter=json --outputFile="$EV/$TAG.json" > "$EV/$TAG.log" 2>&1
echo "rc=$?"
node /tmp/oopTester-c3c4-scripts/skipped.mjs "$EV/$TAG.json"
node -e '
const r=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));
for(const f of r.testResults) for(const t of f.assertionResults) if(t.status==="failed")
  console.log("  why: "+(t.failureMessages[0]||"").split("\n")[0].replace(/\x1b\[[0-9;]*m/g,"").slice(0,200));
' "$EV/$TAG.json"
