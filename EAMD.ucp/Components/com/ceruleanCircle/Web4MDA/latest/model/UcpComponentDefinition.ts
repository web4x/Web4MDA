import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `UcpComponent` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class UcpComponentDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '72a1afbe-8115-4f4c-ad1d-310a65646755',
      name: 'UcpComponent',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      component: 'com.ceruleanCircle.Web4MDA',
      isAbstract: true,
      typeParameters: ['M extends Model = Model'],
      typeArguments: { UcpUnit: ['M'] },
      imports: [
        new ImportModel().init({
          uuid: 'f26d6ebf-7520-4733-adfa-4bc97112d7a4',
          name: 'ScenarioUnit',
          declaredBy: 'ScenarioUnit',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'e467080e-a21f-4690-90dc-92ec42949f90',
          name: 'M1Catalog',
          declaredBy: 'M1Catalog',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '26f37edf-b7a0-42db-82fd-759acf11a447',
          name: 'SpecIteration',
          declaredBy: 'SpecIteration',
        }),
        new ImportModel().init({
          uuid: '05e82636-404a-416c-8c92-7c63f676da6b',
          name: 'ClassModel',
          declaredBy: 'ClassModel',
        }),
        new ImportModel().init({
          uuid: 'ed506da1-5cfe-49ae-9652-2bac2e8af47c',
          name: 'Component',
          declaredBy: 'Component',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: 'bd19f0bd-71d0-4fef-9a09-4ddbb3e58071',
          name: 'Displayable',
          declaredBy: 'Displayable',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: '97a467c4-1a1c-4bef-9496-062b473a10fc',
          name: 'Folder',
          declaredBy: 'Folder',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: '9c659db5-67de-471c-bbc4-c22cd9357bd7',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
        new ImportModel().init({
          uuid: 'eed4f0c1-3c0c-474d-9237-ad3246625d80',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
        new ImportModel().init({
          uuid: 'c5c7155b-8a0c-40a8-af1e-2290133561aa',
          name: 'Mof',
          declaredBy: 'Mof',
        }),
        new ImportModel().init({
          uuid: '88cd004a-1032-4afb-9a94-fd307f77ffc1',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: 'e9763f52-a8ed-4806-a02e-10110fa96842',
          name: 'UcpUnit',
          declaredBy: 'UcpUnit',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '25ddef61-624b-4f53-bf87-3312a52b0ff9',
          name: 'heldUnits',
          type: 'UcpUnit[]',
          visibility: 'protected',
          initializer: '[]',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '574aaad4-8c20-4ed6-89fc-991b9b75b510',
          name: 'type',
          returnType: 'ClassModel | undefined',
          body: [
            'return Mof.of(this.constructor).classModel;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'ea532a14-ffce-439f-ba64-07a7b7b9ea1b',
          name: 'displayName',
          returnType: 'string',
          body: [
            "const displayName = this.display('displayName');",
            "return displayName === '' ? this.name : displayName;",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '5e499688-1773-4568-8fdc-e42e4de67c9c',
          name: 'icon',
          returnType: 'string',
          body: [
            "return this.display('icon');",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '431b5a9f-9885-4393-9a7b-2d48a6d90427',
          name: 'badge',
          returnType: 'string',
          body: [
            "return this.display('badge');",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '36fca950-bc31-4855-9ec9-95ecd0f85c4d',
          name: 'description',
          returnType: 'string',
          body: [
            "return this.display('description');",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '21ee23d7-396f-4127-a9b8-ce69dec4b103',
          name: 'defaultModel',
          returnType: 'M',
          body: [
            'const modelClass = Mof.of(this.constructor).modelClass;',
            'if (modelClass === undefined) throw new Error(`${this.constructor.name}: no model class declared (typeArguments { UcpComponent: [XModel] })`);',
            'return new modelClass() as M;',
          ],
          visibility: 'protected',
        }),
        new MethodModel().init({
          uuid: '4ca70017-90ed-44cb-abef-0ab78c9e01db',
          name: 'children',
          returnType: 'readonly UcpUnit[]',
          body: [
            'return Object.freeze([...this.heldUnits]);',
          ],
          visibility: 'public',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'cf3de24e-c060-4d08-8d86-314548499614',
          name: 'qualifiedName',
          returnType: 'string',
          body: [
            'const crumb = this.breadcrumb; // rule 1: walk parent up, root → self (eamd-ucp rule 7a: EAMD.ucp is the ONLY root)',
            "const components = crumb.reduce((at, f, i) => (f.name === 'Components' && crumb[i - 1]?.name === 'EAMD.ucp' ? i : at), -1); // the NEAREST enclosing EAMD.ucp is the one root seen from here (oopPO 2026-10-12): a checkout nested in another root reads its own",
            "if (components < 0 || components === crumb.length - 1) throw new Error(`${this.constructor.name} '${this.path}': not below EAMD.ucp/Components — a namespace is READ from its folder path below Components, there is no other root`);",
            "return crumb.slice(components + 1).map((f) => f.name).join('.'); // every folder below Components is a namespace segment, the UcpComponent folder included",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '1be80955-fde7-4201-b0d3-076a95748788',
          name: 'add',
          parameters: [
            new ParameterModel().init({
              uuid: '633dce5a-8af1-4826-96c4-657a8408c36c',
              name: 'child',
              type: 'UcpUnit',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'if (!(child instanceof UcpUnit)) throw new Error(`${this.name}: a UcpComponent holds UcpUnits only — ${String(child)} is not one`);',
            'child.parent = this;',
            'this.heldUnits.push(child);',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '51ffabe4-aece-4160-af86-e1ae9916ba11',
          name: 'display',
          parameters: [
            new ParameterModel().init({
              uuid: 'b91a1b49-8fb6-4818-a95f-f4e8cc376967',
              name: 'field',
              type: "'displayName' | 'icon' | 'badge' | 'description'",
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return this.model instanceof ItemModel ? this.model[field] : '';",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '34123ac5-b814-444e-afed-b096680d049b',
          name: 'scenario',
          returnType: 'ScenarioUnit',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('UcpComponent.scenario');",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '87435b62-763b-4c14-8314-9822c54e5224',
          name: 'move',
          parameters: [
            new ParameterModel().init({
              uuid: 'f146c028-93d5-417d-85a2-9c424fdecb5e',
              name: 'target',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '2179f536-8423-4be5-9e8a-cb26dbf21bd6',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<string[]>',
          body: [
            'const name = this.constructor.name;',
            "const layout = catalog.homeLayout('');",
            "if (layout.ownerOf(catalog.classNamed(name)) !== name) throw new Error(`${name}.move: the subject '${name}' is not a component — a move that would change nothing is refused, never a silent no-op`); // symmetric with the target (oopPO I5c)",
            'const model = catalog.storedModel(name); // the STORED state: its namespace is the ONE location fact',
            'if (target === name) throw new Error(`${name}.move: a component is never packaged in itself`);',
            "if (target !== '') {",
            "  if (layout.ownerOf(catalog.classNamed(target)) !== target) throw new Error(`${name}.move: '${target}' is not a component`);",
            "  for (let c = target; c !== ''; c = layout.containerOf(catalog.classNamed(c))) if (c === name) throw new Error(`${name}.move: '${target}' is packaged in ${name} — a cycle`);",
            '}',
            'for (const d of catalog.dependants(name)) {',
            '  const located = catalog.classNamed(d).imports.filter((i) => /[/.]/.test(i.declaredBy));',
            "  if (located.length > 0) throw new Error(`${name}.move: ${d} names a location in a dependency fact (${located.map((i) => i.declaredBy).join(', ')}) — rule 8`);",
            '}',
            "model.namespace = target === '' ? catalog.packageQualifiedName() : `${catalog.classNamed(target).namespace}.${target}`; // ONE value, never empty; the root is the package QUALIFIED name (Tron, DRY: I4c; P2a)",
            'const written = [await catalog.persist(model)];',
            'for (const unit of this.rehome(catalog, [], 0)) written.push(await catalog.persist(unit)); // SAME mutation (I5 rulings A + 1)',
            'return written;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '17944ead-652f-4898-b200-05d2cba4e953',
          name: 'rehome',
          parameters: [
            new ParameterModel().init({
              uuid: 'f841a1d2-78f4-4796-b9aa-c8ae6398f19a',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'bb90ee41-46c6-4183-8b7d-c26fa72c1e91',
              name: 'changed',
              type: 'ClassModel[]',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '4029803f-50fc-44be-a595-5f7e05f04dde',
              name: 'round',
              type: 'number',
              defaultValue: '',
            }),
          ],
          returnType: 'ClassModel[]',
          body: [
            'if (round > catalog.classes().length) throw new Error(`${this.constructor.name}.move: rehoming does not converge`);',
            "const layout = catalog.homeLayout('');",
            'const moving = catalog.classes().filter((c) => layout.ownerOf(c) !== c.name && layout.derivedNamespace(c) !== c.namespace);',
            'if (moving.length === 0) return changed;',
            'for (const c of moving) {',
            '  const stored = catalog.storedModel(c.name);',
            '  stored.namespace = layout.derivedNamespace(c);',
            '  if (!changed.includes(stored)) changed.push(stored);',
            '}',
            'return this.rehome(catalog, changed, round + 1);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: 'b1dc0466-4277-4f81-9c91-fd9a2f274052',
          name: 'initFromScenario',
          parameters: [
            new ParameterModel().init({
              uuid: 'cad03df3-8529-48b7-b739-de8874cbcb3b',
              name: 'unit',
              type: 'ScenarioUnit',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('UcpComponent.initFromScenario');",
          ],
          visibility: 'public',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'db01f79d-db07-445a-8d7e-d5113d60523f',
          name: 'extends UcpUnit',
          kind: 'generalization',
          source: '',
          target: 'UcpUnit',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'b92c1660-ab27-4660-a5e9-22ab96a030b5',
          name: 'implements Displayable',
          kind: 'realization',
          source: '',
          target: 'Displayable',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'cf5389b2-0b12-428c-93b7-976809ce3d48',
          name: 'implements Component',
          kind: 'realization',
          source: '',
          target: 'Component',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '2bc4fd08-4786-466f-9526-ad584c85b19e',
          name: 'implements Folder',
          kind: 'realization',
          source: '',
          target: 'Folder',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'b37df8bd-dc10-4456-89a1-ab9f9f72e0e0',
          name: 'children',
          kind: 'contains',
          source: 'UcpComponent',
          target: 'UcpUnit',
          multiplicity: '0..n',
          redefines: 'children',
          initializer: '',
        }),
      ],
    });
  }
}
