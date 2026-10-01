import { AttributeModel } from '../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ScenarioIndexModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5). Spec 13 S3.
 */
export class ScenarioIndexModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '2041fddd-14a3-42c9-a38a-f296cdf22d52',
      name: 'ScenarioIndexModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: 'bbaf6d6d-af54-44f6-b439-673f3b55c7af',
          name: 'FileModel',
          declaredBy: 'FileModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'a82e36ca-eba3-4839-8945-821314436d9b',
          name: 'host',
          type: "",
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: '25add750-49bd-49f6-b654-ced302dcc094',
          name: 'port',
          type: "",
          visibility: 'public',
          initializer: "0",
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '0b6322af-23b1-4a7b-932f-2b97710ca4e6',
          name: 'extends FileModel',
          kind: 'generalization',
          source: '',
          target: 'FileModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
}
