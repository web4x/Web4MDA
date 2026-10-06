W=/tmp/oopTester-c3c4; E=/tmp/oopTester-c3c4-ev
git -C /var/dev/Workspaces/web4x/Web4MDA fetch -q origin
cd $W && git fetch -q origin && git fetch -q /var/dev/Workspaces/web4x/Web4MDA 'refs/remotes/origin/main:refs/remotes/shared/main'
git checkout -q d1f27af && git clean -fdq -e node_modules
echo "HEAD $(git rev-parse --short HEAD)  on shared origin/main: $(git -C /var/dev/Workspaces/web4x/Web4MDA branch -r --contains d1f27af | tr -d ' ')  dirty: $(git status --porcelain | grep -vc node_modules)"
touch $E/m3; sleep 1
PATH=/opt/node22/bin:$PATH npx vitest run > $E/cold2.out 2>&1; echo "COLD EXIT=$?  $(sed 's/\x1b\[[0-9;]*m//g' $E/cold2.out | grep -E 'Test Files|Tests ' | tr -s ' ' | tr '\n' ' ')"
echo "writes: clone $(find $W -path $W/node_modules -prune -o -path $W/.git -prune -o -type f -newer $E/m3 -print | wc -l)  shared $(find /var/dev/Workspaces/web4x/Web4MDA -path '*/node_modules' -prune -o -path '*/.git' -prune -o -type f -newer $E/m3 -print | wc -l)"
AC5=$(git ls-files '*MofLayoutAC5.test.ts')
C=Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Qwerty/latest/src
mkdir -p $C && echo x > $C/keep.txt
PATH=/opt/node22/bin:$PATH npx vitest run $AC5 > $E/f1.out 2>&1; echo "F1 seed (own unknown-named MOF/M1/M1Qwerty) EXIT=$?  $(sed 's/\x1b\[[0-9;]*m//g' $E/f1.out | grep -E 'Tests ' | tr -s ' ')"
sed 's/\x1b\[[0-9;]*m//g' $E/f1.out | grep -oE '"C: [^"]*"' | sort -u
git clean -fdq -e node_modules; echo "after revert dirty: $(git status --porcelain | grep -vc node_modules)"
git grep -n -iE "gen/" -- '*.ts' '*.md' '*.json' '*.mjs' ':!spec/*' > $E/f2.all
echo "F2 raw gen/ mentions (ts/md/json/mjs, excl spec/): $(wc -l < $E/f2.all)"
