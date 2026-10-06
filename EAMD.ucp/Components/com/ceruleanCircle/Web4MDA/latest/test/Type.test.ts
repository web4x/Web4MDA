import { resolve } from 'node:path';
import { readFileSync, readdirSync, rmSync, writeFileSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import type { Node } from 'typescript/unstable/ast';
import type { CallExpression, ElementAccessExpression } from 'typescript/unstable/ast';
import { SyntaxKind, isCallExpression, isElementAccessExpression, isIdentifier, isMethodDeclaration, isNewExpression, isNoSubstitutionTemplateLiteral, isPropertyAccessExpression, isStringLiteral, isTypeReferenceNode } from 'typescript/unstable/ast';
import { API, SignatureKind, TypeFlags } from 'typescript/unstable/sync';
import type { Checker, Program, Type } from 'typescript/unstable/sync';
import { describe, expect, it } from 'vitest';
import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { Mof } from '../src/ts/EAM/layer2/Mof.js';
import { UcpComponent } from '../src/ts/EAM/layer2/UcpComponent.js';
import { Web4MDA } from '../src/ts/EAM/layer2/Web4MDA.js';
import { Source } from './Source.js';
import { Scratch } from './Scratch.js';

/** ONE type-checked program over a list of files (the TS7 checker, `typescript/unstable/sync`): opened, used, closed. */
class CheckedProgram {
  constructor() {}
  init(): this {
    return this;
  }
  /** Type-check `files` (+ `extra` source texts, written beside them) as one program and hand `use` its program + checker. */
  with<T>(files: string[], extra: Record<string, string>, use: (program: Program, checker: Checker, absolute: string[], dir: string) => T): T {
    const dir = new Scratch().at(import.meta.url).fixture('web4mda-checked');
    const config = `${dir}/tsconfig.json`;
    const absolute = files.map((f) => (f.startsWith('/') ? f : `${process.cwd()}/${f}`));
    for (const [name, text] of Object.entries(extra)) writeFileSync(`${dir}/${name}`, text);
    writeFileSync(config, JSON.stringify({ extends: `${process.cwd()}/tsconfig.json`, compilerOptions: { rootDir: '/', noEmit: true, typeRoots: [`${process.cwd()}/node_modules/@types`] }, include: [...absolute, ...Object.keys(extra).map((n) => `${dir}/${n}`)], exclude: [] })); // EXACTLY the listed files: the base exclude (…/test/**) would silently drop seeds that live in the in-repo scratch root
    const api = new API({ cwd: process.cwd() });
    try {
      const project = api.updateSnapshot({ openProject: config }).getProject(config);
      if (project === undefined) throw new Error(`no project for ${config}`);
      return use(project.program, project.checker, absolute, dir);
    } finally {
      api.close();
      rmSync(dir, { recursive: true, force: true });
    }
  }
  /** Every node of a file with the name of its enclosing method ('' at module level), depth first. */
  nodes(root: Node): Array<{ node: Node; method: string }> {
    const out: Array<{ node: Node; method: string }> = [];
    this.walk(root, '', out);
    return out;
  }
  private walk(node: Node, method: string, out: Array<{ node: Node; method: string }>): void {
    const inside = isMethodDeclaration(node) && isIdentifier(node.name) ? node.name.text : method;
    out.push({ node, method: inside });
    node.forEachChild((c) => {
      this.walk(c, inside, out);
      return undefined;
    });
  }
}

/**
 * Where `Mof.register` is REFERENCED — resolved by the TypeScript CHECKER, never by spelling. Round 1 (956abc8) looked
 * only at CALLEES; oopTester's round 2 found the escape class "the function passed as a VALUE is never a callee"
 * (`Reflect.apply(Mof.register, …)`, `Function.prototype.call.call(Mof.register, …)`, `[this].forEach(Mof.register)`).
 * So: ANY identifier / element access whose symbol IS the `register` declaration, or whose VALUE TYPE is that method's
 * function type (an alias, a destructured binding, a holder field, `T | undefined`), is a site — wherever it stands.
 * The declaration's own name is not a reference. Strings/comments/modelled bodies are not nodes that resolve.
 */
class OneEntryPoint {
  constructor() {}
  init(): this {
    return this;
  }
  /** Every (file, method) that references `Mof.register` in `files` — deduplicated, in scan order. */
  callSites(files: string[]): Array<{ file: string; method: string }> {
    return new CheckedProgram().init().with(files, {}, (program, checker, absolute) => {
      const mofFile = `${process.cwd()}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Mof.ts`;
      const mof = program.getSourceFile(mofFile);
      if (mof === undefined) throw new Error('AC8: src/Mof.ts is not in the program — the declaration cannot be resolved');
      const name = new CheckedProgram().init().nodes(mof).map((n) => n.node).find((n) => isIdentifier(n) && n.text === 'register' && isMethodDeclaration(n.parent));
      const register = name === undefined ? undefined : checker.getSymbolAtLocation(name)?.id;
      if (name === undefined || register === undefined) throw new Error('AC8: no Mof.register declaration found');
      const out: Array<{ file: string; method: string }> = [];
      for (const file of absolute) {
        const source = program.getSourceFile(file);
        if (source === undefined) continue;
        const candidates = new CheckedProgram()
          .init()
          .nodes(source)
          .filter((n) => (isIdentifier(n.node) || isElementAccessExpression(n.node)) && !(file === mofFile && n.node.pos === name.pos));
        const symbols = checker.getSymbolAtLocation(candidates.map((c) => c.node));
        const types = checker.getTypeAtLocation(candidates.map((c) => c.node));
        candidates.forEach((c, i) => {
          if (!(symbols[i]?.id === register || this.hasRegisterType(types[i], checker, register))) return;
          const site = { file: file.replace(`${process.cwd()}/`, ''), method: c.method };
          if (!out.some((o) => o.file === site.file && o.method === site.method)) out.push(site);
        });
      }
      return out;
    });
  }
  private hasRegisterType(type: Type | undefined, checker: Checker, register: number): boolean {
    if (type === undefined) return false;
    const own = type.getSymbol();
    if (own !== undefined) return own.id === register;
    return checker.getNonNullableType(type)?.getSymbol()?.id === register; // `T | undefined` (f?.()) has no symbol of its own
  }
  /** Is there exactly ONE `static start(` in the file? (the site's METHOD name comes from the checker scan) */
  hasSingleStart(file: string): boolean {
    return [...readFileSync(file, 'utf8').matchAll(/^\s+static start\(/gm)].length === 1;
  }
}

/**
 * NO DYNAMIC CODE in src — ALLOWLISTS, not a name denylist (oopPO ruling, AC8 round 3; a denylist is green by omission).
 * Everything is resolved by the checker against the GLOBAL symbols/types themselves (taken from a probe file in the same
 * program, never by name):
 *  - `eval`: any reference is a violation. `Function` (the value): only `Function.prototype` (not `.constructor`) or a type.
 *  - `import()`: ALLOWED only with a STATICALLY KNOWN specifier — a string-literal type or a template-literal type whose
 *    head is `./` or `../`; the known text must be relative, `node:`, or a bare package name: never another URL scheme
 *    (`data:`, `http:`, `file:`, `blob:`) and never a plain `string`.
 *  - timers (`setTimeout`/`setInterval`): ALLOWED only as the callee of a call whose first argument is checker-typed a
 *    FUNCTION (has a call signature); any other reference (a string argument, an alias) is a violation.
 *  - constructor reach: a call/new whose callee is a `.constructor` access (directly or via .call/.apply/.bind), whose
 *    callee is typed `Function`/`FunctionConstructor`, or `Reflect.construct/apply` handed such a thing.
 *  - computed-key access on `globalThis` (and `window` / `self`, unresolved outside a DOM lib) — the ev+al shape.
 * RESIDUAL (declared, spec/mof-self.md): a `.constructor` or any-typed function laundered through a variable before
 * being called. The RUNTIME BACKSTOP covers it on the executed surface: the plain-node MOF gate runs with
 * --disallow-code-generation-from-strings, so string-to-code throws whatever the spelling.
 */
class NoDynamicCode {
  constructor() {}
  init(): this {
    return this;
  }
  violations(files: string[]): Array<{ file: string; method: string; name: string }> {
    const probe = [
      'export const probeEval = eval;',
      'export const probeFunction = Function;',
      'export const probeGlobal = globalThis;',
      'export const probeTimeout = setTimeout;',
      'export const probeInterval = setInterval;',
      'export const probeFnType: Function = () => 0;',
      'export const probeConstruct = Reflect.construct;',
      'export const probeApply = Reflect.apply;',
      '',
    ].join('\n');
    return new CheckedProgram().init().with(files, { 'Probe.ts': probe }, (program, checker, absolute, dir) => {
      const probeFile = program.getSourceFile(`${dir}/Probe.ts`);
      if (probeFile === undefined) throw new Error('NoDynamicCode: probe not in the program');
      const all = new CheckedProgram().init().nodes(probeFile).map((n) => n.node);
      const named = (text: string): Node => {
        const found = all.find((n) => isIdentifier(n) && n.text === text);
        if (found === undefined) throw new Error(`NoDynamicCode: probe has no '${text}'`);
        return found;
      };
      const sym = (text: string): number => {
        const id = checker.getSymbolAtLocation(named(text))?.id;
        if (id === undefined) throw new Error(`NoDynamicCode: global '${text}' did not resolve`);
        return id;
      };
      const typeSym = (text: string): number => {
        const t = checker.getTypeAtLocation(named(text));
        const id = t?.getSymbol()?.id;
        if (id === undefined) throw new Error(`NoDynamicCode: the type of '${text}' did not resolve`);
        return id;
      };
      const g = {
        eval: sym('eval'),
        Function: sym('Function'),
        globalThis: sym('globalThis'),
        timers: [sym('setTimeout'), sym('setInterval')],
        reflect: [sym('construct'), sym('apply')],
        functionTypes: [typeSym('Function'), typeSym('probeFnType')], // FunctionConstructor, the Function interface
      };
      const out: Array<{ file: string; method: string; name: string }> = [];
      for (const file of absolute) {
        const source = program.getSourceFile(file);
        if (source === undefined) continue;
        const rel = file.replace(`${process.cwd()}/`, '');
        const nodes = new CheckedProgram().init().nodes(source);
        const hit = (method: string, name: string): void => {
          out.push({ file: rel, method, name });
        };
        const ids = nodes.filter((n) => isIdentifier(n.node));
        const idSymbols = checker.getSymbolAtLocation(ids.map((n) => n.node));
        ids.forEach((n, i) => {
          const id = idSymbols[i]?.id;
          if (id === g.eval) hit(n.method, 'eval');
          if (id === g.Function && !this.isPrototypeWalk(n.node) && !isTypeReferenceNode(n.node.parent)) hit(n.method, 'Function');
          if (id !== undefined && g.timers.includes(id) && !this.isTimerWithFunction(n.node, checker)) hit(n.method, 'timer');
        });
        const calls = nodes.filter((n) => isCallExpression(n.node) || isNewExpression(n.node));
        for (const n of calls) {
          const call = n.node as CallExpression;
          if (call.expression.kind === SyntaxKind.ImportKeyword) {
            if (!this.isKnownSpecifier(call.arguments[0], checker)) hit(n.method, 'import');
            continue;
          }
          if (this.reachesConstructor(this.unwrap(call.expression))) hit(n.method, 'constructor-call');
          if (this.isFunctionTyped(call.expression, checker, g.functionTypes)) hit(n.method, 'Function-typed call');
          const callee = isPropertyAccessExpression(call.expression) ? checker.getSymbolAtLocation(call.expression.name)?.id : undefined;
          const first = call.arguments?.[0];
          if (callee !== undefined && g.reflect.includes(callee) && first !== undefined && (this.reachesConstructor(first) || this.isFunctionTyped(first, checker, g.functionTypes))) hit(n.method, 'Reflect-constructor');
        }
        for (const n of nodes.filter((x) => isElementAccessExpression(x.node))) {
          const target = this.unwrap((n.node as ElementAccessExpression).expression); // (globalThis as X)['ev' + 'al'] too
          const onGlobal =
            checker.getSymbolAtLocation(target)?.id === g.globalThis ||
            checker.getTypeAtLocation(target)?.getSymbol()?.id === g.globalThis || // an alias: const g = globalThis
            (isIdentifier(target) && (target.text === 'window' || target.text === 'self'));
          if (onGlobal) hit(n.method, 'global computed access');
        }
      }
      return out;
    });
  }
  /** Strip the wrappers that do not change WHICH object is accessed: (…), `as`, `satisfies`, `!`, `<T>…`. */
  private unwrap(node: Node): Node {
    const wrappers = [SyntaxKind.ParenthesizedExpression, SyntaxKind.AsExpression, SyntaxKind.SatisfiesExpression, SyntaxKind.NonNullExpression, SyntaxKind.TypeAssertionExpression];
    return wrappers.includes(node.kind) ? this.unwrap((node as unknown as { expression: Node }).expression) : node;
  }
  /** `Function.prototype` read as a prototype-chain walk, never `.prototype.constructor`. */
  private isPrototypeWalk(node: Node): boolean {
    const up = node.parent;
    if (!isPropertyAccessExpression(up) || up.expression !== node || up.name.text !== 'prototype') return false;
    return !(isPropertyAccessExpression(up.parent) && up.parent.name.text === 'constructor');
  }
  /** A timer referenced ONLY as a callee whose first argument has a call signature (a function, never a string). */
  private isTimerWithFunction(node: Node, checker: Checker): boolean {
    const call = node.parent;
    if (!isCallExpression(call) || call.expression !== node) return false;
    const first = call.arguments[0];
    const type = first === undefined ? undefined : checker.getTypeAtLocation(this.unwrap(first)); // a cast must not launder a string into a function
    return type !== undefined && checker.getSignaturesOfType(type, SignatureKind.Call).length > 0;
  }
  /** A statically known import specifier: relative / node: / bare package — never another scheme, never a plain string. */
  private isKnownSpecifier(arg: Node | undefined, checker: Checker): boolean {
    if (arg === undefined) return false;
    const type = checker.getTypeAtLocation(this.unwrap(arg)); // the specifier's OWN type, not a cast's
    if (type === undefined) return false;
    if (type.flags & TypeFlags.StringLiteral) return this.isAllowedText(checker.typeToString(type).replace(/^"|"$/g, '')); // the literal's text, as the checker prints it
    if (type.flags & TypeFlags.TemplateLiteral) return /^`\.\.?\//.test(checker.typeToString(type)); // head is ./ or ../
    return false;
  }
  private isAllowedText(specifier: string): boolean {
    if (specifier.startsWith('./') || specifier.startsWith('../') || specifier.startsWith('node:')) return true;
    return /^(@[\w.-]+\/)?[\w.-]+(\/[\w.-]+)*$/.test(specifier); // a bare package name: no scheme, no leading slash
  }
  /** `x.constructor`, `x['constructor']`, or either reached through .call / .apply / .bind. */
  private reachesConstructor(wrapped: Node): boolean {
    const node = this.unwrap(wrapped);
    if (isPropertyAccessExpression(node) && ['call', 'apply', 'bind'].includes(node.name.text)) return this.reachesConstructor(node.expression);
    if (isPropertyAccessExpression(node)) return node.name.text === 'constructor';
    if (isElementAccessExpression(node)) return (isStringLiteral(node.argumentExpression) || isNoSubstitutionTemplateLiteral(node.argumentExpression)) && node.argumentExpression.text === 'constructor';
    return false;
  }
  private isFunctionTyped(node: Node, checker: Checker, functionTypes: number[]): boolean {
    const type = checker.getTypeAtLocation(node);
    const id = type === undefined ? undefined : (type.getSymbol() ?? checker.getNonNullableType(type)?.getSymbol())?.id;
    return id !== undefined && functionTypes.includes(id);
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
      if (entry.isDirectory() && !new M1Catalog().isScratch(path)) this.walk(path);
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
      const url = pathToFileURL(`${process.cwd()}/${new Source().init().of(c.name)}`).href;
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

/**
 * The HAZARD of UcpComponent depending on the catalog (oopPO fork ruling, plan d729ecd I4): RUNTIME coupling and browser
 * contamination — never the token. move() (Tron: persistence is IN the instance method) may name the catalog TYPE-ONLY.
 */
class CatalogCoupling {
  constructor() {}
  init(): this {
    return this;
  }
  violations(source: string): string[] {
    const out = [...source.matchAll(/^import (?!type )[^\n]*\bM1Catalog\b[^\n]*$/gm)].map((m) => `value import: ${m[0]}`);
    if (/\bimport\(/.test(source)) out.push('dynamic import(');
    if (/readFileSync/.test(source)) out.push('readFileSync');
    const body = /get type\(\): ClassModel \| undefined \{\n([\s\S]*?)\n  \}/.exec(source)?.[1]?.trim() ?? '';
    if (body !== 'return Mof.of(this.constructor).classModel;') out.push(`type() consults more than the attached model: ${body}`);
    return out;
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

  it('type() consults NOTHING but the attached model, and UcpComponent has NO RUNTIME coupling to the catalog — move() may name it type-only (oopPO fork ruling, I4)', () => {
    const held = new Source().init().of('UcpComponent');
    const source = readFileSync(held, 'utf8');
    expect(source).toContain('get type(): ClassModel | undefined {'); // (a) the accessor, exact
    expect(new CatalogCoupling().init().violations(source)).toEqual([]); // (a) its body is exactly the Mof read; (b) no value import / import( / readFileSync
    // (c) the REAL output: every JS target ERASES the type-only fact — no browser module ever loads the catalog through UcpComponent
    for (const [dir, file] of [['js', 'UcpComponent.js'], ['thinglish.js', 'UcpComponent.class.js']] as const) {
      const generated = readFileSync(held.replace('/src/ts/', `/src/${dir}/`).replace(/UcpComponent\.ts$/, file), 'utf8');
      expect(generated, dir).not.toMatch(/M1Catalog/);
    }
  });

  it('the coupling check is FAILABLE: a value import, a dynamic import, and catalog use inside type() are RED; a type-only import is GREEN', () => {
    const source = readFileSync(new Source().init().of('UcpComponent'), 'utf8');
    const check = new CatalogCoupling().init();
    expect(source).toMatch(/^import type \{ M1Catalog \}/m); // the GREEN case is REAL, not hypothetical
    expect(check.violations(source)).toEqual([]);
    const value = source.replace(/^import type \{ M1Catalog \}/m, 'import { M1Catalog }');
    expect(check.violations(value).join('\n')).toMatch(/value import/);
    const dynamic = source.replace('  async move(', "  async peek(): Promise<unknown> {\n    return import('../../../../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js');\n  }\n\n  async move(");
    expect(dynamic).not.toBe(source);
    expect(check.violations(dynamic).join('\n')).toMatch(/dynamic import/);
    const consulted = source.replace('    return Mof.of(this.constructor).classModel;', '    return Mof.of(this.constructor).classModel ?? new M1Catalog().init().classNamed(this.name);');
    expect(consulted).not.toBe(source);
    expect(check.violations(consulted).join('\n')).toMatch(/type\(\) consults more/);
  });

  it('AC8 — ONE entry point proved BEHAVIOURALLY: the initialisation primitives have exactly one call site in all of src/, whatever it is named', () => {
    const rule = new OneEntryPoint().init();
    const sites = rule.callSites(new Sources().init('EAMD.ucp/Components').files.filter((f) => !f.includes('/latest/test/')));
    // DERIVED, not a denylist: every `Mof.register(...)` in the whole tree, with string literals stripped so a
    // catalogued body-string of UcpUnit.start() is not miscounted. A second init path named ANYTHING lands here.
    expect(sites.map((site) => site.file)).toEqual(['EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/UcpUnit.ts']);
    expect(sites, 'registration happens in exactly one place').toHaveLength(1);
    expect(sites.map((site) => site.method), 'and that place is start()').toEqual(['start']);
    expect(rule.hasSingleStart(new Source().init().of('UcpUnit')), 'the ONE static start()').toBe(true);
  });

  it('AC8 is failable: ALL 19 register disguises RED — callee, value, alias and import shapes — each named by its method; a control is not a site', () => {
    const rule = new OneEntryPoint().init();
    const scratch = realpathSync(new Scratch().at(import.meta.url).fixture('web4mda-ac8')); // the TS program reports REAL paths (it resolves the .tmp alias)
    const js = (name: string): string => `${process.cwd()}/${new Source().init().of(name).replace(/\.ts$/, '.js')}`; // AC4: the source's mirrored layout path
    const header = `import { Mof } from '${js('Mof')}';\nimport { UcpComponent } from '${js('UcpComponent')}';\n`;
    try {
      const seeds: Record<string, [string, string]> = {
        element: [header, "Mof['register'](this);"],
        call: [header, 'Mof.register.call(Mof, this);'],
        apply: [header, 'Mof.register.apply(Mof, [this]);'],
        bind: [header, 'Mof.register.bind(Mof)(this);'],
        alias: [header, 'const r = Mof.register;\n    r(this);'],
        regexBefore: [header, "const re = /x'/;\n    Mof.register(this);\n    void re;"],
        optional: [header, 'const f = [Mof.register][0];\n    f?.(this);'],
        reflectApply: [header, 'Reflect.apply(Mof.register, Mof, [this]);'],
        callCall: [header, 'Function.prototype.call.call(Mof.register, Mof, this);'],
        forEach: [header, '[this].forEach(Mof.register);'],
        destructure: [header, 'const { register } = Mof;\n    register(this);'],
        constKey: [header, "const k = 'register' as const;\n    Mof[k](this);"],
        templateKey: [header, 'Mof[`register`](this);'],
        paren: [header, '(Mof.register)(this);'],
        comma: [header, '(0, Mof.register)(this);'],
        holder: [header, 'const o = { f: Mof.register };\n    o.f(this);'],
        callback: [header, 'setTimeout(Mof.register, 0, this);'],
        renamedImport: [`import { Mof as M } from '${js('Mof')}';\nimport { UcpComponent } from '${js('UcpComponent')}';\n`, 'M.register(this);'],
        namespaceImport: [`import * as NS from '${js('Mof')}';\nimport { UcpComponent } from '${js('UcpComponent')}';\n`, 'NS.Mof.register(this);'],
      };
      const files: string[] = [];
      for (const [name, [head, body]] of Object.entries(seeds)) {
        const file = `${scratch}/${name}.ts`;
        writeFileSync(file, `${head}export class Seed_${name} extends UcpComponent {\n  static boot${name}(): void {\n    ${body}\n  }\n}\n`);
        files.push(file);
      }
      const control = `${scratch}/control.ts`; // a modelled body STRING and a sibling primitive: not a reference to register
      writeFileSync(control, `${header}export class Control extends UcpComponent {\n  static quiet(): void {\n    const body = 'Mof.register(this);';\n    void body;\n    Mof.of(this);\n  }\n}\n`);
      const sites = rule.callSites([...new Sources().init('EAMD.ucp/Components').files.filter((f) => !f.includes('/latest/test/')), ...files, control]);
      const seeded = sites.filter((site) => resolve(site.file).startsWith(scratch)).map((site) => site.method).sort(); // sites name files cwd-RELATIVE; the scratch is absolute
      expect(seeded, 'each of the 19 seeds is a site, named by its METHOD').toEqual(Object.keys(seeds).map((n) => `boot${n}`).sort());
      expect(sites.filter((site) => site.file === new Source().init().of('UcpUnit'))).toEqual([{ file: new Source().init().of('UcpUnit'), method: 'start' }]); // the real one is still seen
      expect(sites.some((site) => site.file === control), 'the control is not a site').toBe(false);
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
  }, 120000);

  it('NO DYNAMIC CODE in src: no eval, no code built by Function — derived over every src file by the checker (they defeat any static proof)', () => {
    const files = new Sources().init('EAMD.ucp/Components').files.filter((f) => !f.includes('/latest/test/'));
    expect(files.length).toBeGreaterThan(40);
    expect(new NoDynamicCode().init().violations(files)).toEqual([]);
  }, 120000);

  it('NO DYNAMIC CODE is failable: 11 string-to-code shapes RED (incl. oopTester round-3 escapes that never NAME eval/Function); an ALLOWLIST control of every sanctioned shape stays GREEN', () => {
    const scratch = new Scratch().at(import.meta.url).fixture('web4mda-dyn');
    try {
      const seeds: Record<string, string> = {
        evalString: "eval('1 + 1');",
        globalThisEval: "globalThis.eval('1 + 1');",
        newFunction: "new Function('return 1')();",
        callFunction: "Function('return 1')();",
        reflectConstruct: "Reflect.construct(Function, ['return 1']);",
        aliasFunction: "const F = Function;\n    new F('return 1');",
        // round 3 (oopTester): real code without naming eval / Function
        arrowConstructor: "(() => {}).constructor('return 1')();",
        asyncFunction: "Object.getPrototypeOf(async function () {}).constructor('return 1');",
        computedGlobal: "(globalThis as Record<string, unknown>)['ev' + 'al'];\n    const gt = globalThis;\n    void gt['ev' + 'al' as 'eval'];",
        timerString: "setTimeout('1 + 1' as unknown as () => void, 0);\n    const code = '1 + 1';\n    setInterval(code as never, 0);",
        dataImport: "void import('data:text/javascript,export default 1');\n    const u = 'da' + 'ta:text/javascript,1';\n    void import(u);",
      };
      for (const [name, body] of Object.entries(seeds)) writeFileSync(`${scratch}/${name}.ts`, `export class Dyn_${name} {\n  constructor() {}\n  run${name}(): void {\n    ${body}\n  }\n}\n`);
      writeFileSync(
        `${scratch}/control.ts`,
        [
          'export class Quiet {',
          '  constructor() {}',
          '  async walk(c: object, f: Function, x: string): Promise<boolean> {',
          "    await import('./control.js');", // relative literal
          "    await import('node:fs');", // node: builtin
          "    const pkg = 'esbuild';",
          '    await import(pkg);', // literal-typed bare package
          '    const rel = `../../${x}.js` as const;',
          '    await import(rel);', // template literal, relative head
          '    setTimeout(() => undefined, 0);', // a FUNCTION handler
          '    const name = c.constructor.name;', // reading .constructor.name
          "    Reflect.get(c.constructor, 'implements');", // passing .constructor as a value (Mof.of(this.constructor) shape)
          '    const argv = globalThis.process?.argv;', // property, not computed
          "    return Object.getPrototypeOf(c) === Function.prototype && typeof f === 'function' && name !== 'eval' && argv !== undefined;",
          '  }',
          '}',
          '',
        ].join('\n'),
      );
      const found = new NoDynamicCode().init().violations([...Object.keys(seeds).map((n) => `${scratch}/${n}.ts`), `${scratch}/control.ts`]);
      expect([...new Set(found.map((v) => v.method))].sort(), 'each seed is a violation, named by its method').toEqual(Object.keys(seeds).map((n) => `run${n}`).sort());
      expect(found.filter((v) => v.method === 'walk'), 'every sanctioned shape in the control stays GREEN').toEqual([]);
      expect(found.filter((v) => v.method === 'runtimerString').length, 'both timer shapes (string literal, string alias)').toBe(2);
      expect(found.filter((v) => v.method === 'rundataImport').length, 'both import shapes (data: literal, computed string)').toBe(2);
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
  }, 120000);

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
    // Budget 5000ms (oopPO ruling, I4d 2026-10-05) on a MEASURED basis, not a guess: under the FULL suite this case took 2526ms
    // against the 2500ms default (load-dependent: `new Loaded().init()` loads the whole catalog while 200 files run in parallel);
    // isolated it passed 5/5 at 787 / 813 / 832 / 787 / 885 ms. INSTRUMENT, not a defect — the assertions are unchanged.
  });

  it('the attachment is complete for every COMPONENT once its code is loaded; and rule 6 holds: every component file ends with X.start();', async () => {
    const loaded = await new Loaded().init();
    const unattached = new M1Catalog().init().attach();
    expect(loaded.components.filter((n) => unattached.includes(n)), 'a loaded component must always receive its model').toEqual([]);
    for (const name of loaded.components) {
      const source = readFileSync(new Source().init().of(name), 'utf8');
      expect(source.trimEnd().endsWith(`${name}.start();`), `${name}.ts must end with its process constructor (bootstrap.md rule 6)`).toBe(true);
    }
    expect(loaded.components.sort()).toEqual(loaded.modelledComponents.sort());
  });
});
