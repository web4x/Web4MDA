import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2ES2020Class` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2ES2020ClassDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'bcfb1c93-fe8e-496a-a9ba-602554d1f936',
      name: 'M2ES2020Class',
      level: 'M2',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M2',
      isEntry: true,
      typeArguments: { UcpComponent: ['ClassModel'] },
      imports: [
        new ImportModel().init({
          uuid: '6c2c3f3a-2b37-4fd9-9fd3-6f2830f7890c',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: 'ed286c3b-cc52-44dd-a825-eac10400dfc9',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'db2824f6-474b-444d-9a27-2589dcc178e7',
          name: 'AttributeModel',
          declaredBy: 'AttributeModel',
        }),
        new ImportModel().init({
          uuid: 'be4a8bd5-8dd4-486e-957e-49d071fed920',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: 'eaa2e69f-455d-4fe5-87b0-23764bca0379',
          name: 'ImportModel',
          declaredBy: 'ImportModel',
        }),
        new ImportModel().init({
          uuid: '84e3141e-7fa4-44ac-84b6-f90f418e57fa',
          name: 'M1Catalog',
          declaredBy: 'M1Catalog',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '9eb0b53b-9f27-4f86-8a0f-20bfded18628',
          name: 'M1Layout',
          declaredBy: 'M1Layout',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '2a426a62-d235-47ab-aa2a-9eb88c8fcfc6',
          name: 'M1Class',
          declaredBy: 'M1Class',
        }),
        new ImportModel().init({
          uuid: 'd01d5251-39c6-4ef9-abd0-4feae6eda6a2',
          name: 'Mof',
          declaredBy: 'Mof',
        }),
        new ImportModel().init({
          uuid: 'f9de46fe-d12e-479b-8202-a986babf8be3',
          name: 'MethodModel',
          declaredBy: 'MethodModel',
        }),
        new ImportModel().init({
          uuid: 'cc1dbebe-7d02-4256-a587-8666870b4eb3',
          name: 'ParameterModel',
          declaredBy: 'ParameterModel',
        }),
        new ImportModel().init({
          uuid: '3dc231dc-9f7b-422a-b225-e317de1bbeef',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: '6395632f-936b-4a50-8157-9a860a0385b6',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
        new ImportModel().init({
          uuid: 'a0059a28-2145-4506-a155-c749d2733d72',
          name: 'M3Class',
          declaredBy: 'M3Class',
        }),
        new ImportModel().init({
          uuid: 'dcff3321-5379-42a4-a7a4-89d46cd3549e',
          name: 'M2AbstractCollection',
          declaredBy: 'M2AbstractCollection',
        }),
        new ImportModel().init({
          uuid: '81d5fb1e-2dae-49ac-89a1-ec7a5966204c',
          name: 'M2AbstractRelationship',
          declaredBy: 'M2AbstractRelationship',
        }),
        new ImportModel().init({
          uuid: 'b034e922-fe1f-4d64-8979-5333d828cba9',
          name: 'M2ES2020Attribute',
          declaredBy: 'M2ES2020Attribute',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '6cecf27c-585c-4467-8966-5ca19e692352',
          name: 'layout',
          type: 'M1Layout | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
        new AttributeModel().init({
          uuid: '935abf46-c3cb-4270-8445-e90c6105f97a',
          name: 'catalog',
          type: 'M1Catalog | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
        new AttributeModel().init({
          uuid: 'ffbb7faf-cafb-4e80-8457-c384c20f52e5',
          name: 'reflectedOwners',
          type: 'Record<string, string> | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
        new AttributeModel().init({
          uuid: 'a88e4da4-de27-44d6-af2b-18d6267a7650',
          name: 'referenceEnds',
          type: 'Map<string, Record<string, string>> | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
        new AttributeModel().init({
          uuid: 'ff507c66-1a3f-4613-b3a0-eec778c31c8c',
          name: 'referenceHeirs',
          type: 'Set<string> | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
        new AttributeModel().init({
          uuid: 'e1cf0239-2876-4af3-8ef1-3437ba38cd2a',
          name: 'partEnds',
          type: 'Map<string, Record<string, string>> | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
        new AttributeModel().init({
          uuid: '4c62f436-b17e-4c8e-bf89-80375bd12f24',
          name: 'partHeirs',
          type: 'Set<string> | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'af4b602b-4fb6-4fb2-b1d4-5a0142677310',
          name: 'language',
          returnType: 'string',
          body: [
            "return this.model.language ?? '';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'cd65f57b-0588-4233-969e-8c8fbf0185ad',
          name: 'extension',
          returnType: 'string',
          body: [
            "return 'js';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '944b97ea-a394-4646-9dde-ddf40142eedb',
          name: 'extensionOf',
          parameters: [
            new ParameterModel().init({
              uuid: '62315c45-8da1-4b21-9500-4a64789f4054',
              name: '_c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return this.extension;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'bd95a4fb-9658-4033-b66e-af791babf400',
          name: 'directory',
          returnType: 'string',
          body: [
            'return this.extension;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '65e7cc97-cf36-4635-af16-9cae62ed0ddc',
          name: 'within',
          parameters: [
            new ParameterModel().init({
              uuid: '04e84f87-86e0-4e1f-92e7-68570f42c949',
              name: 'layout',
              type: 'M1Layout',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'this.layout = layout;',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'ff3a7b9e-7427-4261-b398-fd8935e4a7f0',
          name: 'resolving',
          parameters: [
            new ParameterModel().init({
              uuid: '0edb931c-f968-4651-abcb-5d076cbf2500',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'this.catalog = catalog;',
            'this.referenceEnds = undefined;',
            'this.referenceHeirs = undefined;',
            'this.partEnds = undefined;',
            'this.partHeirs = undefined;',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'e6af22c1-be9e-440f-86a1-dcf94f3b3cea',
          name: 'importFileOf',
          parameters: [
            new ParameterModel().init({
              uuid: '36877e98-da58-4754-9b45-0959ecbdbddb',
              name: 'i',
              type: 'ImportModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return `${i.declaredBy}.js`;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '6b465392-910e-4ba4-ad47-f0dde6517fb1',
          name: 'specifier',
          parameters: [
            new ParameterModel().init({
              uuid: 'e1e7a377-f683-4f47-9e43-b5be6a26b456',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '9394230c-b1d8-406f-8e18-ad14faadfc9c',
              name: 'i',
              type: 'ImportModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const file = this.importFileOf(i);',
            'return this.layout === undefined ? `./${file}` : this.layout.specifier(c.name, i.declaredBy, this.directory, file);',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'f59e229a-9d7e-4acc-8632-1266e353141f',
          name: 'rendersDefaultChains',
          returnType: 'boolean',
          body: [
            'return false;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '0181c35e-e862-4da7-adda-fb08d93572fb',
          name: 'rendersReferenceEnds',
          returnType: 'boolean',
          body: [
            'return true;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '53b166f4-f87e-4154-90c2-f564bd0932df',
          name: 'create',
          parameters: [
            new ParameterModel().init({
              uuid: '5468665d-ac8c-453e-af51-17a21a3890fa',
              name: 'classModel',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'M1Class',
          body: [
            'const chained = classModel.attributes.filter((a) => a.fallbacks.length > 0).map((a) => a.name);',
            "if (!this.rendersDefaultChains && chained.length > 0) throw new Error(`${this.directory}: ${classModel.name} has attributes with a default chain (${chained.join(', ')}) this language cannot render - refused, never dropped (I6.2)`);",
            "const named = this.ends(classModel).filter((r) => r.kind === 'contains').map((r) => r.name);",
            "if (this.rendersReferenceEnds && this.catalog === undefined && !classModel.isInterface && !classModel.isAbstract && named.length > 0) throw new Error(`${this.directory}: ${classModel.name} has reference ends (${named.join(', ')}) and was not given the catalog - its static get referenceEnds() is resolved by the catalog at generation time; refused, never silently omitted (spec/model-json.md AC12)`);",
            'const derived = this.rendersReferenceEnds ? Object.values(this.endsOf(classModel.name)).filter((n) => /^[A-Za-z_]\\w*$/.test(n) && !classModel.imports.some((i) => i.name === n)) : [];',
            'const m1 = new ClassModel().init({',
            '  ...classModel.toJSON(),',
            '  imports: [',
            '    ...classModel.imports,',
            '    ...derived.map((n) =>',
            '      new ImportModel().init({',
            '        name: n,',
            '        declaredBy: n,',
            '      }),',
            '    ),',
            '  ],',
            "  level: 'M1',",
            '  language: this.language,',
            '});',
            'return new M1Class().init(m1, this);',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '35ee779c-0a44-4cf6-89cb-bd91eefba984',
          name: 'createExisting',
          parameters: [
            new ParameterModel().init({
              uuid: '424e0fb3-863b-44ed-a477-e39afbf06525',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }),
          ],
          returnType: 'M1Class[]',
          body: [
            'this.resolving(catalog);',
            'return catalog.classes().map((c) => this.create(c));',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '5cc323bf-5d07-48cd-8bf0-fdcda8782702',
          name: 'derived',
          parameters: [
            new ParameterModel().init({
              uuid: '16b55ec0-3ed5-4173-aaeb-cff915c2514b',
              name: '_m1',
              type: 'M1Class',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '67db0fde-7502-4d5e-83b8-32cf33025413',
              name: '_layout',
              type: 'M1Layout',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<string[]>',
          body: [
            'return [];',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '5e28a8cc-e845-48fe-a0f1-895a2a0128b5',
          name: 'sourceOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'b43796e4-5e5b-4f7b-aaf0-01f395bcb8dd',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const lines = this.importLines(c);',
            "if (lines.length > 0) lines.push('');",
            'lines.push(...this.typeAliasLines(c));',
            'lines.push(this.classHeader(c));',
            'for (const a of c.attributes) lines.push(this.attributeLine(a));',
            'if (!c.isInterface) for (const r of this.fieldEnds(c)) lines.push(...this.relationshipFieldLines(this.end(r)));',
            'lines.push(...this.constructorLines(c));',
            'if (c.isInterface) for (const r of this.fieldEnds(c)) lines.push(...this.relationshipMemberLines(this.end(r), c));',
            'for (const m of c.methods.filter((m) => this.renders(m))) {',
            "  lines.push('');",
            '  lines.push(...this.methodLines(m, c));',
            '}',
            "lines.push('}');",
            'if (c.isEntry) {',
            "  lines.push('');",
            '  lines.push(`${c.name}.start();`);',
            '}',
            "return lines.join('\\n') + '\\n';",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '90542aa1-2c8b-4467-8b85-83bf609cd6da',
          name: 'defaults',
          returnType: 'Init<ClassModel>',
          body: [
            'return {',
            "  name: 'M2ES2020Class',",
            "  level: 'M2',",
            "  language: 'ES2020',",
            "  namespace: '',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '7adf338f-4cd9-43a7-91eb-33e24af54015',
          name: 'importLines',
          parameters: [
            new ParameterModel().init({
              uuid: '0e12d725-47a7-4962-a5d7-d4acb893c76c',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'return c.imports.filter((i) => !i.isTypeOnly).map((i) => this.importLine(i, c));',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'b956d980-0c37-4080-aada-14858de1dfcd',
          name: 'importLine',
          parameters: [
            new ParameterModel().init({
              uuid: '62a0d5b8-120d-4367-b942-da6de05e7bc2',
              name: 'i',
              type: 'ImportModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '7f245260-920e-4e2b-bf5d-f09866cdb624',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return `import { ${i.name} } from '${this.specifier(c, i)}';`;",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'e1f6facb-3ca3-420c-9f77-7ae8b4f00600',
          name: 'ends',
          parameters: [
            new ParameterModel().init({
              uuid: 'f5ad8d02-a161-4c56-8ee4-474b78f14f31',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'RelationshipModel[]',
          body: [
            "return c.relationships.filter((r) => (r.kind === 'contains' || r.kind === 'containedBy') && r.name !== '');",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'd990d843-c0e6-4313-a0f7-37a1e1c4d56d',
          name: 'fieldEnds',
          parameters: [
            new ParameterModel().init({
              uuid: '562c9fdf-addf-438c-a7dd-5827b4fe0502',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'RelationshipModel[]',
          body: [
            'return this.ends(c).filter((r) => !c.methods.some((m) => m.name === r.name));',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '304055df-7811-47fa-92ae-145ccdfcac05',
          name: 'end',
          parameters: [
            new ParameterModel().init({
              uuid: '1e756929-a13c-4c8b-aff9-bf2289f8c1ba',
              name: 'r',
              type: 'RelationshipModel',
              defaultValue: '',
            }),
          ],
          returnType: 'M2AbstractRelationship',
          body: [
            "return r.multiplicity.endsWith('n') ? new M2AbstractCollection().init(r) : new M2AbstractRelationship().init(r);",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '2728deb5-71e9-4844-9369-daa118a7d942',
          name: 'relationshipFieldLines',
          parameters: [
            new ParameterModel().init({
              uuid: '8b56643e-aac0-4cfb-9bcd-ce67bb3157fd',
              name: 'end',
              type: 'M2AbstractRelationship',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "return [`  ${end.name} = ${end.initializer !== '' ? end.initializer : end.isMany ? '[]' : 'undefined'};`];",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '227c6c8d-01f6-49f7-b20c-a7771da7bcea',
          name: 'relationshipMemberLines',
          parameters: [
            new ParameterModel().init({
              uuid: 'd3d0582e-9000-4678-aaca-b27cf5926eac',
              name: '_end',
              type: 'M2AbstractRelationship',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'a05ec257-b8ea-4dc7-9dd3-ba21ac8b425d',
              name: '_c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'return [];',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '6547ecbb-bf5c-4fde-8760-bb1995cd7db2',
          name: 'typeAliasLines',
          parameters: [
            new ParameterModel().init({
              uuid: '2368f193-f21b-4362-a9cb-a159b98fb8b4',
              name: '_c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'return [];',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'bf7d953a-8697-4638-87a7-fb058b7f2fd8',
          name: 'renders',
          parameters: [
            new ParameterModel().init({
              uuid: 'a9d8db15-e77d-42c9-945a-c38d5cd5608b',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'return !m.isAbstract;',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'f36f2721-7612-4430-9c40-127b3c83f5e2',
          name: 'implementsLines',
          parameters: [
            new ParameterModel().init({
              uuid: '7b0c4f54-6f49-4f20-819a-4dc32758fbbb',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'if (c.interfaces.length === 0) return [];',
            "const own = c.interfaces.map((i) => this.bare(i)).join(', ');",
            "return ['', `  static ${this.overrideKeyword(c)}get implements()${this.implementsReturnType()} {`, `    return [${own}];`, '  }'];",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'd56de205-7306-46e7-a48a-f46785fa0146',
          name: 'namespaceLines',
          parameters: [
            new ParameterModel().init({
              uuid: '15676535-8c97-4090-9a16-2897085d4f15',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "return ['', `  static ${this.overrideKeyword(c)}get namespace()${this.namespaceReturnType()} {`, `    return '${c.namespace}';`, '  }'];",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '64cb9c69-e6b7-4ac1-a9a7-453708c2b06c',
          name: 'componentLines',
          parameters: [
            new ParameterModel().init({
              uuid: '43b476e9-21e2-4ebd-9e17-27ec2d085e47',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "const component = this.owners()[c.name] ?? '';",
            "if (component === '') return [];",
            "return ['', `  static ${this.overrideKeyword(c)}get component()${this.namespaceReturnType()} {`, `    return '${component}';`, '  }'];",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '3cf8524b-4927-4d6e-a868-e7cc76beba4c',
          name: 'owners',
          description: "The derived owner keys (oopPO P5 ruling A — a class's component is part of its MOF reflection of itself): the handed catalog's, else the ONE M1Catalog reached through the Mof registry (memoised); none loaded, or its sources not loaded, REFUSES BY NAME — never rendered without the line.",
          returnType: 'Record<string, string>',
          body: [
            'if (this.catalog !== undefined) return this.catalog.owners();',
            'if (this.reflectedOwners !== undefined) return this.reflectedOwners;',
            "const catalog = Mof.loadedClassNamed('M1Catalog');",
            "if (catalog === undefined) throw new Error(`${this.directory}: no M1Catalog is loaded — every class's static get component() is its MOF reflection, DERIVED by the catalog (oopPO P5 ruling A); refused, never rendered without the line`);",
            "const derived = Reflect.get(catalog, 'derivedOwners');",
            'try {',
            '  const owners = Object(derived.call(catalog));',
            '  this.reflectedOwners = owners;',
            '  return owners;',
            '} catch (e) {',
            '  throw new Error(`${this.directory}: the loaded M1Catalog answers no owner keys (${String(e)}) — static get component() is DERIVED by the catalog (oopPO P5 ruling A); refused, never rendered without the line`);',
            '}',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'e9fcc7cd-7255-4df3-bc4a-24c44a20b96e',
          name: 'namespaceReturnType',
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'a92845d7-ca5e-4539-97be-24c0243b6920',
          name: 'overrideKeyword',
          parameters: [
            new ParameterModel().init({
              uuid: '9ef53f94-e766-4262-a26f-0edee528fe49',
              name: '_c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '07db8fd3-abc0-461d-b8cd-d932c8dce9d8',
          name: 'implementsReturnType',
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '77ff267c-4ab6-484e-9879-eb84b8e49e0b',
          name: 'classHeader',
          parameters: [
            new ParameterModel().init({
              uuid: '28276a14-c932-4e6a-8e99-66ed63cfb8aa',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return `export class ${c.name}${c.superclass === '' ? '' : ` extends ${this.bare(c.superclass)}`} {`;",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '8ce923ea-07a4-4339-95ba-b4b92ba9f825',
          name: 'bare',
          parameters: [
            new ParameterModel().init({
              uuid: 'c3c97199-d4d9-46a7-b449-d8acdafe61bb',
              name: 'type',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return type.replace(/<.*>$/, '');",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '6d882eff-4f6e-42b2-98e9-8354cdbdaa1a',
          name: 'templateLines',
          parameters: [
            new ParameterModel().init({
              uuid: '1912f735-32f7-4ca3-8ed5-ece679352a17',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'const lines = [];',
            "if (c.typeParameters.length > 0 && !c.methods.some((m) => m.name === 'typeParameters')) {",
            '  // a class that declares its OWN typeParameters getter (an override the superclass spelling cannot reveal) is not synthesized',
            "  const bare = c.typeParameters.map((t) => t.split(' ')[0] ?? t); // `M extends Model = Model` → `M`",
            "  const genericSuper = c.superclass.includes('<'); // only a generic superclass declares typeParameters already",
            "  lines.push('', `  static ${genericSuper ? this.overrideKeyword(c) : ''}get typeParameters()${this.typeParametersReturnType()} {`, `    return [${bare.map((t) => `'${t}'`).join(', ')}];`, '  }');",
            '}',
            "const names = c.typeParameters.map((t) => t.split(' ')[0] ?? t);",
            'const bindings = Object.entries(c.typeArguments).filter(([, args]) => !args.every((a) => names.includes(a))); // a FORWARD (`extends UcpUnit<M>`) is not a value binding',
            'if (bindings.length > 0) {',
            "  const record = bindings.map(([template, args]) => `${template}: [${args.join(', ')}]`).join(', ');",
            "  lines.push('', `  static ${this.overrideKeyword(c)}get typeArguments()${this.typeArgumentsReturnType()} {`, `    return { ${record} };`, '  }');",
            '}',
            'return lines;',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '317d0e4c-86bc-4c5f-800b-dd81157d00f5',
          name: 'typeParametersReturnType',
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'd4c9b4d0-8a61-4612-b42a-d61b2b355f11',
          name: 'typeArgumentsReturnType',
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '7366ce0a-4abc-47ed-b2b4-bd870ffdd734',
          name: 'referencesLines',
          parameters: [
            new ParameterModel().init({
              uuid: '3ef2da04-cc9a-4e6b-a785-9d8e80aaf3f5',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'const ends = Object.entries(this.endsOf(c.name));',
            'if (ends.length === 0) return [];',
            "const record = ends.map(([end, to]) => `${end}: ${/^[A-Za-z_]\\w*$/.test(to) ? to : `'${to}'`}`).join(', ');",
            "return ['', `  static ${this.inheritsReferences(c.name) ? this.overrideKeyword(c) : ''}get referenceEnds()${this.referencesReturnType()} {`, `    return { ${record} };`, '  }'];",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'b0cd2008-47f9-49bb-a71d-c73e2719e0eb',
          name: 'referencesReturnType',
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '3d2fd09e-9fc7-4743-8ced-ae2e79cad516',
          name: 'endsOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'e16770d9-c5cd-4483-b240-2e940ee671d0',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Record<string, string>',
          body: [
            'if (this.referenceEnds === undefined) this.referenceEnds = this.catalog === undefined ? new Map() : this.catalog.referenceEnds();',
            'return this.referenceEnds.get(name) ?? {};',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '0c19368b-55e5-4a9d-915c-8206ff08c3de',
          name: 'inheritsReferences',
          parameters: [
            new ParameterModel().init({
              uuid: 'db62a490-349a-4836-bd75-9bdb27c340df',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'if (this.referenceHeirs === undefined) this.referenceHeirs = this.catalog === undefined ? new Set() : this.catalog.referenceHeirs();',
            'return this.referenceHeirs.has(name);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '12e18dff-bcb0-4388-b60f-25b93a7f3531',
          name: 'partsLines',
          parameters: [
            new ParameterModel().init({
              uuid: '604ebab3-e19c-4d61-b1ee-5d7b85275680',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'const parts = Object.entries(this.partsOf(c.name));',
            'if (parts.length === 0) return [];',
            "const record = parts.map(([end, part]) => `${end}: '${part}'`).join(', ');",
            "return ['', `  static ${this.inheritsParts(c.name) ? this.overrideKeyword(c) : ''}get partEnds()${this.partsReturnType()} {`, `    return { ${record} };`, '  }'];",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'f90343eb-f856-4b36-b94f-859afaaa3818',
          name: 'partsReturnType',
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '3f34cf59-e40b-45be-96f9-4c1c41ff282a',
          name: 'partsOf',
          parameters: [
            new ParameterModel().init({
              uuid: '6fa27129-878d-44f4-87d0-f177582be475',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Record<string, string>',
          body: [
            'if (this.partEnds === undefined) this.partEnds = this.catalog === undefined ? new Map() : this.catalog.partEnds();',
            'return this.partEnds.get(name) ?? {};',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '91300afb-7620-481a-bc03-8c7280d76a5c',
          name: 'inheritsParts',
          parameters: [
            new ParameterModel().init({
              uuid: '79f40073-d147-401b-8ee4-23109f536c66',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'if (this.partHeirs === undefined) this.partHeirs = this.catalog === undefined ? new Set() : this.catalog.partHeirs();',
            'return this.partHeirs.has(name);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '8b68c6f3-d001-4970-85cb-787edbf6b4e6',
          name: 'attributeLine',
          parameters: [
            new ParameterModel().init({
              uuid: '58c26f34-0853-48a1-a5e1-ed29eb77d05f',
              name: 'a',
              type: 'AttributeModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return `  ${new M2ES2020Attribute().init(a).toSource()}`;',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '68b72823-2817-40b6-847e-682e0ed4435e',
          name: 'constructorLines',
          parameters: [
            new ParameterModel().init({
              uuid: '057462c9-a696-40a0-9088-3f078d771b8f',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "const ctor = c.superclass === '' ? ['  constructor() {}'] : ['  constructor() {', '    super();', '  }'];",
            'return [...ctor, ...this.namespaceLines(c), ...this.componentLines(c), ...this.implementsLines(c), ...this.templateLines(c), ...this.referencesLines(c), ...this.partsLines(c)];',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '8331b817-723c-4ddb-81d5-e598c977b809',
          name: 'methodLines',
          parameters: [
            new ParameterModel().init({
              uuid: '175c15f0-a093-4619-9357-a308f24ebe11',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '41232b2c-79ea-4bad-a1b3-588c72bd1dd5',
              name: '_c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "const prefix = `${this.visibilityText(m)}${m.isStatic ? 'static ' : ''}${this.overrideText(m)}${m.isAsync ? 'async ' : ''}${m.isGetter ? 'get ' : ''}`;",
            "const params = m.parameters.map((p) => this.parameterText(p)).join(', ');",
            "return [`  ${prefix}${m.name}${this.methodTypeParametersText(m)}(${params})${this.returnTypeText(m)} {`, ...m.body.map((l) => `    ${this.bodyLine(l)}`), '  }'];",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'aa418464-a34c-4497-bd81-e4447a8fa085',
          name: 'bodyLine',
          parameters: [
            new ParameterModel().init({
              uuid: '55a3e5fa-a538-4b9d-8c45-b4a48a88325c',
              name: 'line',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return line.replace(/ as [A-Za-z_][\\w<>[\\]|, .]*?(?=[;),]|$)/g, '');",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '6f3a7b8e-bae0-4566-a00b-2d77a16b2294',
          name: 'parameterText',
          parameters: [
            new ParameterModel().init({
              uuid: '13c82aef-aea6-46ea-819a-594328c42175',
              name: 'p',
              type: 'ParameterModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return `${p.isRest ? '...' : ''}${p.name}${p.defaultValue === '' ? '' : ` = ${p.defaultValue}`}`;",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '013d0973-f751-44c0-803f-a104eadfca7a',
          name: 'returnTypeText',
          parameters: [
            new ParameterModel().init({
              uuid: '10926a7f-2f46-4da3-aae6-85c9a70568b8',
              name: '_m',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: 'c35af4bc-6399-42f0-9653-8a88859d40f2',
          name: 'visibilityText',
          parameters: [
            new ParameterModel().init({
              uuid: 'cfc7d88b-b1fc-4af1-b2aa-146d0c91db37',
              name: '_m',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '0fba6be7-1e05-4548-b09b-5e6143a39d95',
          name: 'overrideText',
          parameters: [
            new ParameterModel().init({
              uuid: '61e3fe25-0d37-4f41-aff6-78dd77fc85de',
              name: '_m',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '415a88f3-a90a-4e76-8b26-615b95469124',
          name: 'signature',
          parameters: [
            new ParameterModel().init({
              uuid: '855ccef4-d58d-4818-8b55-4141b7603e94',
              name: 'm',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "const params = m.parameters.map((p) => this.parameterText(p)).join(', ');",
            "return `${m.isGetter ? 'get ' : ''}${m.name}${this.methodTypeParametersText(m)}(${params})${this.returnTypeText(m)}`;",
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '8a2bedba-998f-436f-87ad-01267217f515',
          name: 'methodTypeParametersText',
          parameters: [
            new ParameterModel().init({
              uuid: 'd3be2975-74b4-4773-bff3-6c5b71a99b8f',
              name: '_m',
              type: 'MethodModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return '';",
          ],
          visibility: 'protected',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'e3b4d586-b27d-4301-806e-ede1278943dd',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '2d80c112-d4b6-4a69-9924-30ee547b46e8',
          name: 'instanceOf M3Class',
          description: 'instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2ES2020Class called new M3Class()) — spec/mof-self.md rule 2',
          kind: 'instanceOf',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '8f27a87c-0940-45b2-a31b-a4ab9ec15d3b',
          name: 'uses Model',
          kind: 'dependency',
          source: '',
          target: 'Model',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '2e49b6c8-0553-4a0d-805a-a5afd15a91f0',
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
          uuid: '40177779-811d-4ff1-9c6f-69b5e83b2bf3',
          name: 'uses AttributeModel',
          kind: 'dependency',
          source: '',
          target: 'AttributeModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '2da84798-37bf-400e-99c2-9d28cb80e3bc',
          name: 'uses ClassModel',
          kind: 'dependency',
          source: '',
          target: 'ClassModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '0ecdb5f2-1a3f-4efe-918b-e43a619ce265',
          name: 'uses ImportModel',
          kind: 'dependency',
          source: '',
          target: 'ImportModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '8dad3fb4-4b3a-45e6-8320-f95a40310c3f',
          name: 'uses M1Catalog',
          kind: 'dependency',
          source: '',
          target: 'M1Catalog',
          multiplicity: '1',
          redefines: '',
          initializer: '',
          isTypeOnly: true,
        }),
        new RelationshipModel().init({
          uuid: '5f2f31fc-e3ef-4dc0-900e-59596857f885',
          name: 'uses M1Layout',
          kind: 'dependency',
          source: '',
          target: 'M1Layout',
          multiplicity: '1',
          redefines: '',
          initializer: '',
          isTypeOnly: true,
        }),
        new RelationshipModel().init({
          uuid: '84b20f48-b2f4-400c-a477-4c6a9e899e37',
          name: 'uses M1Class',
          kind: 'dependency',
          source: '',
          target: 'M1Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '730db350-9391-467c-9129-a131dc906458',
          name: 'uses Mof',
          kind: 'dependency',
          source: '',
          target: 'Mof',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '86c45dc4-31f7-4091-9933-8c162348d8e8',
          name: 'uses MethodModel',
          kind: 'dependency',
          source: '',
          target: 'MethodModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '2a75b984-a6e6-4e7c-aaa3-a431fc92dfb1',
          name: 'uses ParameterModel',
          kind: 'dependency',
          source: '',
          target: 'ParameterModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'f29b0506-9409-4299-94d9-c1523cb75bb1',
          name: 'uses RelationshipModel',
          kind: 'dependency',
          source: '',
          target: 'RelationshipModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '3f3c7f0a-8cf9-42be-8a5f-3924814d6040',
          name: 'uses UcpComponent',
          kind: 'dependency',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '1c0e8c1c-8907-4bad-8d5d-d74168c0a152',
          name: 'uses M3Class',
          kind: 'dependency',
          source: '',
          target: 'M3Class',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '3c919464-2810-48bf-8a8e-f8a7574a02b6',
          name: 'uses M2AbstractCollection',
          kind: 'dependency',
          source: '',
          target: 'M2AbstractCollection',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'f68b4f43-0d5d-46d6-a646-dc3e5b47edee',
          name: 'uses M2AbstractRelationship',
          kind: 'dependency',
          source: '',
          target: 'M2AbstractRelationship',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'd044a3e1-8089-48ac-a142-1f6661d5e688',
          name: 'uses M2ES2020Attribute',
          kind: 'dependency',
          source: '',
          target: 'M2ES2020Attribute',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
