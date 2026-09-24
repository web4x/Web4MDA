import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ClassModel } from '../src/ClassModel.js';
import { M1Catalog } from '../src/MOF/M1/M1Catalog.js';
import { Mof } from '../src/Mof.js';
import { UcpComponent } from '../src/UcpComponent.js';
import { Web4MDA } from '../src/Web4MDA.js';

/** Every catalogued class, LOADED — derived from the catalog, never a hand list (AC7). */
class Loaded {
  private classes: ClassModel[] = [];
  private byName: Map<string, unknown> = new Map();
  constructor() {}
  async init(): Promise<this> {
    const catalog = new M1Catalog().init();
    this.classes = catalog.classes();
    for (const c of this.classes) {
      const url = pathToFileURL(`${process.cwd()}/src/${c.name}.ts`).href;
      const module = (await import(/* @vite-ignore */ url)) as Record<string, unknown>;
      this.byName.set(c.name, module[c.name]);
    }
    catalog.attach();
    return this;
  }
  get models(): ClassModel[] {
    return this.classes;
  }
  ctor(name: string): unknown {
    return this.byName.get(name);
  }
  /**
   * An instance of a catalogued class that CARRIES the accessor — i.e. a UcpComponent descendant. Interfaces and
   * model classes are not components and have no `type()`, so they are not in AC7's scope; membership is DERIVED
   * from the loaded prototype chain, never from a hand list.
   */
  instance(name: string): UcpComponent | undefined {
    const ctor = this.byName.get(name) as (new () => UcpComponent) | undefined;
    if (ctor === undefined || !(ctor.prototype instanceof UcpComponent)) return undefined;
    try {
      return new ctor();
    } catch {
      return undefined;
    }
  }

  /** The catalogued classes that are components — AC7's scope, derived from the RUNTIME prototype chain. */
  get components(): string[] {
    return this.classes.filter((c) => this.instance(c.name) !== undefined).map((c) => c.name);
  }

  /** The same set derived INDEPENDENTLY from the MODEL side: a concrete class whose superclass chain reaches UcpComponent. */
  get modelledComponents(): string[] {
    const reaches = (name: string, depth = 0): boolean => {
      const m = this.classes.find((c) => c.name === name);
      if (m === undefined || depth > 20) return false;
      const sup = m.superclass.replace(/<.*>$/, '');
      return sup === 'UcpComponent' || reaches(sup, depth + 1);
    };
    return this.classes.filter((c) => !c.isAbstract && !c.isInterface && reaches(c.name)).map((c) => c.name);
  }
}

describe('AC7 — every class holds a reference to its OWN ClassModel, reached through the UcpComponent.type() getter', () => {
  it('after load and start, EVERY catalogued class answers type() with its own model — name AND uuid, asserted over the catalog', async () => {
    const loaded = await new Loaded().init();
    const checked: string[] = [];
    for (const model of loaded.models) {
      const instance = loaded.instance(model.name);
      if (instance === undefined) continue; // abstract or interface: no instance to ask
      expect(instance.type, model.name).toBeDefined();
      expect(instance.type?.name, model.name).toBe(model.name);
      expect(instance.type?.uuid, model.name).toBe(model.uuid);
      checked.push(model.name);
    }
    // NOT a threshold and NOT a hand list: the runtime-derived set must equal the MODEL-derived set — two
    // independent derivations agreeing, so a class that stops being wired shows up on one side and reds here.
    expect(checked.sort()).toEqual(loaded.modelledComponents.sort());
    expect(checked.length, 'the derivation must reach real classes, never pass vacuously').toBeGreaterThan(0);
  });

  it('the accessor consults NOTHING: type() reads the attached model, and the catalog is not imported by UcpComponent', () => {
    const source = readFileSync('src/UcpComponent.ts', 'utf8');
    expect(source).not.toMatch(/M1Catalog|readFileSync|import\(/);
    expect(source).toContain('get type(): ClassModel | undefined {');
    expect(source).toContain('return Mof.of(this.constructor).classModel;');
  });

  it('AC8 — start() stays ONE method: type-init plus registration plus the entry guard, no second initialisation path', () => {
    const source = readFileSync('src/UcpUnit.ts', 'utf8');
    expect([...source.matchAll(/^\s+static start\(/gm)]).toHaveLength(1);
    expect(source).toContain('Mof.of(this);');
    expect(source).toContain('Mof.register(this);');
    expect(source).not.toMatch(/static (initialize|initType|setup)\(/);
  });

  it('is failable: a class whose model was never attached answers type() undefined, and the catalog REPORTS it', async () => {
    const loaded = await new Loaded().init();
    class Unwired extends UcpComponent {
      constructor() {
        super();
      }
    }
    expect(new Unwired().type, 'a class the catalog never named cannot answer a model').toBeUndefined();
    expect(Mof.loadedClass('Unwired')).toBeUndefined();
    const catalog = new M1Catalog().init();
    const seeded = catalog.classes()[0];
    if (seeded !== undefined) expect(Mof.attach('NotALoadedClass', seeded), 'attaching to an unloaded name must REPORT false, never pretend').toBe(false);
    expect(loaded.ctor('Web4MDA')).toBe(Web4MDA);
  });

  it('the attachment is complete for every COMPONENT once its code is loaded; and rule 6 holds: every component file ends with X.start();', async () => {
    const loaded = await new Loaded().init();
    const unattached = new M1Catalog().init().attach();
    expect(loaded.components.filter((n) => unattached.includes(n)), 'a loaded component must always receive its model').toEqual([]);
    for (const name of loaded.components) {
      const source = readFileSync(`src/${name}.ts`, 'utf8');
      expect(source.trimEnd().endsWith(`${name}.start();`), `${name}.ts must end with its process constructor (bootstrap.md rule 6)`).toBe(true);
    }
    expect(loaded.components.sort()).toEqual(loaded.modelledComponents.sort());
  });
});
