import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `Displayable` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class DisplayableDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '58ef1bf3-87ea-4ea4-a63c-219958631dca',
      name: 'Displayable',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isAbstract: true,
      isInterface: true,
      imports: [
        new ImportModel().init({
          uuid: '05c6df89-e83f-4b9b-aae5-3d6690896dbc',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'b672848e-d62e-49bf-b71f-0a4b1409ec16',
          name: 'name',
          returnType: 'string',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '193add81-ab6a-46b6-9559-afd12930bb20',
          name: 'displayName',
          returnType: 'string',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'e6a3f238-10ee-412e-bc29-fc3f2731fecf',
          name: 'icon',
          returnType: 'string',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '760203c1-1e66-425f-965b-575db930f9d0',
          name: 'badge',
          returnType: 'string',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '456a805e-b2a3-47de-9117-f548804ecf7a',
          name: 'description',
          returnType: 'string',
          visibility: 'public',
          isAbstract: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'e145ada2-2cc8-4b25-966a-0c294ab3b202',
          name: 'extends Interface',
          kind: 'generalization',
          source: '',
          target: 'Interface',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'ae003e04-893e-44a4-b5ba-4da181ef576f',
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
