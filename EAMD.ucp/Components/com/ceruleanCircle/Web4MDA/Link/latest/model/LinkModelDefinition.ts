import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `LinkModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class LinkModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '79d9ff1a-2626-4fce-8252-a05b8cf5919f',
      name: 'LinkModel',
      description: 'A link of a scenario unit: a remote `ior` end, OR a local ln link = a `folder` end + its file `name`; its relative path is DERIVED, never stored (eamd-ucp.md AC2). Spec 14 I1.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      imports: [
        new ImportModel().init({
          uuid: '8bc79bed-6d63-4c5f-b6c6-5f54b612601e',
          name: 'DefaultFolder',
          declaredBy: 'DefaultFolder',
        }),
        new ImportModel().init({
          uuid: '77897797-938c-4ef0-b68f-528cc8fbfd8a',
          name: 'Ior',
          declaredBy: 'Ior',
        }),
        new ImportModel().init({
          uuid: 'cbe46ea2-c4bb-4152-a520-3c14cc146539',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '915a8b71-63c7-4c89-9937-13188831fb1c',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '4d5f3b9e-03e5-494f-a732-8743ce4e5c5c',
          name: 'folder',
          kind: 'contains',
          source: 'LinkModel',
          target: 'DefaultFolder',
          multiplicity: '0..1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'cba5482a-04c8-40ea-9158-a520a9e3be63',
          name: 'ior',
          kind: 'contains',
          source: 'LinkModel',
          target: 'Ior',
          multiplicity: '0..1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '892055ea-0202-498d-b0d2-b01d8817e555',
          name: 'uses DefaultFolder',
          kind: 'dependency',
          source: '',
          target: 'DefaultFolder',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'f6014a19-590e-4ca8-8bb3-3e934fcc46e6',
          name: 'uses Ior',
          kind: 'dependency',
          source: '',
          target: 'Ior',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'bf13c305-56dd-4ff9-9e18-ae57e7ce6b1b',
          name: 'uses ItemModel',
          kind: 'dependency',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
