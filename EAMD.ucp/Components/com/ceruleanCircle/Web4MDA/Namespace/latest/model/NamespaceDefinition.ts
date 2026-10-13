import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `Namespace` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class NamespaceDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '83b1307d-5bb0-45ad-97d9-3996917c5458',
      name: 'Namespace',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '22bfca3f-9a59-4dad-b5db-f13136208d7a',
          name: 'DefaultFolder',
          declaredBy: 'DefaultFolder',
        }),
        new ImportModel().init({
          uuid: 'b8f68117-f852-4eb9-bee4-6c6239593415',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'bfc2b535-41d6-413c-a342-38861ace4d5b',
          name: 'namespace',
          returnType: 'string',
          body: [
            "return this.breadcrumb.filter((f) => f.constructor !== DefaultFolder).map((f) => f.name).join('.');",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '2efcfc80-2638-40a0-a954-72b95f860cf4',
          name: 'declare',
          parameters: [
            new ParameterModel().init({
              uuid: '9ed0545e-ec4e-42a1-811b-18489f8d4441',
              name: 'dotted',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '64c3e35a-411a-46e8-941e-cac0e4050264',
              name: 'under',
              type: 'UcpComponent',
              defaultValue: '',
            }),
          ],
          returnType: 'Namespace',
          body: [
            "if (under === undefined) throw new Error('Namespace.declare: no `under` given — the parent folder is REQUIRED, there is no global root (spec/eamd-ucp.md rule 2)');",
            "const segments = dotted.split('.');",
            "const leaf = segments.pop() ?? '';",
            'const parent = segments.reduce((folder, segment) => Namespace.child(folder, segment, Namespace), under);',
            'return Namespace.child(parent, leaf, this);',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '8ba8c9be-30ca-45be-86f8-8bfd386a8f58',
          name: 'child',
          parameters: [
            new ParameterModel().init({
              uuid: '3f401376-5dee-4ba7-b8b5-c4f656fed03b',
              name: 'under',
              type: 'UcpComponent',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'ea1dfbac-7378-4c50-b309-f2582e13182e',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '534235cf-7e2f-4b91-869b-93437d22af98',
              name: 'kind',
              type: 'typeof Namespace',
              defaultValue: '',
            }),
          ],
          returnType: 'Namespace',
          body: [
            'const existing = under.children.find((c) => c instanceof UcpComponent && c.name === name);',
            'if (existing instanceof kind) return existing;',
            "if (existing !== undefined) throw new Error(`Namespace.declare: '${name}' under '${under.path}' is a ${existing.constructor.name}, not a ${kind.name} — names are unique per parent regardless of kind (spec/eamd-ucp.md rule 2)`);",
            'const created = new kind().init({',
            '  name: name,',
            '});',
            'under.add(created);',
            'return created;',
          ],
          visibility: 'protected',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '4b6e4d71-280a-4503-8f32-d0265d9c9382',
          name: 'start',
          parameters: [
            new ParameterModel().init({
              uuid: 'ca5f0b97-5d0e-47a2-a0aa-261f5983b98b',
              name: 'argv',
              type: 'readonly string[]',
              defaultValue: 'globalThis.process?.argv ?? []',
            }),
            new ParameterModel().init({
              uuid: 'e0287d2f-72cd-4d88-b7d5-81a25ef122cd',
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
          uuid: '1eb3c863-8c0d-4379-b463-84f52d8024f0',
          name: 'extends DefaultFolder',
          kind: 'generalization',
          source: '',
          target: 'DefaultFolder',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '6d0d5830-2a73-4888-bd72-a5fa87ecaf0d',
          name: 'uses DefaultFolder',
          kind: 'dependency',
          source: '',
          target: 'DefaultFolder',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '193e9192-fdbf-4056-b703-1f2553ad1e7c',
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
