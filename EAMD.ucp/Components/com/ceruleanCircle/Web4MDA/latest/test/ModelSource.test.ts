import { Child } from './Child.js';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import type { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { DefinitionSource } from '../src/ts/EAM/layer2/DefinitionSource.js';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from '../../MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';

/** Every model source, counted by GIT — independent of the catalog's own walk (oopPO: a walk vs a walk is circular). */
const DEFINITIONS = Child.execFileSync('git', ['ls-files', '--', 'EAMD.ucp/Components/**/latest/model/*Definition.ts'], { encoding: 'utf8' })
  .split('\n')
  .filter((l) => l !== '');

/** One model source LOADED the way M1Catalog.load() loads it: imported, `new XDefinition().model`. */
const loaded = async (path: string): Promise<ClassModel> => {
  const name = (path.split('/').pop() ?? '').replace(/\.ts$/, '');
  const module = (await import(pathToFileURL(path).href)) as Record<string, (new () => { readonly model: ClassModel }) | undefined>;
  const ctor = module[name];
  if (ctor === undefined) throw new Error(`${path} does not export ${name}`);
  return new ctor().model;
};

describe('plan d729ecd I4 FOUNDATION — every model source is a PURE FUNCTION of its JSON state: render(load(D)) == D (oopPO C1+C2)', () => {
  let layout: M1Layout;
  let walked: string[] = []; // the catalog's OWN derivation: every Definition M1Catalog.load() found by walking the component tree
  beforeAll(async () => {
    await M1Catalog.load();
    const catalog = new M1Catalog().init();
    await M1Layout.load(catalog);
    layout = catalog.homeLayout('');
    walked = catalog.classes().map((c) => c.name);
  });

  it('render(load(D)) is BYTE-IDENTICAL to D for every Definition (counted by git, not by the walk)', async () => {
    // F3 (I4b): EQUAL, not "> 100" — git's tracked Definitions and the catalog's walk are two INDEPENDENT derivations of one set
    const tracked = DEFINITIONS.map((p) => (p.split('/').pop() ?? '').replace(/Definition\.ts$/, '')).sort();
    expect(tracked.length, 'git sees the model sources').toBeGreaterThan(0);
    expect(tracked, 'git == the catalog walk, name for name').toEqual([...walked].sort());
    const drifted: string[] = [];
    for (const path of DEFINITIONS) {
      const model = await loaded(path);
      if (new DefinitionSource().definition(model, layout.definitionPrefix(model.name)) !== readFileSync(path, 'utf8')) drifted.push(path);
    }
    expect(drifted).toEqual([]);
  });

  it('is failable: a drift in the JSON state, in the header, or in the text form is SEEN (seed -> RED)', async () => {
    const path = DEFINITIONS.find((p) => p.endsWith('/FileModelDefinition.ts')) ?? '';
    const text = readFileSync(path, 'utf8');
    const model = await loaded(path);
    const prefix = layout.definitionPrefix(model.name);
    expect(new DefinitionSource().definition(model, prefix)).toBe(text); // GREEN before the seeds
    const seeded = await loaded(path);
    seeded.namespace = 'Drifted'; // a state change
    expect(new DefinitionSource().definition(seeded, prefix)).not.toBe(text);
    expect(new DefinitionSource().definition(model, `../${prefix}`)).not.toBe(text); // a wrong layout walk
    expect(text.replace("name: 'FileModel'", 'name: "FileModel"')).not.toBe(new DefinitionSource().definition(model, prefix)); // a hand edit in a non-canonical form
  });

  it('C1: knowledge lives IN the model — no // comment inside any literal, and the moved notes ARE descriptions', async () => {
    const inLiteral = DEFINITIONS.filter((p) => /^\s+\/\/ /m.test(readFileSync(p, 'utf8').split('get model(): ClassModel {')[1] ?? ''));
    expect(inLiteral).toEqual([]);
    let classNotes = 0;
    let relationshipNotes = 0;
    for (const path of DEFINITIONS) {
      const model = await loaded(path);
      if (model.description !== 'a Web4MDA unit') classNotes += 1;
      relationshipNotes += model.relationships.filter((r) => r.description !== 'a Web4MDA unit').length;
    }
    expect(classNotes).toBeGreaterThanOrEqual(27);
    expect(relationshipNotes).toBeGreaterThanOrEqual(16);
  });
});
