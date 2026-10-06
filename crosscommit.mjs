// MA6 + MA7 cross-commit comparison between the pre (d27de80) and post (666a2fb) isolated clones.
// MA7: every tracked M0-sample file is BYTE-identical.  MA6: each moved class's generated outputs are identical
// except their PATH and their import SPECIFIERS (lines naming a module path are normalized to their imported names).
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const PRE = '/tmp/oopTester-c3c4-pre', POST = '/tmp/oopTester-c3c4';
const W = 'Components/com/ceruleanCircle/Web4MDA/';
const tracked = (c) => execSync('git ls-files Components', { cwd: c }).toString().split('\n').filter(Boolean);
const pre = tracked(PRE), post = tracked(POST);

// MA7 — the M0 sample (puml/svg object diagram + realized instances under latest/src/sample)
const isSample = (p) => p.startsWith(`${W}latest/src/`) && (/Web4MDA-sample\./.test(p) || p.startsWith(`${W}latest/src/sample/`));
const sPre = pre.filter(isSample).sort(), sPost = post.filter(isSample).sort();
const sameSet = JSON.stringify(sPre) === JSON.stringify(sPost);
const diff7 = sPre.filter((p) => sPost.includes(p) && !readFileSync(`${PRE}/${p}`).equals(readFileSync(`${POST}/${p}`)));
console.log(`MA7 sampleFiles pre=${sPre.length} post=${sPost.length} sameSet=${sameSet} byteDiffs=${diff7.length}${diff7.length ? ' ' + diff7.join(',') : ''}`);

// MA6 — generated outputs of each moved class: pair by (language dir, file name), compare normalized content
const norm = (s) => s.split('\n').map((l) => l.replace(/(from\s+|import\s*\(\s*|require\(\s*|@startuml|!include\s+)['"][^'"]*['"]/g, '$1<SPEC>')).join('\n');
for (const cls of ['NodeJSFile', 'NodeJSFolder', 'BrowserFile', 'BrowserFolder', 'FileServer', 'FileServerModel']) {
  const mine = (list) => list.filter((p) => new RegExp(`/${cls}\\.[a-z.]+$`).test(p) && !p.includes('/test/') && !p.includes('/model/'));
  const key = (p) => `${p.split('/latest/src/')[1]?.split('/')[0]}::${p.split('/').pop()}`;
  const a = new Map(mine(pre).map((p) => [key(p), p])), b = new Map(mine(post).map((p) => [key(p), p]));
  const keys = [...new Set([...a.keys(), ...b.keys()])].sort();
  const missing = keys.filter((k) => !a.has(k) || !b.has(k));
  const pathOnlySame = [], realDiff = [];
  for (const k of keys.filter((k) => a.has(k) && b.has(k))) {
    const x = readFileSync(`${PRE}/${a.get(k)}`, 'utf8'), y = readFileSync(`${POST}/${b.get(k)}`, 'utf8');
    if (x === y || norm(x) === norm(y)) pathOnlySame.push(k); else realDiff.push(k);
  }
  console.log(`MA6 ${cls}: outputs pre=${a.size} post=${b.size} unpaired=${missing.length} same-modulo-path+specifiers=${pathOnlySame.length} realDiff=${realDiff.length}${realDiff.length ? ' ' + realDiff.join(',') : ''}${missing.length ? ' missing:' + missing.join(',') : ''}`);
  console.log(`    moved: ${a.get(keys[0])?.replace(W, '').split('/latest/')[0]} -> ${b.get(keys[0])?.replace(W, '').split('/latest/')[0]}`);
}
