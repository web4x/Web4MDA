import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `Link` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class LinkDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '5489dbd2-7ccc-4f96-9a4f-0d9b23101a96',
      name: 'Link',
      description: "A link: a remote Ior OR a local ln link whose relative path is derived from its folder's breadcrumb and its name; `toString()` emits today's exact string. Spec 14 I1.",
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isEntry: true,
      typeArguments: { UcpComponent: ['LinkModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'ac9461cf-384b-4168-8e17-cac52e9d89f5',
          name: 'DefaultFolder',
          declaredBy: 'DefaultFolder',
        }),
        new ImportModel().init({
          uuid: 'df517f37-b0b8-407f-9797-040319665c6c',
          name: 'Ior',
          declaredBy: 'Ior',
        }),
        new ImportModel().init({
          uuid: '6d27a3bd-67e5-41d8-92cd-7340911d68a5',
          name: 'LinkModel',
          declaredBy: 'LinkModel',
        }),
        new ImportModel().init({
          uuid: 'dc93e885-ae9d-49ff-9443-36029d715469',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'ec60fa21-0132-4f35-a3d4-c1c2d3311e99',
          name: 'ior',
          returnType: 'Ior | undefined',
          body: [
            'return this.model.ior;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '9e5c43c8-d702-46b0-a357-654e00849867',
          name: 'folder',
          returnType: 'DefaultFolder | undefined',
          body: [
            'return this.model.folder;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '0c5a2573-6ebe-4c6c-b5d6-8809599bc66a',
          name: 'relativePath',
          returnType: 'string',
          body: [
            'return this.folder === undefined ? this.name : `${this.folder.path}/${this.name}`; // DERIVED like DefaultFolder.path (AC2-AC4)',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '694de1aa-f7d7-43b3-82d7-bca1c5d3efd3',
          name: 'toString',
          returnType: 'string',
          body: [
            'return this.ior?.toString() ?? this.relativePath;',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'ce61aa19-7c69-49b9-818c-f7e9924dbfc3',
          name: 'toReference',
          returnType: 'unknown',
          body: [
            'return this.toString(); // A3: a LINK is stored as its canonical string - its path or IOR (spec/model-json.md A3)',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'ec11ab4d-1026-453f-a826-b847365ef337',
          name: 'fromReference',
          parameters: [
            new ParameterModel().init({
              uuid: 'b3295716-7291-4bf0-bb9d-4a4c9d021644',
              name: 'stored',
              type: 'unknown',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '681268ae-0fb8-45bb-91dd-25a2cc942635',
              name: 'components',
              type: 'unknown',
              defaultValue: '',
            }),
          ],
          returnType: 'unknown',
          body: [
            "return typeof stored === 'string' ? Link.parse(stored) : super.fromReference(stored, components); // A3: the canonical string reads back as the Link it names",
          ],
          visibility: 'public',
          isStatic: true,
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'ac046d94-3064-4698-a49c-16b4abc6032b',
          name: 'parse',
          parameters: [
            new ParameterModel().init({
              uuid: '543afc88-345e-4fd8-818f-e192e38e8a4a',
              name: 'text',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Link',
          body: [
            "if (text.startsWith('ior:')) {",
            '  return new Link().init({',
            "    name: '',",
            '    folder: undefined,',
            '    ior: Ior.parse(text),',
            '  });',
            '}',
            "const segments = text.split('/');",
            "const name = segments.pop() ?? '';",
            'return new Link().init({',
            '  name: name,',
            '  folder: Link.folderOf(segments, undefined),',
            '  ior: undefined,',
            '});',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: 'c3a5a8e7-74c8-40a7-84ae-509674a9dac4',
          name: 'folderOf',
          parameters: [
            new ParameterModel().init({
              uuid: '55f25f24-ed3b-4de5-9814-ad14e9dc1d05',
              name: 'segments',
              type: 'string[]',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '2b4faf02-2bc1-4b3a-b50a-72534fe245ee',
              name: 'parent',
              type: 'DefaultFolder | undefined',
              defaultValue: '',
            }),
          ],
          returnType: 'DefaultFolder | undefined',
          body: [
            '// in memory, by name: a folder chain whose breadcrumb IS the relative path — nothing declared, nothing written',
            'const [first, ...rest] = segments;',
            'if (first === undefined) return parent;',
            'const folder = new DefaultFolder().init({',
            '  name: first,',
            '});',
            'parent?.add(folder);',
            'return Link.folderOf(rest, folder);',
          ],
          visibility: 'public',
          isStatic: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'c24e3652-966f-436e-b8ff-5855b26544fd',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '1790d6e1-dee4-43e0-881d-564f2fe2bd03',
          name: 'uses DefaultFolder',
          kind: 'dependency',
          source: '',
          target: 'DefaultFolder',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '1b7dcb3d-88f5-414c-bbda-8d717d0a170b',
          name: 'uses Ior',
          kind: 'dependency',
          source: '',
          target: 'Ior',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'baa730d1-f29f-4b2a-9f0b-33bd3b3f97b6',
          name: 'uses LinkModel',
          kind: 'dependency',
          source: '',
          target: 'LinkModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'e32debcc-8c78-4534-999b-4dd7344ae672',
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
