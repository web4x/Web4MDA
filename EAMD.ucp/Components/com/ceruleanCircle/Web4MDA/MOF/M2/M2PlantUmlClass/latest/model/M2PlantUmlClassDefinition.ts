import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2PlantUmlClass` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2PlantUmlClassDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '56f0c3f8-cabc-44cd-bb72-4947f62fb459',
      name: 'M2PlantUmlClass',
      level: 'M2',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M2',
      component: 'com.ceruleanCircle.Web4MDA.MOF.M2.M2PlantUmlClass',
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
          name: 'ModelUnit',
          declaredBy: 'ModelUnit',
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
            "const lines = ['@startuml', `' ${c.name} — M1 class ${c.uuid}`, `${this.classHeader(c)} {`];",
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
            "const lines = ['@startuml', `' ${title} — the class graph of the MODEL (M1Catalog), generated top-down, never from source`, `title ${title}: ${nodes.length} modelled classes, ${edges.length} edges`];",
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
            "const lines = ['@startuml', `' ${title} — M0 instances created by Web4MDA, rendered from their units`, `title ${title}: ${units.length} objects, ${links.length} links`];",
            'for (const u of units) {',
            "  lines.push(`object \"${u.unit instanceof ModelUnit ? u.unit.name : ''} : ${u.constructor.name}\" as ${this.alias(units, u.uuid)} {`);",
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
            "const lines = ['@startuml', `' ${c.name} — M1 interface ${c.uuid}`, `${this.classHeader(c)} {`];",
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
            "return [`  +${end.name}: ${end.target} [${end.multiplicity}]${end.initializer === '' ? '' : ` = ${end.initializer.replace(/\\s*\\n\\s*/g, ' ')}`}`];",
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
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '3abe108a-2af4-423b-9244-7b630303aaff',
          name: 'instanceOf M3Class',
          description: 'instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2PlantUmlClass called new M3Class()) — spec/mof-self.md rule 2',
          kind: 'instanceOf',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
