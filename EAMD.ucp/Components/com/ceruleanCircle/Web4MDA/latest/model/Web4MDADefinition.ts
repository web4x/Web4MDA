import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../src/ts/EAM/layer3/AttributeModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `Web4MDA` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class Web4MDADefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '19420b3c-b5c5-46ea-b5e6-2d05dbd2d7e0',
      name: 'Web4MDA',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle',
      isEntry: true,
      typeArguments: { UcpComponent: ['Web4MDAModel'] },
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
          returnType: 'Promise<string[]>',
          body: [
            'const shell = this.shell();',
            'if (shell === undefined) return [];',
            'for (const step of this.steps) {',
            '  const status = await shell.run(`node --import tsx ${step}`);',
            '  if (status !== 0) throw new Error(`Web4MDA.generate: ${step} exited ${status}`);',
            '}',
            'return this.targets; // every step exited 0: the step list IS the proof — nothing reads the output back (spec 12 AC6)',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '928b2965-d448-4660-bd9a-0a5709dee2ca',
          name: 'steps',
          returnType: 'string[]',
          body: [
            'return [',
            "  'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts',",
            "  'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2OoshClass/latest/src/ts/EAM/layer2/M2OoshClass.ts',",
            "  'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.ts',",
            "  'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1ComponentView/latest/src/ts/EAM/layer2/M1ComponentView.ts',",
            "  'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Sample/latest/src/ts/EAM/layer2/M1Sample.ts'",
            '];',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '7557fe33-103b-4bed-ab07-03dcb8ee2f5f',
          name: 'targets',
          returnType: 'string[]',
          body: [
            "return ['EAMD.ucp/Components'];",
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
            'if (this.isNode && !(await this.plantUml())) return false;',
            'const written = await this.generate();',
            'console.log(this.describe());',
            'console.log(`${written.length} generated targets`);',
            'return written.length === this.targets.length;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '57cff4b0-5e0b-4c62-baf6-83f3f13db954',
          name: 'plantUml',
          returnType: 'Promise<boolean>',
          body: [
            'const server = new PlantUmlServer().init();',
            'try {',
            '  console.log(`PlantUML server: ${await server.ensure()} at ${server.url}`);',
            '  return true;',
            '} catch (error) {',
            '  console.error(error instanceof Error ? error.message : String(error));',
            '  const node = globalThis.process;',
            '  if (node !== undefined) node.exitCode = 1;',
            '  return false;',
            '}',
          ],
          visibility: 'private',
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
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '3bd5d191-ebe4-4639-bf77-a5122657cf07',
          name: 'uses DefaultFile',
          kind: 'dependency',
          source: '',
          target: 'DefaultFile',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '8f5d12f4-0342-4c1e-b292-b93f50abb9ae',
          name: 'uses DefaultFolder',
          kind: 'dependency',
          source: '',
          target: 'DefaultFolder',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'be1af395-7645-46fc-9b3f-ff1456cdda7a',
          name: 'uses NodeShell',
          kind: 'dependency',
          source: '',
          target: 'NodeShell',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'c51d157f-1ef5-4717-a1ca-14f9654fbd44',
          name: 'uses NpmPackage',
          kind: 'dependency',
          source: '',
          target: 'NpmPackage',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '4f85ff60-7e0f-4e58-82b8-016aa0a6bef2',
          name: 'uses PlantUmlServer',
          kind: 'dependency',
          source: '',
          target: 'PlantUmlServer',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '8f621396-aa1c-434f-b9bb-c2608385c147',
          name: 'uses UcpComponent',
          kind: 'dependency',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '216d463e-b811-4b4a-9de1-31058935a194',
          name: 'uses Web4MDAModel',
          kind: 'dependency',
          source: '',
          target: 'Web4MDAModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
