import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `Tree` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class TreeDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '9fa9afa2-dd64-40b5-bbff-c67ca12c3ef6',
      name: 'Tree',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isAbstract: true,
      isInterface: true,
      typeParameters: ['C extends Tree<any> = Tree<any>'],
      imports: [
        new ImportModel().init({
          uuid: 'd0d67a12-40c4-49b8-90e2-fcc76cc6107e',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '84541e87-fc75-40b9-a37c-5779a2dd2812',
          name: 'extends Interface',
          kind: 'generalization',
          source: '',
          target: 'Interface',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'b8be8d46-1762-47c8-bc12-6c6ad553e8d2',
          name: 'parent',
          kind: 'containedBy',
          source: 'Tree',
          target: 'Tree',
          multiplicity: '0..1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'e04f60e5-3e14-46bf-92e1-8fe95427d948',
          name: 'children',
          kind: 'contains',
          source: 'Tree',
          target: 'C',
          multiplicity: '0..n',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '1f12b183-59fe-422f-9057-09a482d9b872',
          name: 'uses Interface',
          kind: 'dependency',
          source: '',
          target: 'Interface',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
