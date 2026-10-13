import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `Component` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class ComponentDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '67f78c3d-5a14-4873-8d83-0ec891144c68',
      name: 'Component',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isAbstract: true,
      isInterface: true,
      imports: [
        new ImportModel().init({
          uuid: 'bed95722-f7d5-4899-8a18-21a932679e49',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: 'c8f23479-89e5-473d-9d2e-99275d5e0040',
          name: 'Tree',
          declaredBy: 'Tree',
          isInterface: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '86ff5251-29a9-4c3d-b9c6-981bb67c30c8',
          name: 'init',
          parameters: [
            new ParameterModel().init({
              uuid: 'b00642b3-2ab2-4e09-a586-00a3745c60ce',
              name: 'json',
              type: 'Model | object',
              defaultValue: '',
              isOptional: true,
            }),
          ],
          returnType: 'this',
          visibility: 'public',
          isAbstract: true,
        }),
        new MethodModel().init({
          uuid: '6b84b8c8-bae0-4c90-aef1-8549e551b206',
          name: 'isInitialized',
          returnType: 'boolean',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '531a91ae-a0e6-42f7-a640-1eeccac46f1d',
          name: 'extends Tree',
          kind: 'generalization',
          source: '',
          target: 'Tree',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'ea507b79-1101-4edc-abb9-b91fa2f4f9b9',
          name: 'uses Model',
          kind: 'dependency',
          source: '',
          target: 'Model',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'ec63130b-686b-427a-bf09-c1613bed134e',
          name: 'uses Tree',
          kind: 'dependency',
          source: '',
          target: 'Tree',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
