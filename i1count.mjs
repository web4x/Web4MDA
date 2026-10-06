import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
process.chdir('/tmp/oopTester-c3c4');
const CANONICAL = /^ior:(component:\/\/([\w.-]+):(\d+)\/([\w.]+)\.([\w-]+)|instance:\/\/([\w.-]+):(\d+)\/([0-9a-f-]{36}))$/;
const files = execFileSync('git', ['ls-files', '*.json', '*.md'], { encoding: 'utf8' }).split('\n').filter((f) => f !== '');
const found = [];
for (const file of files) {
  const body = readFileSync(file, 'utf8').replace(/~~[\s\S]*?~~/g, '');
  for (const m of body.matchAll(/ior:(?:component|instance):\/\/[^\s`"'()<>|*,\]]+/g)) found.push({ file, text: m[0].replace(/[.,;:]+$/, '') });
}
const can = found.filter((s) => CANONICAL.test(s.text));
const non = found.filter((s) => !CANONICAL.test(s.text));
console.log(`files scanned ${files.length} (json ${files.filter((f) => f.endsWith('.json')).length}); IOR strings found ${found.length}; canonical TOTAL ${can.length} (component ${can.filter((s) => s.text.startsWith('ior:component')).length}, instance ${can.filter((s) => s.text.startsWith('ior:instance')).length}, distinct ${new Set(can.map((s) => s.text)).size}); out-of-set ${non.length}; json-carrying ${new Set(found.filter((s) => s.file.endsWith('.json')).map((s) => s.file)).size}`);
console.log('per file (canonical):', JSON.stringify(Object.entries(can.reduce((a, s) => ((a[s.file] = (a[s.file] ?? 0) + 1), a), {}))));
console.log('out-of-set samples:', JSON.stringify([...new Set(non.map((s) => s.text))].slice(0, 8)));
