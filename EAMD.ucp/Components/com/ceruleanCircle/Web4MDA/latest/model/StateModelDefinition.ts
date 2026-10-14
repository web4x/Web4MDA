import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../src/ts/EAM/layer3/AttributeModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `StateModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class StateModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '5b0e3d0a-7a4f-4c51-9d0e-2f7c8b6a1e93',
      name: 'StateModel',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      attributes: [
        new AttributeModel().init({
          uuid: 'c7a2e5f1-3b84-4d6a-a0e9-58d1f2b7c4a6',
          name: 'position',
          type: 'number',
          visibility: 'public',
          initializer: 'Defaults.position',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'a7386f45-9370-46c7-b1d0-a0b2b326b361',
          name: 'isState',
          returnType: 'true',
          body: [
            'return true;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '0e4b9c7d-2f18-4a35-b6e2-9d7a1c3f5b08',
          name: 'extends FieldModel',
          kind: 'generalization',
          source: '',
          target: 'FieldModel',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'bd31abd5-2c8a-4ee6-962b-a53b7f9518a7',
          name: 'uses Defaults',
          kind: 'dependency',
          source: '',
          target: 'Defaults',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'a91f6d2e-4c7b-4e08-8b35-1d6e9f2a7c40',
          name: 'uses FieldModel',
          kind: 'dependency',
          source: '',
          target: 'FieldModel',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
      ],
    });
  }
}
