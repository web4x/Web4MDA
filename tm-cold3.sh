#!/bin/bash
S=$(git -C /root/oopExpert-wt rev-parse --short HEAD)
for i in 1 2 3; do
  rm -rf /root/oopExpert-iso && git clone -q --no-hardlinks /root/oopExpert-wt /root/oopExpert-iso && git -C /root/oopExpert-iso checkout -q $S
  cd /root/oopExpert-iso
  L0=$(cut -d' ' -f1-3 /proc/loadavg); T0=$(date +%s)
  PATH=/opt/node22/bin:$PATH timeout 2400 npm test -- --reporter=verbose > /root/oopExpert-patches/tm-cold-$i.log 2>&1; RC=$?
  echo "run $i sha $S rc=$RC wall=$(( $(date +%s) - T0 ))s load_before=[$L0] load_after=[$(cut -d' ' -f1-3 /proc/loadavg)] dirty=$(git status --porcelain | wc -l)" >> /root/oopExpert-patches/tm-cold.summary
  cd /
done
