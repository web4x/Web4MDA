// Prints counts + the exact skipped/pending/failed test titles from a vitest JSON report.
import { readFileSync } from 'node:fs';
const r = JSON.parse(readFileSync(process.argv[2], 'utf8'));
console.log(`files=${r.numTotalTestSuites} total=${r.numTotalTests} passed=${r.numPassedTests} failed=${r.numFailedTests} pending=${r.numPendingTests} todo=${r.numTodoTests}`);
for (const f of r.testResults) {
  for (const t of f.assertionResults) {
    if (t.status !== 'passed') {
      const file = f.name.replace(/.*\/Web4MDA\//, '');
      console.log(`${t.status.toUpperCase()} ${file} :: ${t.fullName.slice(0, 140)}`);
    }
  }
}
