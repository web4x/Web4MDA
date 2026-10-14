import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `Package` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class PackageDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '08fc43c4-9149-4351-a281-b95aa5fbf31b',
      name: 'Package',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isEntry: true,
      typeArguments: { UcpComponent: ['PackageModel'] },
      methods: [
        new MethodModel().init({
          uuid: 'c0b3e20b-cec0-4943-b343-059cae850340',
          name: 'add',
          parameters: [
            new ParameterModel().init({
              uuid: '1d2b41f6-87d3-40ea-8606-b09c587d91d8',
              name: 'child',
              type: 'UcpComponent',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'if (!(child instanceof UcpComponent)) throw new Error(`${this.name}: a Package holds UcpComponents only — ${String(child)} is not one`);',
            'return super.add(child);',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '3699ed32-f943-40ce-9807-31cdc12d6f77',
          name: 'components',
          returnType: 'UcpComponent[]',
          body: [
            'return this.children.filter((c) => c instanceof UcpComponent).filter((c) => !(c instanceof Namespace));',
          ],
          visibility: 'public',
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'e97ecb3e-b540-4c16-8245-061b86d46cae',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'e5e79106-0df5-41f6-8ecb-094f1d79054c',
          name: 'uses Namespace',
          kind: 'dependency',
          source: '',
          target: 'Namespace',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'a2179301-308d-4d3a-bcd0-2099d8ba6588',
          name: 'uses PackageModel',
          kind: 'dependency',
          source: '',
          target: 'PackageModel',
          multiplicity: '1',
          redefines: '',
          type: '',
          visibility: 'public',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '6e8bd183-cab1-42fc-a97c-a9787f486cd5',
          name: 'uses UcpComponent',
          kind: 'dependency',
          source: '',
          target: 'UcpComponent',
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
