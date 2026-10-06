W=/tmp/oopTester-c3c4; E=/tmp/oopTester-c3c4-ev; cd $W
git fetch -q /var/dev/Workspaces/web4x/Web4MDA 'refs/remotes/origin/main:refs/remotes/shared/main'
git checkout -q 5776fad && git reset -q --hard && git clean -fdq -e node_modules
echo "HEAD $(git rev-parse --short HEAD) on shared origin/main: $(git -C /var/dev/Workspaces/web4x/Web4MDA branch -r --contains 5776fad | grep -c 'origin/main')"
GC=$(git ls-files '*GenClaims.test.ts')
echo "literal: $(grep -n 'EXPECTED_SKIPPED' $GC | cut -c1-110 | tr '\n' ' ')"
echo "circular every(isBinary) still present: $(grep -c 'skipped.every' $GC)   child_process import: $(grep -c child_process $GC)"
touch $E/m7; sleep 1; PATH=/opt/node22/bin:$PATH npx vitest run > $E/cold5.out 2>&1; echo "COLD EXIT=$? $(grep -aE 'Test Files|Tests ' $E/cold5.out | tr -s ' ' | tr '\n' ' ') writes: $(find $W -path $W/node_modules -prune -o -path $W/.git -prune -o -type f -newer $E/m7 -print | wc -l) dirty: $(git status --porcelain | grep -vc node_modules)"
rev(){ git reset -q --hard && git clean -fdq -e node_modules; }
run(){ PATH=/opt/node22/bin:$PATH npx vitest run $GC > $E/$1.out 2>&1; echo "[$1] EXIT=$? $(grep -aE 'Tests ' $E/$1.out | tr -s ' ')"; grep -aE "^ +× " $E/$1.out | cut -c1-140; rev; }
printf 'Output is committed under gen/js\n\0\n' > NOTES.md; git add NOTES.md; run R1-real-tree-claim-text-with-one-NUL
printf 'plain notes, no claim\n\0\n' > NOTES.md; git add NOTES.md; run R2-real-tree-NUL-file-no-claim
echo "after revert dirty: $(git status --porcelain | grep -vc node_modules)"
