import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `File` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class FileDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '7c6652dc-cbb2-4b2d-84e4-f3e0b10d655f',
      name: 'File',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isAbstract: true,
      isInterface: true,
      imports: [
        new ImportModel().init({
          uuid: '05797d49-9e76-407e-a295-a42968368d5d',
          name: 'Tree',
          declaredBy: 'Tree',
          isInterface: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '081d7f93-575d-4c1f-ae09-dd83654cd36a',
          name: 'path',
          returnType: 'string',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'c7bf8134-405d-4bf8-8889-dfe8862463d8',
          name: 'extends Tree',
          kind: 'generalization',
          source: '',
          target: 'Tree',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '9f5fe8cb-d715-40c5-8d28-bc3e2fd0fa0f',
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
