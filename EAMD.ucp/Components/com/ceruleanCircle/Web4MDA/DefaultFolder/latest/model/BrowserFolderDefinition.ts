import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `BrowserFolder` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class BrowserFolderDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'b0961866-e6d4-430e-ab02-cc577916ebc4',
      name: 'BrowserFolder',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isEntry: true,
      typeArguments: { UcpComponent: ['FileModel'] },
      imports: [
        new ImportModel().init({
          uuid: '59b0a5c4-4400-437c-996b-eede521ab073',
          name: 'BrowserFile',
          declaredBy: 'BrowserFile',
        }),
        new ImportModel().init({
          uuid: 'be283035-36b8-4480-a5be-993d93dafda0',
          name: 'DefaultFile',
          declaredBy: 'DefaultFile',
        }),
        new ImportModel().init({
          uuid: 'aacf36d1-a079-4094-b9f1-6b76f41c788e',
          name: 'DefaultFolder',
          declaredBy: 'DefaultFolder',
        }),
        new ImportModel().init({
          uuid: '9fa0cceb-9620-4f92-aa49-8c48bfb3e3c7',
          name: 'FileModel',
          declaredBy: 'FileModel',
        }),
        new ImportModel().init({
          uuid: 'e475220b-8d24-4e41-ad96-0603611fef45',
          name: 'FileServer',
          declaredBy: 'FileServer',
        }),
        new ImportModel().init({
          uuid: '3ccb5243-8076-4b8a-bea7-5c55e7a65cba',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
        new ImportModel().init({
          uuid: '09df2cb0-4c83-4026-8433-e7f6350cf1f7',
          name: 'Process',
          declaredBy: 'Process',
          isInterface: true,
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '74e31335-768e-42c7-b726-2ba8b73cd6b3',
          name: 'exists',
          returnType: 'Promise<boolean>',
          body: [
            "return (await FileServer.ask(this, 'folder.exists')) === true;",
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '1c5253a0-2229-44d7-9f23-87b17c0191bf',
          name: 'existsSync',
          returnType: 'boolean',
          body: [
            "return this.refuse('existsSync');",
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '36f2d8b8-f373-4c0e-8a00-ea8c03f88d0c',
          name: 'remove',
          returnType: 'Promise<this>',
          body: [
            "await FileServer.ask(this, 'folder.remove');",
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '3243f152-58dc-49dc-89bb-468a8fad5876',
          name: 'create',
          returnType: 'Promise<this>',
          body: [
            "await FileServer.ask(this, 'folder.create');",
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'd1862dc0-02ba-48bd-bcb7-c4f7df85e5d5',
          name: 'list',
          returnType: 'Promise<Array<DefaultFile | DefaultFolder>>',
          body: [
            'const entries = await FileServer.entries(this);',
            "return entries.map((e) => (e.kind === 'folder' ? this.folder(e.name) : this.file(e.name)));",
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '92c53d55-88d8-410b-8b1e-9722449fad0f',
          name: 'fileKind',
          returnType: 'new () => DefaultFile',
          body: [
            'return BrowserFile;',
          ],
          visibility: 'protected',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '97faa8a0-8af7-4845-a9bb-54093ded3c6d',
          name: 'folderKind',
          returnType: 'new () => DefaultFolder',
          body: [
            'return BrowserFolder;',
          ],
          visibility: 'protected',
          isOverride: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '1afbdf3d-dbd5-434a-be27-bfb096ccd28b',
          name: 'extends DefaultFolder',
          kind: 'generalization',
          source: '',
          target: 'DefaultFolder',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'df8bb867-56ed-4f90-b4c2-7600094cb66c',
          name: 'implements Process',
          kind: 'realization',
          source: '',
          target: 'Process',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '14bf8c4d-5e0f-4fb9-aade-3e9fbb96363c',
          name: '',
          kind: 'containedBy',
          source: 'BrowserFolder',
          target: 'DefaultFolder',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'efb300e5-56f3-4f2a-a2f4-ce66a72616ba',
          name: 'uses BrowserFile',
          kind: 'dependency',
          source: '',
          target: 'BrowserFile',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '4372ebdc-84b4-4e34-958f-893280bbd3b6',
          name: 'uses DefaultFile',
          kind: 'dependency',
          source: '',
          target: 'DefaultFile',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '7147a7e8-b850-4038-8755-0df44b08c27b',
          name: 'uses DefaultFolder',
          kind: 'dependency',
          source: '',
          target: 'DefaultFolder',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '47780c88-dfd4-401a-908e-4b27fd13b9a9',
          name: 'uses FileModel',
          kind: 'dependency',
          source: '',
          target: 'FileModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'c87f5802-1d39-4b2a-8ea4-03dd1c482bdb',
          name: 'uses FileServer',
          kind: 'dependency',
          source: '',
          target: 'FileServer',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '85a2e697-b964-45b7-8406-d1b3a7874e55',
          name: 'uses Interface',
          kind: 'dependency',
          source: '',
          target: 'Interface',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '2538d42a-e078-4382-b751-5bf0b6019474',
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
