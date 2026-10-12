import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M1Sample` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M1SampleDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'ede1a9d3-3625-4802-aaa1-3401385c3fd8',
      name: 'M1Sample',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M1',
      component: 'com.ceruleanCircle.Web4MDA.MOF.M1.M1Sample',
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
            "          initializer: '',",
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
            'const written = [];',
            'const pumlDir = new NodeJSFolder().init({',
            "  name: layout.packageFolder('src', 'puml').path,",
            '});',
            'await pumlDir.create();',
            'const puml = pumlDir.file(`${this.name}.puml`);',
            'await puml.writeAtomic(this.toSource());',
            'written.push(puml.path);',
            "// the M0 sample is INSTANCES, not class units: it lives at the Package's own `latest/src/sample` beside every generated target (spec 12 AC6)",
            "const base = layout.packageFolder('src').path;",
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
            "  component: '',",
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
          initializer: '',
        }),
      ],
    });
  }
}
