import { Mof } from '../../Mof.js';
import { Model } from '../../Model.js';
import { AttributeModel } from '../../AttributeModel.js';
import { ClassModel } from '../../ClassModel.js';
import { M2ES2020Class } from '../M2/M2ES2020Class.js';
import { M1Layout } from './M1Layout.js';
import { M2ThinglishClass } from '../M2/M2ThinglishClass.js';
import { M2ThinglishTypescriptClass } from '../M2/M2ThinglishTypescriptClass.js';
import { ImportModel } from '../../ImportModel.js';
import { M2MermaidClass } from '../M2/M2MermaidClass.js';
import { M2PlantUmlClass } from '../M2/M2PlantUmlClass.js';
import { M2TypescriptClass } from '../M2/M2TypescriptClass.js';
import { MethodModel } from '../../MethodModel.js';
import { ParameterModel } from '../../ParameterModel.js';
import { RelationshipModel } from '../../RelationshipModel.js';
import { TypeAliasModel } from '../../TypeAliasModel.js';
import { UcpComponent } from '../../UcpComponent.js';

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
    const fs = await import('node:fs'); // dynamic: MOF stays browser-pure (spec/mof-self.md increment 2)
    await M1Layout.load(this);
    const layout = this.layout(root);
    const written: string[] = [];
    for (const language of this.languages()) {
      language.within(layout);
      for (const m1 of language.createExisting(this)) {
        const folder = layout.classFolder(m1.name, language.directory);
        fs.mkdirSync(folder.path, { recursive: true });
        const path = await m1.save(folder.path);
        if (path !== '') written.push(path);
        written.push(...(await language.derived(m1, layout)));
      }
    }
    return written;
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
      this.containerClass(),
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
      ],
    });
  }

  /** `src/Container.ts` */
  containerClass(): ClassModel {
    return new ClassModel().init({
      uuid: '0bed9d3a-ede7-44bd-8481-323d80b413dc',
      name: 'Container',
      level: 'M1',
      language: '',
      namespace: '',
      isAbstract: true,
      isInterface: true,
      typeParameters: ['T'],
      imports: [
        new ImportModel().init({
          uuid: '217de59b-afec-4418-8df5-a461d8d92d19',
          name: 'Tree',
          declaredBy: 'Tree',
          isInterface: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'a1bfdbde-a5c7-4cbf-9edc-82d15a4bc96d',
          name: 'extends Tree',
          kind: 'generalization',
          source: '',
          target: 'Tree',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: '6a3ed478-5b33-4f5c-baba-e972e3e01c49',
          name: 'children',
          kind: 'contains',
          source: 'Container',
          target: 'T',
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
      ],
      methods: [
        new MethodModel().init({
          uuid: '1c6cc306-9211-427d-948e-2c51339901a2',
          name: 'typeArguments',
          returnType: 'Record<string, Array<abstract new () => object>>',
          body: [
            'return {};',
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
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
            'this.initialized = true;',
            'return this;',
          ],
          visibility: 'public',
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
            'const modelClass = Mof.of(this.constructor).modelClass;',
            'if (modelClass === undefined) {',
            '  if (json === undefined) return {};',
            '  throw new Error(`${this.constructor.name}: no model class declared (typeArguments { UcpComponent: [XModel] }) — init(json) cannot guess`);',
            '}',
            'return new modelClass().init((json ?? this.defaults()) as Init<Model>) as M;',
          ],
          visibility: 'private',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'a2296e07-2aff-4f8a-b386-31f51cc13ffb',
          name: 'implements Unit',
          kind: 'realization',
          source: '',
          target: 'Unit',
          multiplicity: '1',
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
          name: 'Unit',
          declaredBy: 'Unit',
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
          name: 'extends Unit',
          kind: 'generalization',
          source: '',
          target: 'Unit',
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
      typeArguments: { Container: ['File'] },
      imports: [
        new ImportModel().init({
          uuid: '8b925fa9-375d-467c-b4ac-eb769d6156aa',
          name: 'Container',
          declaredBy: 'Container',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: '5ecb182c-6589-4b16-8de3-84eb03a905ec',
          name: 'File',
          declaredBy: 'File',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: '7e251e67-6edd-4fcf-b2c4-b6f1ef07c2fc',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
        new ImportModel().init({
          uuid: 'e3bd987a-9216-466f-a8bb-693346807e06',
          name: 'Tree',
          declaredBy: 'Tree',
          isInterface: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '442b6e33-e1df-4a87-932e-fbcba2b669fd',
          name: 'breadcrumb',
          returnType: "Folder[]",
          visibility: 'public',
          isGetter: true,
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
          uuid: '389443ed-0fe2-4a26-9da8-50b2bf56d3a4',
          name: 'implements Container',
          kind: 'realization',
          source: '',
          target: 'Container',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: 'da28c2eb-0709-4018-95bd-5ac6d6720a66',
          name: 'parent',
          kind: 'containedBy',
          source: 'Folder',
          target: 'Tree',
          multiplicity: '0..1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: '21b71f5e-cb3b-4b75-879d-f88baa59eaf4',
          name: 'children',
          kind: 'contains',
          source: 'Folder',
          target: 'File',
          multiplicity: '0..n',
          redefines: '',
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
      typeArguments: { Container: ['File'], UcpUnit: ['M'] },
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
          uuid: 'bcfc6fd5-27a1-4d8b-a374-796be391101d',
          name: 'File',
          declaredBy: 'File',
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
          uuid: '2532cc3c-3c83-4d5f-a1a8-92917c39a202',
          name: 'Tree',
          declaredBy: 'Tree',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: 'a80b30cb-503f-499b-8d69-673badad15fe',
          name: 'TypedModel',
          declaredBy: 'TypedModel',
        }),
        new ImportModel().init({
          uuid: 'e9763f52-a8ed-4806-a02e-10110fa96842',
          name: 'UcpUnit',
          declaredBy: 'UcpUnit',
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
          uuid: 'bd4336ff-60e0-4036-b5bb-b1cfea4aeddd',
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
          uuid: '52cd2a0d-8c51-44cf-8318-9ca1aa950f5f',
          name: 'breadcrumb',
          returnType: "UcpComponent[]",
          body: [
            "const above = this.parent instanceof UcpComponent ? this.parent.breadcrumb : [];",
            "return [...above, this];",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '76246beb-128c-442f-8c42-6a8021b1821e',
          name: 'path',
          returnType: 'string',
          body: [
            "return this.breadcrumb.map((f) => f.name).join('/');",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '94f42cdc-509b-4068-8260-2aa36a8d3e8a',
          name: 'add',
          parameters: [
            new ParameterModel().init({
              uuid: '0979d2d4-0205-4a89-9aeb-7a14f3f849ca',
              name: 'child',
              type: "File",
              defaultValue: "",
            }),
          ],
          returnType: "this",
          body: [
            "if (child instanceof UcpComponent) child.parent = this;",
            "this.children.push(child);",
            "return this;",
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
          uuid: '78ddf3a2-94c8-44df-a6af-7ea2f713f349',
          name: 'parent',
          kind: 'containedBy',
          source: 'UcpComponent',
          target: 'Tree',
          multiplicity: '0..1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: 'b37df8bd-dc10-4456-89a1-ab9f9f72e0e0',
          name: 'children',
          kind: 'contains',
          source: 'UcpComponent',
          target: 'File',
          multiplicity: '0..n',
          redefines: '',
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
          type: "'contains' | 'containedBy' | 'references' | 'generalization' | 'realization' | ''",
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

  /** `src/Package.ts` */
  packageClass(): ClassModel {
    return new ClassModel().init({
      uuid: '08fc43c4-9149-4351-a281-b95aa5fbf31b',
      name: 'Package',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['PackageModel'], Container: ['UcpComponent'] },
      imports: [
        new ImportModel().init({
          uuid: 'ffc24ec1-50be-40c0-875a-fa26a665e7e9',
          name: 'Container',
          declaredBy: 'Container',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: '9871b0a8-d0f8-4d1e-a4a1-09f3e209828f',
          name: 'Interface',
          declaredBy: 'Interface',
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
        new RelationshipModel().init({
          uuid: 'd9db720e-6c10-4378-9f38-655e224cbb11',
          name: 'implements Container',
          kind: 'realization',
          source: '',
          target: 'Container',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: '2aa3233d-3430-45aa-a556-6652fa4b58f0',
          name: 'children',
          kind: 'contains',
          source: 'Package',
          target: 'UcpComponent',
          multiplicity: '0..n',
          redefines: 'children',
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
          uuid: 'ec457a78-c890-4e5c-a5e8-7961c77c0b69',
          name: 'children',
          type: 'NpmDependency[]',
          visibility: 'public',
          initializer: '[]',
          isOverride: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '46a3a2e1-8ad2-4268-8751-2d90e56edc6c',
          name: 'dependencies',
          returnType: 'NpmDependency[]',
          body: [
            'return this.children;',
          ],
          visibility: 'public',
          isGetter: true,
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
            "const fs = await import('node:fs');",
            'const directory = root ?? (await new NodeShell().init().root());',
            'const path = `${directory}/package.json`;',
            'const temp = `${path}.generated`;',
            'fs.writeFileSync(temp, this.render());',
            'fs.renameSync(temp, path);',
            'return path;',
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
            "  main: 'dist/Web4MDA.js',",
            "  types: 'dist/Web4MDA.d.ts',",
            "  engineNode: '>=22.12.0',",
            "  startCommand: \"node scripts/node22.mjs 'node scripts/bootstrap.mjs'\",",
            "  testCommand: \"node scripts/node22.mjs 'node scripts/bootstrap.mjs test'\",",
            '  isPrivate: true,',
            "  moduleType: 'module',",
            '});',
            'pkg.children.push(',
            "  NpmPackage.dependency('4a3c1f90-2b57-4e8a-9d31-6c0f2b8e5a17', '@types/node', '^26.5.1'),",
            "  NpmPackage.dependency('7d2e8b41-9c05-4f63-8a27-1e5b3d9c6f02', 'tsx', '^4.23.13'),",
            "  NpmPackage.dependency('e1f5a63c-4d82-4b09-95ae-2c7b8f0d31a6', 'typescript', '^7.0.2'),",
            "  NpmPackage.dependency('3c9b7e05-8f21-4a6d-b4e3-7d0a1c5f9b28', 'vitest', '^5.0.0'),",
            ');',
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
      imports: [
        new ImportModel().init({
          uuid: '9872e8e4-d802-4cf6-a1a4-42a4a1d3ce5e',
          name: 'UcpUnit',
          declaredBy: 'UcpUnit',
        }),
      ],
      methods: [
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
            "const { existsSync } = await import('node:fs');",
            'const searched = [];',
            "let url = new URL('../', import.meta.url);",
            'for (let up = 0; up < 40; up += 1) {',
            '  searched.push(url.pathname);',
            '  if (existsSync(new URL(marker, url))) return { url, marker };',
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
            "const { existsSync } = await import('node:fs');",
            'return existsSync(new URL(relativePath, (await this.packageRoot()).url));',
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
              type: "Model",
              defaultValue: "",
            }),
          ],
          returnType: "string",
          body: [
            "const json = model.toJSON();",
            "return Object.entries(json)",
            "  .map(([key, value]) => `${key}=${this.quote(JSON.stringify(value))}`)",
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
              type: "string",
              defaultValue: "",
            }),
            new ParameterModel().init({
              uuid: '7a7a1b8a-c0bb-40ed-bd7c-294722ccd0fb',
              name: 'model',
              type: "M",
              defaultValue: "",
            }),
          ],
          returnType: "M",
          body: [
            "const declared = new Set(Object.keys(model.toJSON())); // from the LIVE instance prototype (R3: generated-from-model, never parsed-from-source)",
            "const json = Object.create(null);",
            "for (const raw of text.split('\\n')) {",
            "  const line = raw.trim();",
            "  if (line === '' || line.startsWith('#')) continue; // comments + blanks are allowed (§4a AC-R1)",
            "  const assignment = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);",
            "  if (assignment === null) throw new Error(`OoshUnit.parse: not a unit — executable (non-assignment) line refused: ${line}`);",
            "  const key = assignment[1] ?? '';",
            "  if (!declared.has(key)) throw new Error(`OoshUnit.parse: undeclared key '${key}' for ${model.constructor.name} — refuse rather than guess (§4a AC-R3)`);",
            "  json[key] = JSON.parse(this.unquote(assignment[2] ?? '', line));",
            "}",
            "return model.init(json as Init<M>);",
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
              type: "string",
              defaultValue: "",
            }),
            new ParameterModel().init({
              uuid: '98990547-b819-4566-9fae-d80aacfd2cad',
              name: 'model',
              type: "M",
              defaultValue: "",
            }),
          ],
          returnType: "Promise<M>",
          body: [
            "if (path === '') throw new Error('OoshUnit.parseFile: no unit path given — the path is a required parameter, there is no machine default (§4a AC-R5)');",
            "const fs = await import('node:fs');",
            "if (!fs.existsSync(path)) throw new Error(`OoshUnit.parseFile: no unit at ${path}`);",
            "return this.parse(fs.readFileSync(path, 'utf8'), model);",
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
              type: "Model",
              defaultValue: "",
            }),
            new ParameterModel().init({
              uuid: 'c1d72f46-cb03-475c-afd9-d5d3a2fa9c80',
              name: 'path',
              type: "string",
              defaultValue: "",
            }),
          ],
          returnType: "Promise<string>",
          body: [
            "if (path === '') throw new Error('OoshUnit.writeFile: no unit path given — the path is a required parameter (§4a AC-R5)');",
            "const fs = await import('node:fs');",
            "fs.writeFileSync(path, this.render(model));",
            "return path;",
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
              type: "string",
              defaultValue: "",
            }),
          ],
          returnType: "string",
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
              type: "string",
              defaultValue: "",
            }),
            new ParameterModel().init({
              uuid: 'bfacd79e-2444-4dbd-910d-795b21dfa5b3',
              name: 'line',
              type: "string",
              defaultValue: "",
            }),
          ],
          returnType: "string",
          body: [
            "if (rhs.length >= 2 && rhs.startsWith(\"'\") && rhs.endsWith(\"'\")) return rhs.slice(1, -1).replaceAll(\"'\\\\''\", \"'\");",
            "if (rhs.length >= 2 && rhs.startsWith('\"') && rhs.endsWith('\"')) return rhs.slice(1, -1);",
            "throw new Error(`OoshUnit.parse: value is not a quoted unit value: ${line}`);",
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
              type: "readonly string[]",
              defaultValue: "globalThis.process?.argv ?? []",
            }),
            new ParameterModel().init({
              uuid: '55b61dc9-9c65-4243-91f0-9d053a6f0b9d',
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
            "return ['src/MOF/M1/M1Catalog.ts', 'src/MOF/M2/M2OoshClass.ts', 'src/MOF/M1/M1Graph.ts', 'src/MOF/M1/M1Sample.ts'];",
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
