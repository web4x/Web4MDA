import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ItemModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class ItemModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'f14f1305-ad7f-4aee-a3d5-72acaaa8e7fb',
      name: 'ItemModel',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isAbstract: true,
      imports: [
        new ImportModel().init({
          uuid: '5f612a49-c819-4e53-9d80-6cf12e961021',
          name: 'Defaults',
          declaredBy: 'Defaults',
        }),
        new ImportModel().init({
          uuid: '684ad750-9f61-4815-9f14-49bfb5229ca5',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'b1252fa5-ed3e-4c30-ac22-4eb7350a4b76',
          name: 'ModelUnit',
          declaredBy: 'ModelUnit',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '3b9209c8-478b-42b9-8b63-9583324456bb',
          name: 'displayName',
          type: '',
          visibility: 'public',
          initializer: 'Defaults.displayNameOf(this.name)',
        }),
        new AttributeModel().init({
          uuid: 'f693ffe7-6180-4af9-a094-ddca7f701935',
          name: 'icon',
          type: '',
          visibility: 'public',
          initializer: 'Defaults.icon',
        }),
        new AttributeModel().init({
          uuid: '8af6ddbb-290b-42e8-9f7d-0ce1f7dd42ac',
          name: 'badge',
          type: '',
          visibility: 'public',
          initializer: 'Defaults.badge',
        }),
        new AttributeModel().init({
          uuid: '443bc46d-59d9-419f-bc99-2269e7e0aacd',
          name: 'description',
          type: '',
          visibility: 'public',
          initializer: 'Defaults.description',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '45910ed8-2f0c-4d6b-a670-5db46c08b9f2',
          name: 'init',
          parameters: [
            new ParameterModel().init({
              uuid: '2b6e4ff1-c9ae-41b7-8e08-5786b2c47dfd',
              name: 'json',
              type: 'Init<this>',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'super.init(json);',
            "if (!('displayName' in json) && this.displayName === '') this.displayName = Defaults.displayNameOf(this.name); // the class's own value stays",
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'd81a199d-f1e6-48e8-a957-45ac9c377947',
          name: 'extends ModelUnit',
          kind: 'generalization',
          source: '',
          target: 'ModelUnit',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '30f183bb-d51d-4c8d-b5d9-c00a8df980d5',
          name: 'uses Defaults',
          kind: 'dependency',
          source: '',
          target: 'Defaults',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'a7291731-df67-4efd-87c5-38613037d0d1',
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
          uuid: 'df545e93-2e6e-4850-8b8a-24b4ee5eed91',
          name: 'uses ModelUnit',
          kind: 'dependency',
          source: '',
          target: 'ModelUnit',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
