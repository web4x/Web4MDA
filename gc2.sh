W=/tmp/oopTester-c3c4; E=/tmp/oopTester-c3c4-ev; cd $W
GC=$(git ls-files '*GenClaims.test.ts')
rev(){ git reset -q --hard && git clean -fdq -e node_modules; }
run(){ PATH=/opt/node22/bin:$PATH npx vitest run $GC > $E/$1.out 2>&1; echo "[$1] EXIT=$? $(sed 's/\x1b\[[0-9;]*m//g' $E/$1.out | grep -E 'Tests ' | tr -s ' ')"; rev; }
git ls-files | grep -v '^spec/' > $E/trk
echo "independent: TOTAL $(wc -l < $E/trk)  binary-by-perl-NUL: $(perl -ne 'if(/\0/){print "$ARGV\n"; close ARGV}' $(cat $E/trk) 2>/dev/null | tee $E/bin.perl | wc -l)  binary-by-git(-I): $(( $(wc -l < $E/trk) - $(git grep -I -l -e '' -- ':!spec/*' | wc -l) ))"
echo "binary files (perl): $(tr '\n' ' ' < $E/bin.perl | cut -c1-200)"
run S0-control
printf 'cp -r gen/js /srv/www\n' > deploy.sh; git add deploy.sh; run S1-his-sh-tracked
printf 'OUTPUT_DIR=gen/\n' > .env; git add -f .env; run S2-his-env-tracked
mkdir -p .github/workflows && printf 'steps:\n  - run: cp -r gen/js dist\n' > .github/workflows/ci.yml; git add .github; run S3-mine-yml-tracked
PU=$(git ls-files '*/src/puml/*.puml' | head -n 1); printf "' committed under gen/puml\n" >> $PU; git add $PU; run S4-mine-claim-in-generated-puml
printf 'cp -r gen/js /srv/www\n' > untracked.sh; run S5-untracked-claim
printf 'Output is committed under gen/js\n\0\n' > NOTES.md; git add NOTES.md; run S6-claim-text-file-with-one-NUL
touch $E/m6; sleep 1; PATH=/opt/node22/bin:$PATH npx vitest run > $E/cold4.out 2>&1; echo "COLD EXIT=$? $(sed 's/\x1b\[[0-9;]*m//g' $E/cold4.out | grep -E 'Test Files|Tests ' | tr -s ' ' | tr '\n' ' ') writes: $(find $W -path $W/node_modules -prune -o -path $W/.git -prune -o -type f -newer $E/m6 -print | wc -l) dirty: $(git status --porcelain | grep -vc node_modules)"
