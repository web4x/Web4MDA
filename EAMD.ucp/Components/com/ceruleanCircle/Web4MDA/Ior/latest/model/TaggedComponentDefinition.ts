import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `TaggedComponent` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class TaggedComponentDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '20fb4a7d-2600-4798-a1c0-81c0c152db02',
      name: 'TaggedComponent',
      description: 'Abstract CORBA TaggedComponent `{tag, data}`: the extension slot. Its JSON is the raw `data` when held (an unknown tag, preserved), else `{tag}`; SecureTransport (I3) is the first known one. Spec 14 I1.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.Ior',
      isAbstract: true,
      typeParameters: ['M extends TaggedComponentModel = TaggedComponentModel'],
      typeArguments: { UcpComponent: ['M'] },
      imports: [
        new ImportModel().init({
          uuid: '4234f187-4499-4c9d-97d6-a8e5321d4f61',
          name: 'TaggedComponentModel',
          declaredBy: 'TaggedComponentModel',
        }),
        new ImportModel().init({
          uuid: '902b50c3-f36a-4159-b15f-365c8c7f4dfa',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '2bd220aa-1eb3-40e9-8d76-2ac4c1c79b9e',
          name: 'tag',
          returnType: 'number',
          body: [
            'return this.model.tag ?? 0;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'be609cad-e253-4256-af30-27d484855848',
          name: 'json',
          returnType: 'Record<string, unknown>',
          body: [
            "const data = this.model.data ?? '';",
            "return data === '' ? { tag: this.tag } : JSON.parse(data);",
          ],
          visibility: 'public',
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'e8cbf30b-36d6-4227-9d99-6316177c5bd6',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '27e4d13c-1bac-45e4-b0b7-1eb04d47f3f6',
          name: 'uses TaggedComponentModel',
          kind: 'dependency',
          source: '',
          target: 'TaggedComponentModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '0f011312-6ca5-49c3-839a-1ade13b1f0b8',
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
