import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import type { Node } from 'typescript/unstable/ast';
import { isCallExpression, isIdentifier, isMethodDeclaration, isPropertyAccessExpression } from 'typescript/unstable/ast';
import { API } from 'typescript/unstable/sync';
import type { Checker } from 'typescript/unstable/sync';
import { describe, expect, it } from 'vitest';
import { ClassModel } from '../src/ClassModel.js';
import { M1Catalog } from '../src/MOF/M1/M1Catalog.js';
import { Mof } from '../src/Mof.js';
import { UcpComponent } from '../src/UcpComponent.js';
import { Web4MDA } from '../src/Web4MDA.js';

/**
 * Where `Mof.register` is CALLED — resolved by the TypeScript CHECKER, never by spelling (oopTester inc-3 gate: a
 * spelling scan stays GREEN on `Mof['register'](this)`, `Mof.register.call(…)`, an alias `r = Mof.register; r(this)`,
 * a regex literal before the call …). A call is a site when the checker's type of its callee — or of `x` in
 * `x.call/apply/bind(…)` — is the function type DECLARED by `Mof.register` (identity of the declaration's symbol).
 * Strings, comments and modelled body strings are not calls by construction: the AST has no call there.
 */
class OneEntryPoint {
  constructor() {}
  init(): this {
    return this;
  }
  /** Every call site of `Mof.register` in `files` (all type-checked as ONE program), with the enclosing method name. */
  callSites(files: string[]): Array<{ file: string; method: string }> {
    const dir = mkdtempSync(`${tmpdir()}/web4mda-ac8-project-`);
    const config = `${dir}/tsconfig.json`;
    const absolute = files.map((f) => (f.startsWith('/') ? f : `${process.cwd()}/${f}`));
    writeFileSync(config, JSON.stringify({ extends: `${process.cwd()}/tsconfig.json`, compilerOptions: { rootDir: '/', noEmit: true }, include: absolute }));
    const api = new API({ cwd: process.cwd() });
    try {
      const project = api.updateSnapshot({ openProject: config }).getProject(config);
      if (project === undefined) throw new Error(`AC8: no project for ${config}`);
      const { program, checker } = project;
      const mof = program.getSourceFile(`${process.cwd()}/src/Mof.ts`);
      if (mof === undefined) throw new Error('AC8: src/Mof.ts is not in the program — the declaration cannot be resolved');
      const register = this.declared(mof, checker);
      if (register === undefined) throw new Error('AC8: no Mof.register declaration found');
      const out: Array<{ file: string; method: string }> = [];
      for (const file of absolute) {
        const source = program.getSourceFile(file);
        if (source !== undefined) this.visit(source, '', checker, register, file.replace(`${process.cwd()}/`, ''), out);
      }
      return out;
    } finally {
      api.close();
      rmSync(dir, { recursive: true, force: true });
    }
  }
  /** The symbol id of the `register` method declared in src/Mof.ts. */
  private declared(node: Node, checker: Checker): number | undefined {
    if (isMethodDeclaration(node) && isIdentifier(node.name) && node.name.text === 'register') return checker.getSymbolAtLocation(node.name)?.id;
    return node.forEachChild((c) => this.declared(c, checker));
  }
  private visit(node: Node, method: string, checker: Checker, register: number, file: string, out: Array<{ file: string; method: string }>): void {
    const inside = isMethodDeclaration(node) && isIdentifier(node.name) ? node.name.text : method;
    if (isCallExpression(node)) {
      const callees = [node.expression];
      if (isPropertyAccessExpression(node.expression) && ['call', 'apply', 'bind'].includes(node.expression.name.text)) callees.push(node.expression.expression);
      if (callees.some((c) => this.isRegister(c, checker, register))) out.push({ file, method: inside });
    }
    node.forEachChild((c) => {
      this.visit(c, inside, checker, register, file, out);
      return undefined;
    });
  }
  private isRegister(callee: Node, checker: Checker, register: number): boolean {
    const type = checker.getTypeAtLocation(callee);
    if (type === undefined) return false;
    return (checker.getNonNullableType(type) ?? type).getSymbol()?.id === register; // `f?.(this)` over `T | undefined` too
  }
  /** Is the file's single `static start(` the method holding its one site? (the method NAME comes from the checker scan) */
  hasSingleStart(file: string): boolean {
    return [...readFileSync(file, 'utf8').matchAll(/^\s+static start\(/gm)].length === 1;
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
    expect(sites.map((site) => site.method), 'and that place is start()').toEqual(['start']);
    expect(rule.hasSingleStart('src/UcpUnit.ts'), 'the ONE static start()').toBe(true);
  });

  it('AC8 is failable: EVERY bypass spelling of a second registration path REDs — element access, .call, alias, regex-before, optional call — and a control does not', () => {
    const rule = new OneEntryPoint().init();
    const scratch = mkdtempSync(`${tmpdir()}/web4mda-ac8-`);
    const src = `${process.cwd()}/src`;
    try {
      const seeds: Record<string, string> = {
        element: "Mof['register'](this);",
        call: 'Mof.register.call(Mof, this);',
        alias: 'const r = Mof.register;\n    r(this);',
        regexBefore: "const re = /x'/;\n    Mof.register(this);\n    void re;",
        optional: 'const f = [Mof.register][0];\n    f?.(this);',
      };
      const files: string[] = [];
      for (const [name, body] of Object.entries(seeds)) {
        const file = `${scratch}/${name}.ts`;
        writeFileSync(file, `import { Mof } from '${src}/Mof.js';\nimport { UcpComponent } from '${src}/UcpComponent.js';\nexport class Seed_${name} extends UcpComponent {\n  static boot${name}(): void {\n    ${body}\n  }\n}\n`);
        files.push(file);
      }
      const control = `${scratch}/control.ts`; // a modelled body STRING and a sibling primitive: not a registration
      writeFileSync(control, `import { Mof } from '${src}/Mof.js';\nimport { UcpComponent } from '${src}/UcpComponent.js';\nexport class Control extends UcpComponent {\n  static quiet(): void {\n    const body = 'Mof.register(this);';\n    void body;\n    Mof.of(this);\n  }\n}\n`);
      const sites = rule.callSites([...new Sources().init('src').files, ...files, control]);
      const seeded = sites.filter((site) => site.file.startsWith(scratch)).map((site) => site.method).sort();
      expect(seeded, 'each seed is a site, named by its METHOD').toEqual(Object.keys(seeds).map((n) => `boot${n}`).sort());
      expect(sites.filter((site) => site.file === 'src/UcpUnit.ts')).toHaveLength(1); // the real one is still seen
      expect(sites.some((site) => site.file === control), 'the control is not a site').toBe(false);
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
  }, 60000);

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
