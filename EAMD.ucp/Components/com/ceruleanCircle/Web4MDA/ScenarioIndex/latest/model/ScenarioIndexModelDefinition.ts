import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ScenarioIndexModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class ScenarioIndexModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '2041fddd-14a3-42c9-a38a-f296cdf22d52',
      name: 'ScenarioIndexModel',
      description: 'The model generates the `ScenarioIndexModel` class; `M1Catalog.load()` collects it (rule 5). Spec 13 S3.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      imports: [
        new ImportModel().init({
          uuid: 'a0447ef0-85bd-4969-bc77-9bb06cc6ad90',
          name: 'InternetProfile',
          declaredBy: 'InternetProfile',
        }),
        new ImportModel().init({
          uuid: 'bbaf6d6d-af54-44f6-b439-673f3b55c7af',
          name: 'FileModel',
          declaredBy: 'FileModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'c7c19892-7f2a-4bd7-b62b-3bef61072f25',
          name: 'storeOutput',
          description: 'The store-output folder of a component, RELATIVE to the component folder (version, model folder, store-output folder) — INJECTED by the owner of the layout (M1Catalog.liveIndex, from M1Layout.storeOutputFolder), never written here: the index cannot import the layout (cycle). Empty = nothing injected: a part link is REFUSED by name, never guessed (oopPO F2).',
          type: 'string',
          visibility: 'public',
          initializer: "''",
        }),
        new AttributeModel().init({
          uuid: 'adecb6fd-c221-4bb5-87f1-9b077ecae326',
          name: 'owners',
          description: "Each catalogued class unit's OWNER component key, by the class unit's uuid (oopPO P5 Q2=A: derived by M1Catalog.owners(), never authored) — INJECTED by the owner of the layout (M1Catalog.liveIndex), never written here: the index cannot import the catalog (cycle). A unit the map does not name projects nowhere; keyed by uuid, never by name — an import or a part is NAMED like the class it points at.",
          type: 'Record<string, string>',
          visibility: 'public',
          initializer: '{}',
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
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '46b620dc-bdd5-44b1-b2b5-c541cb62bfd0',
          name: 'profile',
          description: 'The authority of the store. DEFAULT = localhost:8080, profile named default — visibly a placeholder; a deployment sets its real InternetProfile through this model (Tron R7a). A production host is never committed as data.',
          kind: 'contains',
          source: 'ScenarioIndexModel',
          target: 'InternetProfile',
          multiplicity: '1',
          redefines: '',
          initializer: "new InternetProfile().init({\n    name: 'default',\n    tag: 0,\n    host: 'localhost',\n    port: 8080,\n    objectKey: undefined,\n  })",
        }),
        new RelationshipModel().init({
          uuid: '2cbb02b8-6a74-4e89-8582-01f0d70f4dfd',
          name: 'uses InternetProfile',
          kind: 'dependency',
          source: '',
          target: 'InternetProfile',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'acbcd55e-a116-4347-b2c1-834aad61d56d',
          name: 'uses FileModel',
          kind: 'dependency',
          source: '',
          target: 'FileModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
