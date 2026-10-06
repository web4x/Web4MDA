cd /tmp/oopTester-c3c4
echo "unscanned-ext tracked files containing the token (outside spec/):"
git grep -l -E "(^|[^A-Za-z0-9_])gen/" -- ':!*.ts' ':!*.md' ':!*.json' ':!*.mjs' ':!*.js' ':!spec/*' | sed -n '1,10p'
echo "count: $(git grep -l -E "(^|[^A-Za-z0-9_])gen/" -- ':!*.ts' ':!*.md' ':!*.json' ':!*.mjs' ':!*.js' ':!spec/*' | wc -l)"
echo "tracked unscanned-ext kinds: $(git ls-files | grep -vE '\.(ts|md|json|mjs|js)$' | sed -E 's/.*\.([A-Za-z0-9]+)$/\1/' | sort | uniq -c | sort -rn | head -n 6 | tr -s ' ' | tr '\n' ',')"
P=Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2OoshClass/latest
echo "rewritten by npm start:"; find $P/src/ts $P/src/thinglish.ts -name '*.ts' -newer /tmp/oopTester-c3c4-ev/m4
