import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `NpmPackage` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class NpmPackageDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'ed3f1811-a247-4ef9-b2fc-745a6cadd865',
      name: 'NpmPackage',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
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
            "if (missing.length > 0) throw new Error(`NpmPackage.write: REFUSED — the render is missing seed field(s) ${missing.join(', ')}; package.json left unchanged`);",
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
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '19a6bbe6-6b70-4129-a77e-ee9266764639',
          name: 'uses NodeShell',
          kind: 'dependency',
          source: '',
          target: 'NodeShell',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '1aeb8b9e-cd4a-4532-85bc-262c3de28c4f',
          name: 'uses NodeJSFolder',
          kind: 'dependency',
          source: '',
          target: 'NodeJSFolder',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '39601300-d253-4e5e-afc6-5c79045d6713',
          name: 'uses NpmDependency',
          kind: 'dependency',
          source: '',
          target: 'NpmDependency',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '7eaa01d2-5906-4cac-aec0-2035cc30666c',
          name: 'uses NpmPackageModel',
          kind: 'dependency',
          source: '',
          target: 'NpmPackageModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'fd509657-1ea1-4883-a906-092863b9083c',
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
