#!/bin/bash
F=EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M3/M3Class/latest/test/M3Class.test.ts
for sha in 950a241 26b49fd; do
  rm -rf /root/oopExpert-solo && git clone -q --no-hardlinks /root/oopExpert-s2 /root/oopExpert-solo && cd /root/oopExpert-solo && git checkout -q $sha
  PATH=/opt/node22/bin:$PATH npm ci --no-audit --no-fund > /dev/null 2>&1
  for run in 1 2; do
    PATH=/opt/node22/bin:$PATH npx vitest run $F -t 'AC1 — no factories, by the HAZARD' --reporter=verbose > /root/oopExpert-patches/ac1.log 2>&1
    echo "$sha run$run: $(grep -E '✓|×' /root/oopExpert-patches/ac1.log | grep -o '[0-9]*ms' | sed -n '$p') $(grep -cE '×' /root/oopExpert-patches/ac1.log) fail"
  done
  cd /root
done
rm -rf /root/oopExpert-solo
