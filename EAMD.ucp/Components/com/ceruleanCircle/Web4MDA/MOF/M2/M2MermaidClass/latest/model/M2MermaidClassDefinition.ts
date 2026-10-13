import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2MermaidClass` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2MermaidClassDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '23aeee45-847c-4522-900f-71fee390ac1c',
      name: 'M2MermaidClass',
      level: 'M2',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M2',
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
            "const lines = ['classDiagram', `  %% ${c.name} — M1 class ${c.uuid}`, `  class ${c.name}${c.typeParameters.length === 0 ? '' : `~${c.typeParameters.map((t) => t.split(' ')[0] ?? t).join(', ')}~`} {`];",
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
            "const lines = ['classDiagram', `  %% ${c.name} — M1 interface ${c.uuid}`, `  class ${c.name}${c.typeParameters.length === 0 ? '' : `~${c.typeParameters.map((t) => t.split(' ')[0] ?? t).join(', ')}~`} {`, '    <<interface>>'];",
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
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '5aac49a0-45ab-450d-bf92-4f676d4691cb',
          name: 'instanceOf M3Class',
          description: 'instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2MermaidClass called new M3Class()) — spec/mof-self.md rule 2',
          kind: 'instanceOf',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '6984e45f-f1c9-422b-8b26-27950943bf8a',
          name: 'uses AttributeModel',
          kind: 'dependency',
          source: '',
          target: 'AttributeModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'c0abe049-bad8-4738-aaef-180d81fc5d9b',
          name: 'uses ClassModel',
          kind: 'dependency',
          source: '',
          target: 'ClassModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '378d3c23-b22e-4137-b93e-22fb70a0e9ad',
          name: 'uses Init',
          kind: 'dependency',
          source: '',
          target: 'Init',
          multiplicity: '1',
          redefines: '',
          initializer: '',
          isTypeOnly: true,
        }),
        new RelationshipModel().init({
          uuid: '46ca9b41-f76a-4e6e-a664-406c0b5b18a4',
          name: 'uses MethodModel',
          kind: 'dependency',
          source: '',
          target: 'MethodModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '76dd3f63-3679-4a8a-858e-4a7c60d773e3',
          name: 'uses M2AbstractRelationship',
          kind: 'dependency',
          source: '',
          target: 'M2AbstractRelationship',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '5de8145b-0a10-4534-a313-9555071443f9',
          name: 'uses M2ES2020Class',
          kind: 'dependency',
          source: '',
          target: 'M2ES2020Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'ed9c226f-6e93-44d2-bc26-2c32bc7ad3ae',
          name: 'uses M3Class',
          kind: 'dependency',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '7cf7791d-a417-4728-9137-395d0b91b9f9',
          name: 'uses M2MermaidAttribute',
          kind: 'dependency',
          source: '',
          target: 'M2MermaidAttribute',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
