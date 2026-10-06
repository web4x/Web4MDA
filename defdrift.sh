W=/tmp/oopTester-c3c4; E=/tmp/oopTester-c3c4-ev; cd $W
F=Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2OoshClass/latest/src/ts/EAM/layer2/M2OoshClass.ts
sed -i '318s/so the OOSH target is not/so the OOSH output is not/' $F; echo "seeded line: $(sed -n '318p' $F | tr -s ' ' | cut -c1-110)"
PATH=/opt/node22/bin:$PATH npx vitest run > $E/defdrift.out 2>&1; echo "[ts-copy drifts from its Definition] EXIT=$? $(sed 's/\x1b\[[0-9;]*m//g' $E/defdrift.out | grep -E 'Tests ' | tr -s ' ')"
sed 's/\x1b\[[0-9;]*m//g' $E/defdrift.out | grep -E '^ FAIL ' | sed -E 's#Components/com/ceruleanCircle/Web4MDA/##; s#^ FAIL +##' | cut -c1-140 | sort -u
git checkout -q -- . && git clean -fdq -e node_modules; echo "after revert dirty: $(git status --porcelain | grep -vc node_modules)"
