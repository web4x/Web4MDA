W=/tmp/oopTester-c3c4; E=/tmp/oopTester-c3c4-ev; N=$1
cd $W && bash -c "$2"
PATH=/opt/node22/bin:$PATH npx vitest run > $E/$N.out 2>&1; echo "EXIT=$?" > $E/$N.exit
sed 's/\x1b\[[0-9;]*m//g' $E/$N.out | grep -E '^ FAIL ' | sed -E 's# > .*##; s#Components/com/ceruleanCircle/Web4MDA/##' | sort -u > $E/$N.redfiles
git -C $W checkout -q -- . && git -C $W clean -fdq -e node_modules
echo "[$N] $(cat $E/$N.exit) $(sed 's/\x1b\[[0-9;]*m//g' $E/$N.out | grep -E 'Tests +[0-9]' | sed 's/^ *//') | red files: $(wc -l < $E/$N.redfiles) | tree after revert: $(git -C $W status --porcelain | grep -vc node_modules)"
