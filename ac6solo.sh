#!/bin/bash
# usage: ac6solo.sh <clone-dir> <tag> ; runs M1Layout.test.ts alone, prints AC6 durations
C="$1"; TAG="$2"
cd "$C" || exit 1
export PATH=/opt/node22/bin:$PATH
npx vitest run EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Layout/latest/test/M1Layout.test.ts --reporter=json --outputFile="/tmp/oopTester-c3c4-ev/ac6-$TAG.json" > /dev/null 2>&1
node -e 'const r=require(process.argv[1]);for(const f of r.testResults)for(const t of f.assertionResults)if(/^AC6/.test(t.title))console.log(process.argv[2], t.status, Math.round(t.duration)+"ms", t.title.slice(0,40))' "/tmp/oopTester-c3c4-ev/ac6-$TAG.json" "$TAG"
