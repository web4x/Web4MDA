#!/bin/bash
F=EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Layout/latest/test/M1Layout.test.ts
for tree in /root/oopExpert-base /root/oopExpert-s2 /root/oopExpert-base /root/oopExpert-s2; do
  cd $tree
  PATH=/opt/node22/bin:$PATH npx vitest run $F --reporter=verbose > /root/oopExpert-patches/ac6t.log 2>&1
  a=$(grep 'AC6 is failable' /root/oopExpert-patches/ac6t.log | grep -o '[0-9]*ms' | sed -n '$p')
  b=$(grep 'AC6 — layout conformance' /root/oopExpert-patches/ac6t.log | grep -o '[0-9]*ms' | sed -n '$p')
  echo "$(basename $tree): failable=$a conformance=$b"
done
