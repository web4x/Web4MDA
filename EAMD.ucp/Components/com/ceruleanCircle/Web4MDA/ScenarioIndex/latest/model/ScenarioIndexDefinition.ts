import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ScenarioIndex` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class ScenarioIndexDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '55a59e52-a105-444d-b9f9-7e1e9a3ba547',
      name: 'ScenarioIndex',
      description: 'The model generates the `ScenarioIndex` class; `M1Catalog.load()` collects it (rule 5). Spec 13 S3.',
      level: 'M1',
      language: '',
      namespace: 'Web4MDA',
      isEntry: true,
      typeArguments: { UcpComponent: ['ScenarioIndexModel'] },
      imports: [
        new ImportModel().init({
          uuid: '6b4440aa-1221-45a1-93a4-aa2aba60f578',
          name: 'InternetProfile',
          declaredBy: 'InternetProfile',
        }),
        new ImportModel().init({
          uuid: '68191fa2-4608-4d80-95ae-d6c3f5fae08e',
          name: 'Mof',
          declaredBy: 'Mof',
        }),
        new ImportModel().init({
          uuid: 'bd9bf810-58fe-4811-b5f3-8efd66e11ccb',
          name: 'NodeJSFile',
          declaredBy: 'NodeJSFile',
        }),
        new ImportModel().init({
          uuid: 'a5f4f88f-d2be-4376-bf1d-e4e55eef3406',
          name: 'NodeJSFolder',
          declaredBy: 'NodeJSFolder',
        }),
        new ImportModel().init({
          uuid: '1cb8bd56-a857-4765-a6de-4a9c73dcf0fd',
          name: 'UcpUnit',
          declaredBy: 'UcpUnit',
        }),
        new ImportModel().init({
          uuid: '26284c17-cbcf-4d34-ae98-17a94c873544',
          name: 'ScenarioIndexModel',
          declaredBy: 'ScenarioIndexModel',
        }),
        new ImportModel().init({
          uuid: '7119535e-c7cd-4184-a2b9-214b69a15df7',
          name: 'DefaultFile',
          declaredBy: 'DefaultFile',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'ff5f249d-fc92-4304-969d-5a810e35f069',
          name: 'DefaultFolder',
          declaredBy: 'DefaultFolder',
        }),
        new ImportModel().init({
          uuid: '30a8e000-34af-4020-8a8a-835991a1cd15',
          name: 'ScenarioUnit',
          declaredBy: 'ScenarioUnit',
        }),
        new ImportModel().init({
          uuid: '7b2d79a5-b796-4bb9-ac89-41a7ce50539f',
          name: 'SpecIteration',
          declaredBy: 'SpecIteration',
        }),
        new ImportModel().init({
          uuid: 'f663337c-23fc-4772-8f2d-47e888c00989',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'a93e607a-78db-45d4-ae42-b475cba8db1c',
          name: 'Model',
          declaredBy: 'Model',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '3c4d9372-1c57-4be7-9a23-3ef85f745893',
          name: 'init',
          parameters: [
            new ParameterModel().init({
              uuid: '7a590cd4-7b4c-4b1c-abc8-2a65fac80944',
              name: 'model',
              type: "(Omit<Init<ScenarioIndexModel>, 'profile'> & { profile?: InternetProfile | undefined }) | ScenarioIndexModel",
              defaultValue: '',
              isOptional: true,
            }),
          ],
          returnType: 'this',
          body: [
            'return super.init(model); // typed JSON init { name, profile? } (oopPO R7a): profile is OPTIONAL because the MODEL defaults it (the initializer of ScenarioIndexModel.profile)',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '01f4f118-58ea-475b-baa7-e55dcc90aaa7',
          name: 'profile',
          returnType: 'InternetProfile | undefined',
          body: [
            'const m = this.model;',
            'return m instanceof ScenarioIndexModel ? m.profile : undefined;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'd463a3de-6ede-4caf-92a7-aa20eddbc2e6',
          name: 'pathOf',
          parameters: [
            new ParameterModel().init({
              uuid: '6cd3702b-65df-44d7-817e-e395c2a9aa4e',
              name: 'uuid',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return `${[...uuid.slice(0, 5)].join('/')}/${uuid}.scenario.json`;",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '5abfc2b0-7c01-495b-8cdc-a21b71e4a381',
          name: 'put',
          parameters: [
            new ParameterModel().init({
              uuid: '71620dcd-6030-4e30-ae68-ee2835901c8e',
              name: 'unit',
              type: 'UcpUnit | Model',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            "if (unit.uuid === '') throw new Error(`ScenarioIndex.put: ${unit.constructor.name} has no uuid — not initialized`);",
            'const shard = this.shardOf(unit.uuid);',
            'await shard.create();',
            'if (!(unit instanceof UcpUnit)) return this.putModel(unit);',
            "const stored = { ior: String(unit.ownIor), model: unit.unit, ownerIor: '' };",
            'await shard.file(`${unit.uuid}.scenario.json`).write(JSON.stringify(stored, null, 2)); // the scenario-unit JSON form: references BY REFERENCE (model-json.md Storage form)',
            'return this;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '6d5b2ab1-9bac-446d-b80b-e8e5e144c015',
          name: 'get',
          parameters: [
            new ParameterModel().init({
              uuid: 'b0aaa1b0-65e1-49bc-a910-2ce0645a5694',
              name: 'uuid',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<UcpUnit | Model>',
          body: [
            'const file = this.fileOf(uuid);',
            "if (!(await file.exists())) throw new Error(`ScenarioIndex.get: no unit '${uuid}' in the store (${file.path})`);",
            'const stored = JSON.parse(await file.read());',
            'const ior = this.ior(String(stored.ior));',
            "if (!ior.isTyped) throw new Error(`ScenarioIndex.get: the stored IOR of '${uuid}' is untyped (ior.md rule 4) — its class is never guessed`);",
            "const key = Mof.key(ior.typeId?.namespace?.path ?? '', ior.typeId?.name ?? '');",
            'const type = Mof.loadedClass(key);',
            'if (Model.isModelClass(type)) return this.modelOf(type, stored.model); // ruling D: a Model class named by the IOR (rule 9 admits it)',
            "if (!UcpUnit.isUnitClass(type)) throw new Error(`ScenarioIndex.get: '${key}' is not a loaded unit class (ior.md rule 9) — never a fallback to a declared class`);",
            'return new type().init(stored.model);',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '3e6a5b06-0ab0-412a-b681-b182cb2b7864',
          name: 'iorOf',
          parameters: [
            new ParameterModel().init({
              uuid: '615b3570-0daa-4770-b350-bf39e13d6160',
              name: 'model',
              type: 'Model',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const profile = this.profile;',
            "if (profile === undefined) throw new Error('ScenarioIndex.put: the store has no profile (rule 8)');",
            'const type = Mof.of(model.constructor).classModel;',
            'if (type === undefined) throw new Error(`ScenarioIndex.put: ${model.constructor.name} has no ClassModel attached (rule 8)`);',
            'return type.instanceIor(profile.address, model.uuid);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '44142222-c94a-4980-87de-d2c7b56d0293',
          name: 'modelOf',
          parameters: [
            new ParameterModel().init({
              uuid: '49cbc254-5709-472a-96f7-c4a483ab5b2a',
              name: 'type',
              type: 'new () => Model',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '86bd1180-1879-49a9-b052-ca7d6cff9bd7',
              name: 'stored',
              type: 'unknown',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<Model>',
          body: [
            'const { links: _links, copies: _copies, ...model } = Object(stored);',
            "for (const end of Object.keys(Reflect.get(type, 'partEnds') ?? {})) {",
            '  if (!Array.isArray(model[end])) continue;',
            '  const parts = [];',
            "  for (const text of model[end]) parts.push(await this.get(this.ior(String(text)).objectKey?.toString() ?? '')); // ruling 5: EAGER — every part IOR back into its typed instance",
            '  model[end] = parts;',
            '}',
            'return new type().init(model);',
          ],
          visibility: 'private',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '6306e4ff-7a92-4731-bc66-58a05bb9864b',
          name: 'ior',
          description: 'The ONE parse of a stored IOR text — through the registry: Ior is a component, a static import would be a cycle.',
          parameters: [
            new ParameterModel().init({
              uuid: 'f3d1f61e-f9ef-4925-af2e-bffa0bebc45e',
              name: 'text',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: '',
          body: [
            "return Reflect.get(Mof.loadedClass('Web4MDA.Ior') ?? {}, 'parse').call(Mof.loadedClass('Web4MDA.Ior'), text);",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'a6aa92b1-be3b-4d4d-b16f-7cbe8fac4dd3',
          name: 'has',
          parameters: [
            new ParameterModel().init({
              uuid: 'f30b8408-893d-43da-8c85-10c683a59a03',
              name: 'uuid',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<boolean>',
          body: [
            'return this.fileOf(uuid).exists();',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'ec891ae0-0e69-4e40-b064-66e4cd9cab8a',
          name: 'shardOf',
          description: 'The folder holding a unit: the 5 one-hex-char shards of pathOf(uuid) under this store — derived, check-before-create.',
          parameters: [
            new ParameterModel().init({
              uuid: 'fafd9216-3008-49df-bbfc-e3a4fb03e7f3',
              name: 'uuid',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'DefaultFolder',
          body: [
            "return this.descend(this, this.pathOf(uuid).split('/').slice(0, -1));",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'd1c5b41c-7712-4961-9e0d-67b2746bb254',
          name: 'putModel',
          description: "ruling D + R7b: a Model is stored AS ITSELF, linked under its unit's typePath, which its links record.",
          parameters: [
            new ParameterModel().init({
              uuid: '3e44a923-2b07-4adc-90fb-4316253fbbe7',
              name: 'unit',
              type: 'Model',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            "await this.storeModel(unit, '');",
            'return this;',
          ],
          visibility: 'private',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '76071a09-6712-4612-831b-ff73ae614373',
          name: 'storeModel',
          description: "Rule C (subscenarios by IOR, S3): a Model is stored AS UNITS — every part (its class's derived partEnds) FIRST, each its own unit with its own IOR and ownerIor = this unit's IOR; the owner keeps the parts' IOR strings in place. Returns the stored IOR.",
          parameters: [
            new ParameterModel().init({
              uuid: 'bd41a826-6744-4f60-9251-e37b693d2b74',
              name: 'unit',
              type: 'Model',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'a5434fb3-4a0a-415c-b88c-d5d4155b9529',
              name: 'ownerIor',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<string>',
          body: [
            'const ior = this.iorOf(unit);',
            'const model = { ...unit.toJSON() };',
            "for (const end of Object.keys(Reflect.get(unit.constructor, 'partEnds') ?? {})) {",
            '  const members = Reflect.get(unit, end);',
            '  if (!Array.isArray(members)) continue;',
            '  const iors = [];',
            '  for (const part of members) iors.push(await this.storeModel(part, ior)); // parts FIRST: an owner never names an IOR that is not stored',
            '  Reflect.set(model, end, iors);',
            '}',
            'await this.shardOf(unit.uuid).create();',
            'const file = this.fileOf(unit.uuid);',
            'const typePath = this.typePathOf(unit); // EVERY unit, class or part (S4 projection a) — the same derivation prune() keeps',
            'await this.typeFile(typePath).link(file.path);',
            'const links = [typePath];',
            'await file.write(JSON.stringify({ ior: ior, model: { ...model, links: links, copies: [] }, ownerIor: ownerIor }, null, 2)); // ruling D: the Model AS ITSELF; parts BY REFERENCE',
            'return ior;',
          ],
          visibility: 'private',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '6233add9-3aee-441e-9409-3f1f625ea3fa',
          name: 'typePathOf',
          description: "The type path of one stored unit (S4 projection a): asked of the unit's ScenarioUnit from its IOR + name only — never the whole model through the reader. The ONE derivation storeModel() links and prune() keeps.",
          parameters: [
            new ParameterModel().init({
              uuid: '9732bd87-41f9-4788-906a-b5eca0d15e4a',
              name: 'unit',
              type: 'Model',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return ScenarioUnit.from({ ior: this.iorOf(unit), model: { uuid: unit.uuid, name: Reflect.get(unit, 'name') ?? '' }, ownerIor: '' }).typePath;",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '0874c00b-970a-426a-8ccf-fd576976fad5',
          name: 'unitsOf',
          description: "A model and every part below it (its class's derived partEnds, recursively) — exactly the units storeModel() writes for it.",
          parameters: [
            new ParameterModel().init({
              uuid: 'c993b95b-52c2-4bda-a6ed-862a7c67629d',
              name: 'unit',
              type: 'Model',
              defaultValue: '',
            }),
          ],
          returnType: 'Model[]',
          body: [
            'const all = [unit];',
            "for (const end of Object.keys(Reflect.get(unit.constructor, 'partEnds') ?? {})) {",
            '  const members = Reflect.get(unit, end);',
            '  if (Array.isArray(members)) for (const part of members) all.push(...this.unitsOf(part));',
            '}',
            'return all;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'ae8f0688-a8df-4240-872e-f9af89dba0ca',
          name: 'prune',
          description: 'O3 (oopTester dcfee701): the store EQUALS the derivation — removes every stored unit and every type link that the given models (and their parts) do not derive. Regeneration calls it after storing; answers the removed paths, so nothing disappears unreported.',
          parameters: [
            new ParameterModel().init({
              uuid: '1697c337-e39b-4e59-905a-2f0648792b57',
              name: 'units',
              type: 'Model[]',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<string[]>',
          body: [
            'const keep = units.flatMap((u) => this.unitsOf(u));',
            'const files = new Set(keep.map((u) => this.fileOf(u.uuid).path));',
            'const links = new Set(keep.map((u) => this.typeFile(this.typePathOf(u)).path));',
            'const index = new NodeJSFolder().init({',
            '  name: this.path,',
            '});',
            'const removed = [];',
            'for (const file of await this.filesUnder(index)) if (this.isUnitFile(file) && !files.has(file.path)) removed.push((await file.remove()).path);',
            "for (const file of await this.filesUnder(this.scenarioRoot.folder('type'))) if (this.isUnitFile(file) && !links.has(file.path)) removed.push((await file.remove()).path);",
            'return removed;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '8133c3e0-dffb-4466-afb6-ce2bfbe50f73',
          name: 'filesUnder',
          description: 'Every file below a folder, depth first (a link counts as a file); none when the folder does not exist.',
          parameters: [
            new ParameterModel().init({
              uuid: 'd8a44058-634e-475c-9d72-da7f55bf5be8',
              name: 'folder',
              type: 'DefaultFolder',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<DefaultFile[]>',
          body: [
            'if (!(await folder.exists())) return [];',
            'const files = [];',
            'for (const entry of await folder.list()) {',
            '  if (entry instanceof DefaultFolder) files.push(...(await this.filesUnder(entry)));',
            '  else files.push(entry);',
            '}',
            'return files;',
          ],
          visibility: 'private',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'a13d642e-bb11-4bb4-a6f0-5e088ae7df9a',
          name: 'isUnitFile',
          description: 'Whether a file is store content — a scenario unit or a type link (*.scenario.json); anything else in the store folders (a .gitkeep) is never pruned.',
          parameters: [
            new ParameterModel().init({
              uuid: 'e1b5d1dc-f9b4-47b6-a8c4-0491c6c53e75',
              name: 'file',
              type: 'DefaultFile',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            "return file.path.endsWith('.scenario.json');",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'f994a516-0bb5-400e-9d0c-11018bca18ca',
          name: 'scenarioRoot',
          description: 'The Scenario root this store hangs in — its parent folder, where the Index and type folders are siblings (the scenario layout).',
          returnType: 'NodeJSFolder',
          body: [
            "const parent = this.path.includes('/') ? this.path.slice(0, this.path.lastIndexOf('/')) : '.';",
            'return new NodeJSFolder().init({',
            '  name: parent,',
            '});',
          ],
          visibility: 'private',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '071c9dbe-b5b9-45eb-aaa4-2b1d29318df9',
          name: 'typeFile',
          description: 'The type-folder entry of a type path, rooted where this store is rooted.',
          parameters: [
            new ParameterModel().init({
              uuid: 'f3802bab-229b-4299-8f92-37300fad6ec3',
              name: 'typePath',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'DefaultFile',
          body: [
            "const segments = typePath.split('/').slice(2); // below EAMD.ucp/Scenario/ — the root this store's parent already is",
            "const name = segments.pop() ?? '';",
            'return this.descend(this.scenarioRoot, segments).file(name);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'fea02982-82bb-481f-bfd8-fa51fc0bda07',
          name: 'descend',
          parameters: [
            new ParameterModel().init({
              uuid: '46583713-b87a-4a84-867e-c476c5137e2c',
              name: 'folder',
              type: 'DefaultFolder',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '66afb484-4ee6-4d10-8077-ffbbcbc079f8',
              name: 'segments',
              type: 'string[]',
              defaultValue: '',
            }),
          ],
          returnType: 'DefaultFolder',
          body: [
            'const [first, ...rest] = segments;',
            'return first === undefined ? folder : this.descend(folder.folder(first), rest);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '707ff550-7971-46cf-8499-ea00b1ee3b53',
          name: 'fileOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'e6443789-0f45-4faa-afc3-7312a74bca13',
              name: 'uuid',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'DefaultFile',
          body: [
            'return this.shardOf(uuid).file(`${uuid}.scenario.json`);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '9b58345a-4f79-41a3-b576-687dd7b7b5cd',
          name: 'fileKind',
          returnType: 'new () => DefaultFile',
          body: [
            'return NodeJSFile; // the store reads and writes THROUGH the file units (spec/scenario.md: never node:fs directly)',
          ],
          visibility: 'protected',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '9eb84536-ced0-46f3-9018-5622a59fb805',
          name: 'folderKind',
          returnType: 'new () => DefaultFolder',
          body: [
            'return NodeJSFolder;',
          ],
          visibility: 'protected',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '06566aed-f64f-49a1-ae7c-477196592ed2',
          name: 'remove',
          parameters: [
            new ParameterModel().init({
              uuid: '5ac43e9b-33da-4d0a-ad3a-f76cc7b65b71',
              name: 'uuid',
              type: 'string',
              defaultValue: "''",
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioIndex.remove');",
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'a2c9da27-7627-498b-98a2-c15ae5da6a76',
          name: 'list',
          returnType: 'Promise<Array<DefaultFile | DefaultFolder>>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioIndex.list');",
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '37bced70-b79d-47d0-bc95-e0bbdab77e86',
          name: 'link',
          parameters: [
            new ParameterModel().init({
              uuid: '4daa1627-cd80-4978-8446-ad2325b5ed49',
              name: 'unit',
              type: 'ScenarioUnit',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'c6e8d497-e330-49c3-b202-f515a769889d',
              name: 'path',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioIndex.link');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'e8748e7f-511e-4584-8226-4f23d7c9a9a9',
          name: 'unlink',
          parameters: [
            new ParameterModel().init({
              uuid: '1ca84e21-2327-4e12-862c-2808fbbbd4ff',
              name: 'path',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioIndex.unlink');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '0ba06ccf-e689-467c-8d00-64f4ba574c8c',
          name: 'copy',
          parameters: [
            new ParameterModel().init({
              uuid: '08a6bcdf-6ad1-4208-a912-a0bc1f863cfc',
              name: 'unit',
              type: 'ScenarioUnit',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '6cfbce62-a487-409a-9d38-9e0ca601ae60',
              name: 'target',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioIndex.copy');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '65d3acb8-3845-4200-a243-b27c06d24131',
          name: 'sync',
          parameters: [
            new ParameterModel().init({
              uuid: '8f5a75c7-2220-4f10-b5fd-0d92fb029818',
              name: 'unit',
              type: 'ScenarioUnit',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioIndex.sync');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'ff02d075-0987-42ef-8f2d-34cacc984879',
          name: 'unitFor',
          parameters: [
            new ParameterModel().init({
              uuid: '8de2d2f4-fd84-4309-8c88-1cf155584c3a',
              name: 'file',
              type: 'DefaultFile',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<ScenarioUnit>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('ScenarioIndex.unitFor');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '1da6c281-f9c1-43dc-9862-4d405613d1e1',
          name: 'extends DefaultFolder',
          kind: 'generalization',
          source: '',
          target: 'DefaultFolder',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
