import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ScenarioUnit` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class ScenarioUnitDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'b5129948-929b-4683-b9ea-82c16d6567b0',
      name: 'ScenarioUnit',
      description: 'The model generates the `ScenarioUnit` class; `M1Catalog.load()` collects it (rule 5). Spec 13 S3.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isEntry: true,
      typeArguments: { UcpComponent: ['ScenarioUnitModel'] },
      imports: [
        new ImportModel().init({
          uuid: '1560eee7-40ae-4f74-af4a-ae40d517996d',
          name: 'Link',
          declaredBy: 'Link',
        }),
        new ImportModel().init({
          uuid: '10184b2d-bc2c-47f3-b418-97c76de25891',
          name: 'Ior',
          declaredBy: 'Ior',
        }),
        new ImportModel().init({
          uuid: 'e7fb63a8-52c1-46ea-8733-36be4098cfd1',
          name: 'ScenarioUnitModel',
          declaredBy: 'ScenarioUnitModel',
        }),
        new ImportModel().init({
          uuid: 'c29ffffa-2e14-45ef-a604-4e6de2b4363e',
          name: 'ScenarioIndex',
          declaredBy: 'ScenarioIndex',
        }),
        new ImportModel().init({
          uuid: '02ce5b9d-fa5c-4706-99c1-6b4d4cf61a5a',
          name: 'SpecIteration',
          declaredBy: 'SpecIteration',
        }),
        new ImportModel().init({
          uuid: '96d08ca9-b3d3-4cb2-8786-be14585ce388',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'af0a01be-bd2a-413e-9ede-403c4b1f6879',
          name: 'ior',
          returnType: 'Ior | undefined',
          body: [
            'return this.model.ior;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '2e4df642-0a87-4205-a273-d45a03c3d2b1',
          name: 'ownerIor',
          returnType: 'Ior | undefined',
          body: [
            'return this.model.ownerIor;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'ce1b9193-9aa1-4342-ae9e-4d2f90aea848',
          name: 'uuid',
          returnType: 'string',
          body: [
            "return this.model.model?.uuid ?? '';",
          ],
          visibility: 'public',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'd33eca8e-2775-4937-80c8-db09772e550f',
          name: 'links',
          returnType: 'Link[]',
          body: [
            'return this.model.links ?? [];',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'e60e1db6-4389-45e5-a21e-af09ec14264e',
          name: 'copies',
          returnType: 'Ior[]',
          body: [
            'return this.model.copies ?? [];',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '1a6fc1d6-d9ce-4370-95fe-86727a8b6bf9',
          name: 'indexPath',
          returnType: 'string',
          body: [
            'return `EAMD.ucp/Scenario/Index/${new ScenarioIndex().init().pathOf(this.uuid)}`;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '17f87405-62a7-41e3-bc40-29279a0d443e',
          name: 'typePath',
          returnType: 'string',
          body: [
            "const name = (this.model.model?.name ?? '').split('/').join('_').split(' ').join('_'); // scenario.md link names: '/' and space -> '_'",
            'const id = this.ior?.typeId;',
            'if (id === undefined) throw new Error(`ScenarioUnit.typePath: unit ${this.uuid} has no TYPED ior — its type/ folders cannot be derived`);',
            "const folders = [...(id.namespace?.namespace ?? '').split('.'), id.name ?? '', id.version?.name ?? ''].filter((f) => f !== ''); // the type IOR's parts: dotted namespace -> nested folders (scenario.md §1, 2026-10-08)",
            "return `EAMD.ucp/Scenario/type/${folders.join('/')}/${name === '' ? '' : `${name}.`}${this.uuid}.scenario.json`; // <name>.<uuid>: unique BY CONSTRUCTION (S4); an empty name -> the uuid alone",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'df142cdf-bb00-4407-90a7-8d1be0760c09',
          name: 'toJSON',
          returnType: '{ ior: string; iorComponents?: Array<Record<string, unknown>>; model: object; ownerIor: string }',
          body: [
            "// never-drop (spec 14 rule 6): the JSON carries tagged components ONLY for the unit's own ior — on any OTHER Ior they are",
            "// unrepresentable, so the unit REFUSES rather than silently dropping them (oopPO ruling; a JSON shape for them is Tron's call)",
            'const foreign = [this.ownerIor, ...this.copies, ...this.links.map((l) => l.ior)].filter((i) => i !== undefined && i.componentsJSON.length > 0);',
            'if (foreign.length > 0) {',
            "  const error = new Error(`ScenarioUnit.toJSON: tagged components on an IOR other than the unit's own are unrepresentable in the unit JSON — ${foreign.map((i) => i?.toString()).join(', ')}`);",
            "  error.name = 'UnrepresentableIorError';",
            '  throw error;',
            '}',
            'const stored = this.model.toJSON?.() ?? {}; // the ONE generic by-reference form (spec/model-json.md Storage form): an Ior is its IOR string, a Link its canonical string (A3), tagged components NEXT TO the ior',
            "const components = Reflect.get(stored, 'iorComponents');",
            "return { ior: String(Reflect.get(stored, 'ior') ?? ''), ...(components === undefined ? {} : { iorComponents: components }), model: { ...Reflect.get(stored, 'model'), links: Reflect.get(stored, 'links'), copies: Reflect.get(stored, 'copies') }, ownerIor: String(Reflect.get(stored, 'ownerIor') ?? '') };",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'add574d4-94b3-4818-a0f0-f9b2e2dbb4b5',
          name: 'save',
          returnType: 'Promise<this>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioUnit.save');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'dd3437bf-1ea4-41ff-bd32-db1425ef86ef',
          name: 'load',
          returnType: 'Promise<this>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioUnit.load');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '0a5b05f1-bc4e-4347-a99a-9b48de949106',
          name: 'link',
          parameters: [
            new ParameterModel().init({
              uuid: '53a2c606-0ad7-4e94-9357-18136e1a6387',
              name: 'path',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioUnit.link');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '52dd516c-b7ec-465d-b3fa-5a0217af9a3c',
          name: 'unlink',
          parameters: [
            new ParameterModel().init({
              uuid: '64469780-9f5f-47d1-bb0d-d7fe54ef0735',
              name: 'path',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioUnit.unlink');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'e508ed14-4569-4520-8f5f-65af4e34a086',
          name: 'copyTo',
          parameters: [
            new ParameterModel().init({
              uuid: '84c0189a-be78-4e96-8542-044cbcf34528',
              name: 'target',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioUnit.copyTo');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'dbf73b43-423b-4402-bede-5598d3980131',
          name: 'sync',
          returnType: 'Promise<this>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioUnit.sync');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '7fd35a45-ff59-434b-9ad7-bd8e16525449',
          name: 'resolve',
          parameters: [
            new ParameterModel().init({
              uuid: 'f005eef6-d805-478b-afb6-c5e31ae9ba8a',
              name: 'ior',
              type: 'Ior',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<ScenarioUnit>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioUnit.resolve');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'ddde78dd-b6fb-40a9-8cb3-cb99593671d6',
          name: 'from',
          parameters: [
            new ParameterModel().init({
              uuid: '238ffc90-6d82-4141-8a83-e4d755ead296',
              name: 'json',
              type: '{ ior: string; iorComponents?: Array<Record<string, unknown>>; model: { links?: string[]; copies?: string[]; [key: string]: unknown }; ownerIor: string }',
              defaultValue: '',
            }),
          ],
          returnType: 'ScenarioUnit',
          body: [
            "// reading back through the ONE generic reader (Model.init asks each end's class: Ior.fromReference, Link.fromReference - A3); the unit JSON",
            '// IS the stored form, handed over exactly as a disk read gives it (JSON text), never a second reader',
            'const { links = [], copies = [], ...rest } = json.model;',
            "const stored = { name: '', ior: json.ior === '' ? undefined : json.ior, iorComponents: json.iorComponents, ownerIor: json.ownerIor === '' ? undefined : json.ownerIor, links: links, copies: copies, model: rest };",
            'return new ScenarioUnit().init(JSON.parse(JSON.stringify(stored)));',
          ],
          visibility: 'public',
          isStatic: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'ea398445-0f48-4df3-8b96-4b38c18f425c',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '84ae9fd6-0c54-4d45-aa6f-629272ab2c76',
          name: 'uses Link',
          kind: 'dependency',
          source: '',
          target: 'Link',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '7f121b7f-9da5-4832-bd5f-8f32e09ffc69',
          name: 'uses Ior',
          kind: 'dependency',
          source: '',
          target: 'Ior',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'e2b68893-12d2-4a8d-92ee-78821ebdbdc5',
          name: 'uses ScenarioUnitModel',
          kind: 'dependency',
          source: '',
          target: 'ScenarioUnitModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '800247f7-7bd5-4c53-977a-303bcb7f5844',
          name: 'uses ScenarioIndex',
          kind: 'dependency',
          source: '',
          target: 'ScenarioIndex',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '01323886-43c2-4453-884f-03cfb0762b87',
          name: 'uses SpecIteration',
          kind: 'dependency',
          source: '',
          target: 'SpecIteration',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '5a98ce5d-61a9-47ff-8f9c-ec92a241c6db',
          name: 'uses UcpComponent',
          kind: 'dependency',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
