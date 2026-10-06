W=/tmp/oopTester-c3c4; E=/tmp/oopTester-c3c4-ev; cd $W
for i in 1 2 3; do
  PATH=/opt/node22/bin:$PATH npx vitest run --reporter=json --outputFile=$E/t$i.json > /dev/null 2>&1; echo "run$i EXIT=$?"
  /opt/node22/bin/node -e '
    const r=require(process.argv[1]); let n=0;
    for (const f of r.testResults) for (const a of f.assertionResults) {
      if (a.duration>=1500 || a.status!=="passed" && a.status!=="skipped" && a.status!=="pending") console.log(`  ${String(Math.round(a.duration)).padStart(6)}ms ${a.status.padEnd(7)} ${f.name.split("/test/").pop()} :: ${a.title.slice(0,70)}`);
    }
    console.log(`  totals: ${r.numPassedTests} passed / ${r.numFailedTests} failed / ${r.numTotalTests}`);' $E/t$i.json
done
