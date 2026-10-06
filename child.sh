cd /tmp/oopTester-c3c4
echo "GenClaims child_process lines: $(grep -n "child_process" Components/com/ceruleanCircle/Web4MDA/latest/test/GenClaims.test.ts | cut -c1-120)"
echo "parent f86341f GenClaims child_process count: $(git show f86341f:Components/com/ceruleanCircle/Web4MDA/latest/test/GenClaims.test.ts | grep -c child_process)"
PATH=/opt/node22/bin:$PATH npx vitest run $(git ls-files '*/Child.test.ts') > /tmp/oopTester-c3c4-ev/child.out 2>&1; echo "Child.test alone EXIT=$?"
grep -a -E "Tests |GenClaims|Child\.ts" /tmp/oopTester-c3c4-ev/child.out | grep -av "^ *✓" | sed -n '1,6p' | cut -c1-160
