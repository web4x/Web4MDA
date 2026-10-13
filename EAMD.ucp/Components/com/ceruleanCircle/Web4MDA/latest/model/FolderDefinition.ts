import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `Folder` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class FolderDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '64e8e121-9b4b-4f2a-871a-07c3bdeecd9d',
      name: 'Folder',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isAbstract: true,
      isInterface: true,
      imports: [
        new ImportModel().init({
          uuid: '5ecb182c-6589-4b16-8de3-84eb03a905ec',
          name: 'File',
          declaredBy: 'File',
          isInterface: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '31edb47f-8727-45cc-b943-70254e8f7c85',
          name: 'add',
          parameters: [
            new ParameterModel().init({
              uuid: 'df32995a-d705-4e04-aaa1-3d59d7dec552',
              name: 'child',
              type: 'File',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          visibility: 'public',
          isAbstract: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '5f3d9f6a-4c8f-405d-88de-0c6c9dc5ac87',
          name: 'extends File',
          kind: 'generalization',
          source: '',
          target: 'File',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '21b71f5e-cb3b-4b75-879d-f88baa59eaf4',
          name: 'children',
          kind: 'contains',
          source: 'Folder',
          target: 'File',
          multiplicity: '0..n',
          redefines: 'children',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '6b073c59-66fe-4cc9-8234-51cf210bc974',
          name: 'uses File',
          kind: 'dependency',
          source: '',
          target: 'File',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
