import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ClassModel } from '../src/ClassModel.js';
import { M1Catalog } from '../src/MOF/M1/M1Catalog.js';
import { Mof } from '../src/Mof.js';
import { UcpComponent } from '../src/UcpComponent.js';
import { Web4MDA } from '../src/Web4MDA.js';

/** Where the MOF initialisation primitives are CALLED — string literals stripped, so a modelled body is not a call. */
class OneEntryPoint {
  constructor() {}
  init(): this {
    return this;
  }
  /** Every real `Mof.register(...)` call site, with the enclosing method name. */
  callSites(files: string[]): Array<{ file: string; method: string }> {
    const out: Array<{ file: string; method: string }> = [];
    for (const file of files) {
      // ONE left-to-right tokenizer per line: each string ('…', "…", `…`) and each // comment is consumed WHOLE, so a
      // "''" literal can never shift the pairing of the next '…' (the whole-file /'[^']*'/ pass did exactly that once the
      // M1/M2 entries added "''" defaults: it exposed UcpUnit's modelled body string 'Mof.register(this);' as a call).
      const lines = readFileSync(file, 'utf8')
        .split('\n')
        .map((l) => l.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\/\/.*$/g, (t) => (t.startsWith('//') ? '' : `${t[0]}${t[0]}`)));
      let method = '';
      for (const line of lines) {
        const declared = /^\s+(?:static |override |async |private |protected )*(\w+)\(/.exec(line);
        if (declared !== null) method = declared[1] ?? '';
        if (/Mof\.register\(/.test(line)) out.push({ file: file.replace(`${process.cwd()}/`, ''), method });
      }
    }
    return out;
  }
  /** Is the single registration call inside the file's single `static start(`? */
  insideSingleStart(file: string): boolean {
    const source = readFileSync(file, 'utf8');
    const starts = [...source.matchAll(/^\s+static start\(/gm)];
    const first = starts[0];
    if (starts.length !== 1 || first === undefined) return false;
    const body = source.slice(first.index ?? 0);
    const end = body.indexOf('\n  }');
    return body.slice(0, end).includes('Mof.register(this);');
  }
}

/** The TypeScript sources of a directory, recursively — the population every derivation runs over. */
class Sources {
  private found: string[] = [];
  constructor() {}
  init(dir: string): this {
    this.found = [];
    this.walk(dir);
    return this;
  }
  get files(): string[] {
    return this.found;
  }
  private walk(dir: string): void {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = `${dir}/${entry.name}`;
      if (entry.isDirectory()) this.walk(path);
      else if (entry.name.endsWith('.ts')) this.found.push(path);
    }
  }
}

/** Every catalogued class, LOADED — derived from the catalog, never a hand list (AC7). */
class Loaded {
  private classes: ClassModel[] = [];
  private byName: Map<string, unknown> = new Map();
  constructor() {}
  async init(): Promise<this> {
    const catalog = new M1Catalog().init();
    this.classes = catalog.classes();
    for (const c of this.classes) {
      const url = pathToFileURL(`${process.cwd()}/src/${c.sourceUnit}.ts`).href;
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
    // an ABSTRACT class is constructible at runtime (TS erases `abstract`), so abstractness is read as DECLARED data
    return this.classes.filter((c) => !c.isAbstract && this.instance(c.name) !== undefined).map((c) => c.name);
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
      if (model.isAbstract) continue; // DECLARED abstract (TS erases the keyword, so the runtime would still construct it)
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

  it('AC8 — ONE entry point proved BEHAVIOURALLY: the initialisation primitives have exactly one call site in all of src/, whatever it is named', () => {
    const rule = new OneEntryPoint().init();
    const sites = rule.callSites(new Sources().init('src').files);
    // DERIVED, not a denylist: every `Mof.register(...)` in the whole tree, with string literals stripped so a
    // catalogued body-string of UcpUnit.start() is not miscounted. A second init path named ANYTHING lands here.
    expect(sites.map((site) => site.file)).toEqual(['src/UcpUnit.ts']);
    expect(sites, 'registration happens in exactly one place').toHaveLength(1);
    expect(rule.insideSingleStart('src/UcpUnit.ts'), 'and that place is the ONE static start()').toBe(true);
  });

  it('AC8 is failable: an arbitrarily-named second initialisation path REDs — what no denylist of names could catch', () => {
    const rule = new OneEntryPoint().init();
    const scratch = mkdtempSync(`${tmpdir()}/web4mda-ac8-`);
    try {
      // the exact hole oopTester measured: a real second path, named nothing we would have guessed
      writeFileSync(`${scratch}/Sneaky.ts`, 'export class Sneaky extends UcpComponent {\n  static boot(): void {\n    Mof.of(this);\n    Mof.register(this);\n  }\n}\n');
      const sites = rule.callSites([...new Sources().init('src').files, `${scratch}/Sneaky.ts`]);
      expect(sites).toHaveLength(2);
      expect(sites.map((site) => site.file)).not.toEqual(['src/UcpUnit.ts']);
      expect(sites.some((site) => site.method === 'boot'), 'the arm must name the offending METHOD, not merely count').toBe(true);
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
  });

  it('AC8 at RUNTIME: a class is NOT registered until its start() runs — start() IS the initialisation path, by behaviour', () => {
    class LateBloomer extends UcpComponent {
      constructor() {
        super();
      }
    }
    expect(Mof.loadedClass('LateBloomer'), 'not registered before start()').toBeUndefined();
    LateBloomer.start([], '');
    expect(Mof.loadedClass('LateBloomer'), 'registered by start(), and by nothing else').toBe(LateBloomer);
    expect(new LateBloomer().type, 'still no model: registration is not attachment').toBeUndefined();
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
      const source = readFileSync(`src/${new M1Catalog().init().classes().find((k) => k.name === name)?.sourceUnit ?? name}.ts`, 'utf8');
      expect(source.trimEnd().endsWith(`${name}.start();`), `${name}.ts must end with its process constructor (bootstrap.md rule 6)`).toBe(true);
    }
    expect(loaded.components.sort()).toEqual(loaded.modelledComponents.sort());
  });
});
