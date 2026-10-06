import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const SKIP = new Set(['references', 'displayName', 'icon', 'badge', 'description']);
const q = (s: string): string => (s.includes("'") && !s.includes('"') ? JSON.stringify(s) : `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`);
const value = (v: unknown, ind: string, inline = false): string | undefined => {
  if (typeof v === 'string') return q(v);
  if (typeof v === 'boolean') return v ? 'true' : undefined;
  if (Array.isArray(v)) {
    if (v.length === 0) return undefined;
    if (typeof v[0] !== 'object' && inline) return `[${v.map((x) => q(String(x))).join(', ')}]`;
    if (typeof v[0] === 'object') return `[\n${v.map((x) => `${ind}  ${lit(x, ind + '  ')},`).join('\n')}\n${ind}]`;
    return `[\n${v.map((x) => `${ind}  ${q(String(x))},`).join('\n')}\n${ind}]`;
  }
  if (v !== null && typeof v === 'object') {
    const e = Object.entries(v);
    if (e.length === 0) return undefined;
    return `{ ${e.map(([k, x]) => `${/^\w+$/.test(k) ? k : q(k)}: ${value(x, ind, true)}`).join(', ')} }`;
  }
  return String(v);
};
const lit = (m: object, ind: string): string => {
  const lines = Object.entries(m).filter(([k]) => !SKIP.has(k)).map(([k, v]) => [k, value(v, ind + '  ', k === 'typeParameters')] as const).filter(([, v]) => v !== undefined).map(([k, v]) => `${ind}  ${k}: ${v},`);
  return `new ${m.constructor.name}().init({\n${lines.join('\n')}\n${ind}})`;
};
const files = execFileSync('git', ['ls-files', 'EAMD.ucp/**/latest/model/*Definition.ts'], { encoding: 'utf8' }).trim().split('\n');
let same = 0; const bad: string[] = [];
mkdirSync('/root/oopExpert-patches/i4/diff', { recursive: true });
for (const f of files) {
  const text = readFileSync(f, 'utf8');
  const mod = await import(pathToFileURL(f).href) as Record<string, new () => { model: object }>;
  const ctor = Object.values(mod)[0]!;
  const rendered = `    return ${lit(new ctor().model, '    ')};`;
  const i = text.indexOf('    return new ClassModel().init({\n'); const j = text.indexOf('\n  }\n}\n', i);
  const orig = text.slice(i, j);
  if (orig === rendered) same++; else { bad.push(f.split('/').pop()!); writeFileSync(`/root/oopExpert-patches/i4/diff/${f.split('/').pop()}.r`, rendered); writeFileSync(`/root/oopExpert-patches/i4/diff/${f.split('/').pop()}.o`, orig); }
}
console.log('LITERAL identical', same, '/', files.length); console.log(bad.join(' '));
