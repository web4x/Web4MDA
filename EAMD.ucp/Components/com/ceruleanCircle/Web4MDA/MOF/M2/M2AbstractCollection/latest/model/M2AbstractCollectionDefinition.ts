import { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `M2AbstractCollection` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class M2AbstractCollectionDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'a9e91279-65c9-4406-90f3-c34e8472053f',
      name: 'M2AbstractCollection',
      level: 'M2',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA.MOF.M2',
      component: 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractCollection',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: 'c72b9699-aac6-4b1a-8a47-085311acfd8f',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: '93f8a4b1-6d68-4f2a-906e-aecddfeb6f7a',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '7da4e5b1-8cae-479d-8797-fa22670453bd',
          name: 'RelationshipModel',
          declaredBy: 'RelationshipModel',
        }),
        new ImportModel().init({
          uuid: '25dedde6-f067-4f7c-89ba-461015f57a47',
          name: 'M2AbstractRelationship',
          declaredBy: 'M2AbstractRelationship',
        }),
        new ImportModel().init({
          uuid: 'b494548f-9511-4f3e-82d9-76f782bd1afa',
          name: 'M3Relationship',
          declaredBy: 'M3Relationship',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'aea8ab51-8c6a-4866-a682-84e6da99522f',
          name: 'multiplicity',
          returnType: "RelationshipModel['multiplicity']",
          body: [
            "return this.relationship.multiplicity === '' ? '0..n' : this.relationship.multiplicity;",
          ],
          visibility: 'public',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'a4132b44-43f1-4136-90e3-b1875bdf1998',
          name: 'defaults',
          returnType: 'Init<RelationshipModel>',
          body: [
            'return {',
            '  ...super.defaults(),',
            "  multiplicity: '0..n',",
            '};',
          ],
          visibility: 'protected',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '2991beed-0fa1-45dd-9f56-3f9960c13dc7',
          name: 'extends M2AbstractRelationship',
          kind: 'generalization',
          source: '',
          target: 'M2AbstractRelationship',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '02f385a2-16c2-46d8-bee1-9988f0e17951',
          name: 'instanceOf M3Relationship',
          description: 'instanceOf: RECORDED in git history bb0656d^ (the inc-1-removed factory of M2AbstractCollection called new M3Relationship()) — spec/mof-self.md rule 2',
          kind: 'instanceOf',
          source: '',
          target: 'M3Relationship',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
