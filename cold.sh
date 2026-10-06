W=/tmp/oopTester-c3c4; E=/tmp/oopTester-c3c4-ev
touch $E/marker; sleep 1
cd $W && PATH=/opt/node22/bin:$PATH npx vitest run > $E/cold.out 2>&1; echo "EXIT=$?" > $E/cold.exit
find $W -path $W/node_modules -prune -o -path $W/.git -prune -o -type f -newer $E/marker -print > $E/cold.writes-clone
find /var/dev/Workspaces/web4x/Web4MDA -path '*/node_modules' -prune -o -path '*/.git' -prune -o -type f -newer $E/marker -print > $E/cold.writes-shared
