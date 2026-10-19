import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2ES2020Class } from '../../MOF/M2/M2ES2020Class/latest/src/ts/EAM/layer2/M2ES2020Class.js';
import { M2MermaidClass } from '../../MOF/M2/M2MermaidClass/latest/src/ts/EAM/layer2/M2MermaidClass.js';
import { M2OoshClass } from '../../MOF/M2/M2OoshClass/latest/src/ts/EAM/layer2/M2OoshClass.js';
import { M2PlantUmlClass } from '../../MOF/M2/M2PlantUmlClass/latest/src/ts/EAM/layer2/M2PlantUmlClass.js';
import { M2TypescriptClass } from '../../MOF/M2/M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';
import { EndKinds } from './EndKinds.js';

/**
 * oopPO RULING 8668ce9a0 — kind `nesting` (UML nestedClassifier): the component OWNS its implementation class; a NON-FIELD
 * kind (never a field, drawn as a line), name '' by definition, multiplicity implicit 1; source = the implementation class,
 * target = the owning component. Everything below is DERIVED from the catalog by KIND — never a list of classes.
 * NAME RULE as NARROWED by oopPO (fcaa1236c): a FIELD kind MUST be named; a NON-FIELD kind MAY carry a label (measured 606
 * do: 'extends X', 'uses X' …, no strip); `nesting` is unnamed. The failable SEEDS of the name rule are oopTester's (ruling).
 */
describe('nesting (RULING 8668ce9a0): a non-field kind, unnamed, rendered only by the diagram languages', () => {
  const catalog = new M1Catalog().init();
  const owned = catalog.classes().flatMap((c) => c.relationships.map((r) => ({ holder: c.name, r })));
  const nesting = owned.filter(({ r }) => r.kind === 'nesting');

  it('the walk reaches every nesting end (measured 6 at the ruling: BrowserFile, NodeJSFile -> DefaultFile; BrowserFolder, NodeJSFolder, FileServer, FileServerModel -> DefaultFolder)', () => {
    expect(nesting.length).toBe(6);
    expect(nesting.map(({ r }) => `${r.source} -> ${r.target}`).sort()).toEqual(nesting.map(({ holder, r }) => `${holder} -> ${r.target}`).sort());
  });

  it('nesting is a NON-FIELD kind (EndKinds, by kind): never an end, so the reference gates count it as a line', () => {
    expect(EndKinds.isEnd('nesting')).toBe(false);
  });

  it('a nesting end is unnamed with implicit multiplicity 1; its source is the class that holds it', () => {
    for (const { holder, r } of nesting) expect([r.name, r.multiplicity, r.source], `${holder} nesting`).toEqual(['', '1', holder]);
  });

  it('name rule, FIELD half: every relationship of a field kind (EndKinds.isEnd) carries a name', () => {
    const unnamed = owned.filter(({ r }) => EndKinds.isEnd(r.kind) && r.name === '').map(({ holder, r }) => `${holder}.${r.kind} -> ${r.target}`);
    expect(unnamed).toEqual([]);
  });

  it('no nameless containedBy is left: the former role-less ends ARE nesting now', () => {
    expect(owned.filter(({ r }) => r.kind === 'containedBy' && r.name === '').map(({ holder }) => holder)).toEqual([]);
  });

  it('renders: PlantUML "Owner +-[norank]- Nested" (rule 5: drawn, never a rank), Mermaid "Owner .. Nested : nested"; TS / ES2020 / OOSH emit NOTHING (same source with or without the end)', () => {
    for (const { holder, r } of nesting) {
      const fresh = (): M1Catalog => new M1Catalog().init();
      const withEnd = fresh();
      const without = fresh();
      const stripped = without.classNamed(holder);
      stripped.relationships = stripped.relationships.filter((x) => x.kind !== 'nesting');
      // classNamed() hands out a fresh copy each call: keep the stripped holder, never re-read it
      const puml = new M2PlantUmlClass().init().graphSource('t', [withEnd.classNamed(holder), withEnd.classNamed(r.target)], []);
      expect(puml, holder).toContain(`${r.target} +-[norank]- ${holder}`);
      expect(new M2PlantUmlClass().init().graphSource('t', [stripped, without.classNamed(r.target)], []), holder).not.toContain('+-[norank]-');
      const mmd = new M2MermaidClass().init().create(withEnd.classNamed(holder)).toSource();
      expect(mmd, holder).toContain(`  ${r.target} .. ${holder} : nested`);
      expect(new M2MermaidClass().init().create(stripped).toSource(), holder).not.toContain(': nested');
      for (const language of [new M2TypescriptClass().init(), new M2ES2020Class().init(), new M2OoshClass().init()]) {
        expect(language.create(stripped).toSource(), `${holder} ${language.constructor.name}`).toBe(language.create(withEnd.classNamed(holder)).toSource());
      }
    }
  });
});
