// MA5: list every AC3 test (spec 12 AC3 round trip + hardening arms) BY NAME with its status, from a vitest JSON report.
import { readFileSync } from 'node:fs';
const r = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const rows = [];
for (const f of r.testResults) for (const t of f.assertionResults) {
  if (/\bAC3\b/.test(t.fullName)) rows.push(`${t.status === 'passed' ? 'PASS' : t.status.toUpperCase()} ${f.name.replace(/.*\/Web4MDA\//, '')} :: ${t.title.slice(0, 110)}`);
}
console.log(`AC3 arms: ${rows.length} total, ${rows.filter((x) => x.startsWith('PASS')).length} passed`);
for (const x of rows) console.log('  ' + x);
