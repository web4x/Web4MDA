// vitest-solo: spawns `vitest list` twice and a full M1Catalog.load() in a child over a scratch copy — whole-tree walks
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { relative } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Child } from './Child.js';
import { Scratch } from './Scratch.js';

/**
 * Plan 2026-10-06 H4 (c), oopTester: a `*.test.ts` and a `*Definition.ts` planted under `latest/test/gen` (the ONE
 * scratch folder, M1Catalog.scratchFolder) are neither RUN nor CATALOGUED.
 * RUN: the REAL vitest config's file list (`vitest list --filesOnly`) never names the planted test; failable — the SAME
 * planted file IS listed by a config with no scratch exclusion (it is a valid test, only the exclusion hides it).
 * CATALOGUED: a FRESH process runs M1Catalog.load() over a scratch COPY of the repo holding two plants — one in a folder
 * load() walks (`<Component>/latest/model/`, must be FOUND: failable), one under `<Component>/latest/test/gen/…/model/` (must be
 * ABSENT: the gate). A fresh process is the point: load() is cached once per process, so an in-process check after
 * planting would read the set loaded BEFORE the plant (a change-gate must observe the state after the trigger).
 */
class Planted {
  private dir = '';
  constructor() {}

  /** A unique folder directly under the scratch root `…/latest/test/gen/`, holding a test that FAILS if it ever runs. */
  init(): this {
    this.dir = new Scratch().at(import.meta.url).fixture('h4c-planted');
    writeFileSync(`${this.dir}/H4cPlanted.test.ts`, "import { it } from 'vitest';\nit('H4C PLANTED — MUST NEVER RUN', () => {\n  throw new Error('a test under latest/test/gen RAN');\n});\n");
    return this;
  }

  get root(): string {
    return this.dir;
  }

  /** `vitest list --filesOnly` from the repo root, with the real config or with `config`; answers the listed lines. */
  list(config = ''): string[] {
    // the vitest BINARY, never `npx`: every npm/npx call writes npm's debug log to /root/.npm (H4 a finding)
    const r = Child.spawnSync(`${process.cwd()}/node_modules/.bin/vitest`, ['list', '--filesOnly', ...(config === '' ? [] : ['--config', config])], { cwd: process.cwd(), encoding: 'utf8', env: { ...process.env, PATH: `/opt/node22/bin:${process.env['PATH'] ?? ''}` } });
    return `${r.stdout}`.split('\n').map((l) => l.trim()).filter((l) => l !== '');
  }

  drop(): void {
    rmSync(this.dir, { recursive: true, force: true });
  }
}

describe('H4 (c) — a planted test + Definition under latest/test/gen are neither RUN nor CATALOGUED (plan 2026-10-06)', () => {
  const planted = new Planted();
  beforeAll(() => planted.init());
  afterAll(() => planted.drop());

  it('RUN: the real config never lists the planted test — and does list this very file (the listing is not hollow)', () => {
    const listed = planted.list();
    expect(listed.some((l) => l.includes('ScratchExclusion.test.ts'))).toBe(true);
    expect(listed.filter((l) => l.includes('h4c-planted/'))).toEqual([]);
  });

  it('failable: with NO scratch exclusion the same planted test IS listed — it is a valid test, only the exclusion hides it', () => {
    const config = `${planted.root}/no-exclusion.config.mjs`;
    writeFileSync(config, `export default { root: ${JSON.stringify(process.cwd())}, test: { include: [${JSON.stringify(`${relative(process.cwd(), planted.root)}/**/*.test.ts`)}] } };\n`);
    expect(planted.list(config).filter((l) => l.includes('h4c-planted/')).length).toBe(1);
  });

  it('CATALOGUED: a fresh M1Catalog.load() over a scratch copy FINDS a walked plant, never the one under latest/test/gen', () => {
    const copy = new Scratch().at(import.meta.url).init();
    try {
      const web4mda = `${copy.root}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA`;
      const plant = (folder: string, name: string): void => {
        mkdirSync(folder, { recursive: true });
        writeFileSync(`${folder}/${name}Definition.ts`, `export class ${name}Definition {\n  constructor() {}\n\n  get model(): { name: string } {\n    return { name: '${name}' };\n  }\n}\n`);
      };
      plant(`${web4mda}/H4cWalked/latest/model`, 'H4cWalked'); // a folder load() walks: must be FOUND (failability)
      plant(`${web4mda}/latest/test/gen/h4c-scratch/model`, 'H4cScratch'); // under the scratch folder: must be ABSENT (the gate)
      writeFileSync(
        `${copy.root}/h4c-load.mts`,
        [
          "import { M1Catalog } from './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts';",
          'await M1Catalog.load();',
          'const catalog = new M1Catalog();',
          "const at = (n: string): string => { try { return catalog.foundAt(n); } catch { return ''; } };",
          "console.log('H4C ' + JSON.stringify({ walked: at('H4cWalked'), scratch: at('H4cScratch'), real: at('ScenarioIndex') }));",
          '',
        ].join('\n'),
      );
      const r = Child.spawnSync(process.execPath, ['--import', 'tsx', 'h4c-load.mts'], { cwd: copy.root, encoding: 'utf8', env: { ...process.env, PATH: `/opt/node22/bin:${process.env['PATH'] ?? ''}` } }); // never npx (see list())
      const line = `${r.stdout}`.split('\n').find((l) => l.startsWith('H4C ')) ?? `H4C ${JSON.stringify({ error: `${r.stderr}`.slice(0, 400) })}`;
      const found = JSON.parse(line.slice(4)) as { walked?: string; scratch?: string; real?: string; error?: string };
      expect(found.error).toBeUndefined();
      expect(found.real).toMatch(/\/ScenarioIndex\/latest\/model\/ScenarioIndexDefinition\.ts$/); // load() ran over the copy: not hollow
      expect(found.walked).toMatch(/\/H4cWalked\/latest\/model\/H4cWalkedDefinition\.ts$/); // failable: a walked plant IS catalogued
      expect(found.scratch).toBe(''); // the gate: the plant under latest/test/gen is NOT
    } finally {
      copy.drop();
    }
  });
});
