W=/tmp/oopTester-c3c4; E=/tmp/oopTester-c3c4-ev; cd $W
GC=$(git ls-files '*GenClaims.test.ts'); P=Components/com/ceruleanCircle/Web4MDA
rev(){ git checkout -q -- . && git clean -fdq -e node_modules; }
run(){ PATH=/opt/node22/bin:$PATH npx vitest run $GC > $E/$1.out 2>&1; echo "[$1] EXIT=$? $(sed 's/\x1b\[[0-9;]*m//g' $E/$1.out | grep -E 'Tests ' | tr -s ' ')"; rev; }
# (1) independent recount: broader case-insensitive grep, minus the allowance lines
git grep -h -iE "gen/" -- '*.ts' '*.md' '*.json' '*.mjs' '*.js' ':!spec/*' | sed 's/^[[:space:]]*//' | sort > $E/r1.mine
sed -n '/^const ALLOWANCE = \[/,/^\]/p' $GC | grep -E '^  "' | sed -E 's/^  "[^:]+ :: //; s/",?$//; s/\{G\}/gen\//g; s/\\"/"/g; s/\\\\/\\/g' | sort > $E/r1.allow
echo "(1) my broad scan lines: $(wc -l < $E/r1.mine)  allowance lines: $(wc -l < $E/r1.allow)  lines NOT covered by the allowance: $(comm -23 $E/r1.mine $E/r1.allow | wc -l)"
comm -23 $E/r1.mine $E/r1.allow | cut -c1-140 > $E/r1.extra; sed -n '1,8p' $E/r1.extra
# (2) seeds
run S0-control
D=$(git ls-files "$P/MOF/M1/M1Graph/latest/model/*Definition.ts" | head -n 1); echo "   Definition seed file: ${D#$P/}"
sed -i '1i // the graph diagrams are committed under gen/graph' $D; run S1-claim-in-Definition
echo 'Committed output lives under `gen/`.' >> README.md; run S2-claim-in-README
sed -i '/UcpComponent.test.ts :: const smuggled/d' $GC; run S3-allowance-line-removed
mkdir -p tools && echo '# writes the generated js into gen/js' > tools/regen.sh; run S4-claim-in-sh-file
# (3) regenerate -> 0 drift, Definition copies rewritten
touch $E/m4; sleep 1; PATH=/opt/node22/bin:$PATH npm start > $E/start2.out 2>&1; echo "(3) npm start EXIT=$?  drift: $(git status --porcelain | grep -vc node_modules)  M2OoshClass ts+thinglish rewritten: $(find $P/MOF/M2/M2OoshClass/latest/src/ts $P/MOF/M2/M2OoshClass/latest/src/thinglish.ts -name '*.ts' -newer $E/m4 | wc -l)  gen/ exists: $(test -e gen && echo YES || echo no)"
rev
# (4) cold
touch $E/m5; sleep 1; PATH=/opt/node22/bin:$PATH npx vitest run > $E/cold3.out 2>&1; echo "(4) COLD EXIT=$? $(sed 's/\x1b\[[0-9;]*m//g' $E/cold3.out | grep -E 'Test Files|Tests ' | tr -s ' ' | tr '\n' ' ')  writes clone: $(find $W -path $W/node_modules -prune -o -path $W/.git -prune -o -type f -newer $E/m5 -print | wc -l)  dirty: $(git status --porcelain | grep -vc node_modules)"
