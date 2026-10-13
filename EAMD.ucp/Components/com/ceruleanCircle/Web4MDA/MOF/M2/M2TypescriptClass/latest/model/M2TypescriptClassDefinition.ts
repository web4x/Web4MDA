import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2TypescriptClass` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2TypescriptClassDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '734e2013-c7fa-4f22-a1d2-8d02f36be893',
      name: 'M2TypescriptClass',
      level: 'M2',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '402a7def-ea7d-4bae-8b98-fe934d0ff4ca',
          name: 'AttributeModel',
          declaredBy: 'AttributeModel',
        }),
        new ImportModel().init({
          uuid: '32c6222b-597c-46ad-8a56-645bba86142d',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: 'd4460d13-9d53-4e74-ac7f-e3a695785824',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '292d6e4e-c4dc-4cf4-b6cd-b9144df4b7d2',
          name: 'MethodModel',
          declaredBy: 'MethodModel',
        }),
        new ImportModel().init({
          uuid: 'dbaf5b50-9a95-4828-9cf3-c9a754c300d4',
          name: 'ParameterModel',
          declaredBy: 'ParameterModel',
        }),
        new ImportModel().init({
          uuid: '70d4e19d-36c7-4c35-9b77-02483ef0f61a',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: '4e0239f9-dc3c-4db3-9aca-11f2881c9899',
          name: 'M2AbstractRelationship',
          declaredBy: 'M2AbstractRelationship',
        }),
        new ImportModel().init({
          uuid: '697210c1-c25a-495f-b1cf-6b789363b8c5',
          name: 'M2ES2020Class',
          declaredBy: 'M2ES2020Class',
        }),
        new ImportModel().init({
          uuid: '760a80a3-685d-4e87-8563-a275f58e3061',
          name: 'M3Class',
          declaredBy: 'M3Class',
        }),
        new ImportModel().init({
          uuid: '7e74cdd7-4a04-4e19-96a3-58b8c9178fb6',
          name: 'M2TypescriptAttribute',
          declaredBy: 'M2TypescriptAttribute',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '0e175be5-9b85-43e1-9c97-57d2b05e493c',
          name: 'extension',
          returnType: 'string',
          body: [
            "return 'ts';",
          ],
          visibility: 'public',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '0239b39b-a497-4c4c-98c4-09ed1351ce67',
          name: 'parseDeclaration',
          parameters: [
            new ParameterModel().init({
              uuid: 'ff4dc7c1-3d01-4768-995f-5e70e99b6ad5',
              name: 'source',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'ClassModel',
          body: [
            'const m = /^export (abstract )?class (\\w+)(?:<((?:[\\w, =]|<[\\w, ]*>)+)>)?(?: extends ([\\w<>, ]+?))?(?: implements ([\\w<>, ]+))? \\{$/m.exec(source);',
            'if (m === null) {',
            '  return new ClassModel().init({',
            "    name: '',",
            "    level: '',",
            "    language: '',",
            "    namespace: '',",
            '  });',
            '}',
            "const name = m[2] ?? '';",
            'const extended = m[4] === undefined ? [] : [m[4]];',
            "const implemented = (m[5] ?? '').split(',').map((x) => x.trim()).filter((x) => x !== '');",
            'const typeArguments = Object.fromEntries(',
            '  [...extended, ...implemented]',
            '    .map((w) => /^(\\w+)<([\\w, ]+)>$/.exec(w))',
            '    .filter((b) => b !== null)',
            "    .map((b) => [b[1] ?? '', (b[2] ?? '').split(',').map((t) => t.trim())]),",
            ');',
            'return new ClassModel().init({',
            '  name,',
            "  level: '',",
            "  language: 'TypeScript',",
            "  namespace: '',",
            '  isAbstract: m[1] !== undefined,',
            "  typeParameters: (m[3] ?? '').split(',').map((t) => t.trim()).filter((t) => t !== ''),",
            '  typeArguments,',
            "  relationships: [...extended.map((w) => this.hierarchy(name, w.replace(/<.*>$/, ''), 'generalization')), ...implemented.map((w) => this.hierarchy(name, w.replace(/<.*>$/, ''), 'realization'))],",
            '});',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'd3f186f2-10ae-4d07-8b33-2c5e4a58463d',
          name: 'hierarchy',
          parameters: [
            new ParameterModel().init({
              uuid: '39d45e1b-1471-4672-bca6-5b46e73acd9b',
              name: 'source',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '0a684780-30c9-4cfd-905d-67b4d5d99145',
              name: 'target',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '1ad6aa70-7dc3-4730-87bc-323b45177bff',
              name: 'kind',
              type: "'generalization' | 'realization'",
              defaultValue: '',
            }),
          ],
          returnType: 'RelationshipModel',
          body: [
            'return new RelationshipModel().init({',
            "  name: `${source} ${kind === 'generalization' ? 'extends' : 'implements'} ${target}`,",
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
        new MethodModel().init({
          uuid: 'a2934945-84b8-4064-a644-fdddbb5b90a4',
          name: 'defaults',
          returnType: 'Init<ClassModel>',
          body: [
            'return {',
            '  ...super.defaults(),',
            "  name: 'M2TypescriptClass',",
            "  language: 'TypeScript',",
            "  namespace: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '42933dc7-6772-413b-890b-45ef526999da',
          name: 'classHeader',
          parameters: [
            new ParameterModel().init({
              uuid: 'b92d4e8f-666e-4d1f-9625-a727f6f61ffb',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "const abstract = c.isAbstract ? 'abstract ' : '';",
            "const implemented = c.interfaces.length === 0 ? '' : ` implements ${c.interfaces.join(', ')}`;",
            "const generic = c.typeParameters.length === 0 ? '' : `<${c.typeParameters.join(', ')}>`;",
            "return `export ${abstract}class ${c.name}${generic}${c.superclass === '' ? '' : ` extends ${c.superclass}`}${implemented} {`;",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'afbfdafe-980a-412e-a277-2a78e0900e54',
          name: 'importLines',
          parameters: [
            new ParameterModel().init({
              uuid: 'b53819b9-c564-4e14-9633-9d4b05c6b1fa',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "return c.imports.map((i) => (i.isTypeOnly ? this.importLine(i, c).replace(/^import \\{/, 'import type {') : this.importLine(i, c)));",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'bbe913f3-1e3f-4810-989f-5b728b534e5f',
          name: 'typeAliasLines',
          parameters: [
            new ParameterModel().init({
              uuid: '0efde2b7-1446-4e18-ad34-241ac96a75c1',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'const lines = [];',
            'for (const t of c.typeAliases) {',
            "  const generic = t.typeParameters.length === 0 ? '' : `<${t.typeParameters.join(', ')}>`;",
            "  lines.push(`export type ${t.name}${generic} = ${t.definition};`, '');",
            '}',
            'return lines;',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'ad4ee773-d4e8-43dc-9e04-eb0acba0d76d',
          name: 'renders',
          parameters: [
            new ParameterModel().init({
              uuid: '6ac76790-4010-4fce-94ea-a721170bdb15',
              name: '_m',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'return true;',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '33fb977c-162f-470d-a106-a2280fe8bfb9',
          name: 'methodLines',
          parameters: [
            new ParameterModel().init({
              uuid: '97a825a8-6019-4511-a866-84b3c2f1f6cc',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '60d8ef37-05e3-44ff-9b4a-4e1e245e99d5',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'if (!m.isAbstract) return super.methodLines(m, c);',
            'return [`  ${this.visibilityText(m)}abstract ${this.signature(m)};`];',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'f0ede899-4dbd-45e6-8352-7b318c7b37e6',
          name: 'endType',
          parameters: [
            new ParameterModel().init({
              uuid: '2eafec39-8cb3-4782-a66c-7096772e9687',
              name: 'end',
              type: 'M2AbstractRelationship',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return end.isMany ? `${end.target}[]` : `${end.target} | undefined`;',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '1adf2e07-2249-49e7-814b-2db8754a4f29',
          name: 'relationshipFieldLines',
          parameters: [
            new ParameterModel().init({
              uuid: '21af8513-82bd-4622-b2f1-e1141e8df8bc',
              name: 'end',
              type: 'M2AbstractRelationship',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "return [`  ${end.redefines === '' ? '' : 'override '}${end.name}: ${this.endType(end)} = ${end.initializer !== '' ? end.initializer : end.isMany ? '[]' : 'undefined'};`];",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '19298448-43ff-453b-a2d0-a4d8ad6154b0',
          name: 'relationshipMemberLines',
          parameters: [
            new ParameterModel().init({
              uuid: '7ef108de-f034-476b-a965-43f2d16faddb',
              name: 'end',
              type: 'M2AbstractRelationship',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '9d4aef53-1342-49af-b2c9-3db5dd26cb06',
              name: '_c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "return ['', `  abstract ${end.redefines === '' ? '' : 'override '}get ${end.name}(): ${end.isMany ? 'readonly ' : ''}${this.endType(end)};`]; // a many-end read through an accessor is a read-only VIEW (ucp.md T6)",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '3973f3d4-e4ea-4f6a-86d4-3dbadd0d5f7b',
          name: 'bodyLine',
          parameters: [
            new ParameterModel().init({
              uuid: 'd735b8ee-83d5-4140-8b2b-2cf0fcda6407',
              name: 'line',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return line;',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '982b3834-5b23-4771-a47a-c9c643a7b6ca',
          name: 'namespaceReturnType',
          returnType: 'string',
          body: [
            "return ': string';",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '0e68be5a-3113-474e-aa27-c8edf7a212ce',
          name: 'implementsReturnType',
          returnType: 'string',
          body: [
            "return ': Array<typeof Interface>';",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '21696d22-f2f0-4100-9561-70e1b8a7877e',
          name: 'overrideKeyword',
          parameters: [
            new ParameterModel().init({
              uuid: '6e28a7ca-505b-4563-b1ad-08a2ced2e873',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return c.superclass === '' ? '' : 'override ';",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'a3b6e88d-99e7-4fe7-b3d3-a02c408faedb',
          name: 'typeParametersReturnType',
          returnType: 'string',
          body: [
            "return ': string[]';",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'cf7975a6-e078-460c-b405-c617b76bbdf4',
          name: 'typeArgumentsReturnType',
          returnType: 'string',
          body: [
            "return ': Record<string, Array<abstract new () => object>>';",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '72e6658f-0fa2-41f3-a615-361113f0b5bb',
          name: 'referencesReturnType',
          returnType: 'string',
          body: [
            "return ': Record<string, (abstract new () => { init(json?: unknown): unknown }) | string>';",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '0d4f8260-ab73-4ada-b967-2a39abd86aaf',
          name: 'partsReturnType',
          returnType: 'string',
          body: [
            "return ': Record<string, string>';",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '02cacf99-4638-4e44-861c-1d690e4a9b44',
          name: 'attributeLine',
          parameters: [
            new ParameterModel().init({
              uuid: 'deca17e2-4a52-484b-9dd4-9d1d82622023',
              name: 'a',
              type: 'AttributeModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return `  ${new M2TypescriptAttribute().init(a).toSource()}`;',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '2d2b199f-36b2-43b4-8620-0d97cc89b00d',
          name: 'parameterText',
          parameters: [
            new ParameterModel().init({
              uuid: '347cfa0d-e3cc-4492-9f92-8b68666fb9cd',
              name: 'p',
              type: 'ParameterModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return `${p.isRest ? '...' : ''}${p.name}${p.isOptional ? '?' : ''}${p.type === '' ? '' : `: ${p.type}`}${p.defaultValue === '' ? '' : ` = ${p.defaultValue}`}`;",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '8f552baa-9cd0-4e60-998d-8b3159828513',
          name: 'methodTypeParametersText',
          parameters: [
            new ParameterModel().init({
              uuid: '07c27800-311b-4883-a7d0-4747408a8cbe',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return m.typeParameters.length === 0 ? '' : `<${m.typeParameters.join(', ')}>`;",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '2dfcd9e4-9691-416d-8580-24550fd0a1fd',
          name: 'returnTypeText',
          parameters: [
            new ParameterModel().init({
              uuid: 'd9132199-1a65-4761-a641-3a49fb857d4e',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return m.returnType === '' ? '' : `: ${m.returnType}`;",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '7e8e7ec1-ade1-48b1-8bb5-da70b5b2b00d',
          name: 'visibilityText',
          parameters: [
            new ParameterModel().init({
              uuid: 'aa976e9b-aafa-41fd-9bac-0b60cf9eba95',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return m.visibility === 'public' ? '' : `${m.visibility} `;",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '493e583c-d8e2-42b2-b758-ff5b25000309',
          name: 'overrideText',
          parameters: [
            new ParameterModel().init({
              uuid: '16cfa323-165f-42fc-9a78-0dc7ba81255a',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return m.isOverride ? 'override ' : '';",
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'f04f053e-d1ec-497f-ae77-d9c69530d1dc',
          name: 'extends M2ES2020Class',
          kind: 'generalization',
          source: '',
          target: 'M2ES2020Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '0cea36a4-0814-4d54-b966-8803fde44253',
          name: 'instanceOf M3Class',
          description: 'instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2TypescriptClass called new M3Class()) — spec/mof-self.md rule 2',
          kind: 'instanceOf',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'c1f56f8f-f6da-495d-b634-a9df247ae10c',
          name: 'uses AttributeModel',
          kind: 'dependency',
          source: '',
          target: 'AttributeModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'ce2f9ccd-d177-4634-88a1-373cfdf4aab1',
          name: 'uses ClassModel',
          kind: 'dependency',
          source: '',
          target: 'ClassModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'f6ba37a4-badc-45c2-984b-2d03c5f44544',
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
          uuid: '98e2d0b8-52bd-4ab2-a5b4-24bbe5797eff',
          name: 'uses MethodModel',
          kind: 'dependency',
          source: '',
          target: 'MethodModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '45a6506e-f8e1-4dc2-8d86-2a86c2976290',
          name: 'uses ParameterModel',
          kind: 'dependency',
          source: '',
          target: 'ParameterModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'a749d274-6292-4995-84d7-eb1217511507',
          name: 'uses RelationshipModel',
          kind: 'dependency',
          source: '',
          target: 'RelationshipModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '1555881e-c0b7-4b93-a77d-2033325f4c4d',
          name: 'uses M2AbstractRelationship',
          kind: 'dependency',
          source: '',
          target: 'M2AbstractRelationship',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'b00de85a-b4f9-48e3-91c3-9c6a3d3228dc',
          name: 'uses M2ES2020Class',
          kind: 'dependency',
          source: '',
          target: 'M2ES2020Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '7fe137d4-da02-49a5-b7c8-c1e1904e7ede',
          name: 'uses M3Class',
          kind: 'dependency',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '0106fbf5-04f8-4fa8-8a7e-51f043352e52',
          name: 'uses M2TypescriptAttribute',
          kind: 'dependency',
          source: '',
          target: 'M2TypescriptAttribute',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
