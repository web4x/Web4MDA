#!/bin/bash
cd /root/oopExpert-wt || exit 2
export PATH=/opt/node22/bin:$PATH
W=Components/com/ceruleanCircle/Web4MDA; T=$W/NodeJSFile/latest/test
SRC='export function helperFreeFunction(x: number): number {\n  return x * 2;\n}\n\nexport class Helper {\n  constructor(public a: number) {}\n}\n'
PROBE='export function helperFreeFunction(x: number): number {\n  return x * 2;\n}\n\nexport class Helper {\n  constructor(public a: number) {}\n\n  static start(): void {}\n}\n\nHelper.start();\n'
restore() { rm -f $T/Helper.ts $T/Importer.test.ts $T/UsesHelper.test.ts $W/latest/test/fixtures/budget/Helper.fixture.ts; git checkout -q -- $T/NodeJSFile.test.ts $W/latest/test/Scratch.ts; }
suite() { npx vitest run --reporter=json --outputFile=/root/oopExpert-patches/$2 > /dev/null 2>&1; local rc=$?
  node -e "const r=require('/root/oopExpert-patches/$2');const f=[];for(const t of r.testResults)for(const a of t.assertionResults)if(a.status==='failed')f.push(t.name.replace(/.*\/Web4MDA\//,'')+' :: '+a.title.slice(0,60));console.log('== $1: VITEST_EXIT=$rc passed='+r.numPassedTests+' failed='+r.numFailedTests+' skipped='+r.numPendingTests+' total='+r.numTotalTests);f.forEach(x=>console.log('   RED',x))" 2>/dev/null; }
restore
printf "$SRC" > $T/Helper.ts; suite S0b s0.json; restore
printf "$SRC" > $T/Helper.ts; printf "import { describe, expect, it } from 'vitest';\nimport { Helper } from './Helper.js';\n\ndescribe('importer', () => {\n  it('uses Helper', () => {\n    expect(new Helper(1).a).toBe(1);\n  });\n});\n" > $T/Importer.test.ts; suite S1b s1.json; restore
printf "$SRC" > $T/Helper.ts; printf "\n// see '$T/Helper.ts'\n" >> $T/NodeJSFile.test.ts; suite S2b s2.json; restore
printf "$SRC" > $W/latest/test/fixtures/budget/Helper.fixture.ts; suite S3b s3.json; restore
printf "$PROBE" > $T/Helper.ts; suite S4b s4.json; restore
printf "$SRC" > $T/Helper.ts; printf "import { describe, expect, it } from 'vitest';\nimport { Helper } from './Helper.js';\n\ndescribe('uses', () => {\n  it('uses Helper', () => {\n    expect(new Helper(1).a).toBe(1);\n  });\n});\n" > $T/UsesHelper.test.ts; suite S1c s1c.json; restore
printf "\n$SRC" >> $W/latest/test/Scratch.ts; suite S5 s5x.json; restore
suite UNSEEDED s6.json
echo "dirty=$(git status --porcelain | grep -v -E ' node_modules$|TestFolder' | wc -l)"
