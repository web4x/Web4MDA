// vitest-solo: spawns npm/node/tsc/tsx child processes — a CPU contention source AND victim (oopTester timeout-class-c41c2a8)
import { Child } from './Child.js';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { FileModel } from '../src/ts/EAM/layer3/FileModel.js';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2ThinglishTypescriptClass } from '../../MOF/M2/M2ThinglishTypescriptClass/latest/src/ts/EAM/layer2/M2ThinglishTypescriptClass.js';
import { Model } from '../src/ts/EAM/layer3/Model.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';
import { Web4MDAModel } from '../src/ts/EAM/layer3/Web4MDAModel.js';
import { Generated } from './Generated.js';
import { Scratch } from './Scratch.js';

/** Runs the repository's strict tsc over one seeded file; answers the compiler's verdict, never a runtime shim. */
class Tsc {
  private dir = '';
  constructor() {}
  init(): this {
    this.dir = new Scratch().at(import.meta.url).fixture('web4mda-modeljson');
    writeFileSync(`${this.dir}/package.json`, '{ "type": "module" }');
    writeFileSync(
      `${this.dir}/tsconfig.json`,
      JSON.stringify({
        extends: `${process.cwd()}/tsconfig.json`,
        compilerOptions: { rootDir: '/', noEmit: true, declaration: false, declarationMap: false, sourceMap: false, typeRoots: [`${process.cwd()}/node_modules/@types`] },
        exclude: [], // the seed lives in the scratch tmp (…/latest/test/gen/tmp), which the inherited repo tsconfig excludes
        include: [`${this.dir}/*.ts`],
      }),
    );
    return this;
  }
  /** GREEN when the source type-checks; the compiler's errors otherwise. */
  check(name: string, source: string): string {
    writeFileSync(`${this.dir}/${name}.ts`, source);
    try {
      Child.execFileSync('node_modules/.bin/tsc', ['-p', `${this.dir}/tsconfig.json`], { stdio: 'pipe' });
      return 'GREEN';
    } catch (e) {
      return String((e as { stdout: Buffer }).stdout);
    } finally {
      rmSync(`${this.dir}/${name}.ts`, { force: true });
    }
  }
  drop(): void {
    rmSync(this.dir, { recursive: true, force: true });
  }
}

const importModel = `import { FileModel } from '${process.cwd()}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/FileModel.js';\n`;

describe('spec/model-json.md — toJSON() + typed init() on every Model (Tron; spec owned by oopPO)', () => {
  const gen = new Generated().init(''); // eamd-ucp AC5: every generated path is ASKED of the layout
  it('AC1 — typed init: an exact literal type-checks; an unknown key, a wrong type, a missing attribute are tsc RED (real compiler run)', () => {
    const tsc = new Tsc().init();
    try {
      expect(tsc.check('exact', `${importModel}new FileModel().init({ uuid: 'u', name: 'a', displayName: '', icon: '', badge: '', description: '' });\n`)).toBe('GREEN');
      expect(tsc.check('unknownKey', `${importModel}new FileModel().init({ uuid: 'u', name: 'a', displayName: '', icon: '', badge: '', description: '', extra: 1 });\n`)).toContain("'extra' does not exist");
      expect(tsc.check('wrongType', `${importModel}new FileModel().init({ uuid: 'u', name: 1, displayName: '', icon: '', badge: '', description: '' });\n`)).toContain("Type 'number' is not assignable to type 'string'");
      expect(tsc.check('missing', `${importModel}new FileModel().init({ uuid: 'u', displayName: '', icon: '', badge: '', description: '' });\n`)).toContain("Property 'name' is missing");
      expect(tsc.check('roundTrip', `${importModel}new FileModel().init(new FileModel().toJSON());\n`)).toBe('GREEN');
    } finally {
      tsc.drop();
    }
  }, 60000);

  it('AC2 — toJSON() == attributes: exactly the model\'s data keys, no methods; adding an attribute adds a key', () => {
    const f = new FileModel();
    f.name = 'readme.md';
    expect(Object.keys(f.toJSON()).sort()).toEqual(['badge', 'description', 'displayName', 'icon', 'name', 'references', 'uuid']); // references: the unit's tracked references (ucp.md T5.4)
    expect(f.toJSON()).toStrictEqual({ uuid: f.uuid, references: [], name: 'readme.md', displayName: '', icon: 'symbol-misc', badge: 'M1', description: 'a Web4MDA unit' }); // displayName derives from name in init(); a field-set name leaves it as born ('')
    expect('toJSON' in f.toJSON()).toBe(false);
    expect('init' in f.toJSON()).toBe(false);
    class Extended extends FileModel {
      mime = 'text/markdown';
      constructor() {
        super();
      }
    }
    expect(Object.keys(new Extended().toJSON())).toContain('mime');
    const w = new Web4MDAModel();
    expect(JSON.parse(JSON.stringify(w))).toEqual(w.toJSON()); // JSON.stringify uses toJSON: the wire form IS the attributes
  });

  it('AC3 — round trip: init(m.toJSON()) reconstructs m on every attribute, nested models included', () => {
    const w = new Web4MDAModel();
    w.version = '9.9.9';
    const back = new Web4MDAModel().init(w.toJSON());
    expect(back.toJSON()).toEqual(w.toJSON());
    expect(back.uuid).toBe(w.uuid);
    const c = new M1Catalog().init().classNamed('Folder');
    const again = new ClassModel().init(c.toJSON());
    expect(again.toJSON()).toEqual(c.toJSON());
    expect(again.superclass).toBe(c.superclass);
    expect(again.relationships[0]).toBeInstanceOf(RelationshipModel);
    expect(again.interfaces).toEqual(c.interfaces);
  });

  it('AC4 — generated from the model: the mechanism is ONE base method pair on Model, carried by every catalogued XModel; the base is reproduced by the generator', () => {
    const catalog = new M1Catalog().init();
    const model = catalog.classes().find((c) => c.name === 'Model');
    expect(model?.methods.map((m) => `${m.isStatic ? 'static ' : ''}${m.name}`)).toEqual(['static companionKeyOf', 'toJSON', 'init', 'static isModelClass']); // the instance pair + the ONE static: the companion-key owner (spec/model-json.md A1-owner, f73cb653)
    expect(catalog.classes().find((c) => c.name === 'ItemModel')?.methods.map((m) => m.name)).toEqual(['init']); // the ONE sanctioned override: the central-defaults hook (AC7), not a per-class rewrite
    // oopPO AC4 ruling 2026-10-14: no hand alias list — the set is READ from spec/model-json.md (AC4); EXACT set equality,
    // so an alias on Model that the spec does not name is RED, and so is a spec alias Model lacks, and so is a missing sentence
    const declared = /Model declares exactly these JSON-machinery type aliases: ([^.\n]+)\./.exec(readFileSync('spec/model-json.md', 'utf8'));
    expect(declared, 'spec/model-json.md AC4 names the JSON-machinery aliases').not.toBeNull();
    const specAliases = (declared?.[1] ?? '').split(',').map((s) => s.trim()).filter((s) => s !== '').sort();
    expect(specAliases.length, 'the spec sentence lists aliases').toBeGreaterThan(0);
    expect([...(model?.typeAliases.map((t) => t.name) ?? [])].sort()).toEqual(specAliases);
    const xModels = catalog.classes().filter((c) => c.name.endsWith('Model') && c.name !== 'Model');
    expect(xModels.length).toBeGreaterThanOrEqual(10);
    for (const x of xModels) expect(x.methods.map((m) => m.name), x.name).not.toContain('toJSON'); // inherited, never hand-written per class
    for (const x of xModels.filter((c) => c.name !== 'ItemModel')) expect(x.methods.map((m) => m.name), x.name).not.toContain('init');
    for (const ctor of [FileModel, Web4MDAModel, ClassModel, RelationshipModel]) {
      expect(new ctor()).toBeInstanceOf(Model);
      expect(typeof new ctor().toJSON).toBe('function');
      expect(Object.getOwnPropertyNames(ctor.prototype)).not.toContain('toJSON');
    }
    const ts = new M2ThinglishTypescriptClass().init().create(model as ClassModel).toSource();
    expect(ts).toContain('export type Json<M> = ');
    expect(ts).toContain('  toJSON(): Json<this> {');
    expect(ts).toContain('  init(json: Init<this>): this {');
    expect(readFileSync(gen.classFile('Model', 'thinglish.js', 'Model.class.js'), 'utf8')).toContain("  toJSON() {\n    const derived = Reflect.get(this.constructor, 'derivedEnds') ?? {}; // spec/model-json.md rule C (oopPO ruling 3 (ii)): a DERIVED end is never stored\n    return Object.fromEntries(Object.entries(this).filter(([key]) => !(key in derived)).flatMap(([key, value]) => {"); // R3 s1: BY REFERENCE (+ ior.md rule 6 components beside)
    expect(readFileSync(gen.classFile('Model', 'thinglish.js', 'Model.class.js'), 'utf8')).not.toMatch(/\bas\s+Json|export type/);
  });

  it('is failable: a lossy toJSON (dropping a key) breaks the round trip; a JSON with a foreign key is rejected by tsc (AC1 above) not by the runtime', () => {
    const w = new Web4MDAModel();
    w.version = '7.7.7';
    const lossy = { ...w.toJSON() } as Partial<ReturnType<Web4MDAModel['toJSON']>>;
    delete lossy.version;
    expect(new Web4MDAModel().init(lossy as ReturnType<Web4MDAModel['toJSON']>).toJSON()).not.toEqual(w.toJSON());
  });
});

describe('spec/model-json.md · re-gate FAILABILITY arms (oopTester)', () => {
  it('AC1 is failable (independent tsc): MUTATING an XModel (add an attribute) makes the OLD literal RED; the updated literal GREEN', () => {
    const tsc = new Tsc().init();
    try {
      const decl = `import { FileModel } from '${process.cwd()}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/FileModel.js';\nclass MimeModel extends FileModel {\n  mime = '';\n}\n`;
      const oldLiteral = `${decl}new MimeModel().init({ uuid: 'u', name: 'a', displayName: '', icon: '', badge: '', description: '' });\n`;
      expect(tsc.check('mutatedOld', oldLiteral)).not.toBe('GREEN'); // old literal misses 'mime' -> RED
      const newLiteral = `${decl}new MimeModel().init({ uuid: 'u', name: 'a', displayName: '', icon: '', badge: '', description: '', mime: 'text/md' });\n`;
      expect(tsc.check('mutatedNew', newLiteral)).toBe('GREEN'); // the updated literal type-checks
    } finally {
      tsc.drop();
    }
  });

  it('AC4 is failable/derived (catalog): every *Model descends Model and NONE declares its own toJSON/init — except ItemModel\'s init, the ONE central-defaults hook (AC7) (drift-proof)', () => {
    const catalog = new M1Catalog().init();
    const models = catalog.classes();
    const descendsModel = (name: string): boolean => {
      if (name === 'Model') return true;
      const m = models.find((c) => c.name === name);
      if (m === undefined || m.superclass === '') return false;
      return descendsModel(m.superclass.replace(/<.*>$/, ''));
    };
    const modelClasses = models.filter((c) => c.name.endsWith('Model') && c.name !== 'Model');
    expect(modelClasses.length).toBeGreaterThanOrEqual(6);
    for (const c of modelClasses) {
      expect(descendsModel(c.name), c.name).toBe(true); // is a Model (transitively)
      expect(c.methods.map((m) => m.name), c.name).not.toContain('toJSON'); // inherits the base pair, never hand-written
      if (c.name !== 'ItemModel') expect(c.methods.map((m) => m.name), c.name).not.toContain('init');
    }
    expect(models.find((c) => c.name === 'ItemModel')?.methods.find((m) => m.name === 'init')?.body.join('\n')).toContain('Defaults.displayNameOf'); // the hook's only business is the central default
  });
});
