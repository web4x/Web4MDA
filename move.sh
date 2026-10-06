W=/tmp/oopTester-c3c4; E=/tmp/oopTester-c3c4-ev; cd $W
git diff --name-status -M 617d20d 8bbf43c | grep -vE "^(R100|M|D)" | awk '{print $NF}' > $E/fifteen.list
touch $E/m2; sleep 1
PATH=/opt/node22/bin:$PATH npm start > $E/start.out 2>&1; echo "npm start EXIT=$?"
n=0; while read f; do [ "$f" -nt $E/m2 ] && n=$((n+1)); done < $E/fifteen.list
echo "15 listed: $(wc -l < $E/fifteen.list), rewritten by the fresh run: $n"
echo "tree drift after fresh run (porcelain excl node_modules): $(git status --porcelain | grep -vc node_modules)"
git status --porcelain | grep -v node_modules | sed -n '1,5p'
echo "PlantUML reachable in run? $(grep -ciE 'unreachable|skip' $E/start.out) skip/unreachable lines"
