import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `NpmDependency` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class NpmDependencyDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '7cf76ee1-77af-4ab8-9255-bec0be0b0640',
      name: 'NpmDependency',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isEntry: true,
      typeArguments: { UcpComponent: ['NpmDependencyModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'b458e97d-256e-4fdb-81b7-79ac9dd637df',
          name: 'NpmDependencyModel',
          declaredBy: 'NpmDependencyModel',
        }),
        new ImportModel().init({
          uuid: '82508bce-08c9-4466-b19c-83b2831d6fa4',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'fdbaea61-16c8-49fd-bf68-db3152e6227a',
          name: 'range',
          returnType: 'string',
          body: [
            "return this.model.range ?? '';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'a7bf35da-b5cb-412a-8565-a8d41aa6ddf8',
          name: 'isDev',
          returnType: 'boolean',
          body: [
            'return this.model.isDev === true;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '3fe2b69d-0056-4270-a680-e41b2ceb5c4e',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '16371a78-a7fb-48a1-8ec0-dc43fff659a1',
          name: 'uses NpmDependencyModel',
          kind: 'dependency',
          source: '',
          target: 'NpmDependencyModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '2337f0a2-8fd5-4f69-baec-fcefc92029da',
          name: 'uses UcpComponent',
          kind: 'dependency',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
