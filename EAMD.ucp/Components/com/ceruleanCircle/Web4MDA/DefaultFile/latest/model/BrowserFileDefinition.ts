import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `BrowserFile` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class BrowserFileDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '0133f226-e98d-4e02-9574-567469d912af',
      name: 'BrowserFile',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isEntry: true,
      typeArguments: { UcpComponent: ['FileModel'] },
      imports: [
        new ImportModel().init({
          uuid: '75fbba3f-7a11-47eb-84c7-eb52abbc2f98',
          name: 'DefaultFile',
          declaredBy: 'DefaultFile',
        }),
        new ImportModel().init({
          uuid: '4087573e-1513-43e4-929b-41634f2e60d3',
          name: 'FileModel',
          declaredBy: 'FileModel',
        }),
        new ImportModel().init({
          uuid: 'c54389be-aa1a-4c31-af71-6ab03582729f',
          name: 'FileServer',
          declaredBy: 'FileServer',
        }),
        new ImportModel().init({
          uuid: '8830ecd1-4710-42f5-ae4f-ea805e231882',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
        new ImportModel().init({
          uuid: '452a1180-b53c-4f5c-a2e0-f71c52029abe',
          name: 'Process',
          declaredBy: 'Process',
          isInterface: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'bdb85f17-513b-4433-9da0-d81010560f64',
          name: 'read',
          returnType: 'Promise<string>',
          body: [
            "return String(await FileServer.ask(this, 'file.read'));",
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '9077f2ee-6b17-4a0e-bff5-f69c87d6d682',
          name: 'write',
          parameters: [
            new ParameterModel().init({
              uuid: '6e9e28cc-fc30-4150-814c-42b4ad260d68',
              name: 'text',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            "await FileServer.ask(this, 'file.write', text);",
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '1be21de6-0692-4b18-9de5-02708a1abda0',
          name: 'exists',
          returnType: 'Promise<boolean>',
          body: [
            "return (await FileServer.ask(this, 'file.exists')) === true;",
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '63116824-eb88-47cf-8212-82397b268ec4',
          name: 'remove',
          returnType: 'Promise<this>',
          body: [
            "await FileServer.ask(this, 'file.remove');",
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'e88961bd-7485-4ec5-b403-9e7e51621200',
          name: 'link',
          parameters: [
            new ParameterModel().init({
              uuid: '4cbb7d24-3297-4392-a1dd-28e6184fcf4b',
              name: '_target',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            "return this.refuse('link');",
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '67a5955c-f77f-4d9b-8b0c-edc547be6cf2',
          name: 'copyTo',
          parameters: [
            new ParameterModel().init({
              uuid: 'd4333440-7057-489d-89b6-e8dc9f406de6',
              name: '_target',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            "return this.refuse('copyTo');",
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '7c67783b-9107-43fc-ba2d-b7a067df247a',
          name: 'extends DefaultFile',
          kind: 'generalization',
          source: '',
          target: 'DefaultFile',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'c51ce26a-410e-494a-9496-50c4c2a2935d',
          name: 'implements Process',
          kind: 'realization',
          source: '',
          target: 'Process',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'bb39293a-94f3-4603-942c-a8b87d670749',
          name: '',
          kind: 'containedBy',
          source: 'BrowserFile',
          target: 'DefaultFile',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'ac3bca44-d75d-4667-af60-c97f95ed2908',
          name: 'uses DefaultFile',
          kind: 'dependency',
          source: '',
          target: 'DefaultFile',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '70e02215-cfec-4aec-a75a-bbeae25d8569',
          name: 'uses FileModel',
          kind: 'dependency',
          source: '',
          target: 'FileModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '2f683933-16a3-4f48-858c-356af94b4b3d',
          name: 'uses FileServer',
          kind: 'dependency',
          source: '',
          target: 'FileServer',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '525b34b5-f7fc-4f15-9c26-3c6ee153fb61',
          name: 'uses Interface',
          kind: 'dependency',
          source: '',
          target: 'Interface',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'e97f9997-934a-4b6b-99e5-3bc4bb111b63',
          name: 'uses Process',
          kind: 'dependency',
          source: '',
          target: 'Process',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
