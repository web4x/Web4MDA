import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M1Layout` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M1LayoutDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '45401807-dd4d-4f7d-b6b6-c7cb6410c7b6',
      name: 'M1Layout',
      level: 'M1',
      language: '',
      namespace: 'Web4MDA.MOF.M1',
      isEntry: true,
      typeArguments: { UcpComponent: ['FileModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'f19bbf90-5c81-48c2-a748-91951a51a7dd',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '22003b5a-bc2f-45e7-9d96-a7344a74dba8',
          name: 'DefaultFolder',
          declaredBy: 'DefaultFolder',
        }),
        new ImportModel().init({
          uuid: '9ff80fba-0fae-421f-86f7-7a1593df9268',
          name: 'FileModel',
          declaredBy: 'FileModel',
        }),
        new ImportModel().init({
          uuid: 'ef137725-4b6c-4efc-83b3-752f8bd45dc3',
          name: 'Namespace',
          declaredBy: 'Namespace',
        }),
        new ImportModel().init({
          uuid: 'b859444d-bdab-4fa3-8232-bf27f1d1b291',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
        new ImportModel().init({
          uuid: '6ad307eb-d4b3-4107-9206-5551f6278510',
          name: 'Version',
          declaredBy: 'Version',
        }),
        new ImportModel().init({
          uuid: '53cd2347-d9fe-4568-a4bc-8538785f0d0e',
          name: 'Web4MDA',
          declaredBy: 'Web4MDA',
        }),
        new ImportModel().init({
          uuid: 'e3e5b33f-1eea-47d5-bc51-b26ce9f0a167',
          name: 'M1Catalog',
          declaredBy: 'M1Catalog',
          isTypeOnly: true,
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '935f7375-5299-45af-8624-66eb38717fbf',
          name: 'components',
          type: 'Map<string, new () => UcpComponent>',
          visibility: 'private',
          initializer: 'new Map()',
          isStatic: true,
        }),
        new AttributeModel().init({
          uuid: '6dc8348d-4189-4fd7-881c-28f9720b3e17',
          name: 'root',
          type: 'DefaultFolder | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
        new AttributeModel().init({
          uuid: 'b269c218-69a5-4b7a-8fec-389da2a4d832',
          name: 'pkg',
          type: 'UcpComponent | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
        new AttributeModel().init({
          uuid: '651e5c85-dbeb-491e-83b6-2f5d2cc55507',
          name: 'latest',
          type: 'Version | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
        new AttributeModel().init({
          uuid: 'b23ce509-e5e8-40da-94ac-642adb83a31c',
          name: 'models',
          type: 'Map<string, ClassModel>',
          visibility: 'private',
          initializer: 'new Map()',
        }),
        new AttributeModel().init({
          uuid: '84e4f046-325d-4db7-9078-365f9bb93d9d',
          name: 'owners',
          type: 'Map<string, string>',
          visibility: 'private',
          initializer: 'new Map()',
        }),
        new AttributeModel().init({
          uuid: 'a9d9add4-178d-4879-bf59-8ee73d3f3fff',
          name: 'layers',
          type: 'Map<string, string>',
          visibility: 'private',
          initializer: 'new Map()',
        }),
        new AttributeModel().init({
          uuid: '13de7c28-ae55-4024-9189-36b855c89402',
          name: 'users',
          displayName: 'dependency',
          type: 'Map<string, string[]> | undefined',
          visibility: 'private',
          initializer: 'undefined',
        }),
        new AttributeModel().init({
          uuid: '40d2eb30-b104-4bdb-a404-7e27b4c95b93',
          name: 'placed',
          type: 'string',
          visibility: 'private',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '7805ea0c-7e26-4963-a1bf-d2b5fd64fed7',
          name: 'visiting',
          type: 'Set<string>',
          visibility: 'private',
          initializer: 'new Set()',
        }),
        new AttributeModel().init({
          uuid: '884f087d-63c9-4e9f-8969-f022eb0fd274',
          name: 'decided',
          type: 'Map<string, string>',
          visibility: 'private',
          initializer: 'new Map()',
        }),
        new AttributeModel().init({
          uuid: '5cdbd672-f24d-4baf-85cc-6c559982e471',
          name: 'cuts',
          type: 'number',
          visibility: 'private',
          initializer: '0',
        }),
        new AttributeModel().init({
          uuid: 'a4301984-a570-4147-add3-f5afd0a3f27c',
          name: 'standIn',
          type: '',
          visibility: 'private',
          initializer: 'false',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'c8deda50-acd2-4d11-9ee4-d36e5b9b1a31',
          name: 'packageName',
          returnType: 'string',
          body: [
            "return 'Web4MDA';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '063f9354-fee5-424c-9b8c-25d0f2331e97',
          name: 'layOutHome',
          parameters: [
            new ParameterModel().init({
              uuid: 'e27ecb36-60fc-4b48-9a1d-bd5eafe6d3b9',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '94cf8443-8b60-4165-8ca1-8d9e703c4457',
              name: 'base',
              type: '',
              defaultValue: "''",
            }),
          ],
          returnType: 'this',
          body: [
            'this.root = new DefaultFolder().init({',
            "  name: base === '' ? 'EAMD.ucp' : base,",
            '});',
            "return this.populate(catalog, this.plain(base === '' ? this.root : this.plain(this.root, 'EAMD.ucp'), 'Components'));",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'a9a257dc-f396-4d60-a5ee-88c5fe439a5e',
          name: 'populate',
          parameters: [
            new ParameterModel().init({
              uuid: 'dfce9f79-7bae-4768-be78-74a093ba1577',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'c0993314-014a-485c-a1d1-fde400455b16',
              name: 'components',
              type: 'UcpComponent',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'this.pkg = new Web4MDA().init();',
            "Namespace.declare('com.ceruleanCircle', components).add(this.pkg);",
            'this.latest = Version.latest(this.pkg);',
            'for (const c of catalog.classes()) this.models.set(c.name, c);',
            'for (const c of catalog.classes()) this.layers.set(c.name, this.layerOf(c));',
            'this.users = catalog.dependencyUsers(); // the I2 dependency facts, opposite end for every class in one pass: who USES a class (rule 6)',
            'this.placed = catalog.placedModel().name; // the ONE placed MOF unit (d2cf919): known BEFORE any owner is derived',
            'for (const c of catalog.classes()) this.owners.set(c.name, this.ownerOf(c));',
            'const placed = catalog.placedModel(); // the ONE uncatalogued MOF unit (Tron d2cf919) — PLACED at its fixed location (design (a))',
            'this.models.set(placed.name, placed);',
            'this.layers.set(placed.name, this.layerOf(placed));',
            'this.owners.set(placed.name, this.ownerOf(placed));',
            'M1Layout.components.set(placed.name, catalog.placedClass);',
            'for (const owner of new Set(this.owners.values())) if (owner !== this.packageName) this.component(owner);',
            'return this;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '1fec8b4c-ef45-4586-86af-76a395e22ccb',
          name: 'pathsOnly',
          parameters: [
            new ParameterModel().init({
              uuid: '63947a7a-53de-4e80-973f-f077147ecc5e',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '10cc118a-37be-4889-ac92-f28e8d2a38e7',
              name: 'base',
              type: '',
              defaultValue: "''",
            }),
          ],
          returnType: 'M1Layout',
          body: [
            'const probe = new M1Layout().init();',
            'probe.standIn = true; // a PATH-ONLY layout: component folders are stood in by DefaultFolder — no class is imported',
            'return probe.layOutHome(catalog, base);',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '9663f594-0998-4b7f-9b7a-63f83dd90e84',
          name: 'load',
          parameters: [
            new ParameterModel().init({
              uuid: 'b209bfe6-5557-47de-affc-a9ca891a229e',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<void>',
          body: [
            'const probe = M1Layout.pathsOnly(catalog);',
            'for (const c of catalog.classes()) {',
            '  if (!probe.isComponent(c.name) || M1Layout.components.has(c.name)) continue;',
            "  const realised = catalog.foundAt(c.name).split('/').filter((s) => s !== '').slice(0, -2).map((name) => ({ name })); // <component>/latest where its model source SITS — never the DERIVED place a pending move() names (plan d729ecd I4b: moves compose, generate realises)",
            "  const here = decodeURIComponent(new URL('./', import.meta.url).pathname).split('/').filter((s) => s !== '').map((name) => ({ name }));",
            "  const specifier = `./${probe.walk(here, [...realised, ...['src', 'ts', 'EAM', probe.layerOf(c)].map((name) => ({ name }))], `${c.name}.js`)}` as const; // the layout's own relative walk, RELATIVE BY TYPE (`./${string}`)",
            '  const module = await import(/* @vite-ignore */ specifier); // a computed specifier: the module is untyped by nature',
            '  const ctor = module[c.name];',
            "  if (ctor === undefined) throw new Error(`M1Layout.load: ${specifier} does not export a class '${c.name}'`);",
            '  M1Layout.components.set(c.name, ctor);',
            '}',
          ],
          visibility: 'public',
          isStatic: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '2bdc397b-fe71-4dae-ac4e-a7b65690c339',
          name: 'layerOf',
          parameters: [
            new ParameterModel().init({
              uuid: '0f8a77b1-1e04-4fe3-9cff-44981db7cf76',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "if (c.isInterface || this.descends(c.name, 'Model') || c.name === 'Model') return 'layer3';",
            "if (this.realises(c.name, 'View')) return 'layer5';",
            "if (this.realises(c.name, 'Process')) return 'layer4'; // the layer-4 marker (oopPO ruling a935551; first Process: BrowserFile)",
            "return 'layer2';",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'c5345553-f5f5-40d9-9808-7752de364b2e',
          name: 'ownerOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'ec0b9865-4d08-4de0-af63-04018ce05988',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const known = this.decided.get(c.name);',
            'if (known !== undefined) return known;',
            'const cuts = this.cuts;',
            'const owner = this.decideOwner(c);',
            'if (this.cuts === cuts) this.decided.set(c.name, owner); // a value derived through the cycle guard is NOT final: never cached',
            'return owner;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '2d53317f-5471-4ebe-b43a-95ea45168996',
          name: 'decideOwner',
          parameters: [
            new ParameterModel().init({
              uuid: '70e3c8cb-1303-40fb-8b7a-99adc1a536b3',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'if (c.name === this.packageName) return this.packageName;',
            "const unit = c.relationships.find((r) => r.kind === 'containedBy' && r.name === '');",
            'if (unit !== undefined) return unit.target;',
            'const container = this.containerOf(c);',
            "if (container !== '' && !this.isComponent(c.name)) return container;",
            'if (this.isComponent(c.name)) return c.name;',
            'const binders = [...this.models.values()].filter((k) => this.isComponent(k.name) && this.ownsModel(k.name, c.name)).map((k) => k.name);',
            'if (binders.length === 1 && binders[0] !== undefined) return binders[0];',
            'const realisers = [...this.models.values()].filter((k) => k.interfaces.map((i) => this.bare(i)).includes(c.name)).map((k) => k.name);',
            'if (c.isInterface && realisers.length === 1 && realisers[0] !== undefined && this.isComponent(realisers[0])) return realisers[0];',
            'return this.enclosing(c); // rule 6: shared -> the SMALLEST Package enclosing every user (oopPO, I4b F2)',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'b53e4983-5d6d-44c7-8fb3-73502a03fa7a',
          name: 'enclosing',
          parameters: [
            new ParameterModel().init({
              uuid: '9dded715-d364-4f71-a93e-643e047d687a',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'if (this.users === undefined) return this.packageName; // no facts yet',
            'if (this.visiting.has(c.name)) {',
            '  this.cuts += 1; // a dependency cycle: the Package, provisionally',
            '  return this.packageName;',
            '}',
            'this.visiting.add(c.name);',
            'const chains = (this.users.get(c.name) ?? []).map((u) => this.userEnclosures(u));',
            'this.visiting.delete(c.name);',
            'const first = chains[0];',
            'if (first === undefined) return this.packageName; // used by nothing: a unit of the Package',
            'return first.find((owner) => this.isPackageSegment(owner) && chains.every((chain) => chain.includes(owner))) ?? this.packageName; // rule 6 picks ONLY the Package segment (Tron 2026-10-05)',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '52884153-3262-4f45-97ea-b1f6d1ad3989',
          name: 'userEnclosures',
          parameters: [
            new ParameterModel().init({
              uuid: '1bb12a90-636b-4146-8912-6845a2173e3c',
              name: 'user',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "if (user === this.placed) return [this.packageName]; // the exempt placed unit owns no units: its users' shared classes stay in the Package (d2cf919)",
            'const model = this.models.get(user);',
            "if (model === undefined) throw new Error(`M1Layout: '${user}' uses a class but is not a laid-out class — no owner is guessed for it`);",
            'return this.enclosures(this.ownerOf(model));',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '07eca358-ddf0-4583-bf3c-d9e06ecf8810',
          name: 'enclosures',
          parameters: [
            new ParameterModel().init({
              uuid: '5909fe05-c38d-4556-bd2b-0e35c396a56d',
              name: 'owner',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            'const out = [owner];',
            "for (let c = this.models.get(owner); c !== undefined && this.containerOf(c) !== ''; c = this.models.get(this.containerOf(c))) out.push(this.containerOf(c));",
            'if (out[out.length - 1] !== this.packageName) out.push(this.packageName);',
            'return out;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '1bffd546-c5fa-480a-91b0-47cd990d246b',
          name: 'containerOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'e870e757-da88-43c9-88aa-43a27cb05a01',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const segments = this.segmentsOf(c);',
            "for (let i = segments.length - 1; i >= 0; i -= 1) if (this.isComponent(segments[i] ?? '')) return segments[i] ?? '';",
            "return '';",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'b2fd234c-74a3-4e2c-af26-cfde6ddc2324',
          name: 'heldBy',
          parameters: [
            new ParameterModel().init({
              uuid: '06103a8a-36aa-4f4d-91e4-176577975015',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const owner = this.ownerOf(c);',
            "if (owner === this.packageName) return '';",
            "return owner === c.name || !this.isPackage(owner) || this.ownsModel(owner, c.name) ? owner : '';",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'bbca2551-03da-4162-80ec-4fb09d5d4351',
          name: 'isPackageSegment',
          parameters: [
            new ParameterModel().init({
              uuid: '2a65dade-a154-4f01-a0fa-5cf7270de594',
              name: 'owner',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'return owner === this.packageName || this.isPackage(owner);',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'c14138a6-914d-427e-ae5d-156695c1e28f',
          name: 'segmentsOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'dee8ffe2-3be4-45ac-bec3-8c27a5d430b6',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string[]',
          body: [
            "const segments = c.namespace.split('.');",
            "if (segments[0] !== this.packageName || segments.some((s) => s === '')) throw new Error(`M1Layout: ${c.name} has namespace '${c.namespace}' — a namespace is RELATIVE to the package, rooted at '${this.packageName}', never empty (Tron, I4c)`);",
            'return segments.slice(1);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'f18b9e52-52a6-411f-8f43-9fac9dc6aa70',
          name: 'isPackage',
          parameters: [
            new ParameterModel().init({
              uuid: '333c4d6b-de7a-42a1-9d0d-724ce03833cd',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'return [...this.models.values()].some((k) => this.containerOf(k) === name && this.isComponent(k.name));',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '400de074-27b8-4b61-8a0c-4d5b4d80fcd8',
          name: 'classFolder',
          parameters: [
            new ParameterModel().init({
              uuid: '86c463e3-e4de-4738-80f0-215874c8e74c',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'ae7c1730-a983-4ebb-a292-c3bcb56b16dc',
              name: 'directory',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpComponent',
          body: [
            'const owner = this.owners.get(name);',
            'const layer = this.layers.get(name);',
            "if (owner === undefined || layer === undefined) throw new Error(`M1Layout: '${name}' is not a catalogued class — no layout folder is guessed for it`);",
            'return this.unitFolder(this.homeOf(name, owner), directory, layer);',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '1d1740a2-0130-4239-8987-1a74fd461908',
          name: 'homeOf',
          parameters: [
            new ParameterModel().init({
              uuid: '5fdf7a2c-bd35-4a50-98d6-d2ed831a59bf',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'c06a5494-76ba-4c61-879a-a1e912922061',
              name: 'owner',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpComponent',
          body: [
            'const model = this.models.get(name);',
            'const holder = model === undefined ? owner : this.heldBy(model);',
            "return holder === '' ? Version.latest(this.parentOf(name)) : this.versionOf(holder);",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'a89ea456-bc9d-419b-94cc-b210467f997d',
          name: 'packageUnitFolder',
          parameters: [
            new ParameterModel().init({
              uuid: 'a8bdd3a5-5fa4-4ed9-a5a1-34dbdfe765cd',
              name: 'model',
              type: 'ClassModel',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '08817754-b2c1-4e24-9db2-2240a415ee25',
              name: 'directory',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpComponent',
          body: [
            'return this.unitFolder(this.version, directory, this.layerOf(model));',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'cfa4c975-734c-46f9-b0d3-2ee84ecaeb00',
          name: 'packageFolder',
          parameters: [
            new ParameterModel().init({
              uuid: 'd2ac60f9-e88a-4dc7-a781-4ae6be411873',
              name: 'segments',
              type: 'string[]',
              defaultValue: '',
              isRest: true,
            }),
          ],
          returnType: 'UcpComponent',
          body: [
            'return this.descend(this.version, segments);',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '6a7003a0-882a-4f1e-86e1-af91bfb63bc9',
          name: 'descend',
          parameters: [
            new ParameterModel().init({
              uuid: 'b55b9064-56fd-4008-b5a4-ef3fc53e1154',
              name: 'folder',
              type: 'UcpComponent',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '5843dc4a-ba63-440d-974e-8891fe7c8e57',
              name: 'segments',
              type: 'string[]',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpComponent',
          body: [
            'const [first, ...rest] = segments;',
            'return first === undefined ? folder : this.descend(this.plain(folder, first), rest);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'aeb64d9e-632c-4bc3-ad54-635eb338e338',
          name: 'folders',
          returnType: 'UcpComponent[]',
          body: [
            'return this.root === undefined ? [] : this.collect(this.root, []);',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '59a39610-b880-4153-9286-1a1a82d7ae2e',
          name: 'collect',
          parameters: [
            new ParameterModel().init({
              uuid: '4cb7096f-e6cc-4e2e-bf32-eed28eb6028d',
              name: 'f',
              type: 'UcpComponent',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '2f7c1659-c3bb-437d-ae6b-451aff30ac85',
              name: 'all',
              type: 'UcpComponent[]',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpComponent[]',
          body: [
            'all.push(f);',
            'for (const child of f.children) if (child instanceof UcpComponent) this.collect(child, all);',
            'return all;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '8a3e202a-3bc0-46f1-81a3-c57b8531d48b',
          name: 'specifier',
          parameters: [
            new ParameterModel().init({
              uuid: '093a246e-37d9-48e4-b015-1300e0a599b4',
              name: 'from',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '1e7bfdf1-dc43-4091-a571-7992928a91c8',
              name: 'to',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'c7a73959-872d-4bf8-90e2-db320cb9a3ac',
              name: 'directory',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'c30ab70e-72af-4d3d-8ea6-28df5217e55f',
              name: 'file',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return this.walk(this.classFolder(from, directory).breadcrumb, this.classFolder(to, directory).breadcrumb, file);',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '745d6814-ef0d-41cb-b96a-fab611feddb7',
          name: 'definitionPrefix',
          parameters: [
            new ParameterModel().init({
              uuid: '2f5904a5-d8fd-48fb-9f2e-210b6f251a13',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return this.walk(this.definitionFolder(name).breadcrumb, this.classFolder('ClassModel', 'ts').breadcrumb, '');",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '74f626b0-845f-4f8e-a86f-ef90ebf43a56',
          name: 'definitionFolder',
          parameters: [
            new ParameterModel().init({
              uuid: '333639eb-79d6-47b5-a824-f582388bcc44',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpComponent',
          body: [
            'const owner = this.owners.get(name);',
            "if (owner === undefined) throw new Error(`M1Layout: '${name}' is not a catalogued class — no model folder is guessed for it`);",
            "return this.plain(this.homeOf(name, owner), 'model');",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'c447a062-8e61-451a-b7b8-2186ed27f3ad',
          name: 'walk',
          parameters: [
            new ParameterModel().init({
              uuid: '50b69f87-828c-4b5d-b066-8fc952bc4ddb',
              name: 'a',
              type: '{ name: string }[]',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'c2e2cf05-7939-48ee-bdb4-5243e42c370a',
              name: 'b',
              type: '{ name: string }[]',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'f489d8ef-d39f-40fa-8c99-5781aee09e0b',
              name: 'file',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'let common = 0;',
            'while (common < a.length && common < b.length && a[common] === b[common]) common += 1;',
            'const up = a.length - common;',
            "const down = b.slice(common).map((f) => `${f.name}/`).join('');",
            "return `${up === 0 ? './' : '../'.repeat(up)}${down}${file}`;",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '20565b0b-7310-41e6-bff6-27bb64de3708',
          name: 'version',
          returnType: 'Version',
          body: [
            "if (this.latest === undefined) throw new Error('M1Layout: not laid out — call layOut(catalog) first');",
            'return this.latest;',
          ],
          visibility: 'private',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'ba40c007-a931-4c06-8301-a1173d630010',
          name: 'versionOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'db48909f-5c90-4970-b0ef-736a634254f3',
              name: 'owner',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpComponent',
          body: [
            'if (owner === this.packageName) return this.version;',
            'return Version.latest(this.folderOf(owner));',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '03eee800-ddc9-4f0f-be1a-1819920bf76f',
          name: 'folderOf',
          parameters: [
            new ParameterModel().init({
              uuid: '385f2aa0-75a0-4e40-bb82-042abd0514b0',
              name: 'owner',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpComponent',
          body: [
            'const component = this.parentOf(owner).children.find((f) => f instanceof UcpComponent && f.name === owner);',
            "if (!(component instanceof UcpComponent)) throw new Error(`M1Layout: component '${owner}' has no folder — layOut() did not place it`);",
            'return component;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '5ac54973-a549-4f7e-a523-8605131697e5',
          name: 'component',
          parameters: [
            new ParameterModel().init({
              uuid: 'b9eecb13-b62f-4f0e-b89e-1437d7066b65',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'void',
          body: [
            'const model = this.models.get(name);',
            "const container = model === undefined ? '' : this.containerOf(model);",
            "if (container !== '' && !this.parentOf(container).children.some((f) => f instanceof UcpComponent && f.name === container)) this.component(container);",
            'if (this.parentOf(name).children.some((f) => f instanceof UcpComponent && f.name === name)) return;',
            'const ctor = M1Layout.components.get(name) ?? (this.standIn ? DefaultFolder : undefined);',
            "if (ctor === undefined) throw new Error(`M1Layout: component '${name}' is not loaded — await M1Layout.load(catalog) before layOut()`);",
            'const folder = new ctor().init({',
            '  name: name,',
            '});',
            'this.parentOf(name).add(folder);',
            'Version.latest(folder);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '873d907f-3d1b-4ebf-82ea-555ca9784a81',
          name: 'unitFolder',
          parameters: [
            new ParameterModel().init({
              uuid: '0f6c272a-4b66-4cad-bbc7-a83b850578b9',
              name: 'version',
              type: 'UcpComponent',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'bd7ac846-b1c4-4fe4-8f7e-05f68e2a0c6a',
              name: 'directory',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '80d89123-f83c-404c-928f-2f12bcf8563c',
              name: 'layer',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpComponent',
          body: [
            "return this.plain(this.plain(this.plain(this.plain(version, 'src'), directory), 'EAM'), layer);",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '2262058e-4cd8-4204-9404-85cbd74d67d0',
          name: 'plain',
          parameters: [
            new ParameterModel().init({
              uuid: '27060cf1-32d5-44c3-9d55-584f62344f7e',
              name: 'parent',
              type: 'UcpComponent',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '5193e577-45a0-425c-815b-80867253e376',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpComponent',
          body: [
            'const existing = parent.children.find((f) => f instanceof UcpComponent && f.name === name);',
            'if (existing instanceof UcpComponent) return existing;',
            'const created = new DefaultFolder().init({',
            '  name: name,',
            '});',
            'parent.add(created);',
            'return created;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '7370eddc-f1c9-4c2a-9ba7-dd3f6494fb14',
          name: 'derivedNamespace',
          parameters: [
            new ParameterModel().init({
              uuid: '0fa11ae6-12a2-492f-84d4-7fcd7c66cf32',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const holder = this.heldBy(c);',
            "if (holder !== '') return this.models.get(holder)?.namespace ?? '';",
            "const segments = c.namespace.split('.');",
            'let i = segments.length - 1;',
            "while (i > 0 && !this.isPackageSegment(segments[i] ?? '')) i -= 1;",
            'const owner = this.ownerOf(c);',
            "const base = owner === this.packageName ? this.packageName : `${this.models.get(owner)?.namespace ?? ''}.${owner}`;",
            "return [base, ...segments.slice(i + 1)].join('.');",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'eda8c443-0e85-406a-849c-dbaaca5317f1',
          name: 'isComponent',
          parameters: [
            new ParameterModel().init({
              uuid: 'f69e52e0-4a0c-4c1d-8392-0ad3d095e6c3',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            "return name !== this.packageName && this.models.get(name)?.isAbstract !== true && this.descends(name, 'UcpComponent') && !(this.models.get(name)?.relationships.some((r) => r.kind === 'containedBy' && r.name === '') ?? false);",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'e0a80321-1a6a-4582-b28b-158bb25a6ef5',
          name: 'parentOf',
          parameters: [
            new ParameterModel().init({
              uuid: '3eed4d76-6fb5-4545-a076-7ccad4f63ca9',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'UcpComponent',
          body: [
            'const model = this.models.get(name);',
            'if (model === undefined) return this.owningPackage;',
            'let folder = this.owningPackage;',
            'const segments = this.segmentsOf(model);',
            'segments.forEach((segment, i) => {',
            '  if (!this.isComponent(segment)) {',
            '    folder = Namespace.declare(segment, folder);',
            '    return;',
            '  }',
            "  const expected = [this.packageName, ...segments.slice(0, i)].join('.');",
            "  const actual = this.models.get(segment)?.namespace ?? '';",
            "  if (actual !== expected) throw new Error(`M1Layout: ${name} is in '${model.namespace}', but component ${segment} is in '${actual}', not '${expected}'`);",
            '  folder = this.folderOf(segment);',
            '});',
            'return folder;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '6a898b29-324f-42c4-9dbd-f64294012db4',
          name: 'owningPackage',
          returnType: 'UcpComponent',
          body: [
            "if (this.pkg === undefined) throw new Error('M1Layout: not laid out — call layOut(catalog) first');",
            'return this.pkg;',
          ],
          visibility: 'private',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '4b002e62-4a35-4a3a-874d-6f35c0329052',
          name: 'boundModel',
          parameters: [
            new ParameterModel().init({
              uuid: '72c9b035-f5ee-4b7f-8c79-bb4b003c05fa',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'let env = new Map();',
            'for (let c = this.models.get(name); c !== undefined; c = this.models.get(this.bare(c.superclass))) {',
            "  const bound = c.typeArguments['UcpComponent']?.[0];",
            '  if (bound !== undefined) return env.get(bound) ?? bound;',
            '  const args = (c.typeArguments[this.bare(c.superclass)] ?? []).map((a) => env.get(a) ?? a);',
            '  const next = new Map();',
            "  (this.models.get(this.bare(c.superclass))?.typeParameters ?? []).forEach((p, i) => next.set(p.split(' ')[0] ?? p, args[i] ?? ''));",
            '  env = next;',
            '}',
            "return '';",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'c72bdf58-3e04-4ea8-ab2f-ea17ef697490',
          name: 'ownsModel',
          parameters: [
            new ParameterModel().init({
              uuid: 'ee6e23c3-5ef0-4cf4-af6d-cd54f3f055c0',
              name: 'component',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '0872fc9c-6c2d-4e71-9936-ec0acd9e5a23',
              name: 'model',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'const users = this.users?.get(model) ?? [];',
            'return this.boundModel(component) === model && users.length === 1 && users[0] === component;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '38dc939c-e69e-49a5-be78-47c4ba876276',
          name: 'descends',
          parameters: [
            new ParameterModel().init({
              uuid: 'c80f1f50-44de-48be-82f1-4470c7e6b6b8',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'cba6fc2e-e93f-4dac-8751-be6155094624',
              name: 'ancestor',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            "const seen = new Set(['']); // typed by its element; '' is never a superclass (the loop stops on it)",
            "for (let s = this.bare(this.models.get(name)?.superclass ?? ''); s !== '' && !seen.has(s); s = this.bare(this.models.get(s)?.superclass ?? '')) {",
            '  if (s === ancestor) return true;',
            '  seen.add(s);',
            '}',
            'return false;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'fa2402b5-27ae-47dd-94bb-7d9266617681',
          name: 'realises',
          parameters: [
            new ParameterModel().init({
              uuid: '94cdd56e-f895-4462-923b-ca66bfd9408b',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '0e1fb8e4-97ff-47dc-a012-ae59e5336398',
              name: 'iface',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            'for (let c = this.models.get(name); c !== undefined; c = this.models.get(this.bare(c.superclass))) {',
            '  if (c.interfaces.map((i) => this.bare(i)).includes(iface)) return true;',
            '}',
            'return false;',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '2336d60b-edc4-4d73-b5a7-192a7223d3f6',
          name: 'bare',
          parameters: [
            new ParameterModel().init({
              uuid: '63c644b2-dc1b-4786-aa26-c7b6c10592ae',
              name: 'type',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return type.replace(/<.*$/, '');",
          ],
          visibility: 'private',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'cf3537f5-5bb6-4d92-87b8-d151cbd28502',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
}
