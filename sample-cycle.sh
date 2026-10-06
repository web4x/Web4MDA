#!/bin/bash
# MA7 failability: regenerate the M0 sample unseeded (must reproduce committed bytes), then with containedBy leaked into the walker (must differ).
C=/tmp/oopTester-c3c4
D=/tmp/oopTester-c3c4-scripts
M=Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Sample/latest/src/ts/EAM/layer2/M1Sample.ts
cd "$C" || exit 1
export PATH=/opt/node22/bin:$PATH
regen() { npx tsx "$M" > /tmp/oopTester-c3c4-ev/sample-$1.log 2>&1; echo "regen($1) rc=$? wrote=$(grep -c 'sample' /tmp/oopTester-c3c4-ev/sample-$1.log)"; }
changed() { git status --porcelain | grep -v '^?? node_modules$' | grep -v 'FileUnitsMigrationM1' | sed 's|Components/com/ceruleanCircle/Web4MDA/||' | cut -c1-110; }
echo "--- 1. unseeded regen (must reproduce committed sample byte-for-byte)"
regen clean; echo "tree changes:"; changed; node $D/crosscommit.mjs 2>/dev/null | grep MA7
echo "--- 2. SEED: walker follows containedBy too"
sed -i "173s/r.kind === 'contains' \&\&/(r.kind === 'contains' || r.kind === 'containedBy') \&\&/" "$M"
sed -n '173p' "$M" | cut -c1-140
regen seeded; echo "tree changes:"; changed; node $D/crosscommit.mjs 2>/dev/null | grep MA7
echo "--- 3. REVERT"
git checkout -q -- Components; node $D/seed.mjs revert; node $D/crosscommit.mjs 2>/dev/null | grep MA7
