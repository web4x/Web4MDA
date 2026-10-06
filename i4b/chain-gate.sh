#!/bin/bash
# I4b F1 gate: 7 chained moves + ONE generate == 7 (move+generate) pairs, byte-identical; + round trip. Usage: chain-gate.sh <scratch>
S=$1; cd "$S" || exit 2
M="RepositoryId ObjectKey TaggedProfile InternetProfile TaggedComponent SecureTransport UnknownTaggedComponent"
mv1() { PATH=/opt/node22/bin:$PATH timeout 300 node_modules/.bin/tsx move-driver.tmp.ts "$1" "$2" > /tmp/oe-mv.out 2>&1 || { echo "MOVE $1->$2 FAILED: $(grep -m1 -E 'Error' /tmp/oe-mv.out | cut -c1-200)"; return 1; }; }
gen() { PATH=/opt/node22/bin:$PATH timeout 900 npm start > /tmp/oe-gen.log 2>&1 || { echo "GENERATE FAILED: $(grep -m1 -E 'Error' /tmp/oe-gen.log | cut -c1-200)"; return 1; }; }
BASE=$(git rev-parse HEAD); fail=0
# the base must be a REALISED, regenerated tree (else the round trip compares generator drift, not the move)
gen || exit 2; [ -z "$(git status --porcelain -- EAMD.ucp)" ] || { echo "CONFOUND: base is not regenerated ($(git status --porcelain -- EAMD.ucp | wc -l) files)"; exit 2; }
# 0. sanity: a no-op persist is byte-identical
cat > persist-noop.tmp.ts <<'X'
const W = './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);
const { M1Layout } = await import(`${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js`);
await M1Catalog.load(); const c = new M1Catalog().init(); await M1Layout.load(c);
for (const n of process.argv.slice(2)) await c.persist(c.storedModel(n));
X
PATH=/opt/node22/bin:$PATH node_modules/.bin/tsx persist-noop.tmp.ts $M Ior > /tmp/oe-noop.out 2>&1 || echo "NOOP persist FAILED: $(grep -m1 Error /tmp/oe-noop.out)"
n=$(git status --porcelain -- EAMD.ucp | wc -l); echo "0 no-op persist of 8 models: $n changed files (expect 0)"; [ "$n" -eq 0 ] || fail=1; git checkout -q -- EAMD.ucp
# A: chained
for X in $M; do mv1 $X Ior || fail=1; done
echo "A after 7 chained moves: $(git status --porcelain -- EAMD.ucp | wc -l) changed (expect 7 Definitions)"
gen || fail=1; git add -A -- EAMD.ucp; git commit -qm A; A=$(git rev-parse HEAD^{tree})
echo "PLACEMENT after A (every IOR Definition):"; find EAMD.ucp/Components/com/ceruleanCircle/Web4MDA -path '*model/*Definition.ts' | grep -E '/(Ior|RepositoryId|ObjectKey|TaggedProfile|InternetProfile|TaggedComponent|SecureTransport|UnknownTaggedComponent)(Model)?Definition.ts$' | sed 's#EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/##' | sort
echo "PLACEMENT diff BASE->A, every relocated model source:"; git diff -M --name-status $BASE HEAD -- 'EAMD.ucp/**/model/*Definition.ts' | grep '^R' | awk '{print $2" -> "$3}' | sed 's#EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/##g'

# B: pairs
git reset -q --hard $BASE; git clean -qfd -e node_modules -e '*.tmp.ts'
for X in $M; do mv1 $X Ior || fail=1; gen || fail=1; done
git add -A -- EAMD.ucp; git commit -qm B; B=$(git rev-parse HEAD^{tree})
if [ "$A" = "$B" ]; then echo "A tree $A == B tree $B -> IDENTICAL"; else echo "A tree $A != B tree $B -> DIFFER"; fail=1; fi
[ "$A" = "$B" ] || git diff --stat $A $B | sed -n '$p'
# round trip from A: chained back + ONE generate == BASE
for X in $M; do mv1 $X '' || fail=1; done; gen || fail=1
git add -A -- EAMD.ucp; RT=$(git write-tree); BT=$(git rev-parse $BASE^{tree})
if [ "$RT" = "$BT" ]; then echo "round trip tree $RT == base $BT -> IDENTICAL"; else echo "round trip $RT != base $BT -> DIFFER"; fail=1; fi
[ "$RT" = "$BT" ] || git diff --cached --stat $BASE | sed -n '$p'
echo "RESULT: $( [ $fail -eq 0 ] && echo GREEN || echo RED )"; exit $fail
