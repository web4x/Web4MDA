import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ScenarioUnit` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5). Spec 13 S3.
 */
export class ScenarioUnitDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'b5129948-929b-4683-b9ea-82c16d6567b0',
      name: 'ScenarioUnit',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['ScenarioUnitModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'e7fb63a8-52c1-46ea-8733-36be4098cfd1',
          name: 'ScenarioUnitModel',
          declaredBy: 'ScenarioUnitModel',
        }),
        new ImportModel().init({
          uuid: 'c29ffffa-2e14-45ef-a604-4e6de2b4363e',
          name: 'ScenarioIndex',
          declaredBy: 'ScenarioIndex',
        }),
        new ImportModel().init({
          uuid: '02ce5b9d-fa5c-4706-99c1-6b4d4cf61a5a',
          name: 'SpecIteration',
          declaredBy: 'SpecIteration',
        }),
        new ImportModel().init({
          uuid: '96d08ca9-b3d3-4cb2-8786-be14585ce388',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'af0a01be-bd2a-413e-9ede-403c4b1f6879',
          name: 'ior',
          parameters: [
          ],
          returnType: "string",
          body: [
            "return this.model.ior ?? '';",
          ],
          isGetter: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '2e4df642-0a87-4205-a273-d45a03c3d2b1',
          name: 'ownerIor',
          parameters: [
          ],
          returnType: "string",
          body: [
            "return this.model.ownerIor ?? '';",
          ],
          isGetter: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'ce1b9193-9aa1-4342-ae9e-4d2f90aea848',
          name: 'uuid',
          parameters: [
          ],
          returnType: "string",
          body: [
            "return this.model.model?.uuid ?? '';",
          ],
          isGetter: true,
          isOverride: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'd33eca8e-2775-4937-80c8-db09772e550f',
          name: 'links',
          parameters: [
          ],
          returnType: "string[]",
          body: [
            "return this.model.model?.links ?? [];",
          ],
          isGetter: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'e60e1db6-4389-45e5-a21e-af09ec14264e',
          name: 'copies',
          parameters: [
          ],
          returnType: "string[]",
          body: [
            "return this.model.model?.copies ?? [];",
          ],
          isGetter: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '1a6fc1d6-d9ce-4370-95fe-86727a8b6bf9',
          name: 'indexPath',
          parameters: [
          ],
          returnType: "string",
          body: [
            "return `EAMD.ucp/Scenario/Index/${new ScenarioIndex().init().pathOf(this.uuid)}`;",
          ],
          isGetter: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '17f87405-62a7-41e3-bc40-29279a0d443e',
          name: 'typePath',
          parameters: [
          ],
          returnType: "string",
          body: [
            "const speakable = this.model.model?.name || this.uuid;",
            "return `EAMD.ucp/Scenario/type/${this.ior.split('/').slice(3).join('/')}/${speakable}.scenario.json`;",
          ],
          isGetter: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'df142cdf-bb00-4407-90a7-8d1be0760c09',
          name: 'toJSON',
          parameters: [
          ],
          returnType: "{ ior: string; model: object; ownerIor: string }",
          body: [
            "return { ior: this.ior, model: this.model.model ?? { links: [], copies: [] }, ownerIor: this.ownerIor };",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'add574d4-94b3-4818-a0f0-f9b2e2dbb4b5',
          name: 'save',
          parameters: [
          ],
          returnType: "Promise<this>",
          body: [
            "// implemented in the following spec iteration (spec/scenario.md)",
            "return new SpecIteration().init().fail('ScenarioUnit.save');",
          ],
          isAsync: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'dd3437bf-1ea4-41ff-bd32-db1425ef86ef',
          name: 'load',
          parameters: [
          ],
          returnType: "Promise<this>",
          body: [
            "// implemented in the following spec iteration (spec/scenario.md)",
            "return new SpecIteration().init().fail('ScenarioUnit.load');",
          ],
          isAsync: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '0a5b05f1-bc4e-4347-a99a-9b48de949106',
          name: 'link',
          parameters: [
            new ParameterModel().init({
              uuid: '53a2c606-0ad7-4e94-9357-18136e1a6387',
              name: 'path',
              type: "string",
              defaultValue: "",
            }),
          ],
          returnType: "Promise<this>",
          body: [
            "// implemented in the following spec iteration (spec/scenario.md)",
            "return new SpecIteration().init().fail('ScenarioUnit.link');",
          ],
          isAsync: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '52dd516c-b7ec-465d-b3fa-5a0217af9a3c',
          name: 'unlink',
          parameters: [
            new ParameterModel().init({
              uuid: '64469780-9f5f-47d1-bb0d-d7fe54ef0735',
              name: 'path',
              type: "string",
              defaultValue: "",
            }),
          ],
          returnType: "Promise<this>",
          body: [
            "// implemented in the following spec iteration (spec/scenario.md)",
            "return new SpecIteration().init().fail('ScenarioUnit.unlink');",
          ],
          isAsync: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'e508ed14-4569-4520-8f5f-65af4e34a086',
          name: 'copyTo',
          parameters: [
            new ParameterModel().init({
              uuid: '84c0189a-be78-4e96-8542-044cbcf34528',
              name: 'target',
              type: "string",
              defaultValue: "",
            }),
          ],
          returnType: "Promise<this>",
          body: [
            "// implemented in the following spec iteration (spec/scenario.md)",
            "return new SpecIteration().init().fail('ScenarioUnit.copyTo');",
          ],
          isAsync: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'dbf73b43-423b-4402-bede-5598d3980131',
          name: 'sync',
          parameters: [
          ],
          returnType: "Promise<this>",
          body: [
            "// implemented in the following spec iteration (spec/scenario.md)",
            "return new SpecIteration().init().fail('ScenarioUnit.sync');",
          ],
          isAsync: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '7fd35a45-ff59-434b-9ad7-bd8e16525449',
          name: 'resolve',
          parameters: [
            new ParameterModel().init({
              uuid: 'f005eef6-d805-478b-afb6-c5e31ae9ba8a',
              name: 'ior',
              type: "string",
              defaultValue: "",
            }),
          ],
          returnType: "Promise<ScenarioUnit>",
          body: [
            "// implemented in the following spec iteration (spec/scenario.md)",
            "return new SpecIteration().init().fail('ScenarioUnit.resolve');",
          ],
          isAsync: true,
          visibility: 'public',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'ea398445-0f48-4df3-8b96-4b38c18f425c',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
}
