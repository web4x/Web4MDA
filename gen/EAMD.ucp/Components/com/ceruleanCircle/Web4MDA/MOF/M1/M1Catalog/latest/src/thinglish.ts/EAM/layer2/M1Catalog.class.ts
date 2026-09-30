import { Mof } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer2/Mof.class.js';
import { Model } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { NodeJSFile } from '../../../../../../../../NodeJSFile/latest/src/thinglish.ts/EAM/layer2/NodeJSFile.class.js';
import { NodeJSFolder } from '../../../../../../../../NodeJSFolder/latest/src/thinglish.ts/EAM/layer2/NodeJSFolder.class.js';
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

  /** All existing M1 classes, in dependency order — each a PRETTIFIED typed JSON (spec/model-json.md AC5/AC6): the proto scenario units. */
  classes(): ClassModel[] {
    return [
      this.interfaceClass(),
      this.unitClass(),
      this.treeClass(),
      this.modelClass(),
      this.typedModelClass(),
      this.itemModelClass(),
      this.displayableClass(),
      this.componentClass(),
      this.viewClass(),
      this.defaultsClass(),
      this.mofClass(),
      this.ucpUnitClass(),
      this.fileClass(),
      this.folderClass(),
      this.ucpComponentClass(),
      this.attributeModelClass(),
      this.parameterModelClass(),
      this.importModelClass(),
      this.methodModelClass(),
      this.relationshipModelClass(),
      this.typeAliasModelClass(),
      this.classModelClass(),
      this.fileModelClass(),
      this.defaultFileClass(),
      this.defaultFolderClass(),
      this.processClass(),
      this.fileServerModelClass(),
      this.fileServerClass(),
      this.browserFileClass(),
      this.browserFolderClass(),
      this.nodeJSFileClass(),
      this.nodeJSFolderClass(),
      this.packageModelClass(),
      this.packageClass(),
      this.npmDependencyModelClass(),
      this.npmDependencyClass(),
      this.npmPackageModelClass(),
      this.npmPackageClass(),
      this.plantUmlServerModelClass(),
      this.plantUmlServerClass(),
      this.radicalOopGateModelClass(),
      this.radicalOopGateClass(),
      this.nodeShellModelClass(),
      this.nodeShellClass(),
      this.ooshUnitModelClass(),
      this.ooshUnitClass(),
      this.namespaceClass(),
      this.versionClass(),
      this.web4MDAModelClass(),
      this.web4MDAClass(),
      this.m3ElementClass(),
      this.m3AttributeClass(),
      this.m3MethodClass(),
      this.m3RelationshipClass(),
      this.m3ClassClass(),
      this.m1ClassClass(),
      this.m1GraphClass(),
      this.m1LayoutClass(),
      this.m1SampleClass(),
      this.m2AbstractAttributeClass(),
      this.m2AbstractClassClass(),
      this.m2AbstractCollectionClass(),
      this.m2AbstractRelationshipClass(),
      this.m2ES2020AttributeClass(),
      this.m2ES2020ClassClass(),
      this.m2MermaidAttributeClass(),
      this.m2MermaidClassClass(),
      this.m2OoshClassClass(),
      this.m2PlantUmlAttributeClass(),
      this.m2PlantUmlClassClass(),
      this.m2ThinglishClassClass(),
      this.m2ThinglishTypescriptClassClass(),
      this.m2TypescriptAttributeClass(),
      this.m2TypescriptClassClass(),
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

  /** `src/Interface.ts` */
  interfaceClass(): ClassModel {
    return new ClassModel().init({
      uuid: '15f9ac24-2e47-43f3-81be-b452a17a03ab',
      name: 'Interface',
      level: 'M1',
      language: '',
      namespace: '',
      isAbstract: true,
      methods: [
        new MethodModel().init({
          uuid: '6ad81dff-1aef-4bc2-be6c-5e03f5961a80',
          name: 'implements',
          returnType: 'Array<typeof Interface>',
          body: [
            'return [];',
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'b427d42b-b53f-4d61-9570-6357a0d6e24d',
          name: 'typeArguments',
          returnType: 'Record<string, Array<abstract new () => object>>',
          body: [
            'return {};',
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
      ],
    });
  }

  /** `src/Unit.ts` */
  unitClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'ba6a5ee2-f99c-4079-a41c-d32b13b0577b',
      name: 'Unit',
      level: 'M1',
      language: '',
      namespace: '',
      isAbstract: true,
      isInterface: true,
      imports: [
        new ImportModel().init({
          uuid: '441a4943-964c-43d7-8ace-d710b051a5c6',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
        new ImportModel().init({
          uuid: '72b725ba-6db9-4b5d-861f-3a50de72fcd4',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
          isTypeOnly: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '2243342b-29f8-495f-a550-627c0d1941a9',
          name: 'uuid',
          returnType: 'string',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '765575ee-c2a5-4cba-ad34-f1fb7b669ae9',
          name: 'references',
          returnType: 'readonly Readonly<RelationshipModel>[]',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '5a9c6382-5019-42ce-9d6c-2cbd82fa213e',
          name: 'extends Interface',
          kind: 'generalization',
          source: '',
          target: 'Interface',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/Tree.ts` */
  treeClass(): ClassModel {
    return new ClassModel().init({
      uuid: '9fa9afa2-dd64-40b5-bbff-c67ca12c3ef6',
      name: 'Tree',
      level: 'M1',
      language: '',
      namespace: '',
      isAbstract: true,
      isInterface: true,
      typeParameters: ['C extends Tree<any> = Tree<any>'],
      imports: [
        new ImportModel().init({
          uuid: 'd0d67a12-40c4-49b8-90e2-fcc76cc6107e',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '84541e87-fc75-40b9-a37c-5779a2dd2812',
          name: 'extends Interface',
          kind: 'generalization',
          source: '',
          target: 'Interface',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: 'b8be8d46-1762-47c8-bc12-6c6ad553e8d2',
          name: 'parent',
          kind: 'containedBy',
          source: 'Tree',
          target: 'Tree',
          multiplicity: '0..1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: 'e04f60e5-3e14-46bf-92e1-8fe95427d948',
          name: 'children',
          kind: 'contains',
          source: 'Tree',
          target: 'C',
          multiplicity: '0..n',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/MOF/M3/M3Element.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m3ElementClass(): ClassModel {
    return new ClassModel().init({
      uuid: '71982e01-9595-4124-bf11-a766f724a71a',
      name: 'M3Element',
      level: 'M3',
      language: '',
      namespace: 'MOF.M3',
      isAbstract: true,
      isEntry: true,
      typeParameters: ['M extends Model = Model'],
      typeArguments: { UcpComponent: ['M'] },
      imports: [
        new ImportModel().init({
          uuid: 'af8630e7-503e-402b-83fb-53cea8066f2f',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: 'e88f1b64-e997-4be7-8b8e-e7b32ced2665',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '536e6026-09cb-4749-bfde-25941d9cde5d',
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

  /** `src/MOF/M3/M3Attribute.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m3AttributeClass(): ClassModel {
    return new ClassModel().init({
      uuid: '11ae0e62-285f-4228-916e-eba4921eebbc',
      name: 'M3Attribute',
      level: 'M3',
      language: '',
      namespace: 'MOF.M3',
      isEntry: true,
      typeArguments: { M3Element: ['AttributeModel'] },
      imports: [
        new ImportModel().init({
          uuid: '4fd31586-f250-4766-b58e-ee2ee8f06ab5',
          name: 'AttributeModel',
          declaredBy: 'AttributeModel',
        }),
        new ImportModel().init({
          uuid: '8b37d49b-ba28-4be1-b321-e0b06feb802e',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '1a9b3264-0f70-46be-943d-940fc53b918b',
          name: 'M3Element',
          declaredBy: 'M3Element',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '4ecbfcbd-9113-4a80-9835-5f4c0651dd90',
          name: 'defaults',
          returnType: 'Init<AttributeModel>',
          body: [
            'return {',
            '  name: \'M3Attribute\',',
            '  type: \'\',',
            '  visibility: \'public\',',
            '  initializer: \'\',',
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'f9efd9a5-74ea-44a9-803f-f8d6d35a0407',
          name: 'extends M3Element',
          kind: 'generalization',
          source: '',
          target: 'M3Element',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/MOF/M3/M3Method.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m3MethodClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'a327baa8-578b-4277-aa7b-8f4af74f0acb',
      name: 'M3Method',
      level: 'M3',
      language: '',
      namespace: 'MOF.M3',
      isEntry: true,
      typeArguments: { M3Element: ['MethodModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'ab86ad2e-1650-48aa-a2ec-8c7ab72e3f5a',
          name: 'MethodModel',
          declaredBy: 'MethodModel',
        }),
        new ImportModel().init({
          uuid: 'd951238c-eab2-4275-a55a-aba64f47677c',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '8dca6bd4-0a51-4a1a-b2f3-928e241f87ca',
          name: 'M3Element',
          declaredBy: 'M3Element',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '08d8ef74-c1ae-48fd-8fc9-e7865792b353',
          name: 'defaults',
          returnType: 'Init<MethodModel>',
          body: [
            'return {',
            '  name: \'M3Method\',',
            '  returnType: \'\',',
            '  visibility: \'public\',',
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'b375a569-989d-45a1-beef-8968b12a5c9b',
          name: 'extends M3Element',
          kind: 'generalization',
          source: '',
          target: 'M3Element',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/MOF/M3/M3Relationship.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m3RelationshipClass(): ClassModel {
    return new ClassModel().init({
      uuid: '890d337b-2bcd-4d4f-a1de-7c096250818d',
      name: 'M3Relationship',
      level: 'M3',
      language: '',
      namespace: 'MOF.M3',
      isEntry: true,
      typeArguments: { M3Element: ['RelationshipModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'fd9305dd-7a6c-444d-a594-7525d55a1c2b',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: '27c0268f-96e3-435c-bcea-a972c90e8a7f',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '4825c7ab-0d58-4971-bd2e-0310601aaa46',
          name: 'M3Element',
          declaredBy: 'M3Element',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '2d7f9de4-8d13-48e3-aa91-b3d5fe81dc8c',
          name: 'kind',
          returnType: 'RelationshipModel[\'kind\']',
          body: [
            'return this.model.kind ?? \'\';',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '7a8a0490-4333-4ec9-8f8e-5b6954452117',
          name: 'source',
          returnType: 'string',
          body: [
            'return this.model.source ?? \'\';',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'ebcb7a6e-59fb-4a6d-82d0-ba777ff99af9',
          name: 'target',
          returnType: 'string',
          body: [
            'return this.model.target ?? \'\';',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'e8794e0b-7919-4bbb-b749-308dcb7efd70',
          name: 'defaults',
          returnType: 'Init<RelationshipModel>',
          body: [
            'return {',
            '  name: \'M3Relationship\',',
            '  kind: \'\',',
            '  source: \'\',',
            '  target: \'\',',
            '  multiplicity: \'\',',
            '  redefines: \'\',',
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '9fea2386-c146-4b91-9c31-d7fcddc7b327',
          name: 'extends M3Element',
          kind: 'generalization',
          source: '',
          target: 'M3Element',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/MOF/M3/M3Class.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m3ClassClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'bd610094-dbe2-486d-8682-063df0410e15',
      name: 'M3Class',
      level: 'M3',
      language: '',
      namespace: 'MOF.M3',
      isEntry: true,
      typeArguments: { M3Element: ['ClassModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'ff0fbb5f-b70f-4d28-8eec-d9bd79d43296',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: '7f1c5a47-52e7-4305-b0bf-84b7075fa364',
          name: 'M3Attribute',
          declaredBy: 'M3Attribute',
        }),
        new ImportModel().init({
          uuid: '16e18f28-90ff-4239-8669-7a33e5e098ad',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '092b4daa-5de4-4d23-ac88-14f268dc9511',
          name: 'M3Element',
          declaredBy: 'M3Element',
        }),
        new ImportModel().init({
          uuid: 'f0498ecd-2b9c-4833-92a7-b7be88a50e07',
          name: 'M3Method',
          declaredBy: 'M3Method',
        }),
        new ImportModel().init({
          uuid: '79bcd346-2fe8-4723-a1d4-a2f8a86a73d2',
          name: 'M3Relationship',
          declaredBy: 'M3Relationship',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '65b19c18-5335-4b2d-a123-cc543773963b',
          name: 'relationships',
          type: 'M3Relationship[]',
          visibility: 'private',
          initializer: '[]',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '6b303151-ff59-462d-b138-9c1540a2f15b',
          name: 'init',
          parameters: [
            new ParameterModel().init({
              uuid: '7485dfe1-511c-4948-b34c-929dae41b72d',
              name: 'json',
              type: 'Init<ClassModel> | ClassModel',
              defaultValue: 'this.defaults()',
            }),
          ],
          returnType: 'this',
          body: [
            'super.init(json);',
            'this.relationships = [this.contains(new M3Attribute().init()), this.contains(new M3Method().init()), this.contains(new M3Relationship().init())];',
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'b58f9404-55e6-4dc7-939d-c7192b0787d7',
          name: 'contained',
          returnType: 'M3Relationship[]',
          body: [
            'return this.relationships;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '5dfb7d64-9b0b-4459-868a-c1b27740597c',
          name: 'contains',
          parameters: [
            new ParameterModel().init({
              uuid: '45ca1a4d-52f2-4434-8513-83c5a20c038e',
              name: 'target',
              type: 'M3Element',
              defaultValue: '',
            }),
          ],
          returnType: 'M3Relationship',
          body: [
            'return new M3Relationship().init({',
            '  name: `${this.name} contains ${target.name}`,',
            '  kind: \'contains\',',
            '  source: this.name,',
            '  target: target.name,',
            '  multiplicity: \'0..n\',',
            '  redefines: \'\',',
            '});',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'c7df6d3b-1fe5-417f-9f10-6d7803f4d829',
          name: 'defaults',
          returnType: 'Init<ClassModel>',
          body: [
            'return {',
            '  name: \'M3Class\',',
            '  level: \'M3\',',
            '  language: \'\',',
            '  namespace: \'\',',
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '9828fa9f-efef-47f2-aa1e-4993b3d0466f',
          name: 'extends M3Element',
          kind: 'generalization',
          source: '',
          target: 'M3Element',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/MOF/M1/M1Class.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m1ClassClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'd3370471-e449-4d82-bf9e-31178028987a',
      name: 'M1Class',
      level: 'M1',
      language: '',
      namespace: 'MOF.M1',
      isEntry: true,
      typeArguments: { UcpComponent: ['ClassModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'd03f22ac-0f6b-4a6c-89c9-daf4f10b857a',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '7e958aca-62db-429e-9eb3-b1168228e3da',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: '01e0eb5a-3e59-4fdb-a953-514d56251fbd',
          name: 'NodeJSFolder',
          declaredBy: 'NodeJSFolder',
        }),
        new ImportModel().init({
          uuid: '69a1a59e-e0e2-45ea-85d6-eda7461d61d4',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
        new ImportModel().init({
          uuid: 'bf1a920e-c825-4347-a88b-61cac79fef94',
          name: 'M2ES2020Class',
          declaredBy: 'M2ES2020Class',
          isTypeOnly: true,
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '2898a63c-86e0-4660-b156-1de8bac85afc',
          name: 'metaclass',
          type: 'M2ES2020Class | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '61dc745a-6c4b-410a-b3bc-0a51fda2444b',
          name: 'init',
          parameters: [
            new ParameterModel().init({
              uuid: '6462641d-64d9-45ea-b558-d0a87327252e',
              name: 'model',
              type: 'Init<ClassModel> | ClassModel',
              defaultValue: '',
              isOptional: true,
            }),
            new ParameterModel().init({
              uuid: '9447b22b-caf3-4943-b5f6-870575aed18f',
              name: 'metaclass',
              type: 'M2ES2020Class',
              defaultValue: '',
              isOptional: true,
            }),
          ],
          returnType: 'this',
          body: [
            'super.init(model);',
            'this.metaclass = metaclass;',
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '0ebb511f-93a8-4f8d-a863-36f9925b16d6',
          name: 'classModel',
          returnType: 'ClassModel',
          body: [
            'return this.model instanceof ClassModel ? this.model : new ClassModel();',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '70aa62a1-f275-4b1a-b6ad-34118ba70234',
          name: 'extension',
          returnType: 'string',
          body: [
            "return this.metaclass === undefined ? '' : this.metaclass.extensionOf(this.classModel);",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '6ab007e8-2988-4c54-9ac6-a4750d30d304',
          name: 'toSource',
          returnType: 'string',
          body: [
            "return this.metaclass === undefined ? '' : this.metaclass.sourceOf(this.classModel);",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '8eae1e08-2276-4761-abba-9d40b85724f4',
          name: 'save',
          parameters: [
            new ParameterModel().init({
              uuid: '2253a9c3-a383-4539-8dd7-2e48c710cc35',
              name: 'dir',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<string>',
          body: [
            'const source = this.toSource();',
            "if (source === '') return '';",
            'const file = new NodeJSFolder().init({',
            '  name: dir,',
            "}).file(this.extension === '' ? this.name : `${this.name}.${this.extension}`);",
            'await file.writeAtomic(source);',
            'return file.path;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'f1f7b32c-8a6a-439d-badf-d8df9aa22b5c',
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
  /** `src/MOF/M1/M1Graph.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m1GraphClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'b09ecd95-6aa6-4df8-ba40-63e70cea6f1a',
      name: 'M1Graph',
      level: 'M1',
      language: '',
      namespace: 'MOF.M1',
      isEntry: true,
      typeArguments: { UcpComponent: ['ClassModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'f760e7d3-6cf7-46ab-b593-208a4fcbfac9',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: 'b82961f8-220b-4fd2-9635-c8c2bd82826f',
          name: 'NodeJSFolder',
          declaredBy: 'NodeJSFolder',
        }),
        new ImportModel().init({
          uuid: '1b00d010-b747-4afc-bddf-9be9e66ad38c',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '12255917-edd5-4a54-98cf-a06cab8dbae6',
          name: 'PlantUmlServer',
          declaredBy: 'PlantUmlServer',
        }),
        new ImportModel().init({
          uuid: '7da6f930-aca0-4556-975b-40b9e29aa14e',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: '627fc681-2e19-4877-b834-0d846277861c',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
        new ImportModel().init({
          uuid: 'ca07937e-d803-4e38-940f-489cef4aedd5',
          name: 'M1Catalog',
          declaredBy: 'M1Catalog',
        }),
        new ImportModel().init({
          uuid: '44aa0376-5dbd-4160-9f54-6ee2e996c677',
          name: 'M2PlantUmlClass',
          declaredBy: 'M2PlantUmlClass',
        }),
        new ImportModel().init({
          uuid: 'f1bf558a-38cf-4d64-bf59-2eb7f2c149cf',
          name: 'M1Layout',
          declaredBy: 'M1Layout',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '8352ddf3-01a5-4957-901e-8dd1b7ee902c',
          name: 'nodes',
          type: 'ClassModel[]',
          visibility: 'private',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: '36a8be4d-67b6-4416-bd51-7b28a42752de',
          name: 'placed',
          type: 'string[]',
          visibility: 'private',
          initializer: '[]',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '43b84450-db98-4256-a1f5-b9420ea1d55f',
          name: 'fromModel',
          parameters: [
            new ParameterModel().init({
              uuid: 'b20b4fed-f35b-4231-bee3-9680b1a7eae4',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: 'new M1Catalog().init()',
            }),
          ],
          returnType: 'this',
          body: [
            'this.nodes = [...catalog.classes()].sort((a, b) => a.name.localeCompare(b.name));',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '09093f96-e39b-41f8-8462-3922cb917096',
          name: 'focus',
          parameters: [
            new ParameterModel().init({
              uuid: '16790640-14cd-43ae-a74a-de1e94d7ff40',
              name: 'centre',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            "const keep = new Set(this.nodes.filter((n) => n.isInterface || n.name === 'Interface').map((n) => n.name));",
            'this.visit(centre, keep);',
            'this.nodes = this.nodes.filter((n) => keep.has(n.name));',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'b29d818c-a902-4c5b-96c9-af08f366cad4',
          name: 'visit',
          parameters: [
            new ParameterModel().init({
              uuid: 'e99b4e38-993e-420b-a365-0f82b3515aed',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '4310d859-b432-4bdd-aa9b-69f4fcb11b4e',
              name: 'keep',
              type: 'Set<string>',
              defaultValue: '',
            }),
          ],
          returnType: 'void',
          body: [
            'const n = this.nodes.find((x) => x.name === name);',
            'if (n === undefined || keep.has(n.name)) return;',
            'keep.add(n.name);',
            "if (n.superclass !== '') this.visit(this.bare(n.superclass), keep);",
            'for (const i of n.interfaces) this.visit(this.bare(i), keep);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '2fe576a0-899e-4977-b591-3ff3f0417db9',
          name: 'mof',
          parameters: [
            new ParameterModel().init({
              uuid: '65513687-e4da-4f1a-9a45-28c748ed6470',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: 'new M1Catalog().init()',
            }),
          ],
          returnType: 'this',
          body: [
            'const placed = catalog.placedModel();',
            "this.nodes = [...this.nodes.filter((n) => n.namespace === 'MOF' || n.namespace.startsWith('MOF.')), placed].sort((a, b) => a.name.localeCompare(b.name));",
            'this.placed = [placed.name];',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'd707bc01-c3ee-45cb-962e-b41c5b3badd5',
          name: 'chain',
          parameters: [
            new ParameterModel().init({
              uuid: '27a9840b-86f2-40ee-959b-15e63ef225b3',
              name: 'centre',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'ec9ac2c1-8932-4d8e-bc9c-85d3f2dc918e',
              name: 'top',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'const keep = new Set([centre]);',
            'let current = this.nodes.find((n) => n.name === centre);',
            "while (current !== undefined && current.name !== top && current.superclass !== '') {",
            '  const parent = this.bare(current.superclass);',
            '  keep.add(parent);',
            '  current = this.nodes.find((n) => n.name === parent);',
            '}',
            'this.nodes = this.nodes.filter((n) => keep.has(n.name));',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '482e329e-84ee-455c-9215-daa302e5275a',
          name: 'classes',
          returnType: 'ClassModel[]',
          body: [
            'return this.nodes;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'f8e673da-dc93-43fa-916a-0628c43c6ff8',
          name: 'edges',
          returnType: 'RelationshipModel[]',
          body: [
            'const edges = [];',
            'for (const n of this.nodes) {',
            '  for (const r of n.relationships) {',
            "    if (r.kind !== 'generalization' && r.kind !== 'realization' && r.kind !== 'instanceOf') continue;",
            '    if (this.isPresent(r.target)) edges.push(this.edge(n.name, r.target, r.kind));',
            '  }',
            '}',
            'return edges;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '82137de0-b11d-4f43-84a4-b1cc9fc78143',
          name: 'isPresent',
          parameters: [
            new ParameterModel().init({
              uuid: '43c3df08-2b32-4895-892f-c66c0b53f31d',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'return this.nodes.some((n) => n.name === this.bare(name));',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '9f5c9ebe-4d3e-48c3-be1a-25ec49ac2842',
          name: 'roots',
          returnType: 'ClassModel[]',
          body: [
            "return this.nodes.filter((n) => n.superclass === '');",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '06888f93-01cb-4d0a-beb0-c0f2e120ffd6',
          name: 'toSource',
          returnType: 'string',
          body: [
            'return new M2PlantUmlClass().init().graphSource(this.name, this.classes, this.edges, this.placed);',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '4c7fb85a-e7d4-4913-be55-0c8934e319d1',
          name: 'generate',
          parameters: [
            new ParameterModel().init({
              uuid: 'cc84629b-260b-4eee-852e-cd48b52dd863',
              name: 'root',
              type: '',
              defaultValue: "'gen'",
            }),
          ],
          returnType: 'Promise<string[]>',
          body: [
            'const catalog = new M1Catalog().init();',
            'await M1Layout.load(catalog);',
            'const layout = catalog.layout(root);',
            'const pumlDir = new NodeJSFolder().init({',
            "  name: layout.packageFolder('src', 'puml').path,",
            '});',
            'await pumlDir.create();',
            'const puml = pumlDir.file(`${this.name}.puml`);',
            'await puml.writeAtomic(this.toSource());',
            'const server = new PlantUmlServer().init();',
            'if (!(await server.isReachable())) {',
            '  console.log(`M1Graph: no PlantUML server at ${server.url} — ${this.name}.svg SKIPPED (visible skip)`);',
            '  return [puml.path];',
            '}',
            'const svgDir = new NodeJSFolder().init({',
            "  name: layout.packageFolder('src', 'svg').path,",
            '});',
            'await svgDir.create();',
            'const svg = svgDir.file(`${this.name}.svg`);',
            'await svg.writeAtomic(await server.svg(this.toSource()));',
            'return [puml.path, svg.path];',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'a9dd59e5-9d19-4f11-addd-252fc23b9a33',
          name: 'mofOfWeb4MDA',
          returnType: 'M1Graph',
          body: [
            'const catalog = new M1Catalog().init();',
            'return new M1Graph()',
            '  .init({',
            "    name: 'Web4MDA-MOF',",
            "    level: '',",
            "    language: '',",
            "    namespace: '',",
            '  })',
            '  .fromModel(catalog)',
            '  .mof(catalog);',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: 'f89ef934-fdfd-4f24-8bf4-e631175e01cb',
          name: 'm2AbstractClassChain',
          returnType: 'M1Graph',
          body: [
            'return new M1Graph()',
            '  .init({',
            "    name: 'Web4MDA-M2AbstractClass',",
            "    level: '',",
            "    language: '',",
            "    namespace: '',",
            '  })',
            '  .fromModel()',
            "  .chain('M2AbstractClass', 'UcpComponent');",
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: 'dab70467-0bcc-4004-b3ef-69cb272850a9',
          name: 'interfacesOfWeb4MDA',
          returnType: 'M1Graph',
          body: [
            'return new M1Graph()',
            '  .init({',
            "    name: 'Web4MDA-interfaces',",
            "    level: '',",
            "    language: '',",
            "    namespace: '',",
            '  })',
            '  .fromModel()',
            "  .focus('Web4MDA');",
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '6eb360af-2522-4dd8-aee9-35d3c950b1e6',
          name: 'start',
          parameters: [
            new ParameterModel().init({
              uuid: 'd50580e5-1eff-48ed-88c8-93b21cebf8b0',
              name: 'argv',
              type: 'readonly string[]',
              defaultValue: 'globalThis.process?.argv ?? []',
            }),
            new ParameterModel().init({
              uuid: '97ad4fe8-2a99-4ea3-88ee-72d6ac932154',
              name: 'entry',
              type: 'string',
              defaultValue: 'import.meta.url',
            }),
          ],
          returnType: 'boolean',
          body: [
            'if (!super.start(argv, entry)) return false;',
            'void new M1Graph()',
            '  .init()',
            '  .fromModel()',
            '  .generate()',
            '  .then((paths) => paths.forEach((p) => console.log(p)))',
            '  .then(() => M1Graph.interfacesOfWeb4MDA().generate())',
            '  .then((paths) => paths.forEach((p) => console.log(p)))',
            '  .then(() => M1Graph.mofOfWeb4MDA().generate())',
            '  .then((paths) => paths.forEach((p) => console.log(p)))',
            '  .then(() => M1Graph.m2AbstractClassChain().generate())',
            '  .then((paths) => paths.forEach((p) => console.log(p)));',
            'return true;',
          ],
          visibility: 'public',
          isStatic: true,
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '47324dcb-d9ae-41c3-9238-a0a3bd14f677',
          name: 'defaults',
          returnType: 'Init<ClassModel>',
          body: [
            'return {',
            "  name: 'Web4MDA-graph',",
            "  level: '',",
            "  language: '',",
            "  namespace: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '27d96ee7-4cfc-4427-b528-b11663a5833d',
          name: 'bare',
          parameters: [
            new ParameterModel().init({
              uuid: 'eaa0d2a6-0242-46e8-8958-7ee686220c0d',
              name: 'type',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return type.replace(/<.*>$/, '');",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'eb000e17-82fa-4f0d-a9bf-d3158dd6a379',
          name: 'edge',
          parameters: [
            new ParameterModel().init({
              uuid: '94751dd2-02bd-4d0a-8fd5-d52d33432912',
              name: 'source',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '2e2fb4b7-86a5-4756-a923-5b2730910d00',
              name: 'target',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '8d610f83-833b-4445-b6f2-7c4cf9fac36c',
              name: 'kind',
              type: "'generalization' | 'realization' | 'instanceOf'",
              defaultValue: '',
            }),
          ],
          returnType: 'RelationshipModel',
          body: [
            'return new RelationshipModel().init({',
            "  name: `${source} ${kind === 'generalization' ? 'extends' : kind === 'realization' ? 'implements' : 'instanceOf'} ${target}`,",
            '  kind,',
            '  source,',
            '  target,',
            "  multiplicity: '1',",
            "  redefines: '',",
            '});',
          ],
          visibility: 'private',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '2f8fb8f1-3aac-4d08-9932-92e6f784d4e7',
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
  /** `src/MOF/M1/M1Layout.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m1LayoutClass(): ClassModel {
    return new ClassModel().init({
      uuid: '45401807-dd4d-4f7d-b6b6-c7cb6410c7b6',
      name: 'M1Layout',
      level: 'M1',
      language: '',
      namespace: 'MOF.M1',
      isEntry: true,
      typeArguments: { UcpComponent: ['FileModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'f19bbf90-5c81-48c2-a748-91951a51a7dd',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '22003b5a-bc2f-45e7-9d96-a7344a74dba8',
          name: 'DefaultFolder',
          declaredBy: 'DefaultFolder',
        }),
        new ImportModel().init({
          uuid: '9ff80fba-0fae-421f-86f7-7a1593df9268',
          name: 'FileModel',
          declaredBy: 'FileModel',
        }),
        new ImportModel().init({
          uuid: 'ef137725-4b6c-4efc-83b3-752f8bd45dc3',
          name: 'Namespace',
          declaredBy: 'Namespace',
        }),
        new ImportModel().init({
          uuid: 'b859444d-bdab-4fa3-8232-bf27f1d1b291',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
        new ImportModel().init({
          uuid: '6ad307eb-d4b3-4107-9206-5551f6278510',
          name: 'Version',
          declaredBy: 'Version',
        }),
        new ImportModel().init({
          uuid: '53cd2347-d9fe-4568-a4bc-8538785f0d0e',
          name: 'Web4MDA',
          declaredBy: 'Web4MDA',
        }),
        new ImportModel().init({
          uuid: 'e3e5b33f-1eea-47d5-bc51-b26ce9f0a167',
          name: 'M1Catalog',
          declaredBy: 'M1Catalog',
          isTypeOnly: true,
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '935f7375-5299-45af-8624-66eb38717fbf',
          name: 'components',
          type: 'Map<string, new () => UcpComponent>',
          visibility: 'private',
          initializer: 'new Map()',
          isStatic: true,
        }),
        new AttributeModel().init({
          uuid: '6dc8348d-4189-4fd7-881c-28f9720b3e17',
          name: 'root',
          type: 'DefaultFolder | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
        new AttributeModel().init({
          uuid: 'b269c218-69a5-4b7a-8fec-389da2a4d832',
          name: 'pkg',
          type: 'UcpComponent | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
        new AttributeModel().init({
          uuid: '651e5c85-dbeb-491e-83b6-2f5d2cc55507',
          name: 'latest',
          type: 'Version | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
        new AttributeModel().init({
          uuid: 'b23ce509-e5e8-40da-94ac-642adb83a31c',
          name: 'models',
          type: 'Map<string, ClassModel>',
          visibility: 'private',
          initializer: 'new Map()',
        }),
        new AttributeModel().init({
          uuid: '84e4f046-325d-4db7-9078-365f9bb93d9d',
          name: 'owners',
          type: 'Map<string, string>',
          visibility: 'private',
          initializer: 'new Map()',
        }),
        new AttributeModel().init({
          uuid: 'a9d9add4-178d-4879-bf59-8ee73d3f3fff',
          name: 'layers',
          type: 'Map<string, string>',
          visibility: 'private',
          initializer: 'new Map()',
        }),
        new AttributeModel().init({
          uuid: 'a4301984-a570-4147-add3-f5afd0a3f27c',
          name: 'standIn',
          type: '',
          visibility: 'private',
          initializer: 'false',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'c8deda50-acd2-4d11-9ee4-d36e5b9b1a31',
          name: 'packageName',
          returnType: 'string',
          body: [
            "return 'Web4MDA';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '7eea98f0-c600-4837-817c-ea285283b77a',
          name: 'layOut',
          parameters: [
            new ParameterModel().init({
              uuid: '5c58119e-b281-4d31-a8be-29ccfd172e7d',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '9c04108a-51ab-40af-9cb0-d0e6a3bb3d41',
              name: 'rootDirectory',
              type: '',
              defaultValue: "'gen'",
            }),
          ],
          returnType: 'this',
          body: [
            'this.root = new DefaultFolder().init({',
            '  name: rootDirectory,',
            '});',
            "const eamd = this.plain(this.root, 'EAMD.ucp');",
            "const components = this.plain(eamd, 'Components');",
            "this.plain(eamd, 'Scenarios');",
            'this.pkg = new Web4MDA().init();',
            "Namespace.declare('com.ceruleanCircle', components).add(this.pkg);",
            'this.latest = Version.latest(this.pkg);',
            'for (const c of catalog.classes()) this.models.set(c.name, c);',
            'for (const c of catalog.classes()) this.layers.set(c.name, this.layerOf(c));',
            'for (const c of catalog.classes()) this.owners.set(c.name, this.ownerOf(c));',
            'const placed = catalog.placedModel(); // the ONE uncatalogued MOF unit (Tron d2cf919) — PLACED at its fixed location (design (a))',
            'this.models.set(placed.name, placed);',
            'this.layers.set(placed.name, this.layerOf(placed));',
            'this.owners.set(placed.name, this.ownerOf(placed));',
            'M1Layout.components.set(placed.name, catalog.placedClass);',
            'for (const owner of new Set(this.owners.values())) if (owner !== this.packageName) this.component(owner);',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '9663f594-0998-4b7f-9b7a-63f83dd90e84',
          name: 'load',
          parameters: [
            new ParameterModel().init({
              uuid: 'b209bfe6-5557-47de-affc-a9ca891a229e',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<void>',
          body: [
            'const probe = new M1Layout().init();',
            'probe.standIn = true; // a PATH-ONLY layout: component folders are stood in by DefaultFolder — their classes are what this loads',
            'probe.layOut(catalog);',
            'for (const c of catalog.classes()) {',
            '  if (!probe.isComponent(c.name) || M1Layout.components.has(c.name)) continue;',
            "  const specifier = `./${probe.specifier('M1Layout', c.name, 'ts', `${c.name}.js`)}` as const; // the repo MIRRORS the layout (rule 6): the layout's own relative walk, RELATIVE BY TYPE (`./${string}`)",
            '  const module = await import(/* @vite-ignore */ specifier); // a computed specifier: the module is untyped by nature',
            '  const ctor = module[c.name];',
            "  if (ctor === undefined) throw new Error(`M1Layout.load: ${specifier} does not export a class '${c.name}'`);",
            '  M1Layout.components.set(c.name, ctor);',
            '}',
          ],
          visibility: 'public',
          isStatic: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '2bdc397b-fe71-4dae-ac4e-a7b65690c339',
          name: 'layerOf',
          parameters: [
            new ParameterModel().init({
              uuid: '0f8a77b1-1e04-4fe3-9cff-44981db7cf76',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "if (c.isInterface || this.descends(c.name, 'Model') || c.name === 'Model') return 'layer3';",
            "if (this.realises(c.name, 'View')) return 'layer5';",
            "if (this.realises(c.name, 'Process')) return 'layer4'; // the layer-4 marker (oopPO ruling a935551; first Process: BrowserFile)",
            "return 'layer2';",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'c5345553-f5f5-40d9-9808-7752de364b2e',
          name: 'ownerOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'ec0b9865-4d08-4de0-af63-04018ce05988',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'if (c.name === this.packageName) return this.packageName;',
            'if (this.isComponent(c.name)) return c.name;',
            'const binders = [...this.models.values()].filter((k) => this.isComponent(k.name) && this.boundModel(k.name) === c.name).map((k) => k.name);',
            'if (binders.length === 1 && binders[0] !== undefined) return binders[0];',
            'const realisers = [...this.models.values()].filter((k) => k.interfaces.map((i) => this.bare(i)).includes(c.name)).map((k) => k.name);',
            'if (c.isInterface && realisers.length === 1 && realisers[0] !== undefined && this.isComponent(realisers[0])) return realisers[0];',
            'return this.packageName;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '400de074-27b8-4b61-8a0c-4d5b4d80fcd8',
          name: 'classFolder',
          parameters: [
            new ParameterModel().init({
              uuid: '86c463e3-e4de-4738-80f0-215874c8e74c',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'ae7c1730-a983-4ebb-a292-c3bcb56b16dc',
              name: 'directory',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpComponent',
          body: [
            'const owner = this.owners.get(name);',
            'const layer = this.layers.get(name);',
            "if (owner === undefined || layer === undefined) throw new Error(`M1Layout: '${name}' is not a catalogued class \u2014 no layout folder is guessed for it`);",
            'return this.unitFolder(this.versionOf(owner), directory, layer);',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'a89ea456-bc9d-419b-94cc-b210467f997d',
          name: 'packageUnitFolder',
          parameters: [
            new ParameterModel().init({
              uuid: 'a8bdd3a5-5fa4-4ed9-a5a1-34dbdfe765cd',
              name: 'model',
              type: 'ClassModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '08817754-b2c1-4e24-9db2-2240a415ee25',
              name: 'directory',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpComponent',
          body: [
            'return this.unitFolder(this.version, directory, this.layerOf(model));',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'cfa4c975-734c-46f9-b0d3-2ee84ecaeb00',
          name: 'packageFolder',
          parameters: [
            new ParameterModel().init({
              uuid: 'd2ac60f9-e88a-4dc7-a781-4ae6be411873',
              name: 'segments',
              type: 'string[]',
              defaultValue: '',
              isRest: true,
            }),
          ],
          returnType: 'UcpComponent',
          body: [
            'return this.descend(this.version, segments);',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '6a7003a0-882a-4f1e-86e1-af91bfb63bc9',
          name: 'descend',
          parameters: [
            new ParameterModel().init({
              uuid: 'b55b9064-56fd-4008-b5a4-ef3fc53e1154',
              name: 'folder',
              type: 'UcpComponent',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '5843dc4a-ba63-440d-974e-8891fe7c8e57',
              name: 'segments',
              type: 'string[]',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpComponent',
          body: [
            'const [first, ...rest] = segments;',
            'return first === undefined ? folder : this.descend(this.plain(folder, first), rest);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'aeb64d9e-632c-4bc3-ad54-635eb338e338',
          name: 'folders',
          returnType: 'UcpComponent[]',
          body: [
            'return this.root === undefined ? [] : this.collect(this.root, []);',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '59a39610-b880-4153-9286-1a1a82d7ae2e',
          name: 'collect',
          parameters: [
            new ParameterModel().init({
              uuid: '4cb7096f-e6cc-4e2e-bf32-eed28eb6028d',
              name: 'f',
              type: 'UcpComponent',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '2f7c1659-c3bb-437d-ae6b-451aff30ac85',
              name: 'all',
              type: 'UcpComponent[]',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpComponent[]',
          body: [
            'all.push(f);',
            'for (const child of f.children) if (child instanceof UcpComponent) this.collect(child, all);',
            'return all;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '8a3e202a-3bc0-46f1-81a3-c57b8531d48b',
          name: 'specifier',
          parameters: [
            new ParameterModel().init({
              uuid: '2dff2f71-efdc-4fad-baa4-57c1b62c9871',
              name: 'from',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '2b0f41c4-8b1e-4174-96c3-0d85d3af2559',
              name: 'to',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '0285dacb-1e47-400d-aef0-a6671888e6d5',
              name: 'directory',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '9269334e-05b1-4a0e-b233-fbf50adc1b6f',
              name: 'file',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const a = this.classFolder(from, directory).breadcrumb;',
            'const b = this.classFolder(to, directory).breadcrumb;',
            'let common = 0;',
            'while (common < a.length && common < b.length && a[common] === b[common]) common += 1;',
            'const up = a.length - common;',
            "const down = b.slice(common).map((f) => `${f.name}/`).join('');",
            "return `${up === 0 ? './' : '../'.repeat(up)}${down}${file}`;",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '20565b0b-7310-41e6-bff6-27bb64de3708',
          name: 'version',
          returnType: 'Version',
          body: [
            "if (this.latest === undefined) throw new Error('M1Layout: not laid out \u2014 call layOut(catalog) first');",
            'return this.latest;',
          ],
          visibility: 'private',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'ba40c007-a931-4c06-8301-a1173d630010',
          name: 'versionOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'db48909f-5c90-4970-b0ef-736a634254f3',
              name: 'owner',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpComponent',
          body: [
            'if (owner === this.packageName) return this.version;',
            'const component = this.parentOf(owner).children.find((f) => f instanceof UcpComponent && f.name === owner);',
            "if (!(component instanceof UcpComponent)) throw new Error(`M1Layout: component '${owner}' has no folder \u2014 layOut() did not place it`);",
            'return Version.latest(component);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '5ac54973-a549-4f7e-a523-8605131697e5',
          name: 'component',
          parameters: [
            new ParameterModel().init({
              uuid: 'b9eecb13-b62f-4f0e-b89e-1437d7066b65',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'void',
          body: [
            'const ctor = M1Layout.components.get(name) ?? (this.standIn ? DefaultFolder : undefined);',
            "if (ctor === undefined) throw new Error(`M1Layout: component '${name}' is not loaded \u2014 await M1Layout.load(catalog) before layOut()`);",
            'const folder = new ctor().init({',
            '  name: name,',
            '});',
            'this.parentOf(name).add(folder);',
            'Version.latest(folder);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '873d907f-3d1b-4ebf-82ea-555ca9784a81',
          name: 'unitFolder',
          parameters: [
            new ParameterModel().init({
              uuid: '0f6c272a-4b66-4cad-bbc7-a83b850578b9',
              name: 'version',
              type: 'UcpComponent',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'bd7ac846-b1c4-4fe4-8f7e-05f68e2a0c6a',
              name: 'directory',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '80d89123-f83c-404c-928f-2f12bcf8563c',
              name: 'layer',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpComponent',
          body: [
            "return this.plain(this.plain(this.plain(this.plain(version, 'src'), directory), 'EAM'), layer);",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '2262058e-4cd8-4204-9404-85cbd74d67d0',
          name: 'plain',
          parameters: [
            new ParameterModel().init({
              uuid: '27060cf1-32d5-44c3-9d55-584f62344f7e',
              name: 'parent',
              type: 'UcpComponent',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '5193e577-45a0-425c-815b-80867253e376',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpComponent',
          body: [
            'const existing = parent.children.find((f) => f instanceof UcpComponent && f.name === name);',
            'if (existing instanceof UcpComponent) return existing;',
            'const created = new DefaultFolder().init({',
            '  name: name,',
            '});',
            'parent.add(created);',
            'return created;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'eda8c443-0e85-406a-849c-dbaaca5317f1',
          name: 'isComponent',
          parameters: [
            new ParameterModel().init({
              uuid: 'f69e52e0-4a0c-4c1d-8392-0ad3d095e6c3',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            "return name !== this.packageName && this.models.get(name)?.isAbstract !== true && this.descends(name, 'UcpComponent');",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'e0a80321-1a6a-4582-b28b-158bb25a6ef5',
          name: 'parentOf',
          parameters: [
            new ParameterModel().init({
              uuid: '3eed4d76-6fb5-4545-a076-7ccad4f63ca9',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpComponent',
          body: [
            "const namespace = this.models.get(name)?.namespace ?? '';",
            "return namespace === '' ? this.owningPackage : Namespace.declare(namespace, this.owningPackage);",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '6a898b29-324f-42c4-9dbd-f64294012db4',
          name: 'owningPackage',
          returnType: 'UcpComponent',
          body: [
            "if (this.pkg === undefined) throw new Error('M1Layout: not laid out \u2014 call layOut(catalog) first');",
            'return this.pkg;',
          ],
          visibility: 'private',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '4b002e62-4a35-4a3a-874d-6f35c0329052',
          name: 'boundModel',
          parameters: [
            new ParameterModel().init({
              uuid: '72c9b035-f5ee-4b7f-8c79-bb4b003c05fa',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'for (let c = this.models.get(name); c !== undefined; c = this.models.get(this.bare(c.superclass))) {',
            "  const bound = c.typeArguments['UcpComponent']?.[0];",
            '  if (bound !== undefined) return bound;',
            '}',
            "return '';",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '38dc939c-e69e-49a5-be78-47c4ba876276',
          name: 'descends',
          parameters: [
            new ParameterModel().init({
              uuid: 'c80f1f50-44de-48be-82f1-4470c7e6b6b8',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'cba6fc2e-e93f-4dac-8751-be6155094624',
              name: 'ancestor',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            "const seen = new Set(['']); // typed by its element; '' is never a superclass (the loop stops on it)",
            "for (let s = this.bare(this.models.get(name)?.superclass ?? ''); s !== '' && !seen.has(s); s = this.bare(this.models.get(s)?.superclass ?? '')) {",
            '  if (s === ancestor) return true;',
            '  seen.add(s);',
            '}',
            'return false;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'fa2402b5-27ae-47dd-94bb-7d9266617681',
          name: 'realises',
          parameters: [
            new ParameterModel().init({
              uuid: '94cdd56e-f895-4462-923b-ca66bfd9408b',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '0e1fb8e4-97ff-47dc-a012-ae59e5336398',
              name: 'iface',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'for (let c = this.models.get(name); c !== undefined; c = this.models.get(this.bare(c.superclass))) {',
            '  if (c.interfaces.map((i) => this.bare(i)).includes(iface)) return true;',
            '}',
            'return false;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '2336d60b-edc4-4d73-b5a7-192a7223d3f6',
          name: 'bare',
          parameters: [
            new ParameterModel().init({
              uuid: '63c644b2-dc1b-4786-aa26-c7b6c10592ae',
              name: 'type',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return type.replace(/<.*$/, '');",
          ],
          visibility: 'private',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'cf3537f5-5bb6-4d92-87b8-d151cbd28502',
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
  /** `src/MOF/M1/M1Sample.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m1SampleClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'ede1a9d3-3625-4802-aaa1-3401385c3fd8',
      name: 'M1Sample',
      level: 'M1',
      language: '',
      namespace: 'MOF.M1',
      isEntry: true,
      typeArguments: { UcpComponent: ['ClassModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'f5ac4063-d32b-4186-a3d4-9e9b65bc3df2',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: 'd8f405cc-5613-48d2-a2d0-29b43dd84c96',
          name: 'NodeJSFile',
          declaredBy: 'NodeJSFile',
        }),
        new ImportModel().init({
          uuid: '7120e9bc-334b-461d-a5bf-50c868078965',
          name: 'NodeJSFolder',
          declaredBy: 'NodeJSFolder',
        }),
        new ImportModel().init({
          uuid: '197d8d78-0e53-407e-811a-cef0bbddc74b',
          name: 'File',
          declaredBy: 'File',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: '712683f5-bfe3-4dd4-9b15-61fc4141cd63',
          name: 'Folder',
          declaredBy: 'Folder',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: '541b5563-427c-413c-8725-b6ee3dfb0685',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'a209f173-1a99-40db-8ecf-b28df5f4da2e',
          name: 'PlantUmlServer',
          declaredBy: 'PlantUmlServer',
        }),
        new ImportModel().init({
          uuid: 'd3e32979-d5d4-45bc-87cf-67fd87b1e9ca',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: '87ee0e90-fbbc-4b8e-b719-24f03644febf',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
        new ImportModel().init({
          uuid: '4f257450-d473-44cb-86b8-12ab36fef483',
          name: 'UcpUnit',
          declaredBy: 'UcpUnit',
        }),
        new ImportModel().init({
          uuid: 'a09513ba-392e-47b8-b53d-79b5817a0e31',
          name: 'Web4MDA',
          declaredBy: 'Web4MDA',
        }),
        new ImportModel().init({
          uuid: '1f448026-3724-4471-9e59-94dc756f4fe8',
          name: 'M1Catalog',
          declaredBy: 'M1Catalog',
        }),
        new ImportModel().init({
          uuid: '62ea6f31-0439-4d3e-a4e1-4a9c7d4d486a',
          name: 'M2PlantUmlClass',
          declaredBy: 'M2PlantUmlClass',
        }),
        new ImportModel().init({
          uuid: '3139e9ce-855a-41cc-9d9a-eef32e7241c0',
          name: 'M1Layout',
          declaredBy: 'M1Layout',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '9dbe2f70-87e4-4c25-8b8f-b125625cdeea',
          name: 'root',
          type: 'UcpComponent | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '6b524977-0b33-4e6a-b29f-44c9ce94f7ee',
          name: 'fromModel',
          returnType: 'this',
          body: [
            'this.root = new Web4MDA().init().sample();',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '6e7c0fb3-d12c-4735-a4ee-f01e8365bbf2',
          name: 'units',
          returnType: 'UcpUnit[]',
          body: [
            'return this.root === undefined ? [] : this.collect(this.root, []);',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '4c1b5283-04d9-4ca2-a40a-0c107cf702f3',
          name: 'collect',
          parameters: [
            new ParameterModel().init({
              uuid: '41aca674-9ecf-473e-a715-16c0733c299b',
              name: 'u',
              type: 'UcpUnit',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '10492c2a-fa05-481a-af25-65bd1bf62271',
              name: 'out',
              type: 'UcpUnit[]',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpUnit[]',
          body: [
            'out.push(u);',
            'for (const end of this.containments(u)) for (const child of this.held(u, end.name)) this.collect(child, out);',
            'return out;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '5e51ee0f-0323-4421-a230-6ee41a95802a',
          name: 'links',
          returnType: 'RelationshipModel[]',
          body: [
            'const out = [];',
            'for (const u of this.units) {',
            '  for (const end of this.containments(u)) {',
            '    for (const child of this.held(u, end.name)) {',
            '      out.push(',
            '        new RelationshipModel().init({',
            '          name: end.name,',
            "          kind: 'contains',",
            '          source: u.uuid,',
            '          target: child.uuid,',
            '          multiplicity: end.multiplicity,',
            "          redefines: '',",
            '        }),',
            '      );',
            '    }',
            '  }',
            '}',
            'return out;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '7997fe77-f6a8-4eb0-bb3d-bb3eeedd5b95',
          name: 'toSource',
          returnType: 'string',
          body: [
            'return new M2PlantUmlClass().init().objectSource(this.name, this.units, this.links);',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '57f689d4-4827-4e69-bf26-3341456f5879',
          name: 'markdownOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'c3f7134a-fcec-4c44-8035-108f9ab732b9',
              name: 'file',
              type: 'UcpComponent',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "const name = file.path.split('/').pop() ?? file.path;",
            'return `# ${name}\\n\\nA sample file created by Web4MDA at M0.\\n\\n- uuid: ${file.uuid}\\n- path: ${file.path}\\n- class: ${file.constructor.name}\\n`;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'ac9eb9d2-58d7-4169-ac48-204c9ee9be59',
          name: 'generate',
          parameters: [
            new ParameterModel().init({
              uuid: 'd5b33710-6326-4af1-9418-154dedbb3406',
              name: 'root',
              type: '',
              defaultValue: "'gen'",
            }),
          ],
          returnType: 'Promise<string[]>',
          body: [
            'const catalog = new M1Catalog().init();',
            'await M1Layout.load(catalog);',
            'const layout = catalog.layout(root);',
            'const written = [];',
            'const pumlDir = new NodeJSFolder().init({',
            "  name: layout.packageFolder('src', 'puml').path,",
            '});',
            'await pumlDir.create();',
            'const puml = pumlDir.file(`${this.name}.puml`);',
            'await puml.writeAtomic(this.toSource());',
            'written.push(puml.path);',
            "// the M0 sample is INSTANCES, not class units: it lives under the Package's own `latest/test` (AC5 \u2014 derived)",
            "const base = layout.packageFolder('test').path;",
            'for (const u of this.units) {',
            '  if (!(u instanceof UcpComponent)) continue;',
            '  if (this.declaresFile(u)) {',
            '    const file = new NodeJSFile().init({',
            '      name: `${base}/${u.path}`,',
            '    });',
            '    await file.writeAtomic(this.markdownOf(u));',
            '    written.push(file.path);',
            '  } else if (this.declaresFolder(u)) {',
            '    await new NodeJSFolder().init({',
            '      name: `${base}/${u.path}`,',
            '    }).create();',
            '  }',
            '}',
            'const server = new PlantUmlServer().init();',
            'if (!(await server.isReachable())) {',
            '  console.log(`M1Sample: no PlantUML server at ${server.url} — ${this.name}.svg SKIPPED (visible skip)`);',
            '  return written;',
            '}',
            'const svgDir = new NodeJSFolder().init({',
            "  name: layout.packageFolder('src', 'svg').path,",
            '});',
            'await svgDir.create();',
            'const svg = svgDir.file(`${this.name}.svg`);',
            'await svg.writeAtomic(await server.svg(this.toSource()));',
            'written.push(svg.path);',
            'return written;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'c06de640-b5a5-4aca-bf81-f4afb35d3827',
          name: 'start',
          parameters: [
            new ParameterModel().init({
              uuid: '83a95351-3b01-4651-8c15-a8c901a5fa6f',
              name: 'argv',
              type: 'readonly string[]',
              defaultValue: 'globalThis.process?.argv ?? []',
            }),
            new ParameterModel().init({
              uuid: 'b8768795-81ec-46f5-8048-79873ae83978',
              name: 'entry',
              type: 'string',
              defaultValue: 'import.meta.url',
            }),
          ],
          returnType: 'boolean',
          body: [
            'if (!super.start(argv, entry)) return false;',
            'void new M1Sample()',
            '  .init()',
            '  .fromModel()',
            '  .generate()',
            '  .then((paths) => paths.forEach((p) => console.log(p)));',
            'return true;',
          ],
          visibility: 'public',
          isStatic: true,
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '7f991727-8509-4934-a0b9-2b07c0801c89',
          name: 'defaults',
          returnType: 'Init<ClassModel>',
          body: [
            'return {',
            "  name: 'Web4MDA-sample',",
            "  level: '',",
            "  language: '',",
            "  namespace: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '5e2ccce0-cd88-434d-bd24-a3b2105ac77f',
          name: 'implemented',
          parameters: [
            new ParameterModel().init({
              uuid: '7784be61-ca23-424d-b0e8-1a837bd97b98',
              name: 'u',
              type: 'UcpUnit',
              defaultValue: '',
            }),
          ],
          returnType: 'unknown[]',
          body: [
            "const declared = Reflect.get(u.constructor, 'implements');",
            'return Array.isArray(declared) ? declared : [];',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '702e1ac0-b9b8-48e8-8999-f12a78989cc1',
          name: 'declaresFile',
          parameters: [
            new ParameterModel().init({
              uuid: '91189c95-dd04-4796-8b2a-b68857213801',
              name: 'u',
              type: 'UcpUnit',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'return this.implemented(u).includes(File);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'd3c11a55-b448-4a0f-acb1-8632bce8409d',
          name: 'declaresFolder',
          parameters: [
            new ParameterModel().init({
              uuid: '55a0f662-65b7-401d-b361-d83e5071a5e2',
              name: 'u',
              type: 'UcpUnit',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'return this.implemented(u).includes(Folder);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'cfca664b-08b7-4b8e-ac87-d76e9b8c2c42',
          name: 'containments',
          parameters: [
            new ParameterModel().init({
              uuid: '38565aaf-bf73-4de1-82c9-7359120b000a',
              name: 'u',
              type: 'UcpUnit',
              defaultValue: '',
            }),
          ],
          returnType: 'RelationshipModel[]',
          body: [
            'const models = new M1Catalog().init().classes();',
            'return this.ends(models, u.constructor.name, []);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'f749f83b-a0f2-4507-af44-e0f88a5aa40b',
          name: 'ends',
          parameters: [
            new ParameterModel().init({
              uuid: 'd7bd562c-26da-423d-adf6-9197a0a0daa6',
              name: 'models',
              type: 'ClassModel[]',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '5605a6df-4319-4bf8-8133-cd0f1157df26',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'f1683122-8035-4275-bddb-f80ebee0820b',
              name: 'found',
              type: 'RelationshipModel[]',
              defaultValue: '',
            }),
          ],
          returnType: 'RelationshipModel[]',
          body: [
            'const c = models.find((m) => m.name === name);',
            "if (name === '' || c === undefined) return found;",
            "found.push(...c.relationships.filter((r) => r.kind === 'contains' && !found.some((e) => e.name === r.name)));",
            "return this.ends(models, c.superclass.replace(/<.*>$/, ''), found);",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'c7f2e057-3593-42f1-a09c-4bc9235b53d6',
          name: 'held',
          parameters: [
            new ParameterModel().init({
              uuid: '4642edc3-348f-4074-a60d-bfa1fc4600f3',
              name: 'u',
              type: 'UcpUnit',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '93b91d41-590f-436e-9ff0-68d5b5ad15d9',
              name: 'end',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpUnit[]',
          body: [
            'const value = Reflect.get(u, end);',
            'return Array.isArray(value) ? value.filter((v) => v instanceof UcpUnit) : [];',
          ],
          visibility: 'private',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'e6f589d5-0e1e-4190-8ab4-e473e28b76f2',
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
  /** `src/MOF/M2/M2AbstractAttribute.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m2AbstractAttributeClass(): ClassModel {
    return new ClassModel().init({
      uuid: '58cd958f-9e07-4d7c-bcb3-68b481082db8',
      name: 'M2AbstractAttribute',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      typeArguments: { UcpComponent: ['AttributeModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'f3202775-0ab2-47e1-977a-816040fe2673',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: '02b20297-2ad4-4ba0-99e8-7aec56c2c9a8',
          name: 'AttributeModel',
          declaredBy: 'AttributeModel',
        }),
        new ImportModel().init({
          uuid: '6e1c3656-699a-4d12-84bd-19c4c16cf666',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
        new ImportModel().init({
          uuid: 'ebdeed59-045a-4aa4-a693-19ec709f6562',
          name: 'M3Attribute',
          declaredBy: 'M3Attribute',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'c56eabf1-82a8-4549-9e86-ce4e81197ffb',
          name: 'attribute',
          returnType: 'AttributeModel',
          body: [
            'return this.model instanceof AttributeModel ? this.model : new AttributeModel();',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'a5ee1562-83fe-4cd6-bd2e-2d78db41d25c',
          name: 'toSource',
          returnType: 'string',
          body: [
            'const a = this.attribute;',
            "return `${a.name}${a.type === '' ? '' : `: ${a.type}`}${a.initializer === '' ? '' : ` = ${a.initializer}`}`;",
          ],
          visibility: 'public',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '0eed83f8-57e5-4c02-8fd4-b8740599b8fb',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
        }),
        // instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2AbstractAttribute called new M3Attribute()) — spec/mof-self.md rule 2
        new RelationshipModel().init({
          uuid: 'da99b138-dd91-4bdd-9a18-425fb89802ef',
          name: 'instanceOf M3Attribute',
          kind: 'instanceOf',
          source: '',
          target: 'M3Attribute',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
  /** `src/MOF/M2/M2AbstractClass.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m2AbstractClassClass(): ClassModel {
    return new ClassModel().init({
      uuid: '464ba3b0-bb38-4966-baba-f6d15fde48d2',
      name: 'M2AbstractClass',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '783e88ce-21a8-4e3c-a970-abfb857c9389',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: '3c4567cd-9d0b-43d0-be9a-3b1a6f097ec6',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '0edc798d-1248-44f2-bc6d-5cce20444acc',
          name: 'M1Catalog',
          declaredBy: 'M1Catalog',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '186c98e3-dda4-4477-a77c-13cd42381019',
          name: 'M1Class',
          declaredBy: 'M1Class',
        }),
        new ImportModel().init({
          uuid: '212aab8f-70e6-467e-8840-0f4481683d2f',
          name: 'M2TypescriptClass',
          declaredBy: 'M2TypescriptClass',
        }),
        new ImportModel().init({
          uuid: '184199b3-3ce3-4aad-b054-a9b7f5892e21',
          name: 'M3Class',
          declaredBy: 'M3Class',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '5a581d3d-e8ae-4ee2-9ed3-b3ed2d2f5c22',
          name: 'create',
          parameters: [
            new ParameterModel().init({
              uuid: 'fa70f8a1-5df3-49b4-9762-b5d54bf6d5a6',
              name: 'classModel',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'M1Class',
          body: [
            'const m1 = new ClassModel().init({',
            '  ...classModel.toJSON(),',
            '  isAbstract: true,',
            '});',
            'return super.create(m1);',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '19a9e4b4-4c28-4940-b863-0d7245f2712e',
          name: 'createExisting',
          parameters: [
            new ParameterModel().init({
              uuid: 'f52a5c2a-aa57-4d5e-9168-e1ef7378a58f',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }),
          ],
          returnType: 'M1Class[]',
          body: [
            'return catalog.abstractClasses().map((c) => this.create(c));',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '50165e96-321e-40f5-a09a-aa1ea41035db',
          name: 'defaults',
          returnType: 'Init<ClassModel>',
          body: [
            'return {',
            '  ...super.defaults(),',
            "  name: 'M2AbstractClass',",
            '  isAbstract: true,',
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'b98eaba7-5f7d-400e-8c82-0d5d17790130',
          name: 'extends M2TypescriptClass',
          kind: 'generalization',
          source: '',
          target: 'M2TypescriptClass',
          multiplicity: '1',
          redefines: '',
        }),
        // instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2AbstractClass called new M3Class()) — spec/mof-self.md rule 2
        new RelationshipModel().init({
          uuid: '4bfbfec2-dd22-4bfd-a67e-22ebbd9fddc6',
          name: 'instanceOf M3Class',
          kind: 'instanceOf',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
  /** `src/MOF/M2/M2AbstractCollection.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m2AbstractCollectionClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'a9e91279-65c9-4406-90f3-c34e8472053f',
      name: 'M2AbstractCollection',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: 'c72b9699-aac6-4b1a-8a47-085311acfd8f',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: '93f8a4b1-6d68-4f2a-906e-aecddfeb6f7a',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '7da4e5b1-8cae-479d-8797-fa22670453bd',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: '25dedde6-f067-4f7c-89ba-461015f57a47',
          name: 'M2AbstractRelationship',
          declaredBy: 'M2AbstractRelationship',
        }),
        new ImportModel().init({
          uuid: 'b494548f-9511-4f3e-82d9-76f782bd1afa',
          name: 'M3Relationship',
          declaredBy: 'M3Relationship',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'aea8ab51-8c6a-4866-a682-84e6da99522f',
          name: 'multiplicity',
          returnType: "RelationshipModel['multiplicity']",
          body: [
            "return this.relationship.multiplicity === '' ? '0..n' : this.relationship.multiplicity;",
          ],
          visibility: 'public',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'a4132b44-43f1-4136-90e3-b1875bdf1998',
          name: 'defaults',
          returnType: 'Init<RelationshipModel>',
          body: [
            'return {',
            '  ...super.defaults(),',
            "  multiplicity: '0..n',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '2991beed-0fa1-45dd-9f56-3f9960c13dc7',
          name: 'extends M2AbstractRelationship',
          kind: 'generalization',
          source: '',
          target: 'M2AbstractRelationship',
          multiplicity: '1',
          redefines: '',
        }),
        // instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2AbstractCollection called new M3Relationship()) — spec/mof-self.md rule 2
        new RelationshipModel().init({
          uuid: '02f385a2-16c2-46d8-bee1-9988f0e17951',
          name: 'instanceOf M3Relationship',
          kind: 'instanceOf',
          source: '',
          target: 'M3Relationship',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
  /** `src/MOF/M2/M2AbstractRelationship.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m2AbstractRelationshipClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'b6ffc2b0-44d5-426e-af90-95f1f8d28465',
      name: 'M2AbstractRelationship',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      typeArguments: { UcpComponent: ['RelationshipModel'] },
      imports: [
        new ImportModel().init({
          uuid: '7efd24fc-42a9-4a8e-857f-efa77b5f37c0',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: 'e06a7263-a366-4dc2-be02-649efb1f0993',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '0fb437f2-4559-413c-aa15-00b2f14dedf6',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: '6b480457-19f1-4815-923b-dd59545e5ede',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
        new ImportModel().init({
          uuid: '14ef8b48-3f19-4c21-9592-3e2ea20492e6',
          name: 'M3Relationship',
          declaredBy: 'M3Relationship',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'b20e5ce6-a52c-4dbc-ba5c-8d93b73d2580',
          name: 'relationship',
          returnType: 'RelationshipModel',
          body: [
            'return this.model instanceof RelationshipModel ? this.model : new RelationshipModel();',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '341f6903-dfcc-4a5c-9669-c5991f30420a',
          name: 'kind',
          returnType: "RelationshipModel['kind']",
          body: [
            'return this.relationship.kind;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '8be3cc10-a92e-47d9-bae0-a4f49357ff5a',
          name: 'source',
          returnType: 'string',
          body: [
            'return this.relationship.source;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '9df8eacb-cd1a-4090-9ae4-974f3d43c492',
          name: 'target',
          returnType: 'string',
          body: [
            'return this.relationship.target;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '0ab59cc4-3666-4143-8adf-9c28a773f82b',
          name: 'redefines',
          returnType: 'string',
          body: [
            'return this.relationship.redefines;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '8488a731-9eea-452e-978c-1b9a9fb3bcd2',
          name: 'multiplicity',
          returnType: "RelationshipModel['multiplicity']",
          body: [
            "return this.relationship.multiplicity === '' ? '0..1' : this.relationship.multiplicity;",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '92bedd2b-1fe6-4605-b19a-230b4ee1a55b',
          name: 'isMany',
          returnType: 'boolean',
          body: [
            "return this.multiplicity.endsWith('n');",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'b493e8b4-04ec-4960-98ad-e85c477929b7',
          name: 'isOptional',
          returnType: 'boolean',
          body: [
            "return this.multiplicity.startsWith('0');",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '8a12ed31-7a4d-4367-8869-1e2482cb6984',
          name: 'toSource',
          returnType: 'string',
          body: [
            'return `${this.name}: ${this.target} ${this.multiplicity}`;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'df17d1fa-dfab-44ec-8452-cfcd5018ce68',
          name: 'defaults',
          returnType: 'Init<RelationshipModel>',
          body: [
            'return {',
            "  name: '',",
            "  kind: '',",
            "  source: '',",
            "  target: '',",
            "  multiplicity: '0..1',",
            "  redefines: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '2d829725-7e56-453f-a5f2-f13f915241bf',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
        }),
        // instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2AbstractRelationship called new M3Relationship()) — spec/mof-self.md rule 2
        new RelationshipModel().init({
          uuid: 'c5b66915-d25b-4487-a93d-cb4729d32278',
          name: 'instanceOf M3Relationship',
          kind: 'instanceOf',
          source: '',
          target: 'M3Relationship',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
  /** `src/MOF/M2/M2ES2020Attribute.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m2ES2020AttributeClass(): ClassModel {
    return new ClassModel().init({
      uuid: '656e822b-e097-47c5-bc90-3f227422263b',
      name: 'M2ES2020Attribute',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '1fbc5b5f-2dd5-411c-b62c-bbbcd91c29d9',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: 'cb970952-f625-4e28-8e9e-0ae4b721b870',
          name: 'M3Attribute',
          declaredBy: 'M3Attribute',
        }),
        new ImportModel().init({
          uuid: '0b583b05-9df5-4945-889f-012f06f73155',
          name: 'M2AbstractAttribute',
          declaredBy: 'M2AbstractAttribute',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'aa295e0c-526f-4a11-ae5a-53712456900f',
          name: 'toSource',
          returnType: 'string',
          body: [
            'const a = this.attribute;',
            "return `${a.isStatic ? 'static ' : ''}${a.name} = ${a.initializer};`;",
          ],
          visibility: 'public',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '518814b0-a644-43f3-8357-cd354074578a',
          name: 'extends M2AbstractAttribute',
          kind: 'generalization',
          source: '',
          target: 'M2AbstractAttribute',
          multiplicity: '1',
          redefines: '',
        }),
        // instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2ES2020Attribute called new M3Attribute()) — spec/mof-self.md rule 2
        new RelationshipModel().init({
          uuid: '1e6b8dff-68a6-41cb-a429-89b57deddb2d',
          name: 'instanceOf M3Attribute',
          kind: 'instanceOf',
          source: '',
          target: 'M3Attribute',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
  /** `src/MOF/M2/M2ES2020Class.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m2ES2020ClassClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'bcfb1c93-fe8e-496a-a9ba-602554d1f936',
      name: 'M2ES2020Class',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      typeArguments: { UcpComponent: ['ClassModel'] },
      imports: [
        new ImportModel().init({
          uuid: '6c2c3f3a-2b37-4fd9-9fd3-6f2830f7890c',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: 'ed286c3b-cc52-44dd-a825-eac10400dfc9',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'db2824f6-474b-444d-9a27-2589dcc178e7',
          name: 'AttributeModel',
          declaredBy: 'AttributeModel',
        }),
        new ImportModel().init({
          uuid: 'be4a8bd5-8dd4-486e-957e-49d071fed920',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: 'eaa2e69f-455d-4fe5-87b0-23764bca0379',
          name: 'ImportModel',
          declaredBy: 'ImportModel',
        }),
        new ImportModel().init({
          uuid: '84e3141e-7fa4-44ac-84b6-f90f418e57fa',
          name: 'M1Catalog',
          declaredBy: 'M1Catalog',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '9eb0b53b-9f27-4f86-8a0f-20bfded18628',
          name: 'M1Layout',
          declaredBy: 'M1Layout',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '2a426a62-d235-47ab-aa2a-9eb88c8fcfc6',
          name: 'M1Class',
          declaredBy: 'M1Class',
        }),
        new ImportModel().init({
          uuid: 'f9de46fe-d12e-479b-8202-a986babf8be3',
          name: 'MethodModel',
          declaredBy: 'MethodModel',
        }),
        new ImportModel().init({
          uuid: 'cc1dbebe-7d02-4256-a587-8666870b4eb3',
          name: 'ParameterModel',
          declaredBy: 'ParameterModel',
        }),
        new ImportModel().init({
          uuid: '3dc231dc-9f7b-422a-b225-e317de1bbeef',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: '6395632f-936b-4a50-8157-9a860a0385b6',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
        new ImportModel().init({
          uuid: 'a0059a28-2145-4506-a155-c749d2733d72',
          name: 'M3Class',
          declaredBy: 'M3Class',
        }),
        new ImportModel().init({
          uuid: 'dcff3321-5379-42a4-a7a4-89d46cd3549e',
          name: 'M2AbstractCollection',
          declaredBy: 'M2AbstractCollection',
        }),
        new ImportModel().init({
          uuid: '81d5fb1e-2dae-49ac-89a1-ec7a5966204c',
          name: 'M2AbstractRelationship',
          declaredBy: 'M2AbstractRelationship',
        }),
        new ImportModel().init({
          uuid: 'b034e922-fe1f-4d64-8979-5333d828cba9',
          name: 'M2ES2020Attribute',
          declaredBy: 'M2ES2020Attribute',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '6cecf27c-585c-4467-8966-5ca19e692352',
          name: 'layout',
          type: 'M1Layout | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'af4b602b-4fb6-4fb2-b1d4-5a0142677310',
          name: 'language',
          returnType: 'string',
          body: [
            "return this.model.language ?? '';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'cd65f57b-0588-4233-969e-8c8fbf0185ad',
          name: 'extension',
          returnType: 'string',
          body: [
            "return 'js';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '944b97ea-a394-4646-9dde-ddf40142eedb',
          name: 'extensionOf',
          parameters: [
            new ParameterModel().init({
              uuid: '62315c45-8da1-4b21-9500-4a64789f4054',
              name: '_c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return this.extension;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'bd95a4fb-9658-4033-b66e-af791babf400',
          name: 'directory',
          returnType: 'string',
          body: [
            'return this.extension;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '65e7cc97-cf36-4635-af16-9cae62ed0ddc',
          name: 'within',
          parameters: [
            new ParameterModel().init({
              uuid: '04e84f87-86e0-4e1f-92e7-68570f42c949',
              name: 'layout',
              type: 'M1Layout',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'this.layout = layout;',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'e6af22c1-be9e-440f-86a1-dcf94f3b3cea',
          name: 'importFileOf',
          parameters: [
            new ParameterModel().init({
              uuid: '36877e98-da58-4754-9b45-0959ecbdbddb',
              name: 'i',
              type: 'ImportModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return `${i.declaredBy}.js`;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '6b465392-910e-4ba4-ad47-f0dde6517fb1',
          name: 'specifier',
          parameters: [
            new ParameterModel().init({
              uuid: 'e1e7a377-f683-4f47-9e43-b5be6a26b456',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '9394230c-b1d8-406f-8e18-ad14faadfc9c',
              name: 'i',
              type: 'ImportModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const file = this.importFileOf(i);',
            'return this.layout === undefined ? `./${file}` : this.layout.specifier(c.name, i.declaredBy, this.directory, file);',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '53b166f4-f87e-4154-90c2-f564bd0932df',
          name: 'create',
          parameters: [
            new ParameterModel().init({
              uuid: '5468665d-ac8c-453e-af51-17a21a3890fa',
              name: 'classModel',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'M1Class',
          body: [
            'const m1 = new ClassModel().init({',
            '  ...classModel.toJSON(),',
            "  level: 'M1',",
            '  language: this.language,',
            '});',
            'return new M1Class().init(m1, this);',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '35ee779c-0a44-4cf6-89cb-bd91eefba984',
          name: 'createExisting',
          parameters: [
            new ParameterModel().init({
              uuid: '424e0fb3-863b-44ed-a477-e39afbf06525',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }),
          ],
          returnType: 'M1Class[]',
          body: [
            'return catalog.classes().map((c) => this.create(c));',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '5cc323bf-5d07-48cd-8bf0-fdcda8782702',
          name: 'derived',
          parameters: [
            new ParameterModel().init({
              uuid: '16b55ec0-3ed5-4173-aaeb-cff915c2514b',
              name: '_m1',
              type: 'M1Class',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '67db0fde-7502-4d5e-83b8-32cf33025413',
              name: '_layout',
              type: 'M1Layout',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<string[]>',
          body: [
            'return [];',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '5e28a8cc-e845-48fe-a0f1-895a2a0128b5',
          name: 'sourceOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'b43796e4-5e5b-4f7b-aaf0-01f395bcb8dd',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const lines = this.importLines(c);',
            "if (lines.length > 0) lines.push('');",
            'lines.push(...this.typeAliasLines(c));',
            'lines.push(this.classHeader(c));',
            'for (const a of c.attributes) lines.push(this.attributeLine(a));',
            'if (!c.isInterface) for (const r of this.fieldEnds(c)) lines.push(...this.relationshipFieldLines(this.end(r)));',
            'lines.push(...this.constructorLines(c));',
            'if (c.isInterface) for (const r of this.fieldEnds(c)) lines.push(...this.relationshipMemberLines(this.end(r), c));',
            'for (const m of c.methods.filter((m) => this.renders(m))) {',
            "  lines.push('');",
            '  lines.push(...this.methodLines(m, c));',
            '}',
            "lines.push('}');",
            'if (c.isEntry) {',
            "  lines.push('');",
            '  lines.push(`${c.name}.start();`);',
            '}',
            "return lines.join('\\n') + '\\n';",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '90542aa1-2c8b-4467-8b85-83bf609cd6da',
          name: 'defaults',
          returnType: 'Init<ClassModel>',
          body: [
            'return {',
            "  name: 'M2ES2020Class',",
            "  level: 'M2',",
            "  language: 'ES2020',",
            "  namespace: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '7adf338f-4cd9-43a7-91eb-33e24af54015',
          name: 'importLines',
          parameters: [
            new ParameterModel().init({
              uuid: '0e12d725-47a7-4962-a5d7-d4acb893c76c',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'return c.imports.filter((i) => !i.isTypeOnly).map((i) => this.importLine(i, c));',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'b956d980-0c37-4080-aada-14858de1dfcd',
          name: 'importLine',
          parameters: [
            new ParameterModel().init({
              uuid: '62a0d5b8-120d-4367-b942-da6de05e7bc2',
              name: 'i',
              type: 'ImportModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '7f245260-920e-4e2b-bf5d-f09866cdb624',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return `import { ${i.name} } from '${this.specifier(c, i)}';`;",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'e1f6facb-3ca3-420c-9f77-7ae8b4f00600',
          name: 'ends',
          parameters: [
            new ParameterModel().init({
              uuid: 'f5ad8d02-a161-4c56-8ee4-474b78f14f31',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'RelationshipModel[]',
          body: [
            "return c.relationships.filter((r) => r.kind === 'contains' || r.kind === 'containedBy');",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'd990d843-c0e6-4313-a0f7-37a1e1c4d56d',
          name: 'fieldEnds',
          parameters: [
            new ParameterModel().init({
              uuid: '562c9fdf-addf-438c-a7dd-5827b4fe0502',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'RelationshipModel[]',
          body: [
            'return this.ends(c).filter((r) => !c.methods.some((m) => m.name === r.name));',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '304055df-7811-47fa-92ae-145ccdfcac05',
          name: 'end',
          parameters: [
            new ParameterModel().init({
              uuid: '1e756929-a13c-4c8b-aff9-bf2289f8c1ba',
              name: 'r',
              type: 'RelationshipModel',
              defaultValue: '',
            }),
          ],
          returnType: 'M2AbstractRelationship',
          body: [
            "return r.multiplicity.endsWith('n') ? new M2AbstractCollection().init(r) : new M2AbstractRelationship().init(r);",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '2728deb5-71e9-4844-9369-daa118a7d942',
          name: 'relationshipFieldLines',
          parameters: [
            new ParameterModel().init({
              uuid: '8b56643e-aac0-4cfb-9bcd-ce67bb3157fd',
              name: 'end',
              type: 'M2AbstractRelationship',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "return [`  ${end.name} = ${end.isMany ? '[]' : 'undefined'};`];",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '227c6c8d-01f6-49f7-b20c-a7771da7bcea',
          name: 'relationshipMemberLines',
          parameters: [
            new ParameterModel().init({
              uuid: 'd3d0582e-9000-4678-aaca-b27cf5926eac',
              name: '_end',
              type: 'M2AbstractRelationship',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'a05ec257-b8ea-4dc7-9dd3-ba21ac8b425d',
              name: '_c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'return [];',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '6547ecbb-bf5c-4fde-8760-bb1995cd7db2',
          name: 'typeAliasLines',
          parameters: [
            new ParameterModel().init({
              uuid: '2368f193-f21b-4362-a9cb-a159b98fb8b4',
              name: '_c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'return [];',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'bf7d953a-8697-4638-87a7-fb058b7f2fd8',
          name: 'renders',
          parameters: [
            new ParameterModel().init({
              uuid: 'a9d8db15-e77d-42c9-945a-c38d5cd5608b',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'return !m.isAbstract;',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'f36f2721-7612-4430-9c40-127b3c83f5e2',
          name: 'implementsLines',
          parameters: [
            new ParameterModel().init({
              uuid: '7b0c4f54-6f49-4f20-819a-4dc32758fbbb',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'if (c.interfaces.length === 0) return [];',
            "const own = c.interfaces.map((i) => this.bare(i)).join(', ');",
            "return ['', `  static ${this.overrideKeyword(c)}get implements()${this.implementsReturnType()} {`, `    return [${own}];`, '  }'];",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'a92845d7-ca5e-4539-97be-24c0243b6920',
          name: 'overrideKeyword',
          parameters: [
            new ParameterModel().init({
              uuid: '9ef53f94-e766-4262-a26f-0edee528fe49',
              name: '_c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '07db8fd3-abc0-461d-b8cd-d932c8dce9d8',
          name: 'implementsReturnType',
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '77ff267c-4ab6-484e-9879-eb84b8e49e0b',
          name: 'classHeader',
          parameters: [
            new ParameterModel().init({
              uuid: '28276a14-c932-4e6a-8e99-66ed63cfb8aa',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return `export class ${c.name}${c.superclass === '' ? '' : ` extends ${this.bare(c.superclass)}`} {`;",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '8ce923ea-07a4-4339-95ba-b4b92ba9f825',
          name: 'bare',
          parameters: [
            new ParameterModel().init({
              uuid: 'c3c97199-d4d9-46a7-b449-d8acdafe61bb',
              name: 'type',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return type.replace(/<.*>$/, '');",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '6d882eff-4f6e-42b2-98e9-8354cdbdaa1a',
          name: 'templateLines',
          parameters: [
            new ParameterModel().init({
              uuid: '1912f735-32f7-4ca3-8ed5-ece679352a17',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'const lines = [];',
            "if (c.typeParameters.length > 0 && !c.methods.some((m) => m.name === 'typeParameters')) {",
            '  // a class that declares its OWN typeParameters getter (an override the superclass spelling cannot reveal) is not synthesized',
            "  const bare = c.typeParameters.map((t) => t.split(' ')[0] ?? t); // `M extends Model = Model` \u2192 `M`",
            "  const genericSuper = c.superclass.includes('<'); // only a generic superclass declares typeParameters already",
            "  lines.push('', `  static ${genericSuper ? this.overrideKeyword(c) : ''}get typeParameters()${this.typeParametersReturnType()} {`, `    return [${bare.map((t) => `'${t}'`).join(', ')}];`, '  }');",
            '}',
            "const names = c.typeParameters.map((t) => t.split(' ')[0] ?? t);",
            'const bindings = Object.entries(c.typeArguments).filter(([, args]) => !args.every((a) => names.includes(a))); // a FORWARD (`extends UcpUnit<M>`) is not a value binding',
            'if (bindings.length > 0) {',
            "  const record = bindings.map(([template, args]) => `${template}: [${args.join(', ')}]`).join(', ');",
            "  lines.push('', `  static ${this.overrideKeyword(c)}get typeArguments()${this.typeArgumentsReturnType()} {`, `    return { ${record} };`, '  }');",
            '}',
            'return lines;',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '317d0e4c-86bc-4c5f-800b-dd81157d00f5',
          name: 'typeParametersReturnType',
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'd4c9b4d0-8a61-4612-b42a-d61b2b355f11',
          name: 'typeArgumentsReturnType',
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '8b68c6f3-d001-4970-85cb-787edbf6b4e6',
          name: 'attributeLine',
          parameters: [
            new ParameterModel().init({
              uuid: '58c26f34-0853-48a1-a5e1-ed29eb77d05f',
              name: 'a',
              type: 'AttributeModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return `  ${new M2ES2020Attribute().init(a).toSource()}`;',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '68b72823-2817-40b6-847e-682e0ed4435e',
          name: 'constructorLines',
          parameters: [
            new ParameterModel().init({
              uuid: '057462c9-a696-40a0-9088-3f078d771b8f',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "const ctor = c.superclass === '' ? ['  constructor() {}'] : ['  constructor() {', '    super();', '  }'];",
            'return [...ctor, ...this.implementsLines(c), ...this.templateLines(c)];',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '8331b817-723c-4ddb-81d5-e598c977b809',
          name: 'methodLines',
          parameters: [
            new ParameterModel().init({
              uuid: '175c15f0-a093-4619-9357-a308f24ebe11',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '41232b2c-79ea-4bad-a1b3-588c72bd1dd5',
              name: '_c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "const prefix = `${this.visibilityText(m)}${m.isStatic ? 'static ' : ''}${this.overrideText(m)}${m.isAsync ? 'async ' : ''}${m.isGetter ? 'get ' : ''}`;",
            "const params = m.parameters.map((p) => this.parameterText(p)).join(', ');",
            "return [`  ${prefix}${m.name}${this.methodTypeParametersText(m)}(${params})${this.returnTypeText(m)} {`, ...m.body.map((l) => `    ${this.bodyLine(l)}`), '  }'];",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'aa418464-a34c-4497-bd81-e4447a8fa085',
          name: 'bodyLine',
          parameters: [
            new ParameterModel().init({
              uuid: '55a3e5fa-a538-4b9d-8c45-b4a48a88325c',
              name: 'line',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return line.replace(/ as [A-Za-z_][\\w<>[\\]|, .]*?(?=[;),]|$)/g, '');",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '6f3a7b8e-bae0-4566-a00b-2d77a16b2294',
          name: 'parameterText',
          parameters: [
            new ParameterModel().init({
              uuid: '13c82aef-aea6-46ea-819a-594328c42175',
              name: 'p',
              type: 'ParameterModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return `${p.isRest ? '...' : ''}${p.name}${p.defaultValue === '' ? '' : ` = ${p.defaultValue}`}`;",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '013d0973-f751-44c0-803f-a104eadfca7a',
          name: 'returnTypeText',
          parameters: [
            new ParameterModel().init({
              uuid: '10926a7f-2f46-4da3-aae6-85c9a70568b8',
              name: '_m',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'c35af4bc-6399-42f0-9653-8a88859d40f2',
          name: 'visibilityText',
          parameters: [
            new ParameterModel().init({
              uuid: 'cfc7d88b-b1fc-4af1-b2aa-146d0c91db37',
              name: '_m',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '0fba6be7-1e05-4548-b09b-5e6143a39d95',
          name: 'overrideText',
          parameters: [
            new ParameterModel().init({
              uuid: '61e3fe25-0d37-4f41-aff6-78dd77fc85de',
              name: '_m',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '415a88f3-a90a-4e76-8b26-615b95469124',
          name: 'signature',
          parameters: [
            new ParameterModel().init({
              uuid: '855ccef4-d58d-4818-8b55-4141b7603e94',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "const params = m.parameters.map((p) => this.parameterText(p)).join(', ');",
            "return `${m.isGetter ? 'get ' : ''}${m.name}${this.methodTypeParametersText(m)}(${params})${this.returnTypeText(m)}`;",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '8a2bedba-998f-436f-87ad-01267217f515',
          name: 'methodTypeParametersText',
          parameters: [
            new ParameterModel().init({
              uuid: 'd3be2975-74b4-4773-bff3-6c5b71a99b8f',
              name: '_m',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'protected',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'e3b4d586-b27d-4301-806e-ede1278943dd',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
        }),
        // instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2ES2020Class called new M3Class()) — spec/mof-self.md rule 2
        new RelationshipModel().init({
          uuid: '2d80c112-d4b6-4a69-9924-30ee547b46e8',
          name: 'instanceOf M3Class',
          kind: 'instanceOf',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
  /** `src/MOF/M2/M2MermaidAttribute.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m2MermaidAttributeClass(): ClassModel {
    return new ClassModel().init({
      uuid: '826f7e73-0872-4133-8454-301c9132eb44',
      name: 'M2MermaidAttribute',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '9c5e7d46-cb23-4798-98ec-464a04cdd931',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: '1c9491a1-77b7-43ed-b945-a809bfc6aa85',
          name: 'M3Attribute',
          declaredBy: 'M3Attribute',
        }),
        new ImportModel().init({
          uuid: '496ab6ba-df67-4807-aa5f-984a25d6b149',
          name: 'M2AbstractAttribute',
          declaredBy: 'M2AbstractAttribute',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'bb2ac046-dd7f-4e22-a207-8f758c96f0f1',
          name: 'toSource',
          returnType: 'string',
          body: [
            'const a = this.attribute;',
            "const type = a.type === '' ? '' : `${a.type.replace(/[<>[\\]]/g, '~')} `;",
            "return `${a.visibility === 'private' ? '-' : a.visibility === 'protected' ? '#' : '+'}${type}${a.name}${a.isStatic ? '$' : ''}`;",
          ],
          visibility: 'public',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '743c3ac7-057d-4d36-afdc-5541a9a5f96a',
          name: 'extends M2AbstractAttribute',
          kind: 'generalization',
          source: '',
          target: 'M2AbstractAttribute',
          multiplicity: '1',
          redefines: '',
        }),
        // instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2MermaidAttribute called new M3Attribute()) — spec/mof-self.md rule 2
        new RelationshipModel().init({
          uuid: 'd45a86cf-a70c-4d7d-aad4-f1310fcba79e',
          name: 'instanceOf M3Attribute',
          kind: 'instanceOf',
          source: '',
          target: 'M3Attribute',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
  /** `src/MOF/M2/M2MermaidClass.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m2MermaidClassClass(): ClassModel {
    return new ClassModel().init({
      uuid: '23aeee45-847c-4522-900f-71fee390ac1c',
      name: 'M2MermaidClass',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: 'cefacd2f-d5d2-476d-a521-6185195cab12',
          name: 'AttributeModel',
          declaredBy: 'AttributeModel',
        }),
        new ImportModel().init({
          uuid: '069a285e-91f4-496a-a7e0-51cce6cd1e4a',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: '0654cfde-244d-48a6-9b7e-35197e17d119',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '30767803-bd1c-453e-b7c1-2c4191fee643',
          name: 'MethodModel',
          declaredBy: 'MethodModel',
        }),
        new ImportModel().init({
          uuid: '846b92de-3bf0-4f40-9baf-e42ae89fa41f',
          name: 'M2AbstractRelationship',
          declaredBy: 'M2AbstractRelationship',
        }),
        new ImportModel().init({
          uuid: '59b37953-381c-4d17-92af-5b2301ca8979',
          name: 'M2ES2020Class',
          declaredBy: 'M2ES2020Class',
        }),
        new ImportModel().init({
          uuid: 'ab1a357e-b0db-44ec-8a13-b47b9ff772e7',
          name: 'M3Class',
          declaredBy: 'M3Class',
        }),
        new ImportModel().init({
          uuid: '4e888a80-d04a-41d7-b5bb-a40783fa692e',
          name: 'M2MermaidAttribute',
          declaredBy: 'M2MermaidAttribute',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'a3e0ee27-c489-426a-8dc2-0a6f2d3a1473',
          name: 'extension',
          returnType: 'string',
          body: [
            "return 'mmd';",
          ],
          visibility: 'public',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'c0cabe3f-f62a-483a-b475-dd003bea59cf',
          name: 'sourceOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'b1e457e2-a8c5-4f83-b598-cb24b470e03d',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'if (c.isInterface) return this.interfaceSource(c);',
            "const lines = ['classDiagram', `  %% ${c.name} \u2014 M1 class ${c.uuid}`, `  class ${c.name}${c.typeParameters.length === 0 ? '' : `~${c.typeParameters.map((t) => t.split(' ')[0] ?? t).join(', ')}~`} {`];",
            "if (c.isAbstract) lines.push('    <<abstract>>');",
            'for (const a of c.attributes) lines.push(this.attributeLine(a));',
            "lines.push('    +constructor()');",
            'for (const r of this.ends(c)) lines.push(...this.relationshipMemberLines(this.end(r), c));',
            'for (const m of c.methods) lines.push(...this.methodLines(m, c));',
            "lines.push('  }');",
            "if (c.superclass !== '') lines.push(`  ${this.bare(c.superclass)} <|-- ${c.name}`);",
            'for (const i of c.interfaces) lines.push(`  ${this.bare(i)} <|.. ${c.name}`);',
            "return lines.join('\\n') + '\\n';",
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '67c64f8a-c11a-447c-a668-f1b6ed2aa809',
          name: 'interfaceSource',
          parameters: [
            new ParameterModel().init({
              uuid: '5f411488-1e70-401d-95b1-94746740e926',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "const lines = ['classDiagram', `  %% ${c.name} \u2014 M1 interface ${c.uuid}`, `  class ${c.name}${c.typeParameters.length === 0 ? '' : `~${c.typeParameters.map((t) => t.split(' ')[0] ?? t).join(', ')}~`} {`, '    <<interface>>'];",
            'for (const r of this.ends(c)) lines.push(...this.relationshipMemberLines(this.end(r), c));',
            'for (const m of c.methods) lines.push(...this.methodLines(m, c));',
            "lines.push('  }');",
            "if (c.superclass !== '') lines.push(`  ${this.bare(c.superclass)} <|-- ${c.name}`);",
            "return lines.join('\\n') + '\\n';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '38af2917-25db-4931-946f-ad880ba96aff',
          name: 'defaults',
          returnType: 'Init<ClassModel>',
          body: [
            'return {',
            '  ...super.defaults(),',
            "  name: 'M2MermaidClass',",
            "  language: 'Mermaid',",
            "  namespace: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '44ddcee4-fdd3-45a4-bb3f-4ab31adc5893',
          name: 'attributeLine',
          parameters: [
            new ParameterModel().init({
              uuid: '107ef102-e4b8-4032-a06d-afcc97b8bd54',
              name: 'a',
              type: 'AttributeModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return `    ${new M2MermaidAttribute().init(a).toSource()}`;',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'a12d0a93-46fc-4b0c-8a1d-c3fcb079fba2',
          name: 'relationshipMemberLines',
          parameters: [
            new ParameterModel().init({
              uuid: '3be27d3a-43b2-4256-99dc-f37dee8b030b',
              name: 'end',
              type: 'M2AbstractRelationship',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'cb4154da-38d9-4a9a-9d31-4972d1919197',
              name: '_c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'return [`    +${end.isMany ? `List~${end.target}~` : end.target} ${end.name}`];',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '84bdfdff-570b-4437-8fba-d8e56e45c271',
          name: 'methodLines',
          parameters: [
            new ParameterModel().init({
              uuid: '484fcbcf-e8c5-494b-bc61-353d68c4e7e2',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'c2553f06-bfa9-498c-bad7-9b6ccf46c13c',
              name: '_c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "const params = m.parameters.map((p) => p.name).join(', ');",
            "const signature = `${m.isGetter ? `${m.name}` : `${m.name}(${params})`}${m.isStatic ? '$' : ''}${m.isAbstract ? '*' : ''}`;",
            "return [`    ${m.visibility === 'private' ? '-' : m.visibility === 'protected' ? '#' : '+'}${signature} ${m.returnType}`];",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'c64329f4-1c84-4dd0-b4d1-b95bc845d98c',
          name: 'extends M2ES2020Class',
          kind: 'generalization',
          source: '',
          target: 'M2ES2020Class',
          multiplicity: '1',
          redefines: '',
        }),
        // instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2MermaidClass called new M3Class()) — spec/mof-self.md rule 2
        new RelationshipModel().init({
          uuid: '5aac49a0-45ab-450d-bf92-4f676d4691cb',
          name: 'instanceOf M3Class',
          kind: 'instanceOf',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
  /** `src/MOF/M2/M2OoshClass.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m2OoshClassClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'd6915648-b79c-43b9-ac03-826a8520e825',
      name: 'M2OoshClass',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: 'f14281b4-ba84-4d3f-8d2f-fa31315b8e69',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: '6b80411b-f3cc-4dc6-881b-4c19062fd83a',
          name: 'NodeJSFile',
          declaredBy: 'NodeJSFile',
        }),
        new ImportModel().init({
          uuid: 'c8b889d1-0585-4432-9896-bb6988207b88',
          name: 'NodeJSFolder',
          declaredBy: 'NodeJSFolder',
        }),
        new ImportModel().init({
          uuid: 'efbd5bc3-3dac-427c-a1c1-ea339010cef2',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '25446f97-0977-44d4-b52f-14f51d13f07a',
          name: 'Defaults',
          declaredBy: 'Defaults',
        }),
        new ImportModel().init({
          uuid: '68dc22b5-3eca-4b21-8dfe-74918b759b10',
          name: 'ImportModel',
          declaredBy: 'ImportModel',
        }),
        new ImportModel().init({
          uuid: 'c5eccb32-f279-4c4b-88fd-a46bb746ce8d',
          name: 'MethodModel',
          declaredBy: 'MethodModel',
        }),
        new ImportModel().init({
          uuid: '97d93ee7-50c8-4287-ad07-666b065140aa',
          name: 'ParameterModel',
          declaredBy: 'ParameterModel',
        }),
        new ImportModel().init({
          uuid: '3e15b7e3-e661-45d8-8af4-ff77a9c527cc',
          name: 'M2ES2020Class',
          declaredBy: 'M2ES2020Class',
        }),
        new ImportModel().init({
          uuid: 'd2ddbbaa-2031-4994-9d9c-22176ba6037c',
          name: 'M3Class',
          declaredBy: 'M3Class',
        }),
        new ImportModel().init({
          uuid: 'd72b45be-fd91-40d0-a2fc-ab3916b20e4a',
          name: 'M1Catalog',
          declaredBy: 'M1Catalog',
        }),
        new ImportModel().init({
          uuid: '5c9b76e1-1e19-4b6a-9fa1-d967365427b3',
          name: 'M1Layout',
          declaredBy: 'M1Layout',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '02d21a21-f4c5-467a-a3fb-a7855db11f35',
          name: 'extension',
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'public',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'b77abda7-e45a-4fe9-8129-d9923ab6ffbc',
          name: 'directory',
          returnType: 'string',
          body: [
            "return 'oosh';",
          ],
          visibility: 'public',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '025e4ccc-74a4-4602-85b4-1ca0ca26f04d',
          name: 'sourceOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'afb0719d-1b0c-436c-8c9f-b1cbc1d74cc2',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "const lines = ['#!/usr/bin/env bash', `# ${c.name} \u2014 OOSH class ${c.uuid}`];",
            "if (c.description !== '' && c.description !== Defaults.description) lines.push(`# ${c.description}`); // a script says what IT is; the central default is not a script's word",
            "const sources = [...(c.superclass === '' ? [] : [c.superclass]), ...c.imports.map((i) => i.declaredBy)];",
            'if (sources.length > 0) {',
            "  lines.push('');",
            '  for (const s of sources) lines.push(`source ${s}`); // source = extends (superclass) + import (imports)',
            '}',
            'for (const m of c.methods) {',
            "  lines.push('');",
            '  lines.push(...this.methodSource(c, m));',
            '}',
            "return lines.join('\\n') + '\\n';",
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '2cf9d777-5955-4fc1-a6fb-2ff2e16b3138',
          name: 'methodSource',
          parameters: [
            new ParameterModel().init({
              uuid: 'bc4d63a3-71c8-4a40-9912-6d982df9945e',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'df4da7f5-2795-480f-b8ce-abef8faa2eb5',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "const fq = m.visibility === 'private' ? `private.${c.name}.${m.name}` : `${c.name}.${m.name}`;",
            "const params = m.parameters.map((p) => this.paramToken(p)).join(' ');",
            "const hasDoc = m.parameters.length > 0 || m.description !== '';",
            'const signature = hasDoc ? `${fq}() # ${params} # ${m.description}` : `${fq}()`;',
            "return [signature, '{', ...m.body, '}'];",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'fd4714cb-c6e9-43d6-8bbd-09012659bd38',
          name: 'paramToken',
          parameters: [
            new ParameterModel().init({
              uuid: 'ec23b1ce-49f8-400d-ab2f-7674fd1a9eb1',
              name: 'p',
              type: 'ParameterModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "const inner = p.defaultValue === '' ? p.name : `${p.name}:${p.defaultValue}`;",
            'return p.isOptional ? `<?${inner}>` : `<${inner}>`;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '61ac592e-9748-4c68-84cf-57d0d2d42b68',
          name: 'parse',
          parameters: [
            new ParameterModel().init({
              uuid: '4600aa56-bb44-4d02-a7cb-901e32d7fae3',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '7d43fa0b-7a02-4a54-8c0a-e1efe472cdcd',
              name: 'source',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'ClassModel',
          body: [
            'const c = new ClassModel().init({',
            '  uuid: this.stableUuid(name), // deterministic so gen/oosh does not churn (only the class uuid reaches the output)',
            '  name,',
            "  level: 'M1',",
            "  language: 'OOSH',",
            "  namespace: '',",
            '});',
            "const lines = source.split('\\n');",
            'let seenFunction = false;',
            'let i = 0;',
            'while (i < lines.length) {',
            "  const line = lines[i] ?? '';",
            '  const sourced = line.match(/^(?:source|\\.)\\s+(\\S+)/);',
            '  if (sourced !== null && !seenFunction) {',
            "    c.imports.push(this.importOf(c.uuid, sourced[1] ?? ''));",
            '    i += 1;',
            '    continue;',
            '  }',
            '  const header = line.match(/^([A-Za-z0-9_.]+)\\(\\)(.*)$/);',
            '  if (header !== null) {',
            '    seenFunction = true;',
            "    const parsed = this.parseFunction(name, c.uuid, lines, i, header[1] ?? '', header[2] ?? '');",
            '    c.methods.push(parsed.method);',
            '    i = parsed.next;',
            '    continue;',
            '  }',
            '  i += 1;',
            '}',
            'return c;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '145f50e4-9cc9-4b3b-a8b2-9d1d30acceb7',
          name: 'parseFile',
          parameters: [
            new ParameterModel().init({
              uuid: '91e62e76-eba0-4124-b357-bae994a86953',
              name: 'path',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<ClassModel>',
          body: [
            "const name = path.slice(path.lastIndexOf('/') + 1);",
            'const file = new NodeJSFile().init({',
            '  name: path,',
            '});',
            'return this.parse(name, await file.read());',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'da25d8e5-638e-4f17-b17f-8f310815720a',
          name: 'generate',
          parameters: [
            new ParameterModel().init({
              uuid: '87a985a1-2537-4ddf-b804-5167ab1321e9',
              name: 'sourceDir',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'ec53b338-4fb0-4218-98e0-e366aeaf9129',
              name: 'names',
              type: 'string[]',
              defaultValue: "['odocker', 'oo']",
            }),
            new ParameterModel().init({
              uuid: 'af8a206e-9049-43d9-8b5d-f09a68d614f7',
              name: 'root',
              type: '',
              defaultValue: "'gen'",
            }),
            new ParameterModel().init({
              uuid: '55bc7c5e-bfd5-4436-a84a-af2fddf5db2d',
              name: 'allowMissing',
              type: '',
              defaultValue: 'false',
            }),
          ],
          returnType: 'Promise<string[]>',
          body: [
            "if (sourceDir === '') throw new Error('generate:oosh \u2014 no source directory given; OOSH lives outside this repository, so its location must be NAMED (OOSH_DIR), never guessed');",
            'const layout = new M1Catalog().init().layout(root);',
            'const written = [];',
            'for (const name of names) {',
            '  const source = new NodeJSFolder().init({',
            '    name: sourceDir,',
            '  }).file(name);',
            '  const path = source.path;',
            '  if (!(await source.exists())) {',
            '    const msg = `generate:oosh — SKIPPED ${name}: no source at ${path}`;',
            '    if (!allowMissing) throw new Error(msg);',
            '    console.warn(msg); // VISIBLE skip, never silent (spec/oosh-mda.md; a gate/pipeline that skips silently is blind)',
            '    continue;',
            '  }',
            '  const model = await this.parseFile(path);',
            '  const m2 = new M2OoshClass().init(); // M3 → M2 (top-down)',
            '  const dir = layout.packageUnitFolder(model, this.directory).path; // the tree is the address (eamd-ucp AC5)',
            '  await new NodeJSFolder().init({',
            '    name: dir,',
            '  }).create();',
            '  written.push(await m2.create(model).save(dir)); // M2 → M1 → disk',
            '}',
            'return written;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'a96901f4-e83a-440a-8753-7a8daad12084',
          name: 'importOf',
          parameters: [
            new ParameterModel().init({
              uuid: '8af97a25-e995-48b8-afeb-a1168ba2ee9a',
              name: 'classUuid',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '3aae3913-6286-41b3-9dcd-aee57f3d9639',
              name: 'target',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'ImportModel',
          body: [
            'return new ImportModel().init({',
            '  uuid: this.memberUuid(classUuid, target), // deterministic (option C): imports round-trip WITH identity, no crypto.randomUUID',
            '  name: target,',
            '  declaredBy: target,',
            '});',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '67d42377-bf6c-4925-8053-cd1a72ae7456',
          name: 'parseFunction',
          parameters: [
            new ParameterModel().init({
              uuid: 'e0789bb4-4219-4eba-bb12-d7d94af38697',
              name: 'script',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'c2507795-35cc-4f04-bdd3-509cc7914b82',
              name: 'classUuid',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'dedf2d2e-e992-4feb-8a55-a7e92a12615c',
              name: 'lines',
              type: 'string[]',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '5a1b8923-592a-428c-9085-45d9de5d6f8a',
              name: 'start',
              type: 'number',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '80693be6-eb90-4cbf-8a03-e96d8c647f29',
              name: 'fullName',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'af7c9f99-aaaf-4d75-abe7-eacec69c18c4',
              name: 'rest',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: '{ method: MethodModel; next: number }',
          body: [
            "const isPrivate = fullName.startsWith('private.');",
            "const unprefixed = isPrivate ? fullName.slice('private.'.length) : fullName;",
            'const prefix = `${script}.`;',
            'const name = unprefixed.startsWith(prefix) ? unprefixed.slice(prefix.length) : unprefixed;',
            'const uuid = this.memberUuid(classUuid, name); // deterministic (option C): identity-stable round-trip, no crypto.randomUUID',
            '',
            "const braceOnHeader = rest.includes('{');",
            "const doc = (braceOnHeader ? rest.slice(0, rest.indexOf('{')) : rest).trim();",
            'const parsedDoc = this.parseDoc(doc);',
            'for (const p of parsedDoc.parameters) p.uuid = this.memberUuid(uuid, p.name); // deterministic param uuids',
            '',
            'const braceStart = braceOnHeader ? start : this.findBrace(lines, start + 1);',
            "const captured = this.captureBody(lines, braceStart, braceOnHeader ? rest : (lines[braceStart] ?? ''));",
            'const m = new MethodModel().init({',
            '  uuid,',
            '  name,',
            '  description: parsedDoc.description,',
            '  parameters: parsedDoc.parameters,',
            "  returnType: '',",
            '  body: captured.body,',
            "  visibility: isPrivate ? 'private' : 'public',",
            '});',
            'return { method: m, next: captured.next };',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'af72d5d2-deef-458b-9313-619ffbe7c9a3',
          name: 'parseDoc',
          parameters: [
            new ParameterModel().init({
              uuid: '17a72dac-cc6d-4e08-bcc8-9448ce94a5ed',
              name: 'doc',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: '{ parameters: ParameterModel[]; description: string }',
          body: [
            "if (!doc.startsWith('#')) return { parameters: [], description: '' };",
            'const parameters = [];',
            "const parts = doc.replace(/^#\\s?/, '').split('#');",
            "const paramSection = parts[0] ?? '';",
            "const description = parts.length > 1 ? parts.slice(1).join('#').trim() : '';",
            'for (const token of paramSection.match(/<[^>]*>/g) ?? []) {',
            '  const raw = token.slice(1, -1);',
            "  const isOptional = raw.startsWith('?');",
            '  const inner = isOptional ? raw.slice(1) : raw;',
            "  const colon = inner.indexOf(':');",
            '  parameters.push(',
            '    new ParameterModel().init({',
            '      name: colon >= 0 ? inner.slice(0, colon) : inner,',
            "      type: '',",
            "      defaultValue: colon >= 0 ? inner.slice(colon + 1) : '',",
            '      isOptional,',
            '    }),',
            '  );',
            '}',
            'return { parameters, description };',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '89217072-2da6-43fc-9bf1-a2aae8640ff9',
          name: 'findBrace',
          parameters: [
            new ParameterModel().init({
              uuid: '00d42858-fb2b-493f-af2c-132996e41ac7',
              name: 'lines',
              type: 'string[]',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'd883ffeb-17b8-499e-9b76-d7603131eade',
              name: 'from',
              type: 'number',
              defaultValue: '',
            }),
          ],
          returnType: 'number',
          body: [
            'for (let k = from; k < lines.length; k += 1) {',
            "  const l = (lines[k] ?? '').trim();",
            "  if (l === '' || l.startsWith('#')) continue;",
            '  return k;',
            '}',
            'return from;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '25b26d24-6042-40e1-b804-4dd86e400b96',
          name: 'captureBody',
          parameters: [
            new ParameterModel().init({
              uuid: 'de3f0537-1ded-49f6-b5e0-a6863258a35f',
              name: 'lines',
              type: 'string[]',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'cce94f2a-b6f4-4fc1-806b-fe21a9b79470',
              name: 'braceLine',
              type: 'number',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '0b27a521-063d-44d9-9a81-e1474b8c895a',
              name: 'braceLineText',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: '{ body: string[]; next: number }',
          body: [
            'const body = [];',
            'let depth = 0;',
            'for (let k = braceLine; k < lines.length; k += 1) {',
            "  const text = k === braceLine ? braceLineText : (lines[k] ?? '');",
            '  const opens = (text.match(/{/g) ?? []).length;',
            '  const closes = (text.match(/}/g) ?? []).length;',
            '  if (k === braceLine) {',
            '    depth = opens - closes;',
            '    if (depth <= 0) {',
            "      const open = text.indexOf('{');",
            "      const close = text.lastIndexOf('}');",
            "      const inner = close > open ? text.slice(open + 1, close).trim() : '';",
            "      if (inner !== '') body.push(inner);",
            '      return { body, next: k + 1 };',
            '    }',
            '    continue;',
            '  }',
            '  depth += opens - closes;',
            '  if (depth <= 0) return { body, next: k + 1 };',
            "  body.push(lines[k] ?? '');",
            '}',
            'return { body, next: lines.length };',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'b0e9b7e6-a791-4c0a-a6f7-720b0d62cdd9',
          name: 'sha1',
          parameters: [
            new ParameterModel().init({
              uuid: 'a454fa7f-3213-4fbe-89b7-6c0d19f067ec',
              name: 'text',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const bytes = [...new TextEncoder().encode(text)];',
            'const bitLength = bytes.length * 8;',
            'bytes.push(0x80);',
            'while (bytes.length % 64 !== 56) bytes.push(0);',
            'for (let i = 7; i >= 0; i -= 1) bytes.push(Math.floor(bitLength / 2 ** (8 * i)) & 0xff);',
            'const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];',
            'const w = new Array(80).fill(0);',
            'for (let c = 0; c < bytes.length; c += 64) {',
            '  for (let t = 0; t < 16; t += 1) w[t] = (((bytes[c + 4 * t] ?? 0) << 24) | ((bytes[c + 4 * t + 1] ?? 0) << 16) | ((bytes[c + 4 * t + 2] ?? 0) << 8) | (bytes[c + 4 * t + 3] ?? 0)) >>> 0;',
            '  for (let t = 16; t < 80; t += 1) w[t] = this.rotl((w[t - 3] ?? 0) ^ (w[t - 8] ?? 0) ^ (w[t - 14] ?? 0) ^ (w[t - 16] ?? 0), 1);',
            '  let a = h[0] ?? 0;',
            '  let b = h[1] ?? 0;',
            '  let cc = h[2] ?? 0;',
            '  let d = h[3] ?? 0;',
            '  let e = h[4] ?? 0;',
            '  for (let t = 0; t < 80; t += 1) {',
            '    const f = t < 20 ? (b & cc) | (~b & d) : t < 40 ? b ^ cc ^ d : t < 60 ? (b & cc) | (b & d) | (cc & d) : b ^ cc ^ d;',
            '    const k = t < 20 ? 0x5a827999 : t < 40 ? 0x6ed9eba1 : t < 60 ? 0x8f1bbcdc : 0xca62c1d6;',
            '    const temp = (this.rotl(a, 5) + (f >>> 0) + e + k + (w[t] ?? 0)) >>> 0;',
            '    e = d;',
            '    d = cc;',
            '    cc = this.rotl(b, 30);',
            '    b = a;',
            '    a = temp;',
            '  }',
            '  h[0] = ((h[0] ?? 0) + a) >>> 0;',
            '  h[1] = ((h[1] ?? 0) + b) >>> 0;',
            '  h[2] = ((h[2] ?? 0) + cc) >>> 0;',
            '  h[3] = ((h[3] ?? 0) + d) >>> 0;',
            '  h[4] = ((h[4] ?? 0) + e) >>> 0;',
            '}',
            "return h.map((x) => x.toString(16).padStart(8, '0')).join('');",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '7bdc4477-7466-4530-906a-36b15d91f930',
          name: 'rotl',
          parameters: [
            new ParameterModel().init({
              uuid: '73688329-025e-44e6-98a4-6daab097b24d',
              name: 'x',
              type: 'number',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'c8b28bbc-557b-48f4-93cf-b7ab8b349e55',
              name: 'n',
              type: 'number',
              defaultValue: '',
            }),
          ],
          returnType: 'number',
          body: [
            'return ((x << n) | (x >>> (32 - n))) >>> 0;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'e73dd784-4b2b-405c-9a01-30c9c513c0cf',
          name: 'hashUuid',
          parameters: [
            new ParameterModel().init({
              uuid: '91ad99e6-445a-4e79-a2b2-1a72a58a04a8',
              name: 'seed',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const h = this.sha1(seed); // pure (no node:crypto): identical digest, so the uuids are byte-identical',
            "const variant = ((parseInt(h[16] ?? '8', 16) & 0x3) | 0x8).toString(16);",
            'return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'af4348f1-81e3-4e46-ba27-b4d90ac8a905',
          name: 'stableUuid',
          parameters: [
            new ParameterModel().init({
              uuid: '25c608f5-677c-4655-a921-0ebaf000f11b',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return this.hashUuid(`oosh:${name}`);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '17a4fa75-43da-40f4-8164-0768a589d4f6',
          name: 'memberUuid',
          parameters: [
            new ParameterModel().init({
              uuid: 'fdc03458-e45e-4ef7-868d-5485be9c0dfc',
              name: 'ownerUuid',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '4c35d914-2cf9-435b-8772-c83f59d04811',
              name: 'memberName',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return this.hashUuid(`${ownerUuid}:${memberName}`);',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '7a7300ee-ed2c-4425-a62b-0f649f244147',
          name: 'defaults',
          returnType: 'Init<ClassModel>',
          body: [
            'return {',
            '  ...super.defaults(),',
            "  name: 'M2OoshClass',",
            "  language: 'OOSH',",
            "  namespace: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '9c0261b6-cd15-4cbf-953b-ff0abafc87b8',
          name: 'start',
          parameters: [
            new ParameterModel().init({
              uuid: 'c0bcaf10-fa3c-42a1-9cb7-454de2ced9b8',
              name: 'argv',
              type: 'readonly string[]',
              defaultValue: 'globalThis.process?.argv ?? []',
            }),
            new ParameterModel().init({
              uuid: 'b6beaac9-4af2-4d91-9146-9692961a63d6',
              name: 'entry',
              type: 'string',
              defaultValue: 'import.meta.url',
            }),
          ],
          returnType: 'boolean',
          body: [
            'if (!super.start(argv, entry)) return false;',
            '// OOSH is an EXTERNAL product: Web4MDA cannot compute its install path from its own root, so the location is',
            '// carved out of root-relativity (AC15) — but NOT out of refuse-rather-than-guess. `OOSH_DIR` must be NAMED;',
            '// a machine-specific default (`/root/oosh` is WODA.prod, `/Users/donges/oosh` is the Mac) would be a positional',
            '// guess in an env-var costume and silently wrong off this box. Absent → the step SKIPS VISIBLY, never silently.',
            "const sourceDir = globalThis.process?.env['OOSH_DIR'] ?? '';",
            "if (sourceDir === '') {",
            "  console.log('generate:oosh \u2014 SKIPPED: OOSH_DIR is not set, so gen/oosh is not generated on this box (set OOSH_DIR to an oosh checkout to generate the OOSH target)');",
            '  return true;',
            '}',
            'void M1Layout.load(new M1Catalog().init()).then(() => {',
            "  void new M2OoshClass().init().generate(sourceDir, ['odocker', 'oo'], 'gen', true).then((paths) => paths.forEach((p) => console.log(p)));",
            '});',
            'return true;',
          ],
          visibility: 'public',
          isStatic: true,
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'e1a78adb-2050-452d-8955-dd115393f1ef',
          name: 'extends M2ES2020Class',
          kind: 'generalization',
          source: '',
          target: 'M2ES2020Class',
          multiplicity: '1',
          redefines: '',
        }),
        // instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2OoshClass called new M3Class()) — spec/mof-self.md rule 2
        new RelationshipModel().init({
          uuid: '5272b092-d505-42a2-bf9d-43d86592283e',
          name: 'instanceOf M3Class',
          kind: 'instanceOf',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
  /** `src/MOF/M2/M2PlantUmlAttribute.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m2PlantUmlAttributeClass(): ClassModel {
    return new ClassModel().init({
      uuid: '8b7dddd2-9774-4dd8-a859-a10450f19229',
      name: 'M2PlantUmlAttribute',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '36db94dd-50f7-48ee-be5b-930974d6edde',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: 'eae33276-bc2d-48f4-9616-e6918f9d9215',
          name: 'M3Attribute',
          declaredBy: 'M3Attribute',
        }),
        new ImportModel().init({
          uuid: '2f15f975-c127-4553-bd7f-8df178a1b77c',
          name: 'M2AbstractAttribute',
          declaredBy: 'M2AbstractAttribute',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '70041b39-561e-4cee-aaad-88d5f8b7141a',
          name: 'toSource',
          returnType: 'string',
          body: [
            'const a = this.attribute;',
            "const type = a.type === '' ? '' : `: ${a.type}`;",
            "return `${a.visibility === 'private' ? '-' : a.visibility === 'protected' ? '#' : '+'}${a.isStatic ? '{static} ' : ''}${a.name}${type} = ${a.initializer}`;",
          ],
          visibility: 'public',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '773fc4f6-d3e0-4e6a-8c0c-f8c818bd521c',
          name: 'extends M2AbstractAttribute',
          kind: 'generalization',
          source: '',
          target: 'M2AbstractAttribute',
          multiplicity: '1',
          redefines: '',
        }),
        // instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2PlantUmlAttribute called new M3Attribute()) — spec/mof-self.md rule 2
        new RelationshipModel().init({
          uuid: '628669fe-0093-40f5-965d-bfcdc956e0b1',
          name: 'instanceOf M3Attribute',
          kind: 'instanceOf',
          source: '',
          target: 'M3Attribute',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
  /** `src/MOF/M2/M2PlantUmlClass.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m2PlantUmlClassClass(): ClassModel {
    return new ClassModel().init({
      uuid: '56f0c3f8-cabc-44cd-bb72-4947f62fb459',
      name: 'M2PlantUmlClass',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: 'e8a15474-5cc5-47ac-97de-7261962bae42',
          name: 'AttributeModel',
          declaredBy: 'AttributeModel',
        }),
        new ImportModel().init({
          uuid: '611cc716-d954-4922-836a-36fb08b91372',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: '9c8ac33b-7f88-466f-b068-1a22196dfacf',
          name: 'NodeJSFolder',
          declaredBy: 'NodeJSFolder',
        }),
        new ImportModel().init({
          uuid: '2432588d-d68f-4e0c-985b-1bc335a06e5a',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '0d0d8b97-1cc9-425a-8ef3-e7e46e4d045e',
          name: 'M1Class',
          declaredBy: 'M1Class',
        }),
        new ImportModel().init({
          uuid: 'b6521187-fa95-4180-9423-447dd0da0add',
          name: 'M1Layout',
          declaredBy: 'M1Layout',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '4ae62ad7-c49d-40fb-adb5-d7cc4b5f614f',
          name: 'MethodModel',
          declaredBy: 'MethodModel',
        }),
        new ImportModel().init({
          uuid: '3774ccef-9ea8-4f4b-88b1-ac59f02bfb1c',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: 'a51666be-6e7d-490b-afa0-76b8cfe50637',
          name: 'TypedModel',
          declaredBy: 'TypedModel',
        }),
        new ImportModel().init({
          uuid: 'f9d784b6-59eb-4ca9-910d-2561aa75748b',
          name: 'UcpUnit',
          declaredBy: 'UcpUnit',
        }),
        new ImportModel().init({
          uuid: 'fb5412fc-ff48-4d25-aa4b-375e2eca9781',
          name: 'PlantUmlServer',
          declaredBy: 'PlantUmlServer',
        }),
        new ImportModel().init({
          uuid: '68343594-2ac6-46eb-a780-02e494dc0715',
          name: 'M2AbstractRelationship',
          declaredBy: 'M2AbstractRelationship',
        }),
        new ImportModel().init({
          uuid: '0b9d8f25-8de5-451e-b6be-073075ce0022',
          name: 'M2ES2020Class',
          declaredBy: 'M2ES2020Class',
        }),
        new ImportModel().init({
          uuid: 'f75680d7-6054-4765-8a9d-310155d587e8',
          name: 'M3Class',
          declaredBy: 'M3Class',
        }),
        new ImportModel().init({
          uuid: '2d2e372b-c73f-4d89-9f0b-d42bc0bff755',
          name: 'M2PlantUmlAttribute',
          declaredBy: 'M2PlantUmlAttribute',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'f9632197-87a0-4042-803c-a2d3959743c4',
          name: 'extension',
          returnType: 'string',
          body: [
            "return 'puml';",
          ],
          visibility: 'public',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'b3229737-d570-4773-ab6c-f1726b1a058f',
          name: 'sourceOf',
          parameters: [
            new ParameterModel().init({
              uuid: '2f95478a-b93a-4702-b7cc-c14a17bb8a9f',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'if (c.isInterface) return this.interfaceSource(c);',
            "const lines = ['@startuml', `' ${c.name} \u2014 M1 class ${c.uuid}`, `${this.classHeader(c)} {`];",
            'for (const a of c.attributes) lines.push(this.attributeLine(a));',
            "lines.push('  +constructor()');",
            'for (const r of this.ends(c)) lines.push(...this.relationshipMemberLines(this.end(r), c));',
            'for (const m of c.methods) lines.push(...this.methodLines(m, c));',
            "lines.push('}', '@enduml');",
            "return lines.join('\\n') + '\\n';",
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '114d44af-4cb8-4787-bf66-655f6d035996',
          name: 'graphSource',
          parameters: [
            new ParameterModel().init({
              uuid: '6909df18-e93e-4088-a2f2-1610c322d517',
              name: 'title',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '456bb7af-b910-42d5-86a5-f22e4a22095f',
              name: 'nodes',
              type: 'ClassModel[]',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'df337869-0b09-430c-925d-87dc6cfcdd94',
              name: 'edges',
              type: 'RelationshipModel[]',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '4ab52d75-92d8-443f-a8a0-319d0f75c40e',
              name: 'placed',
              type: 'string[]',
              defaultValue: '[]',
            }),
          ],
          returnType: 'string',
          body: [
            "const lines = ['@startuml', `' ${title} \u2014 the class graph of the MODEL (M1Catalog), generated top-down, never from source`, `title ${title}: ${nodes.length} modelled classes, ${edges.length} edges`];",
            "for (const n of nodes) lines.push(`${this.nodeHeader(n)}${placed.includes(n.name) ? ' <<placed>>' : ''}`); // a PLACED unit: modelled, not catalogued",
            'for (const e of edges) lines.push(this.edgeLine(e, nodes));',
            "lines.push('@enduml');",
            "return lines.join('\\n') + '\\n';",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '511d0f7a-0f9a-4ef9-83a2-2fb312fa4a9d',
          name: 'edgeLine',
          parameters: [
            new ParameterModel().init({
              uuid: 'f486d430-f503-43eb-99ff-1be138995aca',
              name: 'e',
              type: 'RelationshipModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '90211ebf-97a0-4afb-a931-cd404b4fcb95',
              name: 'nodes',
              type: 'ClassModel[]',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const args = nodes.find((n) => n.name === e.source)?.typeArguments[this.bare(e.target)];',
            "const label = args === undefined || args.length === 0 ? '' : ` : <${args.join(', ')}>`;",
            "if (e.kind === 'instanceOf') return `${e.source} ..> ${this.bare(e.target)} : <<instanceOf>>`;",
            "return `${this.bare(e.target)} ${e.kind === 'realization' ? '<|..' : '<|--'} ${e.source}${label}`;",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '7f5a362c-616b-4a3a-bebd-36f9ab180b01',
          name: 'alias',
          parameters: [
            new ParameterModel().init({
              uuid: 'c5837f2a-2d42-4afb-b5aa-0dc50434239d',
              name: 'units',
              type: 'UcpUnit[]',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '8cc3a876-5bd1-4f66-a965-88aa24ac614b',
              name: 'uuid',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return `o${units.findIndex((u) => u.uuid === uuid) + 1}`;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '871a3808-2026-4e62-b902-df951466cd54',
          name: 'objectSource',
          parameters: [
            new ParameterModel().init({
              uuid: 'ad7a9d55-d56f-458e-bc26-864fe89e1a94',
              name: 'title',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '8def3a44-f536-4f0c-ace4-9d3876408449',
              name: 'units',
              type: 'UcpUnit[]',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'b70af5e3-ba67-48a0-baf3-1813681aaabe',
              name: 'links',
              type: 'RelationshipModel[]',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "const lines = ['@startuml', `' ${title} \u2014 M0 instances created by Web4MDA, rendered from their units`, `title ${title}: ${units.length} objects, ${links.length} links`];",
            'for (const u of units) {',
            "  lines.push(`object \"${u.unit instanceof TypedModel ? u.unit.name : ''} : ${u.constructor.name}\" as ${this.alias(units, u.uuid)} {`);",
            "  for (const [key, value] of Object.entries(u.unit)) if (typeof value === 'string' && value !== '') lines.push(`  ${key} = ${value}`);",
            "  lines.push('}');",
            '}',
            'for (const l of links) lines.push(`${this.alias(units, l.source)} *-- ${this.alias(units, l.target)} : ${l.name}`);',
            "lines.push('@enduml');",
            "return lines.join('\\n') + '\\n';",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '2881a9ed-1cfa-4cd2-888e-63de72427048',
          name: 'derived',
          parameters: [
            new ParameterModel().init({
              uuid: '5a6de87d-b3f8-425b-8bbe-f9157956b290',
              name: 'm1',
              type: 'M1Class',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'a8c04557-18cd-4113-a39f-4a8c4bd75c0c',
              name: 'layout',
              type: 'M1Layout',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<string[]>',
          body: [
            'const folder = new NodeJSFolder().init({',
            "  name: layout.classFolder(m1.name, 'svg').path,",
            '});',
            'await folder.create();',
            'const file = folder.file(`${m1.name}.svg`);',
            'await file.writeAtomic(await new PlantUmlServer().init().svg(m1.toSource()));',
            'return [file.path];',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'bd868859-5321-4118-ab16-f91bb901c163',
          name: 'defaults',
          returnType: 'Init<ClassModel>',
          body: [
            'return {',
            '  ...super.defaults(),',
            "  name: 'M2PlantUmlClass',",
            "  language: 'PlantUML',",
            "  namespace: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'aa4340d6-e42c-48ac-a86b-fcab979dcea1',
          name: 'classHeader',
          parameters: [
            new ParameterModel().init({
              uuid: 'a5ac2493-e710-4df3-870c-5fa21187bc8d',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "const kind = c.isInterface ? 'interface' : c.isAbstract ? 'abstract class' : 'class';",
            "const generic = c.typeParameters.length === 0 ? '' : `<${c.typeParameters.join(', ')}>`;",
            "const implemented = c.interfaces.length === 0 ? '' : ` implements ${c.interfaces.map((i) => this.bare(i)).join(', ')}`;",
            "return `${kind} ${c.name}${generic}${c.superclass === '' ? '' : ` extends ${this.bare(c.superclass)}`}${implemented}`;",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '81cd4d93-c991-4985-b885-67ac17b8a855',
          name: 'nodeHeader',
          parameters: [
            new ParameterModel().init({
              uuid: '7c4e381f-0798-4a44-88f8-1ca8389c548c',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "const kind = c.isInterface ? 'interface' : c.isAbstract ? 'abstract class' : 'class';",
            "const bare = c.typeParameters.map((t) => t.split(' ')[0] ?? t);",
            "return `${kind} ${c.name}${bare.length === 0 ? '' : `<${bare.join(', ')}>`}`;",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '1c782199-0371-4072-9e4e-e38a01aae17a',
          name: 'interfaceSource',
          parameters: [
            new ParameterModel().init({
              uuid: '5bc0ba4f-7c00-4ae7-b335-b648ebd7dc96',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "const lines = ['@startuml', `' ${c.name} \u2014 M1 interface ${c.uuid}`, `${this.classHeader(c)} {`];",
            'for (const r of this.ends(c)) lines.push(...this.relationshipMemberLines(this.end(r), c));',
            'for (const m of c.methods) lines.push(...this.methodLines(m, c));',
            "lines.push('}', '@enduml');",
            "return lines.join('\\n') + '\\n';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'd5c74dbd-b149-49b4-a167-a82e98c78c3b',
          name: 'attributeLine',
          parameters: [
            new ParameterModel().init({
              uuid: '4a2bf117-d45f-49de-af39-b3c74f984b9d',
              name: 'a',
              type: 'AttributeModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return `  ${new M2PlantUmlAttribute().init(a).toSource()}`;',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'cb284bd3-e7ad-4a36-a3a0-c0a25e72f53d',
          name: 'relationshipMemberLines',
          parameters: [
            new ParameterModel().init({
              uuid: '49069eb7-277d-43ca-9576-6d4a89b19e31',
              name: 'end',
              type: 'M2AbstractRelationship',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '340c2bd1-06fa-4f40-b132-7dea3415e8be',
              name: '_c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'return [`  +${end.name}: ${end.target} [${end.multiplicity}]`];',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '93d68025-6bbe-4ec2-9364-72fe6031ebfb',
          name: 'methodLines',
          parameters: [
            new ParameterModel().init({
              uuid: 'f9503695-f80c-43bb-8f0c-024d051b533e',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '81977ed7-053b-4302-ab1d-a7afc006a346',
              name: '_c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "const modifier = `${m.isStatic ? '{static} ' : ''}${m.isAbstract ? '{abstract} ' : ''}`;",
            "const params = m.parameters.map((p) => (p.type === '' ? p.name : `${p.name}: ${p.type}`)).join(', ');",
            "const generic = m.typeParameters.length === 0 ? '' : `<${m.typeParameters.join(', ')}>`;",
            'const signature = m.isGetter ? `${m.name}` : `${m.name}${generic}(${params})`;',
            "return [`  ${m.visibility === 'private' ? '-' : m.visibility === 'protected' ? '#' : '+'}${modifier}${signature}: ${m.returnType}`];",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'ace02e0a-8bb6-47cb-b046-b39c0f277d10',
          name: 'extends M2ES2020Class',
          kind: 'generalization',
          source: '',
          target: 'M2ES2020Class',
          multiplicity: '1',
          redefines: '',
        }),
        // instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2PlantUmlClass called new M3Class()) — spec/mof-self.md rule 2
        new RelationshipModel().init({
          uuid: '3abe108a-2af4-423b-9244-7b630303aaff',
          name: 'instanceOf M3Class',
          kind: 'instanceOf',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
  /** `src/MOF/M2/M2ThinglishClass.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m2ThinglishClassClass(): ClassModel {
    return new ClassModel().init({
      uuid: '8202e598-b04e-432a-bf3d-3da7a7f56ccb',
      name: 'M2ThinglishClass',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '3ec11b72-d0fc-48ca-94e1-5e9f34f018ba',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: 'dcd22705-069e-42b9-b089-44f8b4ea43a9',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '787d9d38-68a1-4611-a33b-ac429a5d6a31',
          name: 'ImportModel',
          declaredBy: 'ImportModel',
        }),
        new ImportModel().init({
          uuid: 'c8ce834f-b3ff-42a2-8594-e93b134d9722',
          name: 'MethodModel',
          declaredBy: 'MethodModel',
        }),
        new ImportModel().init({
          uuid: '29fdd9d3-f5c7-4f9b-b659-1f4f3a2f422a',
          name: 'M2AbstractRelationship',
          declaredBy: 'M2AbstractRelationship',
        }),
        new ImportModel().init({
          uuid: 'a8953419-ac1d-48ba-97e6-3fcc9797b70b',
          name: 'M2ES2020Class',
          declaredBy: 'M2ES2020Class',
        }),
        new ImportModel().init({
          uuid: '855e04c4-aab1-4256-8d87-3efbe5ba9238',
          name: 'M3Class',
          declaredBy: 'M3Class',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '50ea3e58-94f5-4083-92a9-23119b06f880',
          name: 'directory',
          returnType: 'string',
          body: [
            "return 'thinglish.js';",
          ],
          visibility: 'public',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '69362ccf-024c-4404-be14-b1d509f532fb',
          name: 'extensionOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'ffe50598-0d35-4fb4-97d2-173b319f5823',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return c.isInterface ? 'interface.js' : 'class.js';",
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '03cf8ea7-483f-4bc9-9cf7-6645d1966220',
          name: 'importFileOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'cdc78cc6-2bf9-43d4-82c0-efe8d8a3900a',
              name: 'i',
              type: 'ImportModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return `${i.declaredBy}.${i.isInterface ? 'interface' : 'class'}.js`;",
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'df25c184-d0c3-4058-9259-673f746da409',
          name: 'renders',
          parameters: [
            new ParameterModel().init({
              uuid: 'e39a6119-f7f6-45e5-bc6f-a2511db72e60',
              name: '_m',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'return true;',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '6571beae-a234-44dc-bbf5-912c293a8ee7',
          name: 'relationshipMemberLines',
          parameters: [
            new ParameterModel().init({
              uuid: '98a656c8-9b5b-42d9-964c-11cc9cf25dd4',
              name: 'end',
              type: 'M2AbstractRelationship',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '777e17c1-d816-40e8-8475-1be51bf810a0',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "return ['', `  get ${end.name}() {`, `    throw new Error('${c.name}.${end.name}: interface member');`, '  }'];",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'cb5aa0d4-1c5a-4224-acb6-0fcacccb1f1f',
          name: 'methodLines',
          parameters: [
            new ParameterModel().init({
              uuid: '99598704-a59c-4124-a741-0c4cdffcf917',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '8fa628c0-c876-4df2-be94-41fa80d60946',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'if (!m.isAbstract) return super.methodLines(m, c);',
            "return [`  ${this.signature(m)} {`, `    throw new Error('${c.name}.${m.name}: interface member');`, '  }'];",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '98810f1c-a047-4930-9fad-bba8e8a9e175',
          name: 'defaults',
          returnType: 'Init<ClassModel>',
          body: [
            'return {',
            '  ...super.defaults(),',
            "  name: 'M2ThinglishClass',",
            "  language: 'Thinglish',",
            "  namespace: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '81e477c8-1443-4b1b-9de2-08d0e138d59b',
          name: 'extends M2ES2020Class',
          kind: 'generalization',
          source: '',
          target: 'M2ES2020Class',
          multiplicity: '1',
          redefines: '',
        }),
        // instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2ThinglishClass called new M3Class()) — spec/mof-self.md rule 2
        new RelationshipModel().init({
          uuid: '0709795f-827d-44d0-b1be-6eca160b8285',
          name: 'instanceOf M3Class',
          kind: 'instanceOf',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
  /** `src/MOF/M2/M2ThinglishTypescriptClass.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m2ThinglishTypescriptClassClass(): ClassModel {
    return new ClassModel().init({
      uuid: '9a81823f-e8bc-42ae-8ae8-02b93ad44948',
      name: 'M2ThinglishTypescriptClass',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '1a8078e9-94a9-4aa1-a865-105075cce1af',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: '0eadc6b7-aa4e-4b29-879f-08817f20924d',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'e959519f-46d7-4fb0-b2e6-792ee0fa7d08',
          name: 'ImportModel',
          declaredBy: 'ImportModel',
        }),
        new ImportModel().init({
          uuid: '6383fd08-c00f-47ba-91be-3b6a1b5bc1a6',
          name: 'M2ThinglishClass',
          declaredBy: 'M2ThinglishClass',
        }),
        new ImportModel().init({
          uuid: '18f10a4a-e0c8-4499-ba6e-5e276c43c84a',
          name: 'M2TypescriptClass',
          declaredBy: 'M2TypescriptClass',
        }),
        new ImportModel().init({
          uuid: '5e2b184f-ac94-40d0-b26a-d4ad507e6b6c',
          name: 'M3Class',
          declaredBy: 'M3Class',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'e0bf4a64-7ac3-4596-b842-78a9bdfe422f',
          name: 'js',
          type: 'M2ThinglishClass',
          visibility: 'private',
          initializer: 'new M2ThinglishClass().init()',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'f7e5f965-13e8-488e-86a8-490c31f1fffd',
          name: 'directory',
          returnType: 'string',
          body: [
            "return 'thinglish.ts';",
          ],
          visibility: 'public',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '5e09d113-5757-4ed3-b003-94e352b1c4cf',
          name: 'extensionOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'cb2d6a58-5994-4b25-80de-33abffcc6a95',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return this.js.extensionOf(c).replace(/\\.js$/, '.ts');",
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '88cf5e63-922c-46b3-90fc-de3b341ab766',
          name: 'importFileOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'af5af4cc-693d-42db-93c3-b10492211e9d',
              name: 'i',
              type: 'ImportModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return this.js.importFileOf(i);',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'a692c82b-630c-4655-9d48-d6e363e9950a',
          name: 'defaults',
          returnType: 'Init<ClassModel>',
          body: [
            'return {',
            '  ...super.defaults(),',
            "  name: 'M2ThinglishTypescriptClass',",
            "  language: 'Thinglish',",
            "  namespace: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '6b7aaa81-381c-4936-88d1-4f8ec0ab1e1d',
          name: 'extends M2TypescriptClass',
          kind: 'generalization',
          source: '',
          target: 'M2TypescriptClass',
          multiplicity: '1',
          redefines: '',
        }),
        // instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2ThinglishTypescriptClass called new M3Class()) — spec/mof-self.md rule 2
        new RelationshipModel().init({
          uuid: 'fe4e07f7-bedf-4aa8-bdd0-c4be74d0af6a',
          name: 'instanceOf M3Class',
          kind: 'instanceOf',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
  /** `src/MOF/M2/M2TypescriptAttribute.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m2TypescriptAttributeClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'af39d0bc-832a-4b4d-b744-94a7015ae53e',
      name: 'M2TypescriptAttribute',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '1d535b7a-f144-48d1-aa8b-d25d80cc5b99',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: '415fed80-d292-474f-8f56-bc249c350588',
          name: 'M3Attribute',
          declaredBy: 'M3Attribute',
        }),
        new ImportModel().init({
          uuid: 'c983510f-6f71-4422-85c3-98836630519c',
          name: 'M2AbstractAttribute',
          declaredBy: 'M2AbstractAttribute',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '93f13b93-b1e1-4104-ad4b-f0e26ca6a230',
          name: 'toSource',
          returnType: 'string',
          body: [
            'const a = this.attribute;',
            "const visibility = a.visibility === 'public' ? '' : `${a.visibility} `;",
            "const modifiers = `${a.isStatic ? 'static ' : ''}${a.isReadonly ? 'readonly ' : ''}${a.isOverride ? 'override ' : ''}`;",
            "const type = a.type === '' ? '' : `: ${a.type}`;",
            'return `${visibility}${modifiers}${a.name}${type} = ${a.initializer};`;',
          ],
          visibility: 'public',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'f9b694cd-7f3a-46d4-85d8-4c3c6806b173',
          name: 'extends M2AbstractAttribute',
          kind: 'generalization',
          source: '',
          target: 'M2AbstractAttribute',
          multiplicity: '1',
          redefines: '',
        }),
        // instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2TypescriptAttribute called new M3Attribute()) — spec/mof-self.md rule 2
        new RelationshipModel().init({
          uuid: 'e7dc64b5-c52f-4201-bf34-65ca86395cd6',
          name: 'instanceOf M3Attribute',
          kind: 'instanceOf',
          source: '',
          target: 'M3Attribute',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
  /** `src/MOF/M2/M2TypescriptClass.ts` — imported ONCE from src by the spec-11 inc-3 migration; the catalog is the source now. */
  m2TypescriptClassClass(): ClassModel {
    return new ClassModel().init({
      uuid: '734e2013-c7fa-4f22-a1d2-8d02f36be893',
      name: 'M2TypescriptClass',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '402a7def-ea7d-4bae-8b98-fe934d0ff4ca',
          name: 'AttributeModel',
          declaredBy: 'AttributeModel',
        }),
        new ImportModel().init({
          uuid: '32c6222b-597c-46ad-8a56-645bba86142d',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: 'd4460d13-9d53-4e74-ac7f-e3a695785824',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '292d6e4e-c4dc-4cf4-b6cd-b9144df4b7d2',
          name: 'MethodModel',
          declaredBy: 'MethodModel',
        }),
        new ImportModel().init({
          uuid: 'dbaf5b50-9a95-4828-9cf3-c9a754c300d4',
          name: 'ParameterModel',
          declaredBy: 'ParameterModel',
        }),
        new ImportModel().init({
          uuid: '70d4e19d-36c7-4c35-9b77-02483ef0f61a',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: '4e0239f9-dc3c-4db3-9aca-11f2881c9899',
          name: 'M2AbstractRelationship',
          declaredBy: 'M2AbstractRelationship',
        }),
        new ImportModel().init({
          uuid: '697210c1-c25a-495f-b1cf-6b789363b8c5',
          name: 'M2ES2020Class',
          declaredBy: 'M2ES2020Class',
        }),
        new ImportModel().init({
          uuid: '760a80a3-685d-4e87-8563-a275f58e3061',
          name: 'M3Class',
          declaredBy: 'M3Class',
        }),
        new ImportModel().init({
          uuid: '7e74cdd7-4a04-4e19-96a3-58b8c9178fb6',
          name: 'M2TypescriptAttribute',
          declaredBy: 'M2TypescriptAttribute',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '0e175be5-9b85-43e1-9c97-57d2b05e493c',
          name: 'extension',
          returnType: 'string',
          body: [
            "return 'ts';",
          ],
          visibility: 'public',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '0239b39b-a497-4c4c-98c4-09ed1351ce67',
          name: 'parseDeclaration',
          parameters: [
            new ParameterModel().init({
              uuid: 'ff4dc7c1-3d01-4768-995f-5e70e99b6ad5',
              name: 'source',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'ClassModel',
          body: [
            'const m = /^export (abstract )?class (\\w+)(?:<((?:[\\w, =]|<[\\w, ]*>)+)>)?(?: extends ([\\w<>, ]+?))?(?: implements ([\\w<>, ]+))? \\{$/m.exec(source);',
            'if (m === null) {',
            '  return new ClassModel().init({',
            "    name: '',",
            "    level: '',",
            "    language: '',",
            "    namespace: '',",
            '  });',
            '}',
            "const name = m[2] ?? '';",
            'const extended = m[4] === undefined ? [] : [m[4]];',
            "const implemented = (m[5] ?? '').split(',').map((x) => x.trim()).filter((x) => x !== '');",
            'const typeArguments = Object.fromEntries(',
            '  [...extended, ...implemented]',
            '    .map((w) => /^(\\w+)<([\\w, ]+)>$/.exec(w))',
            '    .filter((b) => b !== null)',
            "    .map((b) => [b[1] ?? '', (b[2] ?? '').split(',').map((t) => t.trim())]),",
            ');',
            'return new ClassModel().init({',
            '  name,',
            "  level: '',",
            "  language: 'TypeScript',",
            "  namespace: '',",
            '  isAbstract: m[1] !== undefined,',
            "  typeParameters: (m[3] ?? '').split(',').map((t) => t.trim()).filter((t) => t !== ''),",
            '  typeArguments,',
            "  relationships: [...extended.map((w) => this.hierarchy(name, w.replace(/<.*>$/, ''), 'generalization')), ...implemented.map((w) => this.hierarchy(name, w.replace(/<.*>$/, ''), 'realization'))],",
            '});',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'd3f186f2-10ae-4d07-8b33-2c5e4a58463d',
          name: 'hierarchy',
          parameters: [
            new ParameterModel().init({
              uuid: '39d45e1b-1471-4672-bca6-5b46e73acd9b',
              name: 'source',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '0a684780-30c9-4cfd-905d-67b4d5d99145',
              name: 'target',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '1ad6aa70-7dc3-4730-87bc-323b45177bff',
              name: 'kind',
              type: "'generalization' | 'realization'",
              defaultValue: '',
            }),
          ],
          returnType: 'RelationshipModel',
          body: [
            'return new RelationshipModel().init({',
            "  name: `${source} ${kind === 'generalization' ? 'extends' : 'implements'} ${target}`,",
            '  kind,',
            '  source,',
            '  target,',
            "  multiplicity: '1',",
            "  redefines: '',",
            '});',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'a2934945-84b8-4064-a644-fdddbb5b90a4',
          name: 'defaults',
          returnType: 'Init<ClassModel>',
          body: [
            'return {',
            '  ...super.defaults(),',
            "  name: 'M2TypescriptClass',",
            "  language: 'TypeScript',",
            "  namespace: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '42933dc7-6772-413b-890b-45ef526999da',
          name: 'classHeader',
          parameters: [
            new ParameterModel().init({
              uuid: 'b92d4e8f-666e-4d1f-9625-a727f6f61ffb',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "const abstract = c.isAbstract ? 'abstract ' : '';",
            "const implemented = c.interfaces.length === 0 ? '' : ` implements ${c.interfaces.join(', ')}`;",
            "const generic = c.typeParameters.length === 0 ? '' : `<${c.typeParameters.join(', ')}>`;",
            "return `export ${abstract}class ${c.name}${generic}${c.superclass === '' ? '' : ` extends ${c.superclass}`}${implemented} {`;",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'afbfdafe-980a-412e-a277-2a78e0900e54',
          name: 'importLines',
          parameters: [
            new ParameterModel().init({
              uuid: 'b53819b9-c564-4e14-9633-9d4b05c6b1fa',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "return c.imports.map((i) => (i.isTypeOnly ? this.importLine(i, c).replace(/^import \\{/, 'import type {') : this.importLine(i, c)));",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'bbe913f3-1e3f-4810-989f-5b728b534e5f',
          name: 'typeAliasLines',
          parameters: [
            new ParameterModel().init({
              uuid: '0efde2b7-1446-4e18-ad34-241ac96a75c1',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'const lines = [];',
            'for (const t of c.typeAliases) {',
            "  const generic = t.typeParameters.length === 0 ? '' : `<${t.typeParameters.join(', ')}>`;",
            "  lines.push(`export type ${t.name}${generic} = ${t.definition};`, '');",
            '}',
            'return lines;',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'ad4ee773-d4e8-43dc-9e04-eb0acba0d76d',
          name: 'renders',
          parameters: [
            new ParameterModel().init({
              uuid: '6ac76790-4010-4fce-94ea-a721170bdb15',
              name: '_m',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'return true;',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '33fb977c-162f-470d-a106-a2280fe8bfb9',
          name: 'methodLines',
          parameters: [
            new ParameterModel().init({
              uuid: '97a825a8-6019-4511-a866-84b3c2f1f6cc',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '60d8ef37-05e3-44ff-9b4a-4e1e245e99d5',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'if (!m.isAbstract) return super.methodLines(m, c);',
            'return [`  ${this.visibilityText(m)}abstract ${this.signature(m)};`];',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'f0ede899-4dbd-45e6-8352-7b318c7b37e6',
          name: 'endType',
          parameters: [
            new ParameterModel().init({
              uuid: '2eafec39-8cb3-4782-a66c-7096772e9687',
              name: 'end',
              type: 'M2AbstractRelationship',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return end.isMany ? `${end.target}[]` : `${end.target} | undefined`;',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '1adf2e07-2249-49e7-814b-2db8754a4f29',
          name: 'relationshipFieldLines',
          parameters: [
            new ParameterModel().init({
              uuid: '21af8513-82bd-4622-b2f1-e1141e8df8bc',
              name: 'end',
              type: 'M2AbstractRelationship',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "return [`  ${end.redefines === '' ? '' : 'override '}${end.name}: ${this.endType(end)} = ${end.isMany ? '[]' : 'undefined'};`];",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '19298448-43ff-453b-a2d0-a4d8ad6154b0',
          name: 'relationshipMemberLines',
          parameters: [
            new ParameterModel().init({
              uuid: '7ef108de-f034-476b-a965-43f2d16faddb',
              name: 'end',
              type: 'M2AbstractRelationship',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '9d4aef53-1342-49af-b2c9-3db5dd26cb06',
              name: '_c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "return ['', `  abstract ${end.redefines === '' ? '' : 'override '}get ${end.name}(): ${end.isMany ? 'readonly ' : ''}${this.endType(end)};`]; // a many-end read through an accessor is a read-only VIEW (ucp.md T6)",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '3973f3d4-e4ea-4f6a-86d4-3dbadd0d5f7b',
          name: 'bodyLine',
          parameters: [
            new ParameterModel().init({
              uuid: 'd735b8ee-83d5-4140-8b2b-2cf0fcda6407',
              name: 'line',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return line;',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '0e68be5a-3113-474e-aa27-c8edf7a212ce',
          name: 'implementsReturnType',
          returnType: 'string',
          body: [
            "return ': Array<typeof Interface>';",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '21696d22-f2f0-4100-9561-70e1b8a7877e',
          name: 'overrideKeyword',
          parameters: [
            new ParameterModel().init({
              uuid: '6e28a7ca-505b-4563-b1ad-08a2ced2e873',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return c.superclass === '' ? '' : 'override ';",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'a3b6e88d-99e7-4fe7-b3d3-a02c408faedb',
          name: 'typeParametersReturnType',
          returnType: 'string',
          body: [
            "return ': string[]';",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'cf7975a6-e078-460c-b405-c617b76bbdf4',
          name: 'typeArgumentsReturnType',
          returnType: 'string',
          body: [
            "return ': Record<string, Array<abstract new () => object>>';",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '02cacf99-4638-4e44-861c-1d690e4a9b44',
          name: 'attributeLine',
          parameters: [
            new ParameterModel().init({
              uuid: 'deca17e2-4a52-484b-9dd4-9d1d82622023',
              name: 'a',
              type: 'AttributeModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return `  ${new M2TypescriptAttribute().init(a).toSource()}`;',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '2d2b199f-36b2-43b4-8620-0d97cc89b00d',
          name: 'parameterText',
          parameters: [
            new ParameterModel().init({
              uuid: '347cfa0d-e3cc-4492-9f92-8b68666fb9cd',
              name: 'p',
              type: 'ParameterModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return `${p.isRest ? '...' : ''}${p.name}${p.isOptional ? '?' : ''}${p.type === '' ? '' : `: ${p.type}`}${p.defaultValue === '' ? '' : ` = ${p.defaultValue}`}`;",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '8f552baa-9cd0-4e60-998d-8b3159828513',
          name: 'methodTypeParametersText',
          parameters: [
            new ParameterModel().init({
              uuid: '07c27800-311b-4883-a7d0-4747408a8cbe',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return m.typeParameters.length === 0 ? '' : `<${m.typeParameters.join(', ')}>`;",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '2dfcd9e4-9691-416d-8580-24550fd0a1fd',
          name: 'returnTypeText',
          parameters: [
            new ParameterModel().init({
              uuid: 'd9132199-1a65-4761-a641-3a49fb857d4e',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return m.returnType === '' ? '' : `: ${m.returnType}`;",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '7e8e7ec1-ade1-48b1-8bb5-da70b5b2b00d',
          name: 'visibilityText',
          parameters: [
            new ParameterModel().init({
              uuid: 'aa976e9b-aafa-41fd-9bac-0b60cf9eba95',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return m.visibility === 'public' ? '' : `${m.visibility} `;",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '493e583c-d8e2-42b2-b758-ff5b25000309',
          name: 'overrideText',
          parameters: [
            new ParameterModel().init({
              uuid: '16cfa323-165f-42fc-9a78-0dc7ba81255a',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return m.isOverride ? 'override ' : '';",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'f04f053e-d1ec-497f-ae77-d9c69530d1dc',
          name: 'extends M2ES2020Class',
          kind: 'generalization',
          source: '',
          target: 'M2ES2020Class',
          multiplicity: '1',
          redefines: '',
        }),
        // instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2TypescriptClass called new M3Class()) — spec/mof-self.md rule 2
        new RelationshipModel().init({
          uuid: '0cea36a4-0814-4d54-b966-8803fde44253',
          name: 'instanceOf M3Class',
          kind: 'instanceOf',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/Model.ts` */
  modelClass(): ClassModel {
    return new ClassModel().init({
      uuid: '30f7523f-19b1-4932-b1f5-43465707d6d3',
      name: 'Model',
      level: 'M1',
      language: '',
      namespace: '',
      isAbstract: true,
      imports: [
        new ImportModel().init({
          uuid: '12bc8fbc-2f76-4685-8b0b-823d93bc0833',
          name: 'Unit',
          declaredBy: 'Unit',
          isInterface: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'd045d897-ec52-4261-8405-e9710aaaffcb',
          name: 'toJSON',
          returnType: 'Json<this>',
          body: [
            'return Object.fromEntries(Object.entries(this)) as Json<this>;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '5700364a-178a-4a3c-a945-fc093a3a3ec1',
          name: 'init',
          parameters: [
            new ParameterModel().init({
              uuid: '96e67690-be85-4cc9-a837-d8686c134dbd',
              name: 'json',
              type: 'Init<this>',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'Object.assign(this, json);',
            'return this;',
          ],
          visibility: 'public',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'be78f747-40c7-4beb-bf50-834f4b234502',
          name: 'extends Unit',
          kind: 'generalization',
          source: '',
          target: 'Unit',
          multiplicity: '1',
          redefines: '',
        }),
      ],
      typeAliases: [
        new TypeAliasModel().init({
          uuid: 'b350cb65-7ba2-4f16-abd5-6f4c381b25a6',
          name: 'Writable',
          typeParameters: ['M', 'K extends keyof M'],
          definition: '(<T>() => T extends { [Q in K]: M[K] } ? 1 : 2) extends <T>() => T extends { -readonly [Q in K]: M[K] } ? 1 : 2 ? K : never',
        }),
        new TypeAliasModel().init({
          uuid: '150a00e2-b292-4c1f-bbce-cdb2678723ff',
          name: 'Json',
          typeParameters: ['M'],
          definition: '{ [K in keyof M as M[K] extends (...a: never[]) => unknown ? never : Writable<M, K>]: M[K] }',
        }),
        new TypeAliasModel().init({
          uuid: '2fb00fe6-5a2e-4292-9c75-35ad4b9736e9',
          name: 'Optional',
          typeParameters: ['M', 'K extends keyof M'],
          definition: 'K extends DefaultedKey ? K : M[K] extends boolean | readonly unknown[] | Record<string, readonly unknown[]> ? K : never',
        }),
        new TypeAliasModel().init({
          uuid: '01ea6253-37d7-4a53-9d38-27628ddf8fd8',
          name: 'Init',
          typeParameters: ['M'],
          definition: '{ [K in keyof Json<M> as K extends Optional<M, K> ? never : K]: Json<M>[K] } & { [K in keyof Json<M> as K extends Optional<M, K> ? K : never]?: Json<M>[K] }',
        }),
        new TypeAliasModel().init({
          uuid: '428416c5-b6c1-42e2-a6bf-00f8ffb096d2',
          name: 'DefaultedKey',
          definition: "'uuid' | 'displayName' | 'icon' | 'badge' | 'description'",
        }),
      ],
    });
  }

  /** `src/TypedModel.ts` */
  typedModelClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'ece4cf5e-9f2d-4585-a861-79703f71161b',
      name: 'TypedModel',
      level: 'M1',
      language: '',
      namespace: '',
      isAbstract: true,
      imports: [
        new ImportModel().init({
          uuid: 'f4bf6f73-b9b5-42ef-a3ad-efcef4bc5e7b',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: '82604fd6-fe21-44ab-88f7-76b0dd5d5a49',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
          isTypeOnly: true,
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'd4348761-47e2-411c-adc0-4c5ef044804e',
          name: 'uuid',
          type: 'string',
          visibility: 'public',
          initializer: 'crypto.randomUUID()',
        }),
        new AttributeModel().init({
          uuid: 'bf740fce-6994-431d-b7eb-5d58fa02211e',
          name: 'references',
          type: 'RelationshipModel[]',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: 'e383d6d6-d807-4d7e-9a40-82799ea380d9',
          name: 'name',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '9c859194-451f-4f9a-ad37-e383cc68633b',
          name: 'extends Model',
          kind: 'generalization',
          source: '',
          target: 'Model',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/ItemModel.ts` */
  itemModelClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'f14f1305-ad7f-4aee-a3d5-72acaaa8e7fb',
      name: 'ItemModel',
      level: 'M1',
      language: '',
      namespace: '',
      isAbstract: true,
      imports: [
        new ImportModel().init({
          uuid: '5f612a49-c819-4e53-9d80-6cf12e961021',
          name: 'Defaults',
          declaredBy: 'Defaults',
        }),
        new ImportModel().init({
          uuid: '684ad750-9f61-4815-9f14-49bfb5229ca5',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'b1252fa5-ed3e-4c30-ac22-4eb7350a4b76',
          name: 'TypedModel',
          declaredBy: 'TypedModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '3b9209c8-478b-42b9-8b63-9583324456bb',
          name: 'displayName',
          type: '',
          visibility: 'public',
          initializer: 'Defaults.displayNameOf(this.name)',
        }),
        new AttributeModel().init({
          uuid: 'f693ffe7-6180-4af9-a094-ddca7f701935',
          name: 'icon',
          type: '',
          visibility: 'public',
          initializer: 'Defaults.icon',
        }),
        new AttributeModel().init({
          uuid: '8af6ddbb-290b-42e8-9f7d-0ce1f7dd42ac',
          name: 'badge',
          type: '',
          visibility: 'public',
          initializer: 'Defaults.badge',
        }),
        new AttributeModel().init({
          uuid: '443bc46d-59d9-419f-bc99-2269e7e0aacd',
          name: 'description',
          type: '',
          visibility: 'public',
          initializer: 'Defaults.description',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '45910ed8-2f0c-4d6b-a670-5db46c08b9f2',
          name: 'init',
          parameters: [
            new ParameterModel().init({
              uuid: '2b6e4ff1-c9ae-41b7-8e08-5786b2c47dfd',
              name: 'json',
              type: 'Init<this>',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'super.init(json);',
            "if (!('displayName' in json) && this.displayName === '') this.displayName = Defaults.displayNameOf(this.name); // the class's own value stays",
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'd81a199d-f1e6-48e8-a957-45ac9c377947',
          name: 'extends TypedModel',
          kind: 'generalization',
          source: '',
          target: 'TypedModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/Displayable.ts` */
  displayableClass(): ClassModel {
    return new ClassModel().init({
      uuid: '58ef1bf3-87ea-4ea4-a63c-219958631dca',
      name: 'Displayable',
      level: 'M1',
      language: '',
      namespace: '',
      isAbstract: true,
      isInterface: true,
      imports: [
        new ImportModel().init({
          uuid: '05c6df89-e83f-4b9b-aae5-3d6690896dbc',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'b672848e-d62e-49bf-b71f-0a4b1409ec16',
          name: 'name',
          returnType: 'string',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '193add81-ab6a-46b6-9559-afd12930bb20',
          name: 'displayName',
          returnType: 'string',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'e6a3f238-10ee-412e-bc29-fc3f2731fecf',
          name: 'icon',
          returnType: 'string',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '760203c1-1e66-425f-965b-575db930f9d0',
          name: 'badge',
          returnType: 'string',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '456a805e-b2a3-47de-9117-f548804ecf7a',
          name: 'description',
          returnType: 'string',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'e145ada2-2cc8-4b25-966a-0c294ab3b202',
          name: 'extends Interface',
          kind: 'generalization',
          source: '',
          target: 'Interface',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/Component.ts` */
  componentClass(): ClassModel {
    return new ClassModel().init({
      uuid: '67f78c3d-5a14-4873-8d83-0ec891144c68',
      name: 'Component',
      level: 'M1',
      language: '',
      namespace: '',
      isAbstract: true,
      isInterface: true,
      imports: [
        new ImportModel().init({
          uuid: 'bed95722-f7d5-4899-8a18-21a932679e49',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: 'c8f23479-89e5-473d-9d2e-99275d5e0040',
          name: 'Tree',
          declaredBy: 'Tree',
          isInterface: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '86ff5251-29a9-4c3d-b9c6-981bb67c30c8',
          name: 'init',
          parameters: [
            new ParameterModel().init({
              uuid: 'b00642b3-2ab2-4e09-a586-00a3745c60ce',
              name: 'json',
              type: 'Model | object',
              defaultValue: '',
              isOptional: true,
            }),
          ],
          returnType: 'this',
          visibility: 'public',
          isAbstract: true,
        }),
        new MethodModel().init({
          uuid: '6b84b8c8-bae0-4c90-aef1-8549e551b206',
          name: 'isInitialized',
          returnType: 'boolean',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '531a91ae-a0e6-42f7-a640-1eeccac46f1d',
          name: 'extends Tree',
          kind: 'generalization',
          source: '',
          target: 'Tree',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/View.ts` */
  viewClass(): ClassModel {
    return new ClassModel().init({
      uuid: '1894c3b4-47c4-4642-9a4d-c9803cc90e4d',
      name: 'View',
      level: 'M1',
      language: '',
      namespace: '',
      isAbstract: true,
      isInterface: true,
      imports: [
        new ImportModel().init({
          uuid: 'a7ea963a-b8af-40f5-8c58-7afa6d4c33d1',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '4a0649c2-9d4f-47af-97be-c7cecc0d5a72',
          name: 'extends Interface',
          kind: 'generalization',
          source: '',
          target: 'Interface',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/Defaults.ts` */
  defaultsClass(): ClassModel {
    return new ClassModel().init({
      uuid: '45ac12ad-2428-425e-8402-b613669cc607',
      name: 'Defaults',
      level: 'M1',
      language: '',
      namespace: '',
      methods: [
        new MethodModel().init({
          uuid: '2d45661d-4f66-4f4d-be44-e4d0ba2dccc3',
          name: 'defaulted',
          returnType: "readonly ['uuid', 'displayName', 'icon', 'badge', 'description']",
          body: [
            "return ['uuid', 'displayName', 'icon', 'badge', 'description'];",
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'b0eb9557-d47e-47f9-af20-e3d048541e76',
          name: 'displayNameOf',
          parameters: [
            new ParameterModel().init({
              uuid: '10ada0e9-7f56-4579-b21a-b52baff87db3',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');",
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: 'b98d166b-5e3a-494e-b775-ae3af72b1132',
          name: 'icon',
          returnType: 'string',
          body: [
            "return 'symbol-misc';",
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'fbfecdf1-9cd0-46a4-98aa-bdcf733513e5',
          name: 'badge',
          returnType: 'string',
          body: [
            "return 'M1';",
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '4fe46f0b-2162-4b23-9493-490692db93c3',
          name: 'description',
          returnType: 'string',
          body: [
            "return 'a Web4MDA unit';",
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
      ],
    });
  }

  /** `src/Mof.ts` */
  mofClass(): ClassModel {
    return new ClassModel().init({
      uuid: '457fee95-7e5c-4d8a-8396-461070215da4',
      name: 'Mof',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: 'e6f59466-ec04-4450-a457-9ecdee8b2fb2',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
        new ImportModel().init({
          uuid: '00c9acd2-bf52-4930-8ccb-ecefd8f6a7c6',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: '08b99f7a-c9e4-4421-9d24-e9ccf4933c08',
          name: 'Model',
          declaredBy: 'Model',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '7c2c0c3b-7ccf-468d-8cdc-f2c264f8216e',
          name: 'cache',
          type: 'WeakMap<object, Mof>',
          visibility: 'private',
          initializer: 'new WeakMap()',
          isStatic: true,
          isReadonly: true,
        }),
        new AttributeModel().init({
          uuid: 'e700ec2d-eb05-43b0-94b5-59f4073542e4',
          name: 'loaded',
          type: 'Map<string, object>',
          visibility: 'private',
          initializer: 'new Map()',
          isStatic: true,
          isReadonly: true,
        }),
        new AttributeModel().init({
          uuid: '517f0a0e-40b1-41e1-a55d-2f9cd02a7317',
          name: 'implements',
          type: 'Interfaces',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: 'bf5e3174-bf36-47eb-9682-913d5079b7e7',
          name: 'typeArguments',
          type: 'Bindings',
          visibility: 'public',
          initializer: '{}',
        }),
        new AttributeModel().init({
          uuid: 'dbd25e6d-cb94-4e8d-ad09-f25a43576f22',
          name: 'modelClass',
          type: 'ModelClass | undefined',
          visibility: 'public',
          initializer: 'undefined',
        }),
        new AttributeModel().init({
          uuid: '1db4605f-f401-48d8-870d-7f8aaf58576a',
          name: 'classModel',
          type: 'ClassModel | undefined',
          visibility: 'public',
          initializer: 'undefined',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'dbf302a4-4132-4d61-b213-b53782db5415',
          name: 'of',
          parameters: [
            new ParameterModel().init({
              uuid: '77d7358a-90b4-4bd0-b1f5-455562c02479',
              name: 'ctor',
              type: 'object',
              defaultValue: '',
            }),
          ],
          returnType: 'Mof',
          body: [
            'const cached = Mof.cache.get(ctor);',
            'if (cached !== undefined) return cached;',
            'const mof = new Mof().initialize(ctor);',
            'Mof.cache.set(ctor, mof);',
            'return mof;',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '711722c2-a148-437e-bc4b-3cf955d88a3c',
          name: 'register',
          parameters: [
            new ParameterModel().init({
              uuid: '40253cc5-3996-4948-89e1-6d992b6d5d9e',
              name: 'ctor',
              type: 'object',
              defaultValue: '',
            }),
          ],
          returnType: 'void',
          body: [
            "Mof.loaded.set(String(Reflect.get(ctor, 'name') ?? ''), ctor);",
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '53359010-f261-4c51-9e78-0f8175f4f2f4',
          name: 'loadedClass',
          parameters: [
            new ParameterModel().init({
              uuid: '26fca5c8-47a5-4466-9156-46fdb029bea9',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'object | undefined',
          body: [
            'return Mof.loaded.get(name);',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: 'da343008-2a14-4923-95d6-94b931b825b4',
          name: 'attach',
          parameters: [
            new ParameterModel().init({
              uuid: '9f052d41-2b49-4350-bcc5-a687c7756220',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '5c521d87-7f1e-4520-8584-38d497c2dafa',
              name: 'classModel',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'const ctor = Mof.loaded.get(name);',
            'if (ctor === undefined) return false;',
            'Mof.of(ctor).classModel = classModel;',
            'return true;',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: 'c1df8880-8b32-45f9-b33f-dd48cb8d3be4',
          name: 'initialize',
          parameters: [
            new ParameterModel().init({
              uuid: '81467c63-f182-484f-8df6-d0d872fabf49',
              name: 'ctor',
              type: 'object',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'const chain = [ctor];',
            'let c = Object.getPrototypeOf(ctor) as object;',
            'while (c !== Function.prototype) {',
            '  chain.unshift(c);',
            '  c = Object.getPrototypeOf(c) as object;',
            '}',
            "const names = chain.map((x) => String(Reflect.get(x, 'name') ?? ''));",
            'for (const [depth, x] of chain.entries()) {',
            "  const declared = (this.own(x, 'implements') ?? []) as Interfaces;",
            '  for (const i of declared) if (!this.implements.includes(i)) this.implements.push(i);',
            "  const bindings = (this.own(x, 'typeArguments') ?? {}) as Bindings;",
            '  for (const [template, args] of Object.entries(bindings)) {',
            '    this.typeArguments[template] = args;',
            '    if (names.slice(0, depth).includes(template)) this.modelClass = args[0] as ModelClass; // a binding of an ancestor: the model',
            '  }',
            '}',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '04fb776e-8982-4eff-9f31-385fc941ec7e',
          name: 'own',
          parameters: [
            new ParameterModel().init({
              uuid: 'b25c9b33-41f1-4606-ae52-529e8149ac90',
              name: 'c',
              type: 'object',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '6478c164-05d1-4d89-93d2-599949e0a88b',
              name: 'key',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'unknown',
          body: [
            'const descriptor = Object.getOwnPropertyDescriptor(c, key);',
            'return descriptor?.get === undefined ? undefined : descriptor.get.call(c);',
          ],
          visibility: 'private',
        }),
      ],
      typeAliases: [
        new TypeAliasModel().init({
          uuid: '21819680-b73a-4c25-9295-26a477e39956',
          name: 'Interfaces',
          definition: 'Array<typeof Interface>',
        }),
        new TypeAliasModel().init({
          uuid: 'a02a43da-b148-4ba9-b582-2b05a1b18fd7',
          name: 'Bindings',
          definition: 'Record<string, Array<abstract new () => object>>',
        }),
        new TypeAliasModel().init({
          uuid: '1decb069-e938-448e-ac72-0ee6785dd5d4',
          name: 'ModelClass',
          definition: 'new () => Model',
        }),
      ],
    });
  }

  /** `src/UcpUnit.ts` */
  ucpUnitClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'e994e082-88ea-4c95-8b53-3a149a8b1717',
      name: 'UcpUnit',
      level: 'M1',
      language: '',
      namespace: '',
      isAbstract: true,
      typeParameters: ['M extends Model = Model'],
      imports: [
        new ImportModel().init({
          uuid: '51b803c9-632b-4b27-81f0-c01a6045d650',
          name: 'File',
          declaredBy: 'File',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: '88a2018d-1cd7-40a0-8bf4-1cba11b6728d',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: 'b5bf5e8a-d092-4fd8-886b-b4d988758b1d',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '27947869-9d51-487c-9d49-f42ceb6e4cba',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
        new ImportModel().init({
          uuid: 'd42a0c51-ddf9-4d11-aec4-95b1e3a7ab9b',
          name: 'Mof',
          declaredBy: 'Mof',
        }),
        new ImportModel().init({
          uuid: '548aa172-7164-461f-a5e6-12e89b3f6f11',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: 'cedc5956-6406-4df5-a28d-4acb5b1372f4',
          name: 'Tree',
          declaredBy: 'Tree',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: '45226c15-e586-4383-af42-4e522ec9c168',
          name: 'TypedModel',
          declaredBy: 'TypedModel',
        }),
        new ImportModel().init({
          uuid: '27954ea5-ac74-47fc-83eb-be2b2a74b42c',
          name: 'Unit',
          declaredBy: 'Unit',
          isInterface: true,
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '56e58cee-d0ec-4cfa-a5ec-592819e31cea',
          name: 'model',
          type: 'Partial<M>',
          visibility: 'protected',
          initializer: '{}',
        }),
        new AttributeModel().init({
          uuid: 'afe23ec5-e9ef-4e7b-b5da-d9957d6d5898',
          name: 'initialized',
          type: '',
          visibility: 'private',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: 'e353a0b8-8906-4386-9ffa-1447665d3dab',
          name: 'leafChildren',
          type: 'Tree[]',
          visibility: 'private',
          initializer: '[]',
          isStatic: true,
          isReadonly: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '636bd300-211a-43e5-a574-91382207a36c',
          name: 'typeParameters',
          returnType: 'string[]',
          body: [
            "return ['M'];",
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '196869ab-bd28-492c-9298-b64b796d0f70',
          name: 'mof',
          returnType: 'Mof',
          body: [
            'return Mof.of(this);',
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '8aadb746-7aec-4582-bbfb-3d6240490d7c',
          name: 'start',
          parameters: [
            new ParameterModel().init({
              uuid: 'ddb51365-1c6b-4eca-9277-1a94893d3d03',
              name: 'argv',
              type: 'readonly string[]',
              defaultValue: 'globalThis.process?.argv ?? []',
            }),
            new ParameterModel().init({
              uuid: '0a5df380-919c-4c37-ae61-64f960e19fad',
              name: 'entry',
              type: 'string',
              defaultValue: "''",
            }),
          ],
          returnType: 'boolean',
          body: [
            'Mof.of(this);',
            'Mof.register(this);',
            'const main = argv[1];',
            "return main !== undefined && entry !== '' && new URL(main, 'file:///').href === entry;",
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '5fcbeb71-ab9b-4e27-9aea-c8cc22a75937',
          name: 'init',
          parameters: [
            new ParameterModel().init({
              uuid: 'fe39f12e-0679-4a71-ba3c-179fe48c2fdb',
              name: 'json',
              type: 'Init<M> | M',
              defaultValue: '',
              isOptional: true,
            }),
          ],
          returnType: 'this',
          body: [
            'if (json instanceof Model) this.model = json;',
            'else this.model = this.build(json);',
            '// TRACKING TIME (oopTester on 87a49ef): the model\'s references become a NON-WRITABLE own property, so an outside',
            '// holder of the model cannot reassign them (`m.references = …` throws); still enumerable (the JSON carries them) and',
            '// configurable only so init() — the ONE path — can re-track the same model. A deliberate defineProperty/Reflect',
            '// rewrite is a reflection bypass, OUTSIDE the threat model (oopPO ruling); copying the model is Tron\'s question.',
            "Object.defineProperty(this.model, 'references', {",
            '  value: this.tracked(this.model.references ?? []),',
            '  writable: false,',
            '  enumerable: true,',
            '  configurable: true,',
            '});',
            'this.initialized = true;',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '6bf2cdbf-c181-48bb-8782-ac7383b4f274',
          name: 'tracked',
          parameters: [
            new ParameterModel().init({
              uuid: '410b0573-01dc-43de-b9ca-246d6811a9ea',
              name: 'entries',
              type: 'readonly Readonly<RelationshipModel>[]',
              defaultValue: '',
            }),
          ],
          returnType: 'readonly Readonly<RelationshipModel>[]',
          body: [
            "const refused = entries.filter((r) => r.kind !== 'references');",
            "if (refused.length > 0) throw new Error(`${this.constructor.name}: a unit's references are kind 'references' only \u2014 refused: ${refused.map((r) => `'${r.kind}'`).join(', ')}`);",
            'return Object.freeze(entries.map((r) => Object.freeze(Object.assign(new RelationshipModel(), r)))); // a COPY: the caller keeps no handle into the tracking data',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'ed1c4276-109f-4224-aa3e-51b03056adff',
          name: 'isInitialized',
          returnType: 'boolean',
          body: [
            'return this.initialized;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '5fb0b639-a922-499a-ba20-06b26286f8ff',
          name: 'uuid',
          returnType: 'string',
          body: [
            "return this.model.uuid ?? '';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '502c609b-dea3-4c0b-af18-856c4e3e62f6',
          name: 'references',
          returnType: 'readonly Readonly<RelationshipModel>[]',
          body: [
            'return Object.freeze([...(this.model.references ?? [])]); // a non-live list of the frozen tracked entries',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '5dd688bf-f7c0-4d64-8308-de5fa8292741',
          name: 'children',
          returnType: 'readonly Tree[]',
          body: [
            'Object.freeze(UcpUnit.leafChildren);',
            'return UcpUnit.leafChildren;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '108f8959-6c77-4b27-a686-3436bb2cc650',
          name: 'name',
          returnType: 'string',
          body: [
            "const name = this.model instanceof TypedModel ? this.model.name : '';",
            "return name === '' ? this.constructor.name : name;",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '31d9e01a-00b6-4e3f-ba70-01d96969a378',
          name: 'breadcrumb',
          returnType: 'UcpUnit[]',
          body: [
            'const above = this.parent instanceof UcpUnit ? this.parent.breadcrumb : [];',
            'return [...above, this];',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '8e93cf50-18c4-4992-829d-54842bd323eb',
          name: 'path',
          returnType: 'string',
          body: [
            "return this.breadcrumb.map((f) => f.name).join('/');",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '3e04ae00-762c-4f68-b3c8-be881addd50e',
          name: 'unit',
          returnType: 'Partial<M>',
          body: [
            'return this.model;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '35bb0554-dff9-4fe4-89f4-d05aca7c87e6',
          name: 'defaults',
          returnType: 'Init<M>',
          body: [
            'return {} as Init<M>;',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'b05c0188-e9a5-4d36-bfde-e8b1fd28b65f',
          name: 'defaultModel',
          returnType: 'M',
          visibility: 'protected',
          isAbstract: true,
        }),
        new MethodModel().init({
          uuid: 'c8416d4c-b9b8-4db7-bce1-ded04b5151ce',
          name: 'build',
          parameters: [
            new ParameterModel().init({
              uuid: '6f5c436c-1017-49ba-8bf6-eff4c992c4a8',
              name: 'json',
              type: 'Init<M> | undefined',
              defaultValue: '',
            }),
          ],
          returnType: 'Partial<M>',
          body: [
            'return this.defaultModel().init(json ?? this.defaults()) as M;',
          ],
          visibility: 'private',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '0aeae675-e342-44a8-9e76-a979fdac1df1',
          name: 'extends File',
          kind: 'generalization',
          source: '',
          target: 'File',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: 'a2296e07-2aff-4f8a-b386-31f51cc13ffb',
          name: 'implements Unit',
          kind: 'realization',
          source: '',
          target: 'Unit',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: '7ee570cc-16d1-4a34-b63d-3b795c5d261b',
          name: 'parent',
          kind: 'containedBy',
          source: 'UcpUnit',
          target: 'Tree',
          multiplicity: '0..1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/File.ts` */
  fileClass(): ClassModel {
    return new ClassModel().init({
      uuid: '7c6652dc-cbb2-4b2d-84e4-f3e0b10d655f',
      name: 'File',
      level: 'M1',
      language: '',
      namespace: '',
      isAbstract: true,
      isInterface: true,
      imports: [
        new ImportModel().init({
          uuid: '05797d49-9e76-407e-a295-a42968368d5d',
          name: 'Tree',
          declaredBy: 'Tree',
          isInterface: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '081d7f93-575d-4c1f-ae09-dd83654cd36a',
          name: 'path',
          returnType: 'string',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'c7bf8134-405d-4bf8-8889-dfe8862463d8',
          name: 'extends Tree',
          kind: 'generalization',
          source: '',
          target: 'Tree',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/Folder.ts` */
  folderClass(): ClassModel {
    return new ClassModel().init({
      uuid: '64e8e121-9b4b-4f2a-871a-07c3bdeecd9d',
      name: 'Folder',
      level: 'M1',
      language: '',
      namespace: '',
      isAbstract: true,
      isInterface: true,
      imports: [
        new ImportModel().init({
          uuid: '5ecb182c-6589-4b16-8de3-84eb03a905ec',
          name: 'File',
          declaredBy: 'File',
          isInterface: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '31edb47f-8727-45cc-b943-70254e8f7c85',
          name: 'add',
          parameters: [
            new ParameterModel().init({
              uuid: 'df32995a-d705-4e04-aaa1-3d59d7dec552',
              name: 'child',
              type: 'File',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          visibility: 'public',
          isAbstract: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '5f3d9f6a-4c8f-405d-88de-0c6c9dc5ac87',
          name: 'extends File',
          kind: 'generalization',
          source: '',
          target: 'File',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: '21b71f5e-cb3b-4b75-879d-f88baa59eaf4',
          name: 'children',
          kind: 'contains',
          source: 'Folder',
          target: 'File',
          multiplicity: '0..n',
          redefines: 'children',
        }),
      ],
    });
  }

  /** `src/UcpComponent.ts` */
  ucpComponentClass(): ClassModel {
    return new ClassModel().init({
      uuid: '72a1afbe-8115-4f4c-ad1d-310a65646755',
      name: 'UcpComponent',
      level: 'M1',
      language: '',
      namespace: '',
      isAbstract: true,
      typeParameters: ['M extends Model = Model'],
      typeArguments: { UcpUnit: ['M'] },
      imports: [
        new ImportModel().init({
          uuid: '05e82636-404a-416c-8c92-7c63f676da6b',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: 'ed506da1-5cfe-49ae-9652-2bac2e8af47c',
          name: 'Component',
          declaredBy: 'Component',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: 'bd19f0bd-71d0-4fef-9a09-4ddbb3e58071',
          name: 'Displayable',
          declaredBy: 'Displayable',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: '97a467c4-1a1c-4bef-9496-062b473a10fc',
          name: 'Folder',
          declaredBy: 'Folder',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: '9c659db5-67de-471c-bbc4-c22cd9357bd7',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
        new ImportModel().init({
          uuid: 'eed4f0c1-3c0c-474d-9237-ad3246625d80',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
        new ImportModel().init({
          uuid: 'c5c7155b-8a0c-40a8-af1e-2290133561aa',
          name: 'Mof',
          declaredBy: 'Mof',
        }),
        new ImportModel().init({
          uuid: '88cd004a-1032-4afb-9a94-fd307f77ffc1',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: 'e9763f52-a8ed-4806-a02e-10110fa96842',
          name: 'UcpUnit',
          declaredBy: 'UcpUnit',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '25ddef61-624b-4f53-bf87-3312a52b0ff9',
          name: 'heldUnits',
          type: 'UcpUnit[]',
          visibility: 'protected',
          initializer: '[]',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '574aaad4-8c20-4ed6-89fc-991b9b75b510',
          name: 'type',
          returnType: 'ClassModel | undefined',
          body: [
            'return Mof.of(this.constructor).classModel;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'ea532a14-ffce-439f-ba64-07a7b7b9ea1b',
          name: 'displayName',
          returnType: 'string',
          body: [
            "const displayName = this.display('displayName');",
            "return displayName === '' ? this.name : displayName;",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '5e499688-1773-4568-8fdc-e42e4de67c9c',
          name: 'icon',
          returnType: 'string',
          body: [
            "return this.display('icon');",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '431b5a9f-9885-4393-9a7b-2d48a6d90427',
          name: 'badge',
          returnType: 'string',
          body: [
            "return this.display('badge');",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '36fca950-bc31-4855-9ec9-95ecd0f85c4d',
          name: 'description',
          returnType: 'string',
          body: [
            "return this.display('description');",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '21ee23d7-396f-4127-a9b8-ce69dec4b103',
          name: 'defaultModel',
          returnType: 'M',
          body: [
            'const modelClass = Mof.of(this.constructor).modelClass;',
            'if (modelClass === undefined) throw new Error(`${this.constructor.name}: no model class declared (typeArguments { UcpComponent: [XModel] })`);',
            'return new modelClass() as M;',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '4ca70017-90ed-44cb-abef-0ab78c9e01db',
          name: 'children',
          returnType: 'readonly UcpUnit[]',
          body: [
            'return Object.freeze([...this.heldUnits]);',
          ],
          visibility: 'public',
          isGetter: true,
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '1be80955-fde7-4201-b0d3-076a95748788',
          name: 'add',
          parameters: [
            new ParameterModel().init({
              uuid: '633dce5a-8af1-4826-96c4-657a8408c36c',
              name: 'child',
              type: 'UcpUnit',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'if (!(child instanceof UcpUnit)) throw new Error(`${this.name}: a UcpComponent holds UcpUnits only — ${String(child)} is not one`);',
            'child.parent = this;',
            'this.heldUnits.push(child);',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '51ffabe4-aece-4160-af86-e1ae9916ba11',
          name: 'display',
          parameters: [
            new ParameterModel().init({
              uuid: 'b91a1b49-8fb6-4818-a95f-f4e8cc376967',
              name: 'field',
              type: "'displayName' | 'icon' | 'badge' | 'description'",
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return this.model instanceof ItemModel ? this.model[field] : '';",
          ],
          visibility: 'private',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'db01f79d-db07-445a-8d7e-d5113d60523f',
          name: 'extends UcpUnit',
          kind: 'generalization',
          source: '',
          target: 'UcpUnit',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: 'b92c1660-ab27-4660-a5e9-22ab96a030b5',
          name: 'implements Displayable',
          kind: 'realization',
          source: '',
          target: 'Displayable',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: 'cf5389b2-0b12-428c-93b7-976809ce3d48',
          name: 'implements Component',
          kind: 'realization',
          source: '',
          target: 'Component',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: '2bc4fd08-4786-466f-9526-ad584c85b19e',
          name: 'implements Folder',
          kind: 'realization',
          source: '',
          target: 'Folder',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: 'b37df8bd-dc10-4456-89a1-ab9f9f72e0e0',
          name: 'children',
          kind: 'contains',
          source: 'UcpComponent',
          target: 'UcpUnit',
          multiplicity: '0..n',
          redefines: 'children',
        }),
      ],
    });
  }

  /** `src/AttributeModel.ts` */
  attributeModelClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'b122b02a-d7f9-4797-87b2-1e451da882a2',
      name: 'AttributeModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: '41c46056-c410-4d90-ab1c-2c1be6a0167f',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '84711099-7497-4c0e-9634-f670c3e76b57',
          name: 'type',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '1eee0f6a-be5c-4972-9351-35afc87f6659',
          name: 'visibility',
          type: "'public' | 'protected' | 'private'",
          visibility: 'public',
          initializer: "'public'",
        }),
        new AttributeModel().init({
          uuid: '94d47934-4d49-4a69-ae00-d83a2450fbc5',
          name: 'initializer',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'd1081027-3976-40a2-a8b7-c480a2a28636',
          name: 'isOverride',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: 'f697ac49-0e68-47d4-bff7-e57a2dd9ae62',
          name: 'isStatic',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: '4175546d-4a80-46e0-b4ea-543d1eaa6394',
          name: 'isReadonly',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '3c8662f7-8ffa-4c98-b2b1-5d352632f9b7',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/ParameterModel.ts` */
  parameterModelClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'dbbdd6f9-e429-4095-a8d6-1a86f42b49c3',
      name: 'ParameterModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: '0812b76f-135b-4416-9477-c4a4fd0518e7',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '986557f4-d889-4981-bb4b-84227c8e5ca5',
          name: 'type',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '539ef4e7-123d-4236-863a-488a105d50d8',
          name: 'defaultValue',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '36ba6687-b592-4fc7-9a52-d527f4b40f00',
          name: 'isOptional',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: 'ead74cd8-5925-44dc-b695-c56994b11aa3',
          name: 'isRest',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '9b7b72b8-6d26-49d9-8cb5-efb78dfb5aa7',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/ImportModel.ts` */
  importModelClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'f3653f34-2e41-4c3b-8ada-afafc75d4d36',
      name: 'ImportModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: 'f27b41cb-ee73-48a0-a2f3-c81824a0e87a',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '47ef7598-6716-4556-8244-ed4420d1356e',
          name: 'declaredBy',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '8bbf4376-9536-4344-8898-7761ff0b2187',
          name: 'isInterface',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: 'ee282130-8a22-4a38-ad85-554dbfadbacc',
          name: 'isTypeOnly',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '7bd10bce-81f7-4c0c-a47f-131f9e92f28f',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/MethodModel.ts` */
  methodModelClass(): ClassModel {
    return new ClassModel().init({
      uuid: '4d04bfd3-eeb8-4390-bd2b-06ecad155ecb',
      name: 'MethodModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: '96963db2-3d84-44c0-96eb-1e9e530f385c',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
        new ImportModel().init({
          uuid: 'd53c18df-340c-4f37-a13b-9a2e94ba798f',
          name: 'ParameterModel',
          declaredBy: 'ParameterModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '284b1b95-f5c0-4169-8845-86e075c95cc7',
          name: 'parameters',
          type: 'ParameterModel[]',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: 'ae95a4b1-8039-4dd4-acad-f5b524ad9223',
          name: 'returnType',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'f1581f39-86c2-4b72-9f60-e9ad081baa6a',
          name: 'body',
          type: 'string[]',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: 'fc831102-d934-4699-8197-03f61e577d3c',
          name: 'visibility',
          type: "'public' | 'protected' | 'private'",
          visibility: 'public',
          initializer: "'public'",
        }),
        new AttributeModel().init({
          uuid: '270daa74-188c-4ad3-97dd-07fe5a045c98',
          name: 'isStatic',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: 'c874ea1d-8d76-4fda-84d2-8059613b13bf',
          name: 'isOverride',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: '6ac48d62-3c29-4473-9624-3923278b200c',
          name: 'isAbstract',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: 'd9fe53b8-af81-4fc1-9ba3-978b7ec90340',
          name: 'isAsync',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: '46f764ee-76e3-4833-80f9-9b9a31e45f57',
          name: 'isGetter',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: '1b513826-df30-41df-a6f0-d41bc3d1c376',
          name: 'typeParameters',
          type: 'string[]',
          visibility: 'public',
          initializer: '[]',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '6287cbae-a91d-4464-9efa-7118cdc68b75',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/RelationshipModel.ts` */
  relationshipModelClass(): ClassModel {
    return new ClassModel().init({
      uuid: '2e178ab2-9874-4947-8497-9143fbda4f23',
      name: 'RelationshipModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: '26745538-9fb4-4948-be2c-2a055cf4b296',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'd0057cb5-2263-4007-a147-3c3bd48fbf01',
          name: 'kind',
          type: "'contains' | 'containedBy' | 'references' | 'generalization' | 'realization' | 'instanceOf' | ''",
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'e54f3cf5-99eb-4719-9f97-7f1d3868eea1',
          name: 'source',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '8a70dde5-abfc-4e1c-919c-dda171dc94af',
          name: 'target',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '6bd48088-e66b-47d0-ad96-273d40ba0c3a',
          name: 'multiplicity',
          type: "'0..1' | '0..n' | '1' | '1..n' | ''",
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'f5dda10c-d9ff-46ba-8d6b-2be1759143d4',
          name: 'redefines',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'a725846f-c5b2-4368-a63f-765b3e737a1d',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/TypeAliasModel.ts` */
  typeAliasModelClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'ce1f445d-6fda-4769-8d62-e938fe4c678e',
      name: 'TypeAliasModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: '39e4cbbb-bfa8-4703-a3ea-6598b767652a',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '0bb31f39-5f4b-48be-b412-7908eb546503',
          name: 'typeParameters',
          type: 'string[]',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: '6e643854-ff6d-4a06-99b2-d5a61e1f9b48',
          name: 'definition',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '9efd0f6e-424f-40b0-b891-c3b655af9d37',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/ClassModel.ts` */
  classModelClass(): ClassModel {
    return new ClassModel().init({
      uuid: '8aff3a77-8fb6-4be4-a1e4-d7bc25e3017d',
      name: 'ClassModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: 'cb1e5a72-f96c-4ece-ad54-86966be186d9',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
        new ImportModel().init({
          uuid: '323aee12-c7a9-43a5-bc41-31063e2c6606',
          name: 'AttributeModel',
          declaredBy: 'AttributeModel',
        }),
        new ImportModel().init({
          uuid: '80d85f94-476d-44a1-a744-4f8ca6365c5c',
          name: 'ImportModel',
          declaredBy: 'ImportModel',
        }),
        new ImportModel().init({
          uuid: '3bc61778-baac-4016-9a4d-3ebc1c031620',
          name: 'MethodModel',
          declaredBy: 'MethodModel',
        }),
        new ImportModel().init({
          uuid: '0f2e15ad-da42-4e4a-b34c-2a7389901e26',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: '5fd0c63f-9876-4e65-8dc8-ae5c36f10425',
          name: 'TypeAliasModel',
          declaredBy: 'TypeAliasModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'dddcbf6d-b87e-4189-9119-61e5c3604a96',
          name: 'level',
          type: "'M1' | 'M2' | 'M3' | ''",
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '93c82e04-22f8-4e65-84b1-aa6d2034b15b',
          name: 'language',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'dd22c2fa-c304-45e5-bbc9-4dfde6ae96ce',
          name: 'namespace',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'dcfec166-af27-4bd4-a878-20084d069e26',
          name: 'isAbstract',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: '9263499b-93f9-4ded-9744-835979c6ecfc',
          name: 'isInterface',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: '3950a6ec-a840-4aac-9983-d3a80c7f4716',
          name: 'isEntry',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
        new AttributeModel().init({
          uuid: '13609271-279e-496c-95b8-672178202031',
          name: 'typeParameters',
          type: 'string[]',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: '78325541-b17e-4ac9-a4cc-eea0824fdace',
          name: 'typeArguments',
          type: 'Record<string, string[]>',
          visibility: 'public',
          initializer: '{}',
        }),
        new AttributeModel().init({
          uuid: 'd4cb69ba-a870-4ee5-a4cc-2aa8aec12cfe',
          name: 'imports',
          type: 'ImportModel[]',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: 'ce8b71b8-353a-4e86-bc03-31446b102e14',
          name: 'attributes',
          type: 'AttributeModel[]',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: '190703f2-f746-456e-9d1f-7667870d0138',
          name: 'methods',
          type: 'MethodModel[]',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: 'f04bbe8a-d99d-4a38-9f52-13fa49ca6cc1',
          name: 'relationships',
          type: 'RelationshipModel[]',
          visibility: 'public',
          initializer: '[]',
        }),
        new AttributeModel().init({
          uuid: 'd684e965-640b-4060-8f05-54130080737c',
          name: 'typeAliases',
          type: 'TypeAliasModel[]',
          visibility: 'public',
          initializer: '[]',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '9b53927c-1bc8-4553-8bbc-36ea657c3535',
          name: 'superclass',
          returnType: 'string',
          body: [
            "const g = this.relationships.find((r) => r.kind === 'generalization');",
            "if (g === undefined) return '';",
            'return this.bound(g.target);',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '192f3c48-c1c2-4ec8-9160-01aa25a33f78',
          name: 'interfaces',
          returnType: 'string[]',
          body: [
            "return this.relationships.filter((r) => r.kind === 'realization').map((r) => this.bound(r.target));",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '4205ac70-8389-41ce-abab-c6bcb19837c5',
          name: 'sourceUnit',
          returnType: 'string',
          body: [
            "return `${this.namespace === '' ? '' : `${this.namespace.replace(/\\./g, '/')}/`}${this.name}`;",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '126f9e78-1cc5-49ec-8fba-8e6204d7e80e',
          name: 'bound',
          parameters: [
            new ParameterModel().init({
              uuid: '6cf184da-9116-49c4-ad72-edad75659287',
              name: 'target',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const args = this.typeArguments[target];',
            'if (args === undefined) return target;',
            "return `${target}<${args.join(', ')}>`;",
          ],
          visibility: 'private',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '21965708-2afe-4df6-9c16-84cb4907abde',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/FileModel.ts` */
  fileModelClass(): ClassModel {
    return new ClassModel().init({
      uuid: '20d20b09-fc32-4519-96ad-89f59e84dce5',
      name: 'FileModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: 'f36fc12e-0ea4-440d-a878-981c4eba1c81',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '3fda6b52-04e0-464f-b149-f0efedce8841',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/DefaultFile.ts` */
  defaultFileClass(): ClassModel {
    return new ClassModel().init({
      uuid: '6b83f4f7-cfa2-44ec-b40b-2640e9ac16a2',
      name: 'DefaultFile',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['FileModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'c70620b9-16cc-4020-a680-ba4d762c2502',
          name: 'File',
          declaredBy: 'File',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: '2f05aa45-dd66-4006-84c4-0e22c9a4ec3a',
          name: 'FileModel',
          declaredBy: 'FileModel',
        }),
        new ImportModel().init({
          uuid: '3eb36dc8-e8ec-4bc2-9650-9459cf92d374',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
        new ImportModel().init({
          uuid: 'f7932d85-a217-4cc4-8619-cf90ea56a0c3',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'b603d15d-9216-4df4-b80b-29b07bbbe2e6',
          name: 'read',
          returnType: 'Promise<string>',
          body: [
            "return this.refuse('read');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'b79e02e5-107e-469e-a288-e683d0b8d76f',
          name: 'write',
          parameters: [
            new ParameterModel().init({
              uuid: '9d2a7cca-1d03-449f-b0bb-0161e36e6e5e',
              name: '_text',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            "return this.refuse('write');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '5a09b116-d7c6-435e-9db2-553324f22a56',
          name: 'exists',
          returnType: 'Promise<boolean>',
          body: [
            "return this.refuse('exists');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'c9d07819-82ed-4515-8e4f-39867e9ee64e',
          name: 'remove',
          returnType: 'Promise<this>',
          body: [
            "return this.refuse('remove');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '8adaf1e1-7c2c-4d26-96cb-afb817583eae',
          name: 'refuse',
          parameters: [
            new ParameterModel().init({
              uuid: 'a438d4f3-5d83-4fc7-8942-6c77bf9e28d2',
              name: 'operation',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'never',
          body: [
            "throw new Error(`${this.constructor.name}.${operation}(): the file-unit contract has no I/O here \u2014 use NodeJSFile (Node) or BrowserFile (browser) for '${this.path}'`);",
          ],
          visibility: 'protected',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '7e28cd4c-dc4e-4d80-9012-2ecb388edb37',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: 'b46607c9-226a-4793-b4f1-77c8c943e2e4',
          name: 'implements File',
          kind: 'realization',
          source: '',
          target: 'File',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/DefaultFolder.ts` */
  defaultFolderClass(): ClassModel {
    return new ClassModel().init({
      uuid: '673a629c-a6c6-4ddb-bd34-110bf2c1333a',
      name: 'DefaultFolder',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['FileModel'] },
      imports: [
        new ImportModel().init({
          uuid: '5ec835e2-849c-4d21-bdaf-0570ad0206a5',
          name: 'DefaultFile',
          declaredBy: 'DefaultFile',
        }),
        new ImportModel().init({
          uuid: 'e63da4e1-311b-4c7c-b5d7-093725935177',
          name: 'FileModel',
          declaredBy: 'FileModel',
        }),
        new ImportModel().init({
          uuid: 'df5df94f-f967-4ca6-bae5-21b6192c1ce3',
          name: 'Folder',
          declaredBy: 'Folder',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: '1ec8797c-ea26-4854-bf94-cf4ab25ebe33',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
        new ImportModel().init({
          uuid: 'e90cf07b-2f3e-44af-b917-3c0a4c2665de',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '40b78e46-40e0-4479-98a3-edfc49ea5724',
          name: 'exists',
          returnType: 'Promise<boolean>',
          body: [
            "return this.refuse('exists');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '08d27a8f-3b6c-484d-95b6-61378e556fab',
          name: 'remove',
          returnType: 'Promise<this>',
          body: [
            "return this.refuse('remove');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'c01ed09d-dff9-4442-b8e2-a7a63d8b9dfb',
          name: 'create',
          returnType: 'Promise<this>',
          body: [
            "return this.refuse('create');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'ee5a04eb-19af-4d66-9359-b2be81f182a6',
          name: 'list',
          returnType: 'Promise<Array<DefaultFile | DefaultFolder>>',
          body: [
            "return this.refuse('list');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '5e59233a-f55e-4fbe-83cb-500b83b33e5e',
          name: 'file',
          parameters: [
            new ParameterModel().init({
              uuid: '8220ca78-b453-4464-857b-26cbc71617db',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'DefaultFile',
          body: [
            'const held = this.children.find((c) => c.name === name);',
            'if (held instanceof DefaultFile) return held;',
            "if (held !== undefined) throw new Error(`${this.path}: '${name}' is a ${held.constructor.name}, not a file`);",
            'const created = new this.fileKind().init({',
            '  name: name,',
            '});',
            'this.add(created);',
            'return created;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '2711268c-4107-4566-8474-b69a1ecc3692',
          name: 'folder',
          parameters: [
            new ParameterModel().init({
              uuid: '012f425f-dafa-4dcf-be01-430f558e6b49',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'DefaultFolder',
          body: [
            'const held = this.children.find((c) => c.name === name);',
            'if (held instanceof DefaultFolder) return held;',
            "if (held !== undefined) throw new Error(`${this.path}: '${name}' is a ${held.constructor.name}, not a folder`);",
            'const created = new this.folderKind().init({',
            '  name: name,',
            '});',
            'this.add(created);',
            'return created;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '53411850-1110-4540-8d5c-92a547adf547',
          name: 'fileKind',
          returnType: 'new () => DefaultFile',
          body: [
            'return DefaultFile;',
          ],
          visibility: 'protected',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '046da577-4478-4c33-892b-a67a3e41b1c1',
          name: 'folderKind',
          returnType: 'new () => DefaultFolder',
          body: [
            'return DefaultFolder;',
          ],
          visibility: 'protected',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '03bc73ba-c54a-436b-b24c-fa6d5a8642b5',
          name: 'refuse',
          parameters: [
            new ParameterModel().init({
              uuid: '8e2e0132-f7d2-4abb-8e54-1d092efd76e4',
              name: 'operation',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'never',
          body: [
            "throw new Error(`${this.constructor.name}.${operation}(): the folder-unit contract has no I/O here \u2014 use NodeJSFolder (Node) or BrowserFolder (browser) for '${this.path}'`);",
          ],
          visibility: 'protected',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'cc0b8070-2022-4847-9bda-c0dd6d522468',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: '92f040c0-f606-42f5-b8b3-633b2231b507',
          name: 'implements Folder',
          kind: 'realization',
          source: '',
          target: 'Folder',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/Process.ts` */
  processClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'c0f16528-f5ea-4df4-8dcc-677242b7e616',
      name: 'Process',
      level: 'M1',
      language: '',
      namespace: '',
      isAbstract: true,
      isInterface: true,
      imports: [
        new ImportModel().init({
          uuid: '5f384590-0e54-416b-8204-7a3fe322be5e',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'd6645861-17c8-418b-8d2f-e3291d61adbc',
          name: 'extends Interface',
          kind: 'generalization',
          source: '',
          target: 'Interface',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/FileServerModel.ts` */
  fileServerModelClass(): ClassModel {
    return new ClassModel().init({
      uuid: '349f4190-7d3b-48ff-b3ab-989bb484d600',
      name: 'FileServerModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: 'a1026cfc-4c24-4d06-ac32-64e61f0ecb62',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '1b5322c5-894a-4140-911a-9b97207ace4c',
          name: 'port',
          type: '',
          visibility: 'public',
          initializer: '0',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '00c7f1da-e797-4410-8206-cd6965f602b9',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/FileServer.ts` */
  fileServerClass(): ClassModel {
    return new ClassModel().init({
      uuid: '6ac0088c-8b93-4b9b-bdde-7fe92db146e2',
      name: 'FileServer',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['FileServerModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'e3661acf-d173-4adf-9769-897be54255b1',
          name: 'DefaultFile',
          declaredBy: 'DefaultFile',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '37e32824-c2ee-4fce-8971-5f81e8517070',
          name: 'DefaultFolder',
          declaredBy: 'DefaultFolder',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '3fcb91d1-1288-4f8e-bc6e-538cee934c4b',
          name: 'FileServerModel',
          declaredBy: 'FileServerModel',
        }),
        new ImportModel().init({
          uuid: '3d409a6d-0d3e-462e-b36f-41e2607ba8cc',
          name: 'NodeJSFile',
          declaredBy: 'NodeJSFile',
        }),
        new ImportModel().init({
          uuid: '4bef87d5-8082-43f4-82a8-824b463aeb5e',
          name: 'NodeJSFolder',
          declaredBy: 'NodeJSFolder',
        }),
        new ImportModel().init({
          uuid: '45a331e6-7a80-4208-8a47-0859b6228549',
          name: 'NodeShell',
          declaredBy: 'NodeShell',
        }),
        new ImportModel().init({
          uuid: 'fa2d1060-cf03-47b6-bdb6-1d3a55b61c5d',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'c71df0e6-0671-42dd-9320-94ba46eff044',
          name: 'listener',
          type: '{ close(done: () => void): unknown; closeAllConnections(): void; address(): unknown } | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
        new AttributeModel().init({
          uuid: '332700df-3b5e-4a23-8bcb-20e547f37d96',
          name: 'boundPort',
          type: '',
          visibility: 'private',
          initializer: '0',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '3ed14692-ac34-4249-954c-5170fbfa55dd',
          name: 'host',
          returnType: 'string',
          body: [
            "return '127.0.0.1';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'cb41eadb-58de-441b-8eff-2b903da7f79d',
          name: 'port',
          returnType: 'number',
          body: [
            'return this.boundPort;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '330da7bc-3b08-4336-a7a4-b55c00080cc5',
          name: 'origin',
          returnType: 'string',
          body: [
            'return `http://${this.host}:${this.port}`;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'a3b62170-3d56-4af0-8a43-bdb8c8e7da80',
          name: 'maxBody',
          returnType: 'number',
          body: [
            'return 16 * 1024 * 1024;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '33c950ce-f1fe-495e-ae04-bd504565184d',
          name: 'operations',
          returnType: 'string[]',
          body: [
            "return ['file.read', 'file.write', 'file.exists', 'file.remove', 'folder.exists', 'folder.remove', 'folder.create', 'folder.list'];",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '9d7c0787-1ec6-4bfe-ad6f-52b54bee00ba',
          name: 'listen',
          returnType: 'Promise<this>',
          body: [
            "const http = await import('node:http');",
            'const server = http.createServer((request, response) => {',
            '  void this.answer(request, response);',
            '});',
            'await new Promise((resolve, reject) => {',
            "  server.once('error', reject);",
            '  server.listen(this.model.port ?? 0, this.host, () => resolve(undefined));',
            '});',
            'const address = server.address();',
            "this.boundPort = typeof address === 'object' && address !== null ? address.port : 0;",
            'this.listener = server;',
            'return this;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '1fc28e47-eb62-4dbe-a736-8eb411ee8b4a',
          name: 'address',
          returnType: 'unknown',
          body: [
            'return this.listener === undefined ? undefined : this.listener.address();',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '6ae58ca4-c0e0-43fa-af13-f6cc7c9de058',
          name: 'close',
          returnType: 'Promise<this>',
          body: [
            'const server = this.listener;',
            'this.listener = undefined;',
            'if (server === undefined) return this;',
            'server.closeAllConnections();',
            'await new Promise((resolve) => server.close(() => resolve(undefined)));',
            'return this;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'fd7afbcb-b8ad-47c2-965b-b70541347ee4',
          name: 'answer',
          parameters: [
            new ParameterModel().init({
              uuid: 'acae9456-6751-45a7-8d64-e68bebd21359',
              name: 'request',
              type: 'AsyncIterable<Uint8Array> & { method?: string | undefined; headers: Record<string, string | string[] | undefined> }',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '1e10ba40-0650-405e-8ef3-a7371c1b4232',
              name: 'response',
              type: '{ writeHead(status: number, headers: Record<string, string>): unknown; end(body: string): unknown }',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<void>',
          body: [
            'let status = 200;',
            'let body = {};',
            'try {',
            '  this.admit(request.method, request.headers);',
            '  const decoder = new TextDecoder();',
            "  let text = '';",
            '  let size = 0;',
            '  for await (const chunk of request) {',
            '    size += chunk.length;',
            '    if (size > this.maxBody) throw this.refusal(`the body exceeds ${this.maxBody} bytes`);',
            '    text += decoder.decode(chunk, { stream: true });',
            '  }',
            '  text += decoder.decode();',
            '  body = {',
            '    result: await this.execute(JSON.parse(text)),',
            '  };',
            '} catch (error) {',
            '  status = this.isRefusal(error) ? 403 : 500;',
            '  body = {',
            '    error: error instanceof Error ? error.message : String(error),',
            '  };',
            '}',
            'response.writeHead(status, {',
            "  'content-type': 'application/json',",
            '});',
            'response.end(JSON.stringify(body));',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '802bbbcb-f791-4df4-8961-ea5c6b1713e6',
          name: 'admit',
          parameters: [
            new ParameterModel().init({
              uuid: '7fbb7b94-279c-49a0-9a05-a59a453f3e9b',
              name: 'method',
              type: 'string | undefined',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '7245963e-027d-4fb5-b373-9f1fe9c716de',
              name: 'headers',
              type: 'Record<string, string | string[] | undefined>',
              defaultValue: '',
            }),
          ],
          returnType: 'void',
          body: [
            "if (method !== 'POST') throw this.refusal(`method '${String(method)}' \u2014 only POST`);",
            "if (headers['host'] !== `${this.host}:${this.port}`) throw this.refusal(`Host '${String(headers['host'])}' is not ${this.host}:${this.port}`);",
            "const origin = headers['origin'];",
            "if (origin !== undefined && origin !== this.origin) throw this.refusal(`Origin '${String(origin)}' is not ${this.origin}`);",
            "const type = String(headers['content-type'] ?? '').split(';')[0]?.trim().toLowerCase();",
            "if (type !== 'application/json') throw this.refusal(`Content-Type '${String(headers['content-type'])}' is not application/json`);",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '4aee7f7e-b7dc-40ae-89fc-f7ed349b34a9',
          name: 'execute',
          parameters: [
            new ParameterModel().init({
              uuid: '93975029-b51b-4828-8386-e760f71f88d1',
              name: 'request',
              type: 'Record<string, unknown>',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<unknown>',
          body: [
            "const operation = String(request['operation'] ?? '');",
            "const path = String(request['path'] ?? '');",
            "if (!this.operations.includes(operation)) throw this.refusal(`operation '${operation}' is not in the file-unit contract`);",
            "if (operation.startsWith('file.')) {",
            '  const file = await this.fileAt(path);',
            "  if (operation === 'file.read') return file.read();",
            "  if (operation === 'file.write') return (await file.write(String(request['content'] ?? ''))) === file;",
            "  if (operation === 'file.exists') return file.exists();",
            '  return (await file.remove()) === file;',
            '}',
            'const folder = await this.folderAt(path);',
            "if (operation === 'folder.exists') return folder.exists();",
            "if (operation === 'folder.remove') return (await folder.remove()) === folder;",
            "if (operation === 'folder.create') return (await folder.create()) === folder;",
            'return (await folder.list()).map((u) => ({',
            '  name: u.name,',
            "  kind: u instanceof NodeJSFolder ? 'folder' : 'file',",
            '}));',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'dd0860a2-b8d3-4bf5-9f14-6e1265eb5e58',
          name: 'names',
          parameters: [
            new ParameterModel().init({
              uuid: '6e4137b0-9224-4db5-bf8b-c62dcc6a6a20',
              name: 'path',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "if (path.startsWith('/') || path.includes('\\\\') || path.includes('\\0') || /^[A-Za-z]:/.test(path)) throw this.refusal(`'${path}' is not a relative path under the root`);",
            "const names = path.split('/').filter((n) => n !== '' && n !== '.');",
            "if (names.includes('..')) throw this.refusal(`'${path}' escapes the root ('..')`);",
            'return names;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '4feefc57-75f8-423d-8222-ee6dab8b7ea8',
          name: 'folderAt',
          parameters: [
            new ParameterModel().init({
              uuid: '534d3a8d-60e8-4737-9132-fec710d6f607',
              name: 'path',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<DefaultFolder>',
          body: [
            'const names = this.names(path);',
            'const root = await this.root();',
            'const realRoot = await NodeJSFile.whereIs(root);',
            'let folder = root;',
            'for (const name of names) {',
            '  folder = folder.folder(name);',
            '  await this.confine(folder, realRoot);',
            '}',
            'return folder;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '9f02d87f-1473-4388-acf2-64c0a4f5630a',
          name: 'fileAt',
          parameters: [
            new ParameterModel().init({
              uuid: '7662cf65-ef4e-4949-919c-3e3eaba2e09d',
              name: 'path',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<DefaultFile>',
          body: [
            'const names = this.names(path);',
            'const last = names.pop();',
            "if (last === undefined) throw this.refusal(`'${path}' names no file`);",
            "const folder = await this.folderAt(names.join('/'));",
            'const file = folder.file(last);',
            'await this.confine(file, await NodeJSFile.whereIs(await this.root()));',
            'return file;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '98bdf863-ef2f-4ace-9989-20830157ec4e',
          name: 'confine',
          parameters: [
            new ParameterModel().init({
              uuid: 'b6e4f567-46c6-4ae4-b5aa-bdd926be3b4b',
              name: 'unit',
              type: 'DefaultFile | DefaultFolder',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '9469497d-173d-4a2f-b777-aec6cbfb2504',
              name: 'realRoot',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<void>',
          body: [
            "let real = '';",
            'try {',
            '  real = await NodeJSFile.whereIs(unit);',
            '} catch (error) {',
            "  throw this.refusal(`'${unit.path}' cannot be resolved inside the root (${error instanceof Error ? error.message : String(error)})`);",
            '}',
            "if (real !== '' && real !== realRoot && !real.startsWith(`${realRoot}/`)) throw this.refusal(`'${unit.path}' leaves the root through a link`);",
          ],
          visibility: 'private',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'e3bc267d-6d53-4347-a464-7b115c4cfa20',
          name: 'root',
          returnType: 'Promise<DefaultFolder>',
          body: [
            'return new NodeJSFolder().init({',
            '  name: await new NodeShell().init().root(),',
            '});',
          ],
          visibility: 'private',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '28507bc0-984b-4b64-99ff-6ce9f978b140',
          name: 'refusal',
          parameters: [
            new ParameterModel().init({
              uuid: 'c5626a39-e944-4b80-bf95-32112294ac73',
              name: 'message',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Error',
          body: [
            'const error = new Error(`FileServer refused: ${message}`);',
            "error.name = 'FileServerRefusal';",
            'return error;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '951756f7-ddcf-467b-9567-de6e58e724c3',
          name: 'isRefusal',
          parameters: [
            new ParameterModel().init({
              uuid: 'f78a5f42-973d-4be1-9785-2d916a38dae0',
              name: 'error',
              type: 'unknown',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            "return error instanceof Error && error.name === 'FileServerRefusal';",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '2254de95-d2ad-4e14-8969-d6d923a09c37',
          name: 'ask',
          parameters: [
            new ParameterModel().init({
              uuid: '45b85f01-f5c1-4fe2-95b2-546929d93398',
              name: 'unit',
              type: 'DefaultFile | DefaultFolder',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'becbdfd4-7dea-4087-af41-2012b0c0611c',
              name: 'operation',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '2ed5421e-bad8-46d1-aa02-578f478e28d1',
              name: 'content',
              type: '',
              defaultValue: "''",
            }),
          ],
          returnType: 'Promise<any>',
          body: [
            'const origin = new URL(unit.path).origin;',
            'const response = await fetch(`${origin}/`, {',
            "  method: 'POST',",
            '  headers: {',
            "    'content-type': 'application/json',",
            '  },',
            '  body: JSON.stringify({',
            '    operation: operation,',
            '    path: unit.path.slice(origin.length + 1),',
            '    content: content,',
            '  }),',
            '});',
            'const answer = await response.json();',
            "if (!response.ok) throw new Error(`FileServer ${response.status}: ${String(Reflect.get(Object(answer), 'error'))}`);",
            "return Reflect.get(Object(answer), 'result');",
          ],
          visibility: 'public',
          isStatic: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '4901d81e-dd1a-4c2a-ad6f-e3ff2a285604',
          name: 'entries',
          parameters: [
            new ParameterModel().init({
              uuid: '381e0914-378f-4e98-9749-30e8c1bbcce1',
              name: 'folder',
              type: 'DefaultFolder',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<Array<{ name: string; kind: string }>>',
          body: [
            "return FileServer.ask(folder, 'folder.list');",
          ],
          visibility: 'public',
          isStatic: true,
          isAsync: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '1a2c49a3-18ef-4d86-932b-2500cf16e5b7',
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

  /** `src/BrowserFile.ts` */
  browserFileClass(): ClassModel {
    return new ClassModel().init({
      uuid: '0133f226-e98d-4e02-9574-567469d912af',
      name: 'BrowserFile',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['FileModel'] },
      imports: [
        new ImportModel().init({
          uuid: '75fbba3f-7a11-47eb-84c7-eb52abbc2f98',
          name: 'DefaultFile',
          declaredBy: 'DefaultFile',
        }),
        new ImportModel().init({
          uuid: '4087573e-1513-43e4-929b-41634f2e60d3',
          name: 'FileModel',
          declaredBy: 'FileModel',
        }),
        new ImportModel().init({
          uuid: 'c54389be-aa1a-4c31-af71-6ab03582729f',
          name: 'FileServer',
          declaredBy: 'FileServer',
        }),
        new ImportModel().init({
          uuid: '8830ecd1-4710-42f5-ae4f-ea805e231882',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
        new ImportModel().init({
          uuid: '452a1180-b53c-4f5c-a2e0-f71c52029abe',
          name: 'Process',
          declaredBy: 'Process',
          isInterface: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'bdb85f17-513b-4433-9da0-d81010560f64',
          name: 'read',
          returnType: 'Promise<string>',
          body: [
            "return String(await FileServer.ask(this, 'file.read'));",
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '9077f2ee-6b17-4a0e-bff5-f69c87d6d682',
          name: 'write',
          parameters: [
            new ParameterModel().init({
              uuid: '6e9e28cc-fc30-4150-814c-42b4ad260d68',
              name: 'text',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            "await FileServer.ask(this, 'file.write', text);",
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '1be21de6-0692-4b18-9de5-02708a1abda0',
          name: 'exists',
          returnType: 'Promise<boolean>',
          body: [
            "return (await FileServer.ask(this, 'file.exists')) === true;",
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '63116824-eb88-47cf-8212-82397b268ec4',
          name: 'remove',
          returnType: 'Promise<this>',
          body: [
            "await FileServer.ask(this, 'file.remove');",
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '7c67783b-9107-43fc-ba2d-b7a067df247a',
          name: 'extends DefaultFile',
          kind: 'generalization',
          source: '',
          target: 'DefaultFile',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: 'c51ce26a-410e-494a-9496-50c4c2a2935d',
          name: 'implements Process',
          kind: 'realization',
          source: '',
          target: 'Process',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/BrowserFolder.ts` */
  browserFolderClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'b0961866-e6d4-430e-ab02-cc577916ebc4',
      name: 'BrowserFolder',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['FileModel'] },
      imports: [
        new ImportModel().init({
          uuid: '59b0a5c4-4400-437c-996b-eede521ab073',
          name: 'BrowserFile',
          declaredBy: 'BrowserFile',
        }),
        new ImportModel().init({
          uuid: 'be283035-36b8-4480-a5be-993d93dafda0',
          name: 'DefaultFile',
          declaredBy: 'DefaultFile',
        }),
        new ImportModel().init({
          uuid: 'aacf36d1-a079-4094-b9f1-6b76f41c788e',
          name: 'DefaultFolder',
          declaredBy: 'DefaultFolder',
        }),
        new ImportModel().init({
          uuid: '9fa0cceb-9620-4f92-aa49-8c48bfb3e3c7',
          name: 'FileModel',
          declaredBy: 'FileModel',
        }),
        new ImportModel().init({
          uuid: 'e475220b-8d24-4e41-ad96-0603611fef45',
          name: 'FileServer',
          declaredBy: 'FileServer',
        }),
        new ImportModel().init({
          uuid: '3ccb5243-8076-4b8a-bea7-5c55e7a65cba',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
        new ImportModel().init({
          uuid: '09df2cb0-4c83-4026-8433-e7f6350cf1f7',
          name: 'Process',
          declaredBy: 'Process',
          isInterface: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '74e31335-768e-42c7-b726-2ba8b73cd6b3',
          name: 'exists',
          returnType: 'Promise<boolean>',
          body: [
            "return (await FileServer.ask(this, 'folder.exists')) === true;",
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '36f2d8b8-f373-4c0e-8a00-ea8c03f88d0c',
          name: 'remove',
          returnType: 'Promise<this>',
          body: [
            "await FileServer.ask(this, 'folder.remove');",
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '3243f152-58dc-49dc-89bb-468a8fad5876',
          name: 'create',
          returnType: 'Promise<this>',
          body: [
            "await FileServer.ask(this, 'folder.create');",
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'd1862dc0-02ba-48bd-bcb7-c4f7df85e5d5',
          name: 'list',
          returnType: 'Promise<Array<DefaultFile | DefaultFolder>>',
          body: [
            'const entries = await FileServer.entries(this);',
            "return entries.map((e) => (e.kind === 'folder' ? this.folder(e.name) : this.file(e.name)));",
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '92c53d55-88d8-410b-8b1e-9722449fad0f',
          name: 'fileKind',
          returnType: 'new () => DefaultFile',
          body: [
            'return BrowserFile;',
          ],
          visibility: 'protected',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '97faa8a0-8af7-4845-a9bb-54093ded3c6d',
          name: 'folderKind',
          returnType: 'new () => DefaultFolder',
          body: [
            'return BrowserFolder;',
          ],
          visibility: 'protected',
          isOverride: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '1afbdf3d-dbd5-434a-be27-bfb096ccd28b',
          name: 'extends DefaultFolder',
          kind: 'generalization',
          source: '',
          target: 'DefaultFolder',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: 'df8bb867-56ed-4f90-b4c2-7600094cb66c',
          name: 'implements Process',
          kind: 'realization',
          source: '',
          target: 'Process',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/NodeJSFile.ts` */
  nodeJSFileClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'f32ea01b-e811-466b-a5f4-19264c628c2b',
      name: 'NodeJSFile',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['FileModel'] },
      imports: [
        new ImportModel().init({
          uuid: '3918b3b2-061c-4f2e-9a0a-fc02ebbcb2e7',
          name: 'DefaultFile',
          declaredBy: 'DefaultFile',
        }),
        new ImportModel().init({
          uuid: '90b9519a-3b9e-4763-9124-6d780b1eec0e',
          name: 'DefaultFolder',
          declaredBy: 'DefaultFolder',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '0134bacf-7066-4a50-bd64-c79934d1012c',
          name: 'FileModel',
          declaredBy: 'FileModel',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '4578d4b6-b411-45e6-8e42-c53a6f9613c1',
          name: 'isMissing',
          parameters: [
            new ParameterModel().init({
              uuid: 'fefde932-67cf-48d8-b281-ad7d2ecc106f',
              name: 'error',
              type: 'unknown',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            "return error instanceof Error && Reflect.get(error, 'code') === 'ENOENT';",
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: 'c4d1dbbe-5c4e-4024-bf64-2545b39b8bcd',
          name: 'whereIs',
          parameters: [
            new ParameterModel().init({
              uuid: 'a2f1b3b3-01cf-41b5-a02d-c3dd844aef7c',
              name: 'unit',
              type: 'DefaultFile | DefaultFolder',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<string>',
          body: [
            "const fs = await import('node:fs/promises');",
            'try {',
            '  return await fs.realpath(unit.path);',
            '} catch (error) {',
            '  if (!NodeJSFile.isMissing(error)) throw error;',
            '}',
            'try {',
            '  await fs.lstat(unit.path);',
            '} catch (error) {',
            "  if (NodeJSFile.isMissing(error)) return '';",
            '  throw error;',
            '}',
            "throw new Error(`NodeJSFile.whereIs: '${unit.path}' is a dangling link`);",
          ],
          visibility: 'public',
          isStatic: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '0185414e-ec5f-45b4-ac8f-2baf699cc9a8',
          name: 'read',
          returnType: 'Promise<string>',
          body: [
            "const fs = await import('node:fs/promises');",
            "return fs.readFile(this.path, 'utf8');",
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '6f9ad07b-b438-4afc-87df-b9a6cc385930',
          name: 'write',
          parameters: [
            new ParameterModel().init({
              uuid: '4a460c48-8b8e-4e98-b1cd-90900c9d483d',
              name: 'text',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            "const fs = await import('node:fs/promises');",
            'await fs.writeFile(this.path, text);',
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'fdf19f2c-0707-4143-ac45-abfdcd841426',
          name: 'writeAtomic',
          parameters: [
            new ParameterModel().init({
              uuid: '34fa5e4f-770f-4374-b423-63a51a69f862',
              name: 'text',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            "const fs = await import('node:fs/promises');",
            'const temp = `${this.path}.${crypto.randomUUID()}.tmp`;',
            'await fs.writeFile(temp, text);',
            'try {',
            '  await fs.rename(temp, this.path);',
            '} catch (error) {',
            '  await fs.rm(temp, {',
            '    force: true,',
            '  });',
            '  throw error;',
            '}',
            'return this;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'b6b563b9-c9dc-4b5d-a2dc-9264d90e64c5',
          name: 'exists',
          returnType: 'Promise<boolean>',
          body: [
            "const fs = await import('node:fs/promises');",
            'try {',
            '  await fs.access(this.path);',
            '  return true;',
            '} catch (error) {',
            '  if (NodeJSFile.isMissing(error)) return false;',
            '  throw error;',
            '}',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'e2d91c16-c7cb-4161-a8e6-a10cd1d364bc',
          name: 'remove',
          returnType: 'Promise<this>',
          body: [
            "const fs = await import('node:fs/promises');",
            'await fs.rm(this.path);',
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '6c2ffb11-0d61-452d-81a2-a437a11a5253',
          name: 'extends DefaultFile',
          kind: 'generalization',
          source: '',
          target: 'DefaultFile',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/NodeJSFolder.ts` */
  nodeJSFolderClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'ff69e191-0a79-4e8e-9082-5ccff418106b',
      name: 'NodeJSFolder',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['FileModel'] },
      imports: [
        new ImportModel().init({
          uuid: '2aba60b1-74e2-459f-bf87-4db72a93da34',
          name: 'DefaultFile',
          declaredBy: 'DefaultFile',
        }),
        new ImportModel().init({
          uuid: '3c5a5803-6011-42df-bc91-e76eb6a00d83',
          name: 'DefaultFolder',
          declaredBy: 'DefaultFolder',
        }),
        new ImportModel().init({
          uuid: 'a6f345af-2823-450e-8591-22a5833b6446',
          name: 'FileModel',
          declaredBy: 'FileModel',
        }),
        new ImportModel().init({
          uuid: 'd85b2f54-fcf6-40d1-9eaa-38b796291a06',
          name: 'NodeJSFile',
          declaredBy: 'NodeJSFile',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'd99973c9-14da-4030-ae9f-f509565bec61',
          name: 'exists',
          returnType: 'Promise<boolean>',
          body: [
            "const fs = await import('node:fs/promises');",
            'try {',
            '  await fs.access(this.path);',
            '  return true;',
            '} catch (error) {',
            '  if (NodeJSFile.isMissing(error)) return false;',
            '  throw error;',
            '}',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'a4edc998-1d8b-468f-b391-e60872ae088d',
          name: 'remove',
          returnType: 'Promise<this>',
          body: [
            "const fs = await import('node:fs/promises');",
            'await fs.rm(this.path, {',
            '  recursive: true,',
            '});',
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'b925cc87-0825-43f7-a4e0-b1f4e8c63e19',
          name: 'create',
          returnType: 'Promise<this>',
          body: [
            "const fs = await import('node:fs/promises');",
            'await fs.mkdir(this.path, {',
            '  recursive: true,',
            '});',
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'd6a1c351-84bd-46f1-9c69-50accff07a86',
          name: 'list',
          returnType: 'Promise<Array<DefaultFile | DefaultFolder>>',
          body: [
            "const fs = await import('node:fs/promises');",
            'const entries = await fs.readdir(this.path, {',
            '  withFileTypes: true,',
            '});',
            'return entries.sort((a, b) => a.name.localeCompare(b.name)).map((e) => (e.isDirectory() ? this.folder(e.name) : this.file(e.name)));',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '4044f6b3-07b6-408f-87ba-2efee7e60c66',
          name: 'file',
          parameters: [
            new ParameterModel().init({
              uuid: 'a5eefcf9-5350-4617-bafd-b254f45716f6',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'NodeJSFile',
          body: [
            'const file = super.file(name);',
            'if (file instanceof NodeJSFile) return file;',
            "throw new Error(`NodeJSFolder.file('${name}'): expected a NodeJSFile, the folder holds a ${file.constructor.name}`);",
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'f9d2f5e8-0b34-4e3f-aa19-56a4d9e95f48',
          name: 'fileKind',
          returnType: 'new () => DefaultFile',
          body: [
            'return NodeJSFile;',
          ],
          visibility: 'protected',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '150ac7f7-2cdd-4cd0-b2d8-b2e8650666ed',
          name: 'folderKind',
          returnType: 'new () => DefaultFolder',
          body: [
            'return NodeJSFolder;',
          ],
          visibility: 'protected',
          isOverride: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'b023f3c2-7c8e-4012-9f98-9c130c96ab38',
          name: 'extends DefaultFolder',
          kind: 'generalization',
          source: '',
          target: 'DefaultFolder',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/PackageModel.ts` */
  packageModelClass(): ClassModel {
    return new ClassModel().init({
      uuid: '9bd00242-8ff0-472a-8fc9-428fa57652d8',
      name: 'PackageModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: '6118b605-73e1-4c41-b384-651e91675b07',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '6c3791a2-90a3-4944-96d0-a2198ed06864',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/NodeShellModel.ts` */
  nodeShellModelClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'ff707994-9d1f-491e-ac02-5b8e062f9927',
      name: 'NodeShellModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: 'a8a8250d-e282-41d0-94c4-0a44ff1534de',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'a0feb034-dbf9-4bcf-9922-cb0c8846f383',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/Package.ts` */
  packageClass(): ClassModel {
    return new ClassModel().init({
      uuid: '08fc43c4-9149-4351-a281-b95aa5fbf31b',
      name: 'Package',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['PackageModel'] },
      imports: [
        new ImportModel().init({
          uuid: '73dd011c-0cab-4c62-80c0-f8b3f21e55f2',
          name: 'Namespace',
          declaredBy: 'Namespace',
        }),
        new ImportModel().init({
          uuid: 'd5ed593a-95cb-48f2-a845-e224c8f13cad',
          name: 'PackageModel',
          declaredBy: 'PackageModel',
        }),
        new ImportModel().init({
          uuid: '970e87aa-7a7e-4a52-a523-cd094afb4e0a',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'c0b3e20b-cec0-4943-b343-059cae850340',
          name: 'add',
          parameters: [
            new ParameterModel().init({
              uuid: '1d2b41f6-87d3-40ea-8606-b09c587d91d8',
              name: 'child',
              type: 'UcpComponent',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'if (!(child instanceof UcpComponent)) throw new Error(`${this.name}: a Package holds UcpComponents only — ${String(child)} is not one`);',
            'return super.add(child);',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '3699ed32-f943-40ce-9807-31cdc12d6f77',
          name: 'components',
          returnType: 'UcpComponent[]',
          body: [
            'return this.children.filter((c) => c instanceof UcpComponent).filter((c) => !(c instanceof Namespace));',
          ],
          visibility: 'public',
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'e97ecb3e-b540-4c16-8245-061b86d46cae',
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

  /** `src/NpmDependencyModel.ts` */
  npmDependencyModelClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'd2385ed5-366f-4b49-aa82-2d2f898207db',
      name: 'NpmDependencyModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: 'b60c9d36-23d7-4b09-a4bd-76411233f78b',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'aa3ac754-04b2-4663-84d7-ec227858f8c3',
          name: 'range',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'd864336e-de07-452e-8548-879d85256857',
          name: 'isDev',
          type: '',
          visibility: 'public',
          initializer: 'false',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '6e9896f0-6c53-43de-97af-74275b8ae6f3',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/NpmDependency.ts` */
  npmDependencyClass(): ClassModel {
    return new ClassModel().init({
      uuid: '7cf76ee1-77af-4ab8-9255-bec0be0b0640',
      name: 'NpmDependency',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['NpmDependencyModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'b458e97d-256e-4fdb-81b7-79ac9dd637df',
          name: 'NpmDependencyModel',
          declaredBy: 'NpmDependencyModel',
        }),
        new ImportModel().init({
          uuid: '82508bce-08c9-4466-b19c-83b2831d6fa4',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'fdbaea61-16c8-49fd-bf68-db3152e6227a',
          name: 'range',
          returnType: 'string',
          body: [
            "return this.model.range ?? '';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'a7bf35da-b5cb-412a-8565-a8d41aa6ddf8',
          name: 'isDev',
          returnType: 'boolean',
          body: [
            'return this.model.isDev === true;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '3fe2b69d-0056-4270-a680-e41b2ceb5c4e',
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

  /** `src/NpmPackageModel.ts` */
  npmPackageModelClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'de31b584-1cd0-47d8-906a-2087f6956c08',
      name: 'NpmPackageModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: 'c2f92e27-1a48-4a5e-8eff-e0c1d57794a7',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'e09bfd0e-8ab7-4bb8-b4d9-1651090c4f18',
          name: 'version',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'a0f9141b-c372-4a60-ae50-863878315e8e',
          name: 'isPrivate',
          type: '',
          visibility: 'public',
          initializer: 'true',
        }),
        new AttributeModel().init({
          uuid: 'e5084a34-44e3-468b-aef3-0df6053775d4',
          name: 'license',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '3cab621a-6de3-43d0-a889-673a3b1c1e3c',
          name: 'moduleType',
          type: '',
          visibility: 'public',
          initializer: "'module'",
        }),
        new AttributeModel().init({
          uuid: 'bdef01ad-c998-463b-ab48-6965c72f9d2a',
          name: 'main',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '49d9e2ba-61a6-4a32-b824-4bbcee301d34',
          name: 'types',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'ed636935-5883-4bd9-947d-ad5df905cc02',
          name: 'engineNode',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'f0c76774-e01d-40dd-9f2c-d48f1559eb0b',
          name: 'startCommand',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '526f66ec-3950-42d7-8647-c03dd8f1e607',
          name: 'testCommand',
          type: '',
          visibility: 'public',
          initializer: "''",
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '96fdd22e-f6b4-408e-834f-dc2388606ca1',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/NpmPackage.ts` */
  npmPackageClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'ed3f1811-a247-4ef9-b2fc-745a6cadd865',
      name: 'NpmPackage',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['NpmPackageModel'] },
      imports: [
        new ImportModel().init({
          uuid: '0fa44f71-0de0-4a79-9408-dedcefcc9812',
          name: 'NodeShell',
          declaredBy: 'NodeShell',
        }),
        new ImportModel().init({
          uuid: '0a99b0b1-1bd1-47d6-a862-9276ebf16dab',
          name: 'NodeJSFolder',
          declaredBy: 'NodeJSFolder',
        }),
        new ImportModel().init({
          uuid: 'a9abe2f2-444f-4f52-b8c8-f25834913e16',
          name: 'NpmDependency',
          declaredBy: 'NpmDependency',
        }),
        new ImportModel().init({
          uuid: '47cdaf96-e0d9-4364-b8ec-0efc31eb59e2',
          name: 'NpmPackageModel',
          declaredBy: 'NpmPackageModel',
        }),
        new ImportModel().init({
          uuid: 'b9694b56-beb2-45ff-93ca-83d942916d27',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'ce6709e3-8cd3-41c4-8fbf-e064c96cdd1a',
          name: 'dependencyUnits',
          type: 'NpmDependency[]',
          visibility: 'private',
          initializer: '[]',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '46a3a2e1-8ad2-4268-8751-2d90e56edc6c',
          name: 'dependencies',
          returnType: 'NpmDependency[]',
          body: [
            'return this.dependencyUnits;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '3033abbd-410e-4e38-8c93-4a592d09a4a7',
          name: 'depend',
          parameters: [
            new ParameterModel().init({
              uuid: '53b3c3d9-c3e9-4037-b01c-0cfaca3b83b0',
              name: 'dependency',
              type: 'NpmDependency',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'this.dependencyUnits.push(dependency);',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '9512f0c9-6fed-473c-b561-0c778cc52ab6',
          name: 'seed',
          returnType: 'string[]',
          body: [
            "return ['name', 'type', 'engines.node', 'scripts.start'];",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'a3b044e3-6639-43af-ab48-006ecad818a7',
          name: 'missingSeed',
          parameters: [
            new ParameterModel().init({
              uuid: 'dee89d3c-9766-41b2-a24b-47f1ea631d8f',
              name: 'json',
              type: 'Record<string, unknown>',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "const flat = Object.fromEntries(Object.entries(json).flatMap((e) => (typeof e[1] === 'object' && e[1] !== null ? Object.entries(e[1]).map((i) => [`${e[0]}.${i[0]}`, i[1]]) : [[e[0], e[1]]])));",
            "return this.seed.filter((path) => typeof flat[path] !== 'string' || flat[path] === '');",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'accd9d30-b74d-467f-993c-8304f370a019',
          name: 'toPackageJson',
          returnType: 'Record<string, unknown>',
          body: [
            'const m = this.model;',
            'const dev = Object.fromEntries(this.dependencies.filter((d) => d.isDev).sort((a, b) => a.name.localeCompare(b.name)).map((d) => [d.name, d.range]));',
            'const prod = Object.fromEntries(this.dependencies.filter((d) => !d.isDev).sort((a, b) => a.name.localeCompare(b.name)).map((d) => [d.name, d.range]));',
            'const name = this.name;',
            'return {',
            '  name,',
            "  version: m.version ?? '',",
            "  description: m.description ?? '',",
            "  ['private']: m.isPrivate !== false,",
            "  license: m.license ?? '',",
            "  type: m.moduleType ?? 'module',",
            "  main: m.main ?? '',",
            "  types: m.types ?? '',",
            "  engines: { node: m.engineNode ?? '' },",
            "  scripts: { start: m.startCommand ?? '', test: m.testCommand ?? '' },",
            '  ...(Object.keys(prod).length > 0 ? { dependencies: prod } : {}),',
            '  ...(Object.keys(dev).length > 0 ? { devDependencies: dev } : {}),',
            '};',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'ecf22328-653e-4716-86d9-d326957a323e',
          name: 'render',
          returnType: 'string',
          body: [
            'return `${JSON.stringify(this.toPackageJson(), undefined, 2)}\\n`;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '3123b26d-90f9-4fe0-beca-b94da3212724',
          name: 'write',
          parameters: [
            new ParameterModel().init({
              uuid: '4438ae05-5751-4666-a79c-8e55d862ab20',
              name: 'root',
              type: 'string',
              defaultValue: '',
              isOptional: true,
            }),
          ],
          returnType: 'Promise<string>',
          body: [
            'const json = this.toPackageJson();',
            'const missing = this.missingSeed(json);',
            "if (missing.length > 0) throw new Error(`NpmPackage.write: REFUSED \u2014 the render is missing seed field(s) ${missing.join(', ')}; package.json left unchanged`);",
            'const directory = new NodeJSFolder().init({',
            '  name: root ?? (await new NodeShell().init().root()),',
            '});',
            "const manifest = directory.file('package.json');",
            'await manifest.writeAtomic(this.render()); // temp beside it + rename: a reader never sees a half-written manifest',
            'return manifest.path;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '3cdc767b-3de7-4ade-96d1-686f2fa0aaa1',
          name: 'of',
          returnType: 'NpmPackage',
          body: [
            'const pkg = new NpmPackage().init({',
            "  uuid: 'b0e0b0f2-6a14-4de5-9c6f-3a1d5c0b7e41',",
            "  name: 'web4mda',",
            "  description: 'Web4 Model-Driven Architecture',",
            "  version: '0.1.0',",
            "  license: 'UNLICENSED',",
            "  main: 'dist/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Web4MDA.js',",
            "  types: 'dist/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Web4MDA.d.ts',",
            "  engineNode: '>=22.12.0',",
            "  startCommand: \"node scripts/node22.mjs 'node scripts/bootstrap.mjs'\",",
            "  testCommand: \"node scripts/node22.mjs 'node scripts/bootstrap.mjs test'\",",
            '  isPrivate: true,',
            "  moduleType: 'module',",
            '});',
            'for (const dependency of [',
            "  NpmPackage.dependency('4a3c1f90-2b57-4e8a-9d31-6c0f2b8e5a17', '@types/node', '^26.5.1'),",
            "  NpmPackage.dependency('0eaa0f07-a0b9-4804-abaf-6a19eced8537', 'esbuild', '^0.28.2'),",
            "  NpmPackage.dependency('7d2e8b41-9c05-4f63-8a27-1e5b3d9c6f02', 'tsx', '^4.23.13'),",
            "  NpmPackage.dependency('e1f5a63c-4d82-4b09-95ae-2c7b8f0d31a6', 'typescript', '^7.0.2'),",
            "  NpmPackage.dependency('3c9b7e05-8f21-4a6d-b4e3-7d0a1c5f9b28', 'vitest', '^5.0.0'),",
            '])',
            '  pkg.depend(dependency);',
            'return pkg;',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: 'c7c4466e-08a9-4d5c-a9ef-d8275534c16d',
          name: 'dependency',
          parameters: [
            new ParameterModel().init({
              uuid: '6a122b3e-ec39-460e-aedc-588a3079b944',
              name: 'uuid',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '7c4e4102-ca01-4513-b4fe-24f0e8d9eccf',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'c0c5610b-99c0-43c7-9ea6-28e1aae36be3',
              name: 'range',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'NpmDependency',
          body: [
            'return new NpmDependency().init({',
            '  uuid: uuid,',
            '  name: name,',
            '  range: range,',
            '  isDev: true,',
            '});',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '94d3cdcf-edcc-422b-bf5d-afd1b7380a2e',
          name: 'start',
          parameters: [
            new ParameterModel().init({
              uuid: '83d73218-d07c-4dd2-9972-4aa0083ceaaf',
              name: 'argv',
              type: 'readonly string[]',
              defaultValue: 'globalThis.process?.argv ?? []',
            }),
            new ParameterModel().init({
              uuid: 'b60f9e55-2944-48c1-b941-e0e10909eeb0',
              name: 'entry',
              type: 'string',
              defaultValue: 'import.meta.url',
            }),
          ],
          returnType: 'boolean',
          body: [
            'return super.start(argv, entry);',
          ],
          visibility: 'public',
          isStatic: true,
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '10b1b250-f512-4be9-903c-d48a89f03d87',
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

  /** `src/PlantUmlServerModel.ts` */
  plantUmlServerModelClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'd6712228-0e19-43df-b868-88b08594ced2',
      name: 'PlantUmlServerModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: '02509a37-81d1-4053-bdd2-ed5a61bbad77',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '330377f2-75a7-4153-939f-22a41845a3f1',
          name: 'url',
          type: '',
          visibility: 'public',
          initializer: "globalThis.process?.env['PLANTUML_SERVER'] ?? 'http://localhost:8089'",
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '6dca16a5-fbc6-4eda-816b-4be3073ae97a',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/PlantUmlServer.ts` */
  plantUmlServerClass(): ClassModel {
    return new ClassModel().init({
      uuid: '303848e9-8a4b-4e13-89f4-9a542f38bbd6',
      name: 'PlantUmlServer',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['PlantUmlServerModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'a36a031a-6100-41d9-9f2a-eb2161868d99',
          name: 'PlantUmlServerModel',
          declaredBy: 'PlantUmlServerModel',
        }),
        new ImportModel().init({
          uuid: '6876ce85-8bd9-4cf5-bbec-a2c4f6a71547',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '030a7fda-6524-4b7c-a510-aff316205509',
          name: 'alphabet',
          type: '',
          visibility: 'private',
          initializer: "'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'",
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '0f077845-b9c8-4a23-aecd-8f615968a282',
          name: 'url',
          returnType: 'string',
          body: [
            "return this.model.url ?? '';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'd87c5469-10ca-408c-a307-195fba21890d',
          name: 'encode',
          parameters: [
            new ParameterModel().init({
              uuid: '549a57a4-cf3e-4521-893d-61ba2b098346',
              name: 'source',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<string>',
          body: [
            'const bytes = await this.deflate(new TextEncoder().encode(source));',
            "let out = '';",
            'for (let i = 0; i < bytes.length; i += 3) {',
            '  const b1 = bytes[i] ?? 0;',
            '  const b2 = bytes[i + 1] ?? 0;',
            '  const b3 = bytes[i + 2] ?? 0;',
            '  out += this.char(b1 >> 2) + this.char(((b1 & 0x3) << 4) | (b2 >> 4)) + this.char(((b2 & 0xf) << 2) | (b3 >> 6)) + this.char(b3 & 0x3f);',
            '}',
            'return out;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'ed60ff73-5fba-48e4-9cb5-c217287bc235',
          name: 'svgUrl',
          parameters: [
            new ParameterModel().init({
              uuid: 'e600c69a-c9fc-41aa-9f43-301ebd59afd6',
              name: 'source',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<string>',
          body: [
            'return `${this.url}/svg/${await this.encode(source)}`;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '3de0eaf3-7928-4cac-ad67-99d0c91be969',
          name: 'isReachable',
          returnType: 'Promise<boolean>',
          body: [
            'try {',
            "  const res = await fetch(await this.svgUrl('@startuml\\nclass Probe\\n@enduml'));",
            '  return res.ok;',
            '} catch {',
            '  return false;',
            '}',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '4a51bf24-9095-4204-b252-7402d3931a50',
          name: 'svg',
          parameters: [
            new ParameterModel().init({
              uuid: '0e64a21d-dd11-417a-9648-88bc8968bfb8',
              name: 'source',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<string>',
          body: [
            'const res = await fetch(await this.svgUrl(source));',
            'if (!res.ok) throw new Error(`PlantUML server ${this.url} answered ${res.status}`);',
            'return res.text();',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'e4b61752-75ac-4d21-aa02-84d6693a445d',
          name: 'deflate',
          parameters: [
            new ParameterModel().init({
              uuid: '3c90b70e-564d-4046-b844-9d3e8e3d6e5a',
              name: 'bytes',
              type: 'Uint8Array<ArrayBuffer>',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<Uint8Array>',
          body: [
            "const compressed = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));",
            'return new Uint8Array(await new Response(compressed).arrayBuffer());',
          ],
          visibility: 'private',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'd6dc1a75-ce82-4039-986a-f02508c90435',
          name: 'char',
          parameters: [
            new ParameterModel().init({
              uuid: '6e076410-972b-469e-a02c-91f62bff4a86',
              name: 'n',
              type: 'number',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return this.alphabet.charAt(n & 0x3f);',
          ],
          visibility: 'private',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '8d02f055-d534-4ca6-ab1c-9750c62c5a4d',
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

  /** `src/RadicalOopGateModel.ts` */
  radicalOopGateModelClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'ac478859-bcff-42a1-9163-1764c00e4011',
      name: 'RadicalOopGateModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: 'f442e3d6-9bdb-49d4-b545-b72eeab745c9',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '7df50be3-eeb8-4619-891d-1f8488f340ef',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/RadicalOopGate.ts` */
  radicalOopGateClass(): ClassModel {
    return new ClassModel().init({
      uuid: '8c23ef7a-99c9-486f-9464-a5a44070abd0',
      name: 'RadicalOopGate',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['RadicalOopGateModel'] },
      imports: [
        new ImportModel().init({
          uuid: '1bd455ab-80bc-41d8-a1ff-01b3ec9df35b',
          name: 'RadicalOopGateModel',
          declaredBy: 'RadicalOopGateModel',
        }),
        new ImportModel().init({
          uuid: 'e01eec03-c86c-45c7-be92-89f2004366af',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'ebb13879-afe3-4ad1-bd6c-48d8da1548b3',
          name: 'check',
          parameters: [
            new ParameterModel().init({
              uuid: '87144af8-be1c-4d33-a774-bdedb0e39319',
              name: 'ctor',
              type: 'new () => { init(): unknown; isInitialized: boolean }',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'const violations = [];',
            'if (ctor.length !== 0) violations.push(`${ctor.name}: constructor takes ${ctor.length} parameter(s), must take 0`);',
            'const instance = new ctor();',
            "const model = Reflect.get(instance, 'model');",
            "if (JSON.stringify(model) !== '{}') violations.push(`${ctor.name}: model before init() is ${JSON.stringify(model)}, must be {}`);",
            'if (instance.isInitialized) violations.push(`${ctor.name}: isInitialized is true before init()`);',
            'if (instance.init() !== instance) violations.push(`${ctor.name}: init() does not return this`);',
            'if (!instance.isInitialized) violations.push(`${ctor.name}: isInitialized is false after init()`);',
            'return violations;',
          ],
          visibility: 'public',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '491ed6df-704c-4309-9a80-719fd27d76e8',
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

  /** `src/NodeShell.ts` */
  nodeShellClass(): ClassModel {
    return new ClassModel().init({
      uuid: '0b3675b6-8e73-4924-b446-9ec4bafdf6a1',
      name: 'NodeShell',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpUnit: ['NodeShellModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'f6e2da6e-5206-4d68-9e7a-05cf504db58e',
          name: 'NodeShellModel',
          declaredBy: 'NodeShellModel',
        }),
        new ImportModel().init({
          uuid: 'cdba1e70-4191-457e-9458-e07f6ce1f087',
          name: 'NodeJSFile',
          declaredBy: 'NodeJSFile',
        }),
        new ImportModel().init({
          uuid: '9872e8e4-d802-4cf6-a1a4-42a4a1d3ce5e',
          name: 'UcpUnit',
          declaredBy: 'UcpUnit',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '8fa1e055-aa24-41ac-8b92-3e9bde94eb92',
          name: 'defaultModel',
          returnType: 'NodeShellModel',
          body: [
            'return new NodeShellModel();',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '1559fac5-092b-47a3-8264-5f39b59e8b41',
          name: 'isNode',
          returnType: 'boolean',
          body: [
            'return globalThis.process?.versions?.node !== undefined;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '18b0a9f9-bf40-42ea-9c4f-a28f367187e9',
          name: 'packageRoot',
          returnType: 'Promise<{ url: URL; marker: string }>',
          body: [
            "return this.nearest('package.json');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'fb72c9cc-c65a-4ca2-9396-da8f5d2a7fad',
          name: 'repositoryRoot',
          returnType: 'Promise<{ url: URL; marker: string }>',
          body: [
            "return this.nearest('.git');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '5c262e63-3f5d-4858-9883-b4e387e36358',
          name: 'nearest',
          parameters: [
            new ParameterModel().init({
              uuid: 'a91d5a64-2c1e-4ade-93cc-c5e2a729be8e',
              name: 'marker',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<{ url: URL; marker: string }>',
          body: [
            'const searched = [];',
            "let url = new URL('../', import.meta.url);",
            'for (let up = 0; up < 40; up += 1) {',
            '  searched.push(url.pathname);',
            '  const at = new NodeJSFile().init({',
            '    name: decodeURIComponent(new URL(marker, url).pathname), // a ROOT unit: its name is its absolute place',
            '  });',
            '  if (await at.exists()) return { url, marker };',
            "  const parent = new URL('../', url);",
            '  if (parent.href === url.href) break;',
            '  url = parent;',
            '}',
            "throw new Error(`NodeShell: no ${marker} found in any ancestor of ${import.meta.url} \u2014 searched ${searched.join(', ')}`);",
          ],
          visibility: 'private',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '2ff0817d-2389-4f63-a9c2-d0a233aef7a5',
          name: 'root',
          returnType: 'Promise<string>',
          body: [
            "return decodeURIComponent((await this.packageRoot()).url.pathname).replace(/\\/$/, '');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'f15dd66d-49da-43eb-a4e8-2104668f9b14',
          name: 'exists',
          parameters: [
            new ParameterModel().init({
              uuid: 'fbe9bb5d-0e1e-440b-a49c-d85d0823a68e',
              name: 'relativePath',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<boolean>',
          body: [
            'const at = new NodeJSFile().init({',
            '  name: decodeURIComponent(new URL(relativePath, (await this.packageRoot()).url).pathname),',
            '});',
            'return at.exists();',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'c27b74a5-a392-47ab-b870-66210f94cb5c',
          name: 'installed',
          returnType: 'Promise<boolean>',
          body: [
            "return this.exists('node_modules');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'a4ea51de-ea83-4a9f-8b93-569b578a5647',
          name: 'run',
          parameters: [
            new ParameterModel().init({
              uuid: '9e4532e4-a918-45c2-8fd6-967551163153',
              name: 'command',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<number>',
          body: [
            "const child = await import('node:child_process');",
            'const root = await this.root();',
            "const result = child.spawnSync('node', [`${root}/scripts/node22.mjs`, command], { stdio: 'inherit', cwd: root });",
            'return result.status ?? 1;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '30c29b33-b0f1-4849-aa11-7170176702ab',
          name: 'install',
          returnType: 'Promise<boolean>',
          body: [
            'if (await this.installed()) return true;',
            "await this.run('npm install --no-audit --no-fund');",
            'return this.installed();',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'ab9479df-f785-4ed8-92d4-1d65e8bfc2aa',
          name: 'start',
          parameters: [
            new ParameterModel().init({
              uuid: '251cf913-11bd-4824-b62f-61b6000cb7ae',
              name: 'argv',
              type: 'readonly string[]',
              defaultValue: 'globalThis.process?.argv ?? []',
            }),
            new ParameterModel().init({
              uuid: '953c09c4-0c48-48e1-aee5-59e724ba6b35',
              name: 'entry',
              type: 'string',
              defaultValue: 'import.meta.url',
            }),
          ],
          returnType: 'boolean',
          body: [
            'return super.start(argv, entry);',
          ],
          visibility: 'public',
          isStatic: true,
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'be8426f9-9224-48d0-b052-d1fe1def782a',
          name: 'extends UcpUnit',
          kind: 'generalization',
          source: '',
          target: 'UcpUnit',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/Web4MDAModel.ts` */
  web4MDAModelClass(): ClassModel {
    return new ClassModel().init({
      uuid: 'dd2fc912-075e-4ef3-8d58-823c3e3379ef',
      name: 'Web4MDAModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: 'ace8fd52-06ac-436d-80ec-6e783507c649',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '783b488f-3b52-4067-948f-ca12b7691066',
          name: 'displayName',
          type: '',
          visibility: 'public',
          initializer: "'Web4 MDA'",
          isOverride: true,
        }),
        new AttributeModel().init({
          uuid: '9d4cba7b-7034-40d7-b54c-88062488905a',
          name: 'icon',
          type: '',
          visibility: 'public',
          initializer: "'symbol-structure'",
          isOverride: true,
        }),
        new AttributeModel().init({
          uuid: 'ddd9f4c8-2058-46ec-9898-3106dd0d17a2',
          name: 'badge',
          type: '',
          visibility: 'public',
          initializer: "'M1'",
          isOverride: true,
        }),
        new AttributeModel().init({
          uuid: '75a1a4ff-b153-47f5-be6b-091f77925968',
          name: 'description',
          type: '',
          visibility: 'public',
          initializer: "'Web4 Model-Driven Architecture'",
          isOverride: true,
        }),
        new AttributeModel().init({
          uuid: '07a52e15-7d13-408e-92a7-1e9d9ab51204',
          name: 'version',
          type: '',
          visibility: 'public',
          initializer: "'0.1.0'",
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '9673693d-abec-4b19-b5aa-cf7d9c8eb942',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/Web4MDA.ts` */
  /** `src/OoshUnitModel.ts` */
  ooshUnitModelClass(): ClassModel {
    return new ClassModel().init({
      uuid: '23009bcc-93cc-423c-a38d-1979fa7ac18b',
      name: 'OoshUnitModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: '7f025488-cf67-4984-9df5-355c1f1689e0',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '31e5ba3b-3540-446f-98d2-810baa4d37dd',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  /** `src/OoshUnit.ts` — the OOSH `.env` scenario unit (oosh-mda.md §4a), catalogued by spec/eamd-ucp.md AC1. */
  ooshUnitClass(): ClassModel {
    return new ClassModel().init({
      uuid: '0890b8bd-4585-4fe6-91a4-07a9677cb040',
      name: 'OoshUnit',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['OoshUnitModel'] },
      imports: [
        new ImportModel().init({
          uuid: '169e40dc-6bfa-49d1-b9b7-7de8bbc4a447',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'aa7610fe-4b5a-41f8-89cb-5f544ab7fd68',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: '3ca971e4-6908-4ca2-9b23-7f1d404d383b',
          name: 'NodeJSFile',
          declaredBy: 'NodeJSFile',
        }),
        new ImportModel().init({
          uuid: '371a9e3b-437a-461c-b25b-5d95b64c26a2',
          name: 'OoshUnitModel',
          declaredBy: 'OoshUnitModel',
        }),
        new ImportModel().init({
          uuid: '59a597c9-2646-457a-8f6e-5156100aab82',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '977524b1-9a88-4216-a5b4-99021a82fd2b',
          name: 'render',
          parameters: [
            new ParameterModel().init({
              uuid: '43c67afb-9cfb-4d20-9d05-ae00b09ef660',
              name: 'model',
              type: 'Model',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const json = model.toJSON();',
            'return Object.entries(json)',
            '  .map(([key, value]) => `${key}=${this.quote(JSON.stringify(value))}`)',
            "  .join('\\n')",
            "  .concat('\\n');",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '16e42920-6eb6-414e-b078-28c11289861a',
          name: 'parse',
          parameters: [
            new ParameterModel().init({
              uuid: '32954482-aebe-491e-a483-966dc1bc5504',
              name: 'text',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '7a7a1b8a-c0bb-40ed-bd7c-294722ccd0fb',
              name: 'model',
              type: 'M',
              defaultValue: '',
            }),
          ],
          returnType: 'M',
          body: [
            'const declared = new Set(Object.keys(model.toJSON())); // from the LIVE instance prototype (R3: generated-from-model, never parsed-from-source)',
            'const json = Object.create(null);',
            "for (const raw of text.split('\\n')) {",
            '  const line = raw.trim();',
            "  if (line === '' || line.startsWith('#')) continue; // comments + blanks are allowed (\u00a74a AC-R1)",
            '  const assignment = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);',
            '  if (assignment === null) throw new Error(`OoshUnit.parse: not a unit — executable (non-assignment) line refused: ${line}`);',
            "  const key = assignment[1] ?? '';",
            "  if (!declared.has(key)) throw new Error(`OoshUnit.parse: undeclared key '${key}' for ${model.constructor.name} \u2014 refuse rather than guess (\u00a74a AC-R3)`);",
            "  json[key] = JSON.parse(this.unquote(assignment[2] ?? '', line));",
            '}',
            'return model.init(json as Init<M>);',
          ],
          visibility: 'public',
          typeParameters: ['M extends Model'],
        }),
        new MethodModel().init({
          uuid: 'f99e63e0-df8f-42c8-92a2-b3f90642bdc7',
          name: 'parseFile',
          parameters: [
            new ParameterModel().init({
              uuid: '7d2faf72-d9e2-4ba6-86c6-6e1ea287b32e',
              name: 'path',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '98990547-b819-4566-9fae-d80aacfd2cad',
              name: 'model',
              type: 'M',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<M>',
          body: [
            "if (path === '') throw new Error('OoshUnit.parseFile: no unit path given \u2014 the path is a required parameter, there is no machine default (\u00a74a AC-R5)');",
            'const file = new NodeJSFile().init({',
            '  name: path,',
            '});',
            'if (!(await file.exists())) throw new Error(`OoshUnit.parseFile: no unit at ${path}`);',
            'return this.parse(await file.read(), model);',
          ],
          visibility: 'public',
          isAsync: true,
          typeParameters: ['M extends Model'],
        }),
        new MethodModel().init({
          uuid: '3fcc32b2-39b4-469f-9d15-e14f165e49a9',
          name: 'writeFile',
          parameters: [
            new ParameterModel().init({
              uuid: 'dfa2ac27-c233-49d8-9aca-cec7c02a3eab',
              name: 'model',
              type: 'Model',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'c1d72f46-cb03-475c-afd9-d5d3a2fa9c80',
              name: 'path',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<string>',
          body: [
            "if (path === '') throw new Error('OoshUnit.writeFile: no unit path given \u2014 the path is a required parameter (\u00a74a AC-R5)');",
            'const file = new NodeJSFile().init({',
            '  name: path,',
            '});',
            'await file.writeAtomic(this.render(model));',
            'return file.path;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '1e9e70db-f501-43a1-a3b3-92ec4966dec7',
          name: 'quote',
          parameters: [
            new ParameterModel().init({
              uuid: 'c35af0a2-89f4-4211-94d4-178a1bc6ae04',
              name: 's',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return `'${s.replaceAll(\"'\", \"'\\\\''\")}'`;",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '2dc600b3-80fc-430f-b97b-470f58604a1f',
          name: 'unquote',
          parameters: [
            new ParameterModel().init({
              uuid: '7398484b-f9ff-48a9-9bca-ff68b118856a',
              name: 'rhs',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'bfacd79e-2444-4dbd-910d-795b21dfa5b3',
              name: 'line',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "if (rhs.length >= 2 && rhs.startsWith(\"'\") && rhs.endsWith(\"'\")) return rhs.slice(1, -1).replaceAll(\"'\\\\''\", \"'\");",
            "if (rhs.length >= 2 && rhs.startsWith('\"') && rhs.endsWith('\"')) return rhs.slice(1, -1);",
            'throw new Error(`OoshUnit.parse: value is not a quoted unit value: ${line}`);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '3ccaf650-49c3-4641-a3c8-7eba978a50e2',
          name: 'start',
          parameters: [
            new ParameterModel().init({
              uuid: '87b7396a-60ca-47a6-960a-2b65505e4ffa',
              name: 'argv',
              type: 'readonly string[]',
              defaultValue: 'globalThis.process?.argv ?? []',
            }),
            new ParameterModel().init({
              uuid: '55b61dc9-9c65-4243-91f0-9d053a6f0b9d',
              name: 'entry',
              type: 'string',
              defaultValue: 'import.meta.url',
            }),
          ],
          returnType: 'boolean',
          body: [
            'return super.start(argv, entry);',
          ],
          visibility: 'public',
          isStatic: true,
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'c8f18068-02d2-4c78-94b6-f3af27b49799',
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

  namespaceClass(): ClassModel {
    return new ClassModel().init({
      uuid: '83b1307d-5bb0-45ad-97d9-3996917c5458',
      name: 'Namespace',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '22bfca3f-9a59-4dad-b5db-f13136208d7a',
          name: 'DefaultFolder',
          declaredBy: 'DefaultFolder',
        }),
        new ImportModel().init({
          uuid: 'b8f68117-f852-4eb9-bee4-6c6239593415',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'bfc2b535-41d6-413c-a342-38861ace4d5b',
          name: 'namespace',
          returnType: "string",
          body: [
            "return this.breadcrumb.filter((f) => f.constructor !== DefaultFolder).map((f) => f.name).join('.');",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '2efcfc80-2638-40a0-a954-72b95f860cf4',
          name: 'declare',
          parameters: [
            new ParameterModel().init({
              uuid: '9ed0545e-ec4e-42a1-811b-18489f8d4441',
              name: 'dotted',
              type: "string",
              defaultValue: "",
            }),
            new ParameterModel().init({
              uuid: '64c3e35a-411a-46e8-941e-cac0e4050264',
              name: 'under',
              type: "UcpComponent",
              defaultValue: "",
            }),
          ],
          returnType: "Namespace",
          body: [
            "if (under === undefined) throw new Error('Namespace.declare: no `under` given — the parent folder is REQUIRED, there is no global root (spec/eamd-ucp.md rule 2)');",
            "const segments = dotted.split('.');",
            "const leaf = segments.pop() ?? '';",
            "const parent = segments.reduce((folder, segment) => Namespace.child(folder, segment, Namespace), under);",
            "return Namespace.child(parent, leaf, this);",
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '8ba8c9be-30ca-45be-86f8-8bfd386a8f58',
          name: 'child',
          parameters: [
            new ParameterModel().init({
              uuid: '3f401376-5dee-4ba7-b8b5-c4f656fed03b',
              name: 'under',
              type: "UcpComponent",
              defaultValue: "",
            }),
            new ParameterModel().init({
              uuid: 'ea1dfbac-7378-4c50-b309-f2582e13182e',
              name: 'name',
              type: "string",
              defaultValue: "",
            }),
            new ParameterModel().init({
              uuid: '534235cf-7e2f-4b91-869b-93437d22af98',
              name: 'kind',
              type: "typeof Namespace",
              defaultValue: "",
            }),
          ],
          returnType: "Namespace",
          body: [
            "const existing = under.children.find((c) => c instanceof UcpComponent && c.name === name);",
            "if (existing instanceof kind) return existing;",
            "if (existing !== undefined) throw new Error(`Namespace.declare: '${name}' under '${under.path}' is a ${existing.constructor.name}, not a ${kind.name} — names are unique per parent regardless of kind (spec/eamd-ucp.md rule 2)`);",
            "const created = new kind().init({",
            "  name: name,",
            "});",
            "under.add(created);",
            "return created;",
          ],
          visibility: 'protected',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '4b6e4d71-280a-4503-8f32-d0265d9c9382',
          name: 'start',
          parameters: [
            new ParameterModel().init({
              uuid: 'ca5f0b97-5d0e-47a2-a0aa-261f5983b98b',
              name: 'argv',
              type: "readonly string[]",
              defaultValue: "globalThis.process?.argv ?? []",
            }),
            new ParameterModel().init({
              uuid: 'e0287d2f-72cd-4d88-b7d5-81a25ef122cd',
              name: 'entry',
              type: "string",
              defaultValue: "import.meta.url",
            }),
          ],
          returnType: "boolean",
          body: [
            "return super.start(argv, entry);",
          ],
          visibility: 'public',
          isStatic: true,
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '1eb3c863-8c0d-4379-b463-84f52d8024f0',
          name: 'extends DefaultFolder',
          kind: 'generalization',
          source: '',
          target: 'DefaultFolder',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  versionClass(): ClassModel {
    return new ClassModel().init({
      uuid: '80bf6119-f313-413c-af01-aeab48cb7767',
      name: 'Version',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '1541c8db-9822-46fd-a0fe-921522fa6287',
          name: 'Namespace',
          declaredBy: 'Namespace',
        }),
        new ImportModel().init({
          uuid: '7d7cb5f5-0f8f-455a-b515-916763ebd334',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '8fa89cde-3cd1-47c8-969d-5332a0a51e79',
          name: 'latest',
          parameters: [
            new ParameterModel().init({
              uuid: '18e1c635-e11e-4792-886d-a514b5bc9abe',
              name: 'component',
              type: "UcpComponent",
              defaultValue: "",
            }),
          ],
          returnType: "Version",
          body: [
            "return Version.named('latest', component);",
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '54b2bd8c-a359-41c3-a21d-1af7aded2e34',
          name: 'named',
          parameters: [
            new ParameterModel().init({
              uuid: 'd063bfc6-ac40-4199-812e-832376daa30b',
              name: 'tag',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '2e6e3f5b-a624-4cbb-aab6-5b6543b94923',
              name: 'component',
              type: 'UcpComponent',
              defaultValue: '',
            }),
          ],
          returnType: 'Version',
          body: [
            'return Version.child(component, tag, Version) as Version;',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '4677ba36-3052-4424-8c4e-0a1dc08a5475',
          name: 'start',
          parameters: [
            new ParameterModel().init({
              uuid: 'ca5f0b97-5d0e-47a2-a0aa-261f5983b98b',
              name: 'argv',
              type: "readonly string[]",
              defaultValue: "globalThis.process?.argv ?? []",
            }),
            new ParameterModel().init({
              uuid: 'e0287d2f-72cd-4d88-b7d5-81a25ef122cd',
              name: 'entry',
              type: "string",
              defaultValue: "import.meta.url",
            }),
          ],
          returnType: "boolean",
          body: [
            "return super.start(argv, entry);",
          ],
          visibility: 'public',
          isStatic: true,
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'e12937d5-dfc9-4d44-88d5-fa830fc2e750',
          name: 'extends Namespace',
          kind: 'generalization',
          source: '',
          target: 'Namespace',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }

  web4MDAClass(): ClassModel {
    return new ClassModel().init({
      uuid: '19420b3c-b5c5-46ea-b5e6-2d05dbd2d7e0',
      name: 'Web4MDA',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['Web4MDAModel'] },
      imports: [
        new ImportModel().init({
          uuid: '14dc4483-45cd-49ce-bc19-de7363f242e5',
          name: 'DefaultFile',
          declaredBy: 'DefaultFile',
        }),
        new ImportModel().init({
          uuid: 'e58e96ab-dd8f-482c-8ea8-264dfb74a7b8',
          name: 'DefaultFolder',
          declaredBy: 'DefaultFolder',
        }),
        new ImportModel().init({
          uuid: 'b1f21226-5b11-4d7f-b6b3-d9ba51f8b72e',
          name: 'NodeShell',
          declaredBy: 'NodeShell',
        }),
        new ImportModel().init({
          uuid: 'd00b5587-21c3-4982-8b12-dfc412a24113',
          name: 'NpmPackage',
          declaredBy: 'NpmPackage',
        }),
        new ImportModel().init({
          uuid: 'fec4e5eb-1a7a-4154-a6db-5534c80b3b92',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
        new ImportModel().init({
          uuid: 'e451d3f8-6bb3-4498-96ae-f60e4d28cce7',
          name: 'Web4MDAModel',
          declaredBy: 'Web4MDAModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'a034d373-e400-4e08-903a-971fc024a253',
          name: 'running',
          type: 'Promise<boolean> | undefined',
          visibility: 'public',
          initializer: 'undefined',
          isStatic: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '9e1cb42c-844c-47a0-a4ca-2ce69ce1d140',
          name: 'describe',
          returnType: 'string',
          body: [
            "if (!this.isInitialized) return 'Web4MDA (uninitialized)';",
            "return `${this.name} v${this.model.version ?? ''}`;",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '336845c0-7630-4a69-ac53-8bc36a20e4b0',
          name: 'sample',
          returnType: 'DefaultFolder',
          body: [
            'const folder = new DefaultFolder().init({',
            "  uuid: '5b1c2e0a-7d3f-4c8e-9a61-2f0b7c4d8e13',",
            "  name: 'sample',",
            '});',
            'return folder.add(',
            '  new DefaultFile().init({',
            "    uuid: 'c9e4f7a2-1b6d-4e0f-8c35-7a2d9b1e6f04',",
            "    name: 'readme.md',",
            '  }),',
            ');',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '35b9e2ed-7d93-4270-a0f1-309ea3df0f17',
          name: 'isNode',
          returnType: 'boolean',
          body: [
            'return globalThis.process?.versions?.node !== undefined;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '5bc67bdb-ddb8-4607-8c18-a500e552d17a',
          name: 'shell',
          returnType: 'NodeShell | undefined',
          body: [
            'return this.isNode ? new NodeShell().init() : undefined;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'f1359a52-631e-4216-aae8-640be7a8d64e',
          name: 'install',
          returnType: 'Promise<boolean>',
          body: [
            'const shell = this.shell();',
            'return shell === undefined ? false : await shell.install();',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'bb5809f7-68f8-4971-bb28-3acf393deac3',
          name: 'generate',
          parameters: [
            new ParameterModel().init({
              uuid: 'bfa228d5-8ba8-4e10-b8ab-0737fa52fb5f',
              name: 'root',
              type: 'string',
              defaultValue: "'gen'",
            }),
          ],
          returnType: 'Promise<string[]>',
          body: [
            'const shell = this.shell();',
            'if (shell === undefined) return [];',
            'const written = [];',
            'for (const step of this.steps) {',
            '  const status = await shell.run(`npx tsx ${step}`);',
            '  if (status !== 0) throw new Error(`Web4MDA.generate: ${step} exited ${status}`);',
            '}',
            'for (const target of this.targets) if (await shell.exists(`${root}/${target}`)) written.push(`${root}/${target}`);',
            'return written;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '928b2965-d448-4660-bd9a-0a5709dee2ca',
          name: 'steps',
          returnType: 'string[]',
          body: [
            "return ['Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts', 'Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2OoshClass/latest/src/ts/EAM/layer2/M2OoshClass.ts', 'Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.ts', 'Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Sample/latest/src/ts/EAM/layer2/M1Sample.ts'];",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '7557fe33-103b-4bed-ab07-03dcb8ee2f5f',
          name: 'targets',
          returnType: 'string[]',
          body: [
            "return ['EAMD.ucp'];",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '76daf297-0741-4f6e-a3f2-f75c4b47c83d',
          name: 'compile',
          returnType: 'Promise<number>',
          body: [
            "return this.command('tsc -p tsconfig.json');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '6340ab8e-c7b4-42b9-bab1-356fab2eb8fb',
          name: 'typecheck',
          returnType: 'Promise<number>',
          body: [
            "return this.command('tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '6e475e57-3897-45e0-91cd-a46f208384ca',
          name: 'test',
          parameters: [
            new ParameterModel().init({
              uuid: '4854efe7-60c7-4cbd-85de-e98a5535b22f',
              name: 'files',
              type: 'readonly string[]',
              defaultValue: '[]',
            }),
          ],
          returnType: 'Promise<number>',
          body: [
            "return this.command(['npx vitest run', ...files].join(' '));",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'bb448324-14bb-4f55-ab4a-b22b05b9921e',
          name: 'verify',
          parameters: [
            new ParameterModel().init({
              uuid: '68a3e577-cacb-477b-b2fd-c2b5b395aa04',
              name: 'files',
              type: 'readonly string[]',
              defaultValue: '[]',
            }),
          ],
          returnType: 'Promise<boolean>',
          body: [
            'const status = await this.test(files);',
            'const node = globalThis.process;',
            'if (node !== undefined) node.exitCode = status;',
            'return status === 0;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '68da2a3c-39fc-460c-b278-dcb0574d996a',
          name: 'clean',
          returnType: 'Promise<number>',
          body: [
            "return this.command('rm -rf dist gen');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '3aca1127-d889-4c5a-8b3b-9b06a4ddecb7',
          name: 'command',
          parameters: [
            new ParameterModel().init({
              uuid: '70279f16-3206-40f8-96b8-c377a2fdaa88',
              name: 'command',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<number>',
          body: [
            'const shell = this.shell();',
            'return shell === undefined ? 1 : await shell.run(command);',
          ],
          visibility: 'private',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '4af6a304-5554-4933-bf2b-870af8a1816e',
          name: 'npmPackage',
          returnType: 'NpmPackage',
          body: [
            'return NpmPackage.of();',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'c5e7f122-83a0-44df-8c63-05f57843d9fe',
          name: 'main',
          returnType: 'Promise<boolean>',
          body: [
            'if (this.isNode) console.log(await this.npmPackage().write());',
            'if (!(await this.install())) return false;',
            'const written = await this.generate();',
            'console.log(this.describe());',
            'console.log(`${written.length} generated targets`);',
            'return written.length === this.targets.length;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '7ccdb410-468f-45f2-a5dc-bb334f89e766',
          name: 'start',
          parameters: [
            new ParameterModel().init({
              uuid: 'e0b1d74e-57a3-4e07-9858-f297eea26cbf',
              name: 'argv',
              type: 'readonly string[]',
              defaultValue: 'globalThis.process?.argv ?? []',
            }),
            new ParameterModel().init({
              uuid: 'e0b383f7-8ea1-40e3-bf5f-98bd64ee2ca4',
              name: 'entry',
              type: 'string',
              defaultValue: 'import.meta.url',
            }),
          ],
          returnType: 'boolean',
          body: [
            'if (!super.start(argv, entry)) return false;',
            'const mda = new Web4MDA().init();',
            "Web4MDA.running = argv[2] === 'test' ? mda.verify(argv.slice(3)) : mda.main();",
            'return true;',
          ],
          visibility: 'public',
          isStatic: true,
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'c1b05ee5-1851-4d67-91b9-ed1a7b2b4fbb',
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
}

M1Catalog.start();
