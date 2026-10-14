import { beforeAll, describe, expect, it } from 'vitest';
import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { M1Catalog } from '../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from '../../../../M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
import { M2ES2020Class } from '../../../M2ES2020Class/latest/src/ts/EAM/layer2/M2ES2020Class.js';
import { M2OoshClass } from '../../../M2OoshClass/latest/src/ts/EAM/layer2/M2OoshClass.js';
import { M2TypescriptClass } from '../../../M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';

/**
 * oopPO ruling 3 (R4 STATE (C)): a target whose output EXECUTES carries STATE; a MODEL VIEW drops it — DERIVED from the
 * target's own `isExecutable`, never a list. Emission is measured by DIFFERENCE, language-agnostically: the same class
 * rendered without its states — any difference is emitted state. (A name match is the wrong instrument: a view renders
 * method bodies that MENTION a state's name — measured 52/52 name hits in pure Thinglish with 0 state declarations.)
 */
class StateEmission {
  private catalog = new M1Catalog();
  private layout: M1Layout | undefined = undefined;
  constructor() {}
  init(catalog: M1Catalog): this {
    this.catalog = catalog;
    this.layout = M1Layout.pathsOnly(catalog); // in memory, no writes (as M1Catalog.preflight)
    return this;
  }
  /** Every catalogued class that carries a state (the corpus). */
  get stateful(): ClassModel[] {
    return this.catalog.classes().filter((c) => c.states.length > 0);
  }
  /** The TARGETS, derived from the catalog: every concrete class whose superclass chain reaches M2ES2020Class. */
  get targets(): string[] {
    const byName = new Map(this.catalog.classes().map((c) => [c.name, c]));
    const reaches = (name: string): boolean => {
      for (let c = byName.get(name); c !== undefined; c = byName.get(c.superclass.replace(/<.*>$/, ''))) if (c.name === 'M2ES2020Class') return true;
      return false;
    };
    return this.catalog.classes().filter((c) => !c.isAbstract && reaches(c.name)).map((c) => c.name);
  }
  async language(name: string): Promise<M2ES2020Class> {
    const specifier = `../../../${name}/latest/src/ts/EAM/layer2/${name}.js`;
    const ctor = ((await import(/* @vite-ignore */ specifier)) as Record<string, new () => M2ES2020Class>)[name];
    if (ctor === undefined) throw new Error(`${name} not exported`);
    return new ctor().init();
  }
  /** How many stateful classes the language renders DIFFERENTLY once their states are removed. */
  carrying(language: M2ES2020Class): number {
    if (this.layout === undefined) throw new Error('StateEmission: init(catalog) first');
    language.within(this.layout);
    return this.stateful.filter((c) => language.create(c).toSource() !== language.create(new ClassModel().init({ ...c.toJSON(), states: [] })).toSource()).length;
  }
}

describe('M2AbstractState — ruling 3: STATE emission is DERIVED per target from its own isExecutable', () => {
  const emission = new StateEmission();
  beforeAll(async () => {
    await M1Catalog.load();
    emission.init(new M1Catalog().init());
  });

  it('every derived target carries the states of EVERY stateful class iff it isExecutable — executing targets all, model views none', async () => {
    const corpus = emission.stateful.length;
    expect(corpus).toBeGreaterThan(0); // guard: never vacuous
    const targets = emission.targets;
    expect(targets).toContain('M2ES2020Class');
    const verdicts = [];
    for (const name of targets) {
      const language = await emission.language(name);
      verdicts.push({ name, isExecutable: language.isExecutable, carrying: emission.carrying(language) });
    }
    for (const v of verdicts) expect(v.carrying, `${v.name} (isExecutable ${v.isExecutable})`).toBe(v.isExecutable ? corpus : 0);
    expect(verdicts.some((v) => v.isExecutable)).toBe(true); // both kinds are exercised
    expect(verdicts.some((v) => !v.isExecutable)).toBe(true);
  });

  it('is failable: the PROPERTY decides, not the renderer — flipping isExecutable on an executing target (TypeScript, OOSH) drops every state', () => {
    class SilentTypescript extends M2TypescriptClass {
      constructor() {
        super();
      }
      override get isExecutable(): boolean {
        return false; // the seed
      }
    }
    class SilentOosh extends M2OoshClass {
      constructor() {
        super();
      }
      override get isExecutable(): boolean {
        return false; // the seed
      }
    }
    const corpus = emission.stateful.length;
    expect(emission.carrying(new M2TypescriptClass().init())).toBe(corpus);
    expect(emission.carrying(new SilentTypescript().init())).toBe(0);
    expect(emission.carrying(new M2OoshClass().init())).toBe(corpus);
    expect(emission.carrying(new SilentOosh().init())).toBe(0);
  });
});
