import { Mof } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer2/Mof.class.js';
import { Model } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { NodeJSFile } from '../../../../../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer2/NodeJSFile.class.js';
import { NodeJSFolder } from '../../../../../../../../DefaultFolder/latest/src/thinglish.ts/EAM/layer2/NodeJSFolder.class.js';
import { DefaultFolder } from '../../../../../../../../DefaultFolder/latest/src/thinglish.ts/EAM/layer2/DefaultFolder.class.js';
import { AttributeModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/AttributeModel.class.js';
import { ClassModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ClassModel.class.js';
import { M2ES2020Class } from '../../../../../../../M2/M2ES2020Class/latest/src/thinglish.ts/EAM/layer2/M2ES2020Class.class.js';
import { M1Layout } from '../../../../../../M1Layout/latest/src/thinglish.ts/EAM/layer2/M1Layout.class.js';
import { M2ThinglishClass } from '../../../../../../../M2/M2ThinglishClass/latest/src/thinglish.ts/EAM/layer2/M2ThinglishClass.class.js';
import { M2ThinglishTypescriptClass } from '../../../../../../../M2/M2ThinglishTypescriptClass/latest/src/thinglish.ts/EAM/layer2/M2ThinglishTypescriptClass.class.js';
import { ImportModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ImportModel.class.js';
import { M2MermaidClass } from '../../../../../../../M2/M2MermaidClass/latest/src/thinglish.ts/EAM/layer2/M2MermaidClass.class.js';
import { M2ThingClass } from '../../../../../../../M2/M2ThingClass/latest/src/thinglish.ts/EAM/layer2/M2ThingClass.class.js';
import { M2PlantUmlClass } from '../../../../../../../M2/M2PlantUmlClass/latest/src/thinglish.ts/EAM/layer2/M2PlantUmlClass.class.js';
import { M2TypescriptClass } from '../../../../../../../M2/M2TypescriptClass/latest/src/thinglish.ts/EAM/layer2/M2TypescriptClass.class.js';
import { MethodModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/MethodModel.class.js';
import { ParameterModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ParameterModel.class.js';
import { RelationshipModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/RelationshipModel.class.js';
import { TypeAliasModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/TypeAliasModel.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

/**
 * M1Catalog — the models of the classes that currently exist at M1 in this repository
 * (`src/Model.ts`, `src/ModelUnit.ts`, `src/ItemModel.ts`, `src/Web4MDAModel.ts`, `src/Web4MDA.ts`).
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

  /**
   * The language the components are WRITTEN in — their own `src/ts` holds it, so a generated copy would only
   * mirror them (spec 12 AC6, rule 6: nothing mirrors whatever the component folders hold). generate()
   * never writes it; the reproduce gate proves catalog -> TypeScript == the components' src.
   */
  get heldLanguage(): M2ES2020Class {
    return new M2TypescriptClass().init();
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
      new M2ThingClass().init(),
    ];
  }

  /**
   * Generates every existing M1 class in every language, each file written
   * at its Folder in the EAMD.ucp layout (`…/<owner>/latest/src/<language>/EAM/<layer>/`, spec/eamd-ucp.md) plus each
   * language's derived files (the `svg` from PlantUML). Returns the written paths.
   */
  async generate(home = ''): Promise<string[]> {
    await M1Catalog.load();
    await M1Layout.load(this);
    const target = this.homeLayout(home); // spec 12 rule 6 (a): EVERY generated language lives in its component (inc 6 C3+C4)
    const written: string[] = [];
    for (const language of this.languages().filter((l) => l.directory !== this.heldLanguage.directory)) {
      language.within(target);
      for (const m1 of language.createExisting(this)) {
        const folder = target.classFolder(m1.name, language.directory);
        await new NodeJSFolder().init({
          name: folder.path,
        }).create();
        const path = await m1.save(folder.path);
        if (path !== '') written.push(path);
        written.push(...(await language.derived(m1, target)));
      }
      written.push(...(await this.place(language, target)));
    }
    return written;
  }

  /**
   * The generated languages that already LIVE IN THEIR COMPONENT (spec 12 rule 6, Tron (a)): written to
   * `<Owner>/latest/src/<language>/…` beside the TypeScript. inc 6 C2 moved the code languages, C3 the
   * rest — the diagrams (puml, their derived svg, mmd), the OOSH target and the M0 sample — and C4 retired the separate generated tree.
   */
  get homeDirectories(): string[] {
    return ['js', 'thinglish.ts', 'thinglish.js', 'puml', 'svg', 'mmd', 'thinglish', 'oosh', 'sample'];
  }

  /**
   * Whether a repository path is GENERATED output of a home language (`…/latest/src/<home directory>/…`) — never
   * hand-written source. Derived from homeDirectories, so every source scan asks the generator what it wrote.
   */
  isGenerated(path: string): boolean {
    return this.homeDirectories.some((d) => path.includes(`/latest/src/${d}/`));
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
      // the 21 classes this unit imports — DECLARED as model facts like every Definition's (oopPO ruling: never parsed
      // from the source; the gate's independent oracle checks model == code). Keeps dependants(X) complete for move().
      imports: [
        new ImportModel().init({
          uuid: '2e2901d3-510f-46f5-9680-4c53c5ddd758',
          name: 'Mof',
          declaredBy: 'Mof',
        }),
        new ImportModel().init({
          uuid: '4b58a516-868f-455f-a6db-8815c8eb7972',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: '59b44129-9c16-4917-bad3-32720a73fa55',
          name: 'NodeJSFile',
          declaredBy: 'NodeJSFile',
        }),
        new ImportModel().init({
          uuid: '292220ba-5d3d-4b45-aba6-86a4fd799fc1',
          name: 'NodeJSFolder',
          declaredBy: 'NodeJSFolder',
        }),
        new ImportModel().init({
          uuid: 'b2903da5-9860-4d2e-b4a7-513b7b648c0a',
          name: 'DefaultFolder',
          declaredBy: 'DefaultFolder',
        }),
        new ImportModel().init({
          uuid: '23625977-2fa9-4223-8486-d2e2badceec8',
          name: 'AttributeModel',
          declaredBy: 'AttributeModel',
        }),
        new ImportModel().init({
          uuid: '3ea32e7e-4425-4af4-a87d-525b90dc7fc9',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: '0d59ef72-253a-4280-b92f-4b3165043403',
          name: 'M2ES2020Class',
          declaredBy: 'M2ES2020Class',
        }),
        new ImportModel().init({
          uuid: '6594996b-5666-48c7-98ee-d4ea1fcb5fa2',
          name: 'M1Layout',
          declaredBy: 'M1Layout',
        }),
        new ImportModel().init({
          uuid: '57a330d9-1974-4110-b14b-baf377c46995',
          name: 'M2ThinglishClass',
          declaredBy: 'M2ThinglishClass',
        }),
        new ImportModel().init({
          uuid: 'f87f4f2d-9809-49f6-9daf-774b2c3a5cc1',
          name: 'M2ThinglishTypescriptClass',
          declaredBy: 'M2ThinglishTypescriptClass',
        }),
        new ImportModel().init({
          uuid: 'b5d77f3d-e1ac-4a7f-9419-f3e719660227',
          name: 'ImportModel',
          declaredBy: 'ImportModel',
        }),
        new ImportModel().init({
          uuid: 'c3625c2f-3bad-4956-8198-cbc466ed6eff',
          name: 'M2MermaidClass',
          declaredBy: 'M2MermaidClass',
        }),
        new ImportModel().init({
          uuid: 'f81d6502-f04f-433f-bd9c-4c124581a843',
          name: 'M2ThingClass',
          declaredBy: 'M2ThingClass',
        }),
        new ImportModel().init({
          uuid: '9b528d9a-22c4-4daa-904a-a9b0e209f611',
          name: 'M2PlantUmlClass',
          declaredBy: 'M2PlantUmlClass',
        }),
        new ImportModel().init({
          uuid: '3cbbd283-bc7d-43b5-8080-69e5573196d5',
          name: 'M2TypescriptClass',
          declaredBy: 'M2TypescriptClass',
        }),
        new ImportModel().init({
          uuid: '4b5089e8-8921-4046-a696-f2575bbe7933',
          name: 'MethodModel',
          declaredBy: 'MethodModel',
        }),
        new ImportModel().init({
          uuid: 'd90a2cd6-5761-4ba8-ae7a-170a7310129a',
          name: 'ParameterModel',
          declaredBy: 'ParameterModel',
        }),
        new ImportModel().init({
          uuid: 'afd0cdfc-c58b-45e4-bd3a-8f07e569bc6b',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: 'c209676a-92e3-424a-b3c4-3ca81beb7618',
          name: 'TypeAliasModel',
          declaredBy: 'TypeAliasModel',
        }),
        new ImportModel().init({
          uuid: '00c7f8e2-2e42-4d6a-8574-43e8667411d8',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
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

  /** The REPOSITORY's component layout (`[<base>/]EAMD.ucp/Components/…`, spec 12 rule 6): where generated languages live. */
  homeLayout(base = ''): M1Layout {
    return new M1Layout().init().layOutHome(this, base);
  }

  /** Constructor-of-the-process: the generate step → writes every generated language into its component. No-op on import. */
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

  /** The catalogued class named `name` (a fresh ClassModel) — THROWS for an unknown name. */
  classNamed(name: string): ClassModel {
    const found = this.classes().find((c) => c.name === name);
    if (found === undefined) throw new Error(`M1Catalog: no catalogued class '${name}'`);
    return found;
  }

  /**
   * All existing M1 classes — each a FRESH ClassModel from its loaded model source (spec 12 rule 5: derived from the component
   * tree, never a hand list), in the tree's own order (NodeJSFolder lists by name). THROWS before `load()`.
   */
  classes(): ClassModel[] {
    return [...M1Catalog.loaded.values()].map((definition) => definition.model);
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
