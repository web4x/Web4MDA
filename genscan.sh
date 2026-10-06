cd /tmp/oopTester-c3c4
git grep -n -E "['\"\`]gen(/|['\"\`])" -- '*.ts' '*.mjs' '*.js' '*.json' '*.sh' ':!*/test/*' ':!*.test.ts' > /tmp/oopTester-c3c4-ev/genscan.nontest
git grep -n -E "['\"\`]gen(/|['\"\`])" -- '*/test/*' '*.test.ts' > /tmp/oopTester-c3c4-ev/genscan.test
echo "non-test hits: $(wc -l < /tmp/oopTester-c3c4-ev/genscan.nontest)   test hits: $(wc -l < /tmp/oopTester-c3c4-ev/genscan.test)"
sed -E 's#Components/com/ceruleanCircle/Web4MDA/##' /tmp/oopTester-c3c4-ev/genscan.nontest | cut -c1-170 | sed -n '1,15p'
