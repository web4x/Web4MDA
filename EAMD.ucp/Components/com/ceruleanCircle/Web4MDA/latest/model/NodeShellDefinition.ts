import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `NodeShell` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class NodeShellDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '0b3675b6-8e73-4924-b446-9ec4bafdf6a1',
      name: 'NodeShell',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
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
            "throw new Error(`NodeShell: no ${marker} found in any ancestor of ${import.meta.url} — searched ${searched.join(', ')}`);",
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
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '9a80a58a-2e0d-4318-9491-d8b778ff8845',
          name: 'uses NodeShellModel',
          kind: 'dependency',
          source: '',
          target: 'NodeShellModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'b781f831-bd4e-45d1-9bf2-60f38112b579',
          name: 'uses NodeJSFile',
          kind: 'dependency',
          source: '',
          target: 'NodeJSFile',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '0806594c-8190-4e0b-8f1e-789a63bb4e6a',
          name: 'uses UcpUnit',
          kind: 'dependency',
          source: '',
          target: 'UcpUnit',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
