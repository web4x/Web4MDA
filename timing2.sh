W=/tmp/oopTester-c3c4; E=/tmp/oopTester-c3c4-ev; cd $W
PICK='const r=require(process.argv[1]); for (const f of r.testResults) for (const a of f.assertionResults) { const t=a.title; if ((/AC1/.test(t) && /no factories/i.test(t) && /M3Class/.test(f.name)) || (/AC3/.test(t) && /start\(\)/.test(t))) console.log(`  ${String(Math.round(a.duration)).padStart(5)}ms ${a.status} ${f.name.split("/test/").pop()} :: ${t.slice(0,80)}`); }'
for i in 1 2 3; do echo "suite run$i:"; /opt/node22/bin/node -e "$PICK" $E/t$i.json; done
M3=$(git ls-files '*/M3Class.test.ts')
AC3F=$(/opt/node22/bin/node -e 'const r=require(process.argv[1]); for (const f of r.testResults) for (const a of f.assertionResults) if (/AC3/.test(a.title) && /start\(\)/.test(a.title)) { console.log(f.name); process.exit(0); }' $E/t1.json)
for i in 1 2 3; do
  PATH=/opt/node22/bin:$PATH npx vitest run $M3 -t "no factories" --reporter=json --outputFile=$E/a$i.json > /dev/null 2>&1
  [ -n "$AC3F" ] && PATH=/opt/node22/bin:$PATH npx vitest run $AC3F -t "AC3" --reporter=json --outputFile=$E/b$i.json > /dev/null 2>&1
  echo "alone run$i:"; /opt/node22/bin/node -e "$PICK" $E/a$i.json; [ -n "$AC3F" ] && /opt/node22/bin/node -e "$PICK" $E/b$i.json
done
echo "budget history (vitest.config.ts testTimeout):"; git log -S'testTimeout' --format='  %h %ad %s' --date=short -- vitest.config.ts | cut -c1-140
echo "load now: $(cut -d' ' -f1-3 /proc/loadavg)  cpus: $(nproc)"
