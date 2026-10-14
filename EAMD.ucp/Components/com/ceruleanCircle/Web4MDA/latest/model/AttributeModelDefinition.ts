import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../src/ts/EAM/layer3/AttributeModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `AttributeModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class AttributeModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'b122b02a-d7f9-4797-87b2-1e451da882a2',
      name: 'AttributeModel',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      methods: [
        new MethodModel().init({
          uuid: '3b92bb33-c846-43a7-9e91-da3f758a2c96',
          name: 'isState',
          returnType: 'false',
          body: [
            'return false;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '3c8662f7-8ffa-4c98-b2b1-5d352632f9b7',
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
          uuid: '775925fd-9d00-44aa-99c7-479cd1389241',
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
