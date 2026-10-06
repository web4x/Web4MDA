#!/bin/bash
# Ruling on oopExpert's unitHome proposal (M1Layout.test LayoutOracle): measure A) 83cf491 +/- change, B) 22d3e67 content +/- change, seeds.
D=/tmp/oopTester-c3c4-scripts
C=/tmp/oopTester-c3c4
SRC=/var/dev/Workspaces/web4x/Web4MDA
T=Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Layout/latest/test/M1Layout.test.ts
FSM=Components/com/ceruleanCircle/Web4MDA/DefaultFolder/latest/model/FileServerModelDefinition.ts
run() { bash $D/gate.sh "$1" $T | grep -E 'files=|why:' | sed -n '1,3p' | cut -c1-200 | sed "s/^/  [$1] /"; }
change() { node -e '
const fs=require("fs"),f=process.argv[1];let s=fs.readFileSync(f,"utf8");
const o="    return home !== n && home !== '"'"'Web4MDA'"'"' && this.is(n, UcpComponent as unknown as Ctor) ? home : '"'"''"'"';";
const n="    return home !== n && home !== '"'"'Web4MDA'"'"' ? home : '"'"''"'"';";
if(!s.includes(o)) { console.log("  CHANGE: old line NOT FOUND"); process.exit(1);} fs.writeFileSync(f,s.replace(o,n)); console.log("  change applied");' "$C/$T"; }
bash $D/clone.sh 83cf491 $C >/dev/null
cd $C
echo "== A0 83cf491 as-is"; run A0
change; echo "== A1 83cf491 + change (must stay GREEN = pure generalization)"; run A1
git checkout -q -- Components
git -C $SRC format-patch -1 22d3e67 --stdout > /tmp/oopTester-c3c4-ev/m3.patch
git -c user.name=oopTester -c user.email=t@t am -q /tmp/oopTester-c3c4-ev/m3.patch && echo "M3 applied: tree $( [ "$(git rev-parse HEAD^{tree})" = "$(git -C $SRC rev-parse 22d3e67^{tree})" ] && echo '== 22d3e67 tree (identical)' || echo 'DIFFERS from 22d3e67')"
echo "== B0 M3 as-is (expect RED: oracle wants FileServerModel at its old home)"; run B0
change; echo "== B1 M3 + change (expect GREEN)"; run B1
echo "== B2 SEED independence: FileServerModel containedBy -> DefaultFile in the MODEL, disk unchanged (expect RED by the oracle)"
node -e '
const fs=require("fs"),f=process.argv[1];let s=fs.readFileSync(f,"utf8");let hits=0;
s=s.replace(/\n([ \t]*)new RelationshipModel\(\)\.init\(\{[\s\S]*?\n\1\}\),/g,(b)=>b.includes("kind: '"'"'containedBy'"'"'")?(hits++,b.replace("target: '"'"'DefaultFolder'"'"'","target: '"'"'DefaultFile'"'"'")):b);
fs.writeFileSync(f,s);console.log("  seeded containedBy blocks: "+hits);' "$C/$FSM"
run B2
git checkout -q -- $FSM
echo "== B3 SEED misplaced held source: FileServerModel.ts held copy moved DefaultFolder -> DefaultFile/latest/src/ts/EAM/layer3 (expect RED)"
S=Components/com/ceruleanCircle/Web4MDA/DefaultFolder/latest/src/ts/EAM/layer3/FileServerModel.ts
mkdir -p Components/com/ceruleanCircle/Web4MDA/DefaultFile/latest/src/ts/EAM/layer3 && git mv -k $S Components/com/ceruleanCircle/Web4MDA/DefaultFile/latest/src/ts/EAM/layer3/FileServerModel.ts && echo "  moved"
run B3
git reset -q --hard HEAD && git clean -q -fd Components && change && echo "== B4 after revert (change kept)"; run B4
