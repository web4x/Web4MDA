// Named seeds for the File/Folder migration gate, applied in the isolated clone only. usage: node seed.mjs <seed|revert>
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
const C = '/tmp/oopTester-c3c4';
const W = `${C}/Components/com/ceruleanCircle/Web4MDA`;
const DEF = (owner, cls) => `${W}/${owner}/latest/model/${cls}Definition.ts`;
const PLAN = `${C}/spec/plans/2026-10-01-file-units-integration.md`;
const OLD_GATE = `${W}/latest/test/FileUnitsMigrationM1.test.ts`;
const SEED_DIR = `${W}/BrowserFile`;
const SEED_DIR3 = `${W}/FileServer`;
const GATE = `${W}/latest/test/FileUnitsMigration.test.ts`;
const GATE_BAK = '/tmp/oopTester-c3c4-ev/FileUnitsMigration.m3.test.ts';
const FS_TS = `${W}/DefaultFolder/latest/src/ts/EAM/layer2/FileServer.ts`;
const FSM_L3 = `${W}/DefaultFolder/latest/src/ts/EAM/layer3/FileServerModel.ts`;
const FSM_L2 = `${W}/DefaultFolder/latest/src/ts/EAM/layer2/FileServerModel.ts`;

/** Rewrite the RelationshipModel block of a given kind inside a definition file (exactly one must match). */
const editBlock = (file, kind, edit) => {
  const src = readFileSync(file, 'utf8');
  const re = /\n([ \t]*)new RelationshipModel\(\)\.init\(\{[\s\S]*?\n\1\}\),/g;
  let hits = 0;
  const out = src.replace(re, (block) => (block.includes(`kind: '${kind}'`) ? (hits++, edit(block)) : block));
  if (hits !== 1) throw new Error(`seed: expected exactly 1 '${kind}' block in ${file}, found ${hits}`);
  writeFileSync(file, out);
};

const seeds = {
  m2ma1: () => mkdirSync(`${SEED_DIR}/latest`, { recursive: true }), // BrowserFile re-created as its own component dir
  m2ma2: () => editBlock(DEF('DefaultFile', 'BrowserFile'), 'generalization', (b) => b.replace("target: 'DefaultFile'", "target: 'DefaultFolder'")),
  m2ma3owner: () => editBlock(DEF('DefaultFolder', 'BrowserFolder'), 'containedBy', (b) => b.replace("target: 'DefaultFolder'", "target: 'DefaultFile'")),
  m2ma3drop: () => editBlock(DEF('DefaultFolder', 'BrowserFolder'), 'containedBy', () => ''),
  m2ma4process: () => editBlock(DEF('DefaultFile', 'BrowserFile'), 'realization', () => ''), // layer-4 unit loses Process
  m3ma1: () => mkdirSync(`${SEED_DIR3}/latest`, { recursive: true }), // FileServer re-created as its own component dir
  m3bound: () => editBlock(DEF('DefaultFolder', 'FileServerModel'), 'generalization', (b) => b.replace("target: 'ItemModel'", "target: 'UcpComponent'")), // the bound model is no Model any more
  m3ma3owner: () => editBlock(DEF('DefaultFolder', 'FileServerModel'), 'containedBy', (b) => b.replace("target: 'DefaultFolder'", "target: 'DefaultFile'")),
  m3ma4: () => { writeFileSync(FSM_L2, readFileSync(FSM_L3, 'utf8')); rmSync(FSM_L3); writeFileSync(FS_TS, readFileSync(FS_TS, 'utf8').replace("from '../layer3/FileServerModel.js'", "from './FileServerModel.js'")); }, // coherent move off layer 3
  m3oracle: () => writeFileSync(PLAN, readFileSync(PLAN, 'utf8').replace(/^\| `FileServer` \(\+ `FileServerModel`\) \| \*\*DefaultFolder\*\*.*\n/m, '')),
  oracle: () => writeFileSync(PLAN, readFileSync(PLAN, 'utf8').replace(/^\| `BrowserFile` \| \*\*DefaultFile\*\*.*\n/m, '')), // Target row deleted
  oracleEmpty: () => writeFileSync(PLAN, readFileSync(PLAN, 'utf8').replace(/^## Target\b/m, '## Targets (renamed)')), // parser finds no table
};

const what = process.argv[2];
if (what === 'revert') {
  if (existsSync(SEED_DIR)) rmSync(SEED_DIR, { recursive: true, force: true });
  if (existsSync(SEED_DIR3)) rmSync(SEED_DIR3, { recursive: true, force: true });
  execSync('git checkout -q -- Components spec', { cwd: C });
  execSync('git clean -fdq Components', { cwd: C });
  writeFileSync(GATE, readFileSync(GATE_BAK, 'utf8')); // my uncommitted M3 gate edits survive every revert
  if (existsSync(OLD_GATE)) rmSync(OLD_GATE); // the replaced gate stays removed in the clone
  const dirty = execSync('git status --porcelain', { cwd: C }).toString().split('\n')
    .filter((l) => l && l !== '?? node_modules' && !l.includes('FileUnitsMigration.test.ts'));
  console.log(`reverted; residual=${dirty.length}${dirty.length ? ' ' + dirty.join(' | ') : ''}`);
} else if (seeds[what]) {
  seeds[what]();
  console.log(`seeded ${what}`);
} else {
  console.error(`unknown seed ${what}`); process.exit(2);
}
