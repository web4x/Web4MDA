import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M1Graph` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M1GraphDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'b09ecd95-6aa6-4df8-ba40-63e70cea6f1a',
      name: 'M1Graph',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M1',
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
            "const mof = placed.namespace.split('.').slice(0, -1).join('.'); // the MOF namespace DERIVED: the placed MOF unit's level namespace minus its level (P2a, no literal)",
            'this.nodes = [...this.nodes.filter((n) => n.namespace === mof || n.namespace.startsWith(`${mof}.`)), placed].sort((a, b) => a.name.localeCompare(b.name));',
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
              name: 'home',
              type: '',
              defaultValue: "''",
            }),
          ],
          returnType: 'Promise<string[]>',
          body: [
            'await M1Catalog.load();',
            'const catalog = new M1Catalog().init();',
            'await M1Layout.load(catalog);',
            'const layout = catalog.homeLayout(home);',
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
            '  .focus(new M1Catalog().init().packageModel().name); // the package, by its NAME asked of the catalog (AC9: never typed)',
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
            'void M1Catalog.load()',
            '  .then(() => new M1Graph().init().fromModel().generate())',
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
            "  initializer: '',",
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
          initializer: '',
        }),
      ],
    });
  }
}
