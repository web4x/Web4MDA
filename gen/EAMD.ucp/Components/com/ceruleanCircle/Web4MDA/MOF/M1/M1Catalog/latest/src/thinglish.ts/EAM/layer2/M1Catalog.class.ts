import { Mof } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer2/Mof.class.js';
import { Model } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { NodeJSFile } from '../../../../../../../../NodeJSFile/latest/src/thinglish.ts/EAM/layer2/NodeJSFile.class.js';
import { NodeJSFolder } from '../../../../../../../../NodeJSFolder/latest/src/thinglish.ts/EAM/layer2/NodeJSFolder.class.js';
import { DefaultFolder } from '../../../../../../../../DefaultFolder/latest/src/thinglish.ts/EAM/layer2/DefaultFolder.class.js';
import { AttributeModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/AttributeModel.class.js';
import { ClassModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ClassModel.class.js';
import { M2ES2020Class } from '../../../../../../../M2/M2ES2020Class/latest/src/thinglish.ts/EAM/layer2/M2ES2020Class.class.js';
import { M1Layout } from '../../../../../../M1Layout/latest/src/thinglish.ts/EAM/layer2/M1Layout.class.js';
import { M2ThinglishClass } from '../../../../../../../M2/M2ThinglishClass/latest/src/thinglish.ts/EAM/layer2/M2ThinglishClass.class.js';
import { M2ThinglishTypescriptClass } from '../../../../../../../M2/M2ThinglishTypescriptClass/latest/src/thinglish.ts/EAM/layer2/M2ThinglishTypescriptClass.class.js';
import { ImportModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ImportModel.class.js';
import { M2MermaidClass } from '../../../../../../../M2/M2MermaidClass/latest/src/thinglish.ts/EAM/layer2/M2MermaidClass.class.js';
import { M2PlantUmlClass } from '../../../../../../../M2/M2PlantUmlClass/latest/src/thinglish.ts/EAM/layer2/M2PlantUmlClass.class.js';
import { M2TypescriptClass } from '../../../../../../../M2/M2TypescriptClass/latest/src/thinglish.ts/EAM/layer2/M2TypescriptClass.class.js';
import { MethodModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/MethodModel.class.js';
import { ParameterModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ParameterModel.class.js';
import { RelationshipModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/RelationshipModel.class.js';
import { TypeAliasModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/TypeAliasModel.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

/**
 * M1Catalog — the models of the classes that currently exist at M1 in this repository
 * (`src/Model.ts`, `src/TypedModel.ts`, `src/ItemModel.ts`, `src/Web4MDAModel.ts`, `src/Web4MDA.ts`).
 * No scenario store yet (Tron): the models — and their once-minted uuids — live here in code until then.
 * The catalog owns the knowledge "which M1 classes exist and what they look like";
 * the M2 classes create them from it. Gated against the files on disk in M1Catalog.test.ts.
 */
export class M1Catalog extends UcpComponent<ClassModel> {
  constructor() {
    super();
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ClassModel] };
  }

  /**
   * ATTACHES every catalogued `ClassModel` to the loaded class of that name (bootstrap.md rule 7): the models stop
   * sitting unattached here and REACH the classes, which then answer `type()` without consulting this catalog.
   * Answers the names that had no loaded class to receive them — a class whose code was never imported.
   */
  attach(): string[] {
    const unattached = [];
    for (const c of this.classes()) if (!Mof.attach(c.name, c)) unattached.push(c.name);
    return unattached;
  }

  /** The languages every M1 class is generated in. */
  languages(): M2ES2020Class[] {
    return [
      new M2TypescriptClass().init(),
      new M2ES2020Class().init(),
      new M2ThinglishTypescriptClass().init(),
      new M2ThinglishClass().init(),
      new M2PlantUmlClass().init(),
      new M2MermaidClass().init(),
    ];
  }

  /**
   * Generates every existing M1 class in every language, each file written
   * at its Folder in the EAMD.ucp layout (`…/<owner>/latest/src/<language>/EAM/<layer>/`, spec/eamd-ucp.md) plus each
   * language's derived files (the `svg` from PlantUML). Returns the written paths.
   */
  async generate(root = 'gen'): Promise<string[]> {
    await M1Catalog.load();
    await M1Layout.load(this);
    const layout = this.layout(root);
    const written: string[] = [];
    for (const language of this.languages()) {
      language.within(layout);
      for (const m1 of language.createExisting(this)) {
        const folder = layout.classFolder(m1.name, language.directory);
        await new NodeJSFolder().init({
          name: folder.path,
        }).create();
        const path = await m1.save(folder.path);
        if (path !== '') written.push(path);
        written.push(...(await language.derived(m1, layout)));
      }
      written.push(...(await this.place(language, layout)));
    }
    return written;
  }

  /**
   * The model of the ONE uncatalogued MOF unit — this class itself (Tron d2cf919: it cannot catalogue itself). Held only
   * so the layout derives its fixed location like any component's: `latest/MOF/M1/M1Catalog/latest/src/<dir>/EAM/layer2/`.
   */
  placedModel(): ClassModel {
    return new ClassModel().init({
      uuid: '13681374-fc20-4cf2-983f-d1e1fcff9a53',
      name: 'M1Catalog',
      level: 'M1',
      language: '',
      namespace: 'MOF.M1',
      relationships: [
        new RelationshipModel().init({
          uuid: '4c486b8c-7579-4aa7-b5fc-e53d7fad38b5',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** The class of the placed unit — this class itself, so the layout can construct its component folder. */
  get placedClass(): new () => UcpComponent {
    return M1Catalog;
  }

  /**
   * PLACES this unit at its fixed layout location for one language — only when that language's generated files IMPORT it
   * (derived from the rendered sources, never a list). Design (a) 4e9ae61: see placedSource().
   */
  private async place(language: M2ES2020Class, layout: M1Layout): Promise<string[]> {
    const placed = this.placedModel();
    const own = new ImportModel().init({
      name: placed.name,
      declaredBy: placed.name,
    });
    const importsIt = language.createExisting(this).some((m1) => m1.toSource().includes(` from '${language.specifier(m1.classModel, own)}';`));
    if (!importsIt) return [];
    const folder = new NodeJSFolder().init({
      name: layout.classFolder(placed.name, language.directory).path,
    });
    await folder.create();
    const file = folder.file(`${placed.name}.${language.extensionOf(placed)}`);
    await file.writeAtomic(await this.placedSource(language));
    return [file.path];
  }

  /**
   * The placed unit's text in one language: TS = the src text, JS = its deterministic compile (esbuild, type-stripping
   * only); every import re-pointed EXACTLY as the language points a catalogued class's imports — by the layout when the
   * language is within one, `./X.<ext>` beside it otherwise (a flat tree).
   */
  async placedSource(language: M2ES2020Class): Promise<string> {
    const placed = this.placedModel();
    const own = new NodeJSFile().init({
      name: decodeURIComponent(new URL('./M1Catalog.ts', import.meta.url).pathname),
    });
    const source = await own.read();
    const repointed = source.replace(/^(import (?:type )?\{ (\w+) \} from ')[^']*(';)$/gm, (_line, head: string, name: string, tail: string) => {
      const i = new ImportModel().init({
        name: name,
        declaredBy: name,
      });
      return `${head}${language.specifier(placed, i)}${tail}`;
    });
    if (language.extensionOf(placed).endsWith('ts')) return repointed;
    const compiler = 'esbuild'; // computed specifier: a generator-time (Node) tool, resolved at runtime — never by a type-check or a bundler of the placed copy
    const esbuild = await import(/* @vite-ignore */ compiler);
    return esbuild.transformSync(repointed, { loader: 'ts', format: 'esm', target: 'esnext', tsconfigRaw: { compilerOptions: { verbatimModuleSyntax: true } } }).code;
  }

  /** The EAMD.ucp layout of every catalogued class under `root` (spec/eamd-ucp.md): the only address a writer has. */
  layout(root = 'gen'): M1Layout {
    return new M1Layout().init().layOut(this, root);
  }

  /** Constructor-of-the-process: `npm run generate` → writes gen/. No-op on import. */
  static override start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    if (!super.start(argv, entry)) return false;
    void new M1Catalog()
      .init()
      .generate()
      .then((paths) => paths.forEach((p) => console.log(p)));
    return true;
  }

  /** The model sources `load()` found — one `XDefinition` per class, by class name (spec 12 rule 5); undefined until loaded. */
  private static definitions: Map<string, { readonly model: ClassModel }> | undefined = undefined;

  /**
   * Loads every component's model sources ONCE per process (spec 12 rule 5, oopPO mechanism ruling): walks the Package's
   * component tree through NodeJSFolder (rule 2) and imports each `<Component>/latest/model/<X>Definition.ts` (Tron Q1).
   * Idempotent; wired where each process starts. `classes()` stays synchronous over the loaded set and THROWS before it.
   */
  static async load(): Promise<void> {
    if (M1Catalog.definitions !== undefined) return;
    const pkg = new URL('../../../../../../../../', import.meta.url); // this file's own place: <Package>/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2
    const found = new Map<string, { readonly model: ClassModel }>();
    const root = decodeURIComponent(pkg.pathname).replace(/\/$/, '');
    const tree = new NodeJSFolder().init({
      name: root,
    });
    for (const path of await M1Catalog.modelFiles(tree)) {
      const name = (path.split('/').pop() ?? '').replace(/\.ts$/, '');
      const specifier = `../../../../../../../../${path.slice(root.length + 1).replace(/\.ts$/, '')}.js` as const; // relative to THIS module, like M1Layout.load: resolved by the runtime, never rewritten at build time
      const ctor = ((await import(/* @vite-ignore */ specifier)) as Record<string, (new () => { readonly model: ClassModel }) | undefined>)[name];
      if (ctor === undefined) throw new Error(`M1Catalog.load: ${path} does not export a class '${name}'`);
      const definition = new ctor();
      if (found.has(definition.model.name)) throw new Error(`M1Catalog.load: two model sources define '${definition.model.name}'`);
      found.set(definition.model.name, definition);
    }
    M1Catalog.definitions = found;
  }

  /** Every `latest/model/*Definition.ts` below a folder (a component's `src/` and `test/` are never descended). */
  private static async modelFiles(folder: DefaultFolder): Promise<string[]> {
    const files: string[] = [];
    for (const entry of await folder.list()) {
      if (entry instanceof DefaultFolder) {
        if (entry.name !== 'src' && entry.name !== 'test') files.push(...(await M1Catalog.modelFiles(entry)));
      } else if (folder.name === 'model' && entry.name.endsWith('Definition.ts')) files.push(entry.path);
    }
    return files;
  }

  /** The loaded model sources — THROWS when `load()` has not run in this process (rule 5). */
  private static get loaded(): Map<string, { readonly model: ClassModel }> {
    if (M1Catalog.definitions === undefined) throw new Error('M1Catalog: not loaded — await M1Catalog.load() once per process before classes() (spec 12 rule 5)');
    return M1Catalog.definitions;
  }

  /** The model of class `name` from its loaded `XDefinition` — a FRESH ClassModel per call, like every catalog answer. */
  private defined(name: string): ClassModel {
    const definition = M1Catalog.loaded.get(name);
    if (definition === undefined) throw new Error(`M1Catalog: no model source '${name}Definition' was loaded`);
    return definition.model;
  }

  /** The catalogued class named `name` (a fresh ClassModel) — THROWS for an unknown name. */
  classNamed(name: string): ClassModel {
    const found = this.classes().find((c) => c.name === name);
    if (found === undefined) throw new Error(`M1Catalog: no catalogued class '${name}'`);
    return found;
  }

  /** All existing M1 classes, in dependency order — each a PRETTIFIED typed JSON (spec/model-json.md AC5/AC6): the proto scenario units. */
  classes(): ClassModel[] {
    M1Catalog.loaded; // rule 5: THROWS before load()
    return [
      this.defined('Interface'),
      this.defined('Unit'),
      this.defined('Tree'),
      this.defined('Model'),
      this.defined('TypedModel'),
      this.defined('ItemModel'),
      this.defined('Displayable'),
      this.defined('Component'),
      this.defined('View'),
      this.defined('Defaults'),
      this.defined('Mof'),
      this.defined('UcpUnit'),
      this.defined('File'),
      this.defined('Folder'),
      this.defined('UcpComponent'),
      this.defined('AttributeModel'),
      this.defined('ParameterModel'),
      this.defined('ImportModel'),
      this.defined('MethodModel'),
      this.defined('RelationshipModel'),
      this.defined('TypeAliasModel'),
      this.defined('ClassModel'),
      this.defined('FileModel'),
      this.defined('DefaultFile'),
      this.defined('DefaultFolder'),
      this.defined('Process'),
      this.defined('FileServerModel'),
      this.defined('FileServer'),
      this.defined('BrowserFile'),
      this.defined('BrowserFolder'),
      this.defined('NodeJSFile'),
      this.defined('NodeJSFolder'),
      this.defined('PackageModel'),
      this.defined('Package'),
      this.defined('NpmDependencyModel'),
      this.defined('NpmDependency'),
      this.defined('NpmPackageModel'),
      this.defined('NpmPackage'),
      this.defined('PlantUmlServerModel'),
      this.defined('PlantUmlServer'),
      this.defined('RadicalOopGateModel'),
      this.defined('RadicalOopGate'),
      this.defined('NodeShellModel'),
      this.defined('NodeShell'),
      this.defined('OoshUnitModel'),
      this.defined('OoshUnit'),
      this.defined('Namespace'),
      this.defined('Version'),
      this.defined('Web4MDAModel'),
      this.defined('Web4MDA'),
      this.defined('M3Element'),
      this.defined('M3Attribute'),
      this.defined('M3Method'),
      this.defined('M3Relationship'),
      this.defined('M3Class'),
      this.defined('M1Class'),
      this.defined('M1Graph'),
      this.defined('M1Layout'),
      this.defined('M1Sample'),
      this.defined('M2AbstractAttribute'),
      this.defined('M2AbstractClass'),
      this.defined('M2AbstractCollection'),
      this.defined('M2AbstractRelationship'),
      this.defined('M2ES2020Attribute'),
      this.defined('M2ES2020Class'),
      this.defined('M2MermaidAttribute'),
      this.defined('M2MermaidClass'),
      this.defined('M2OoshClass'),
      this.defined('M2PlantUmlAttribute'),
      this.defined('M2PlantUmlClass'),
      this.defined('M2ThinglishClass'),
      this.defined('M2ThinglishTypescriptClass'),
      this.defined('M2TypescriptAttribute'),
      this.defined('M2TypescriptClass'),
    ];
  }

  abstractClasses(): ClassModel[] {
    return this.classes().filter((c) => c.isAbstract);
  }

  concreteClasses(): ClassModel[] {
    return this.classes().filter((c) => !c.isAbstract && !c.isInterface);
  }

  /** The Thinglish interfaces among the M1 classes: abstract classes extending `Interface`. */
  interfaceClasses(): ClassModel[] {
    return this.classes().filter((c) => c.isInterface);
  }

  /** `src/Web4MDA.ts` */

}

M1Catalog.start();
