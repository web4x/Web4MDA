# usage: seed.sh <name> '<bash that applies the seed inside $W>'
W=/tmp/oopTester-c3c4; E=/tmp/oopTester-c3c4-ev; N=$1
FILES=$(cd $W && git ls-files '*.test.ts' | grep -E "/M1Layout\.test|/MofLayout\.test|/MofLayoutAC5\.test|/TreeFileUnitRulings\.test|/GenReaders\.test|/Pipeline\.test|/ComponentModelInc2\.test" | tr '\n' ' ')
cd $W && bash -c "$2"
PATH=/opt/node22/bin:$PATH npx vitest run $FILES > $E/$N.out 2>&1; echo "EXIT=$?" > $E/$N.exit
sed 's/\x1b\[[0-9;]*m//g' $E/$N.out | grep -E '^ +× ' | sed 's/ [0-9]*ms$//' | cut -c1-150 > $E/$N.red
git -C $W checkout -q -- . && git -C $W clean -fdq -e node_modules
echo "[$N] $(cat $E/$N.exit) $(sed 's/\x1b\[[0-9;]*m//g' $E/$N.out | grep -E 'Tests +[0-9]' | sed 's/^ *//') | red titles: $(wc -l < $E/$N.red) | tree after revert: $(git -C $W status --porcelain | grep -vc node_modules)"
