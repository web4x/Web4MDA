// test-subject: DefaultFolder — H5m-3 rev 3: subject by ASSERTIONS
// vitest-solo: spawns npm/node/tsc/tsx child processes — a CPU contention source AND victim (oopTester timeout-class-c41c2a8)
import { Child } from '../../../latest/test/Child.js';
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Component } from '../../../latest/src/ts/EAM/layer3/Component.js';
import { DefaultFile } from '../../../DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';
import { DefaultFolder } from '../src/ts/EAM/layer2/DefaultFolder.js';
import { Displayable } from '../../../latest/src/ts/EAM/layer3/Displayable.js';
import { File } from '../../../DefaultFile/latest/src/ts/EAM/layer3/File.js';
import { FileModel } from '../../../latest/src/ts/EAM/layer3/FileModel.js';
import { Folder } from '../../../latest/src/ts/EAM/layer3/Folder.js';
import { Interface } from '../../../latest/src/ts/EAM/layer2/Interface.js';
import { M1Catalog } from '../../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2ThinglishClass } from '../../../MOF/M2/M2ThinglishClass/latest/src/ts/EAM/layer2/M2ThinglishClass.js';
import { M3Class } from '../../../MOF/M3/M3Class/latest/src/ts/EAM/layer2/M3Class.js';
import { Mof } from '../../../latest/src/ts/EAM/layer2/Mof.js';
import { Package } from '../../../Package/latest/src/ts/EAM/layer2/Package.js';
import { PackageModel } from '../../../Package/latest/src/ts/EAM/layer3/PackageModel.js';
import { UcpComponent } from '../../../latest/src/ts/EAM/layer2/UcpComponent.js';
import { UcpUnit } from '../../../latest/src/ts/EAM/layer2/UcpUnit.js';
import { Unit } from '../../../latest/src/ts/EAM/layer3/Unit.js';
import { Web4MDA } from '../../../latest/src/ts/EAM/layer2/Web4MDA.js';
import { Source } from '../../../latest/test/Source.js';
import { Scratch } from '../../../latest/test/Scratch.js';

/** The repository's strict tsc over one seeded file — the compiler's verdict, never a runtime shim. */
class Tsc {
  private dir = '';
  constructor() {}
  init(): this {
    this.dir = new Scratch().at(import.meta.url).fixture('web4mda-boilerplate');
    writeFileSync(`${this.dir}/package.json`, '{ "type": "module" }');
    writeFileSync(`${this.dir}/tsconfig.json`, JSON.stringify({ extends: `${process.cwd()}/tsconfig.json`, compilerOptions: { rootDir: '/', noEmit: true, declaration: false, declarationMap: false, sourceMap: false, typeRoots: [`${process.cwd()}/node_modules/@types`] }, exclude: [], include: [`${this.dir}/*.ts`] })); // own exclude: the seed lives in the scratch tmp, which the repo tsconfig excludes
    return this;
  }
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

/** Every .ts under src/, recursively — the scan list DERIVED from disk (gating canon: never a hand-written list). */
class SourceFiles {
  private paths: string[] = [];
  constructor() {}
  init(root = 'EAMD.ucp/Components'): this {
    const walk = (dir: string): void => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        if (e.isDirectory() && !new M1Catalog().isScratch(`${dir}/${e.name}`)) walk(`${dir}/${e.name}`);
        else if (e.name.endsWith('.ts')) this.paths.push(`${dir}/${e.name}`);
      }
    };
    walk(root);
    return this;
  }
  get all(): string[] {
    return this.paths;
  }
}

describe('spec/model-json.md R1–R5 — the framework carries the boilerplate (Tron, 2026-09-21)', () => {
  it('AC8 — component-level typed init: new DefaultFolder().init({ … }) yields a FileModel, populated; the JSON is tsc-checked against FileModel', () => {
    const folder = new DefaultFolder().init({ name: 'sample' });
    expect(folder.unit).toBeInstanceOf(FileModel);
    expect([folder.name, folder.path, folder.displayName]).toEqual(['sample', 'sample', 'sample']);
    expect(folder.uuid).toMatch(/^[0-9a-f-]{36}$/);
    const tsc = new Tsc().init();
    const imp = `import { DefaultFolder } from '${process.cwd()}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';\n`;
    try {
      expect(tsc.check('exact', `${imp}new DefaultFolder().init({ name: 'a' });\n`)).toBe('GREEN');
      expect(tsc.check('unknownKey', `${imp}new DefaultFolder().init({ name: 'a', extra: 1 });\n`)).toContain("'extra' does not exist");
      expect(tsc.check('wrongType', `${imp}new DefaultFolder().init({ name: 2 });\n`)).toContain("Type 'number' is not assignable to type 'string'");
      expect(tsc.check('missing', `${imp}new DefaultFolder().init({ displayName: 'a' });\n`)).toContain("Property 'name' is missing");
    } finally {
      tsc.drop();
    }
  }, 60000);

  it('AC8 — the call site is user-centric (R1): the sample and every src site pass a JSON, never a constructed model; seed the two-step call → RED', () => {
    const sample = readFileSync(new Source().init().of('Web4MDA'), 'utf8');
    expect(sample).toContain('new DefaultFolder().init({');
    expect(sample).not.toContain('new FileModel()');
    const twoStep = /new \w+\(\)\.init\(\s*new \w+Model\(\)\.init\(/;
    const files = new SourceFiles().init('EAMD.ucp/Components').all.filter((f) => !f.includes('/latest/test/')); // derived from disk: every src site, not a list someone remembered
    expect(files.length).toBeGreaterThanOrEqual(57);
    for (const f of files) expect(readFileSync(f, 'utf8'), f).not.toMatch(twoStep);
    expect("new DefaultFolder().init(\n  new FileModel().init({ name: 'x' }),\n)").toMatch(twoStep);
  });

  it('AC9 — no boilerplate in the leaf: every default component (the classes realizing File or Folder directly, derived from the catalog) declares its model class and what it adds, nothing else', () => {
    const leaves = new M1Catalog()
      .init()
      .classes()
      .filter((c) => !c.isInterface && !c.isAbstract && c.interfaces.some((i) => i === 'File' || i === 'Folder'))
      .map((c) => new Source().init().of(c.name));
    expect(leaves.sort()).toEqual([new Source().init().of('DefaultFile'), 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.ts']); // today's ground truth; the scan itself is derived
    for (const f of leaves) {
      const src = readFileSync(f, 'utf8').replace(/\/\*\*[\s\S]*?\*\//g, '');
      expect(src, f).not.toMatch(/new \w+Model\(\)/);
      expect(src, f).not.toMatch(/this\.model\s*=/);
      expect(src, f).not.toMatch(/defaultModel|Object\.assign|override init/);
      expect(src, f).toMatch(/static override get typeArguments\(\)[^{]*\{\n\s*return \{ UcpComponent: \[FileModel\] \};/);
    }
    // "what it adds" is, since spec 12 (component-model.md rule 1, Tron 2026-09-30), EXACTLY the layer-2 file-unit CONTRACT
    // (+ the protected refusal/kind members it needs) — no model boilerplate (init/defaultModel/build/toJSON) ever
    const catalog = new M1Catalog().init();
    const contract: Record<string, string[]> = {
      'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.ts': ['read', 'write', 'exists', 'remove', 'link', 'copyTo', 'refuse'], // spec 13 §4 adds link/copyTo to the contract (oopTester ruling 2026-10-01)
      'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.ts': ['exists', 'existsSync', 'remove', 'create', 'list', 'filePaths', 'file', 'folder', 'fileKind', 'folderKind', 'refuse'], // filePaths: ONE recursive listing of paths owned by the folder (oopPO GO P6 (1), 2026-10-13) — prune() compares paths, builds no unit per entry; existsSync: the SYNC check a reader may ask (oopPO ruling 2026-10-12, P2b′)
    };
    for (const f of leaves) {
      const methods = catalog.classes().find((c) => new Source().init().of(c.name) === f)?.methods.map((m) => m.name) ?? [];
      expect(methods.filter((m) => ['init', 'defaultModel', 'build', 'toJSON'].includes(m)), f).toEqual([]);
      expect(methods, f).toEqual(contract[f]);
    }
  });

  it('AC10 — declarative implements/typeArguments: no getter in src/ references super.; the framework unions; removing an addition loses exactly that member', () => {
    for (const f of new M1Catalog().init().classes().map((c) => new Source().init().of(c.name))) {
      const src = readFileSync(f, 'utf8');
      for (const getter of src.matchAll(/static (?:override )?get (implements|typeArguments)\(\)[^{]*\{([\s\S]*?)\n  \}/g)) expect(getter[2], `${f} ${getter[1]}`).not.toContain('super.');
    }
    expect(DefaultFile.implements).toEqual([File]);
    expect(DefaultFile.mof.implements).toEqual([Unit, Displayable, Component, Folder, File]);
    expect(Package.mof.implements).toEqual([Unit, Displayable, Component, Folder]); // Container retired into Tree (2026-09-30)
    expect(Package.mof.typeArguments).toEqual({ UcpComponent: [PackageModel] });
    class Seeded extends UcpComponent<FileModel> {
      constructor() {
        super();
      }
      static override get implements(): Array<typeof Interface> {
        return [];
      }
    }
    expect(Mof.of(Seeded).implements).toEqual([Unit, Displayable, Component, Folder]); // UcpComponent's additions stay; the seed adds nothing
    expect(Mof.of(Seeded).implements).not.toContain(File);
    const c = new M1Catalog().init().classNamed('DefaultFile');
    expect(new M2ThinglishClass().init().create(c).toSource()).toContain('  static get implements() {\n    return [File];\n  }');
    expect(new M2ThinglishClass().init().create(c).toSource()).not.toContain('super.');
  });

  it('AC11 — start() initialized the MOF model; init reads it to pick the model class; a class without a declared model does not guess', () => {
    expect(DefaultFolder.start()).toBe(false); // not the entry point — but the MOF model is initialized
    expect(DefaultFolder.mof).toBe(Mof.of(DefaultFolder));
    expect(DefaultFolder.mof.modelClass).toBe(FileModel);
    expect(Web4MDA.mof.modelClass?.name).toBe('Web4MDAModel');
    expect(M3Class.mof.modelClass?.name).toBe('ClassModel'); // through M3Element<ClassModel>
    expect(new M3Class().init().unit.constructor.name).toBe('ClassModel');
    class Guess extends UcpComponent {
      constructor() {
        super();
      }
    }
    expect(Guess.mof.modelClass).toBeUndefined();
    expect(() => new Guess().init()).toThrow(/no model class declared/); // nothing declared: NO unit — a unit without a uuid cannot exist (spec/ucp.md U, oopPO ruling)
    expect(() => new Guess().init({ name: 'x' } as never)).toThrow(/no model class declared/);
    for (const ctor of [Web4MDA, Package, DefaultFile, DefaultFolder]) expect(Mof.of(ctor).modelClass, ctor.name).toBeDefined();
    expect(UcpUnit.mof.modelClass).toBeUndefined(); // the root binds nothing
  });

  it('is failable: a leaf whose runtime binding names the WRONG model class builds the wrong model — the declaration IS the truth the framework reads', () => {
    class Wrong extends UcpComponent<FileModel> {
      constructor() {
        super();
      }
      static override get typeArguments(): Record<string, Array<abstract new () => object>> {
        return { UcpComponent: [PackageModel] };
      }
    }
    expect(new Wrong().init({ name: 'n' }).unit).toBeInstanceOf(PackageModel);
    expect(new Wrong().init({ name: 'n' }).unit).not.toBeInstanceOf(FileModel);
  });
});
