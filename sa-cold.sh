#!/bin/bash
S=$(git -C /root/oopExpert-wt rev-parse --short HEAD)
rm -f /root/oopExpert-patches/sa-cold.summary
for mode in default serial; do
  rm -rf /root/oopExpert-iso && git clone -q --no-hardlinks /root/oopExpert-wt /root/oopExpert-iso && git -C /root/oopExpert-iso checkout -q $S
  cd /root/oopExpert-iso
  EXTRA=""; [ $mode = serial ] && EXTRA="-- --maxWorkers=1"
  L0=$(cut -d' ' -f1-3 /proc/loadavg); T0=$(date +%s)
  PATH=/opt/node22/bin:$PATH timeout 2400 npm test $EXTRA > /root/oopExpert-patches/sa-cold-$mode.log 2>&1; RC=$?
  echo "$mode sha $S rc=$RC wall=$(( $(date +%s) - T0 ))s load=[$L0]->[$(cut -d' ' -f1-3 /proc/loadavg)] dirty=$(git status --porcelain | wc -l)" >> /root/oopExpert-patches/sa-cold.summary
  cd /
done
