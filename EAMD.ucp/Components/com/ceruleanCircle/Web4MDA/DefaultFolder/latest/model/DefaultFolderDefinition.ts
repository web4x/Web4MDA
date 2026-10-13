import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `DefaultFolder` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class DefaultFolderDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '673a629c-a6c6-4ddb-bd34-110bf2c1333a',
      name: 'DefaultFolder',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isEntry: true,
      typeArguments: { UcpComponent: ['FileModel'] },
      imports: [
        new ImportModel().init({
          uuid: '5ec835e2-849c-4d21-bdaf-0570ad0206a5',
          name: 'DefaultFile',
          declaredBy: 'DefaultFile',
        }),
        new ImportModel().init({
          uuid: 'e63da4e1-311b-4c7c-b5d7-093725935177',
          name: 'FileModel',
          declaredBy: 'FileModel',
        }),
        new ImportModel().init({
          uuid: 'df5df94f-f967-4ca6-bae5-21b6192c1ce3',
          name: 'Folder',
          declaredBy: 'Folder',
          isInterface: true,
        }),
        new ImportModel().init({
          uuid: '1ec8797c-ea26-4854-bf94-cf4ab25ebe33',
          name: 'Interface',
          declaredBy: 'Interface',
        }),
        new ImportModel().init({
          uuid: 'e90cf07b-2f3e-44af-b917-3c0a4c2665de',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '40b78e46-40e0-4479-98a3-edfc49ea5724',
          name: 'exists',
          returnType: 'Promise<boolean>',
          body: [
            "return this.refuse('exists');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'e2891e55-7c26-460b-8790-021b05e5aeca',
          name: 'existsSync',
          returnType: 'boolean',
          body: [
            "return this.refuse('existsSync');",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '08d27a8f-3b6c-484d-95b6-61378e556fab',
          name: 'remove',
          returnType: 'Promise<this>',
          body: [
            "return this.refuse('remove');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'c01ed09d-dff9-4442-b8e2-a7a63d8b9dfb',
          name: 'create',
          returnType: 'Promise<this>',
          body: [
            "return this.refuse('create');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'ee5a04eb-19af-4d66-9359-b2be81f182a6',
          name: 'list',
          returnType: 'Promise<Array<DefaultFile | DefaultFolder>>',
          body: [
            "return this.refuse('list');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'ca6e37ab-2800-4a0a-b5d2-a258f49e0009',
          name: 'filePaths',
          description: 'Every file BELOW this folder, at any depth, as its path — depth first, by name (a link counts as a file); none when the folder is not there. ONE listing owned by the folder (P6), so a caller that only compares paths builds no unit per entry.',
          returnType: 'Promise<string[]>',
          body: [
            "return this.refuse('filePaths');",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '5e59233a-f55e-4fbe-83cb-500b83b33e5e',
          name: 'file',
          parameters: [
            new ParameterModel().init({
              uuid: '8220ca78-b453-4464-857b-26cbc71617db',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'DefaultFile',
          body: [
            'const held = this.children.find((c) => c.name === name);',
            'if (held instanceof DefaultFile) return held;',
            "if (held !== undefined) throw new Error(`${this.path}: '${name}' is a ${held.constructor.name}, not a file`);",
            'const created = new this.fileKind().init({',
            '  name: name,',
            '});',
            'this.add(created);',
            'return created;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '2711268c-4107-4566-8474-b69a1ecc3692',
          name: 'folder',
          parameters: [
            new ParameterModel().init({
              uuid: '012f425f-dafa-4dcf-be01-430f558e6b49',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'DefaultFolder',
          body: [
            'const held = this.children.find((c) => c.name === name);',
            'if (held instanceof DefaultFolder) return held;',
            "if (held !== undefined) throw new Error(`${this.path}: '${name}' is a ${held.constructor.name}, not a folder`);",
            'const created = new this.folderKind().init({',
            '  name: name,',
            '});',
            'this.add(created);',
            'return created;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '53411850-1110-4540-8d5c-92a547adf547',
          name: 'fileKind',
          returnType: 'new () => DefaultFile',
          body: [
            'return DefaultFile;',
          ],
          visibility: 'protected',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '046da577-4478-4c33-892b-a67a3e41b1c1',
          name: 'folderKind',
          returnType: 'new () => DefaultFolder',
          body: [
            'return DefaultFolder;',
          ],
          visibility: 'protected',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '03bc73ba-c54a-436b-b24c-fa6d5a8642b5',
          name: 'refuse',
          parameters: [
            new ParameterModel().init({
              uuid: '8e2e0132-f7d2-4abb-8e54-1d092efd76e4',
              name: 'operation',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'never',
          body: [
            "throw new Error(`${this.constructor.name}.${operation}(): the folder-unit contract has no I/O here — use NodeJSFolder (Node) or BrowserFolder (browser) for '${this.path}'`);",
          ],
          visibility: 'protected',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'cc0b8070-2022-4847-9bda-c0dd6d522468',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '92f040c0-f606-42f5-b8b3-633b2231b507',
          name: 'implements Folder',
          kind: 'realization',
          source: '',
          target: 'Folder',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'ad5add85-7738-4506-b7ba-c2d9f7f550e9',
          name: 'uses DefaultFile',
          kind: 'dependency',
          source: '',
          target: 'DefaultFile',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '6b639746-96ff-462f-ba74-0747234b5976',
          name: 'uses FileModel',
          kind: 'dependency',
          source: '',
          target: 'FileModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'b6446557-34ff-4e03-8a2e-70c99970bb0f',
          name: 'uses Folder',
          kind: 'dependency',
          source: '',
          target: 'Folder',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '83aa82fe-2014-491a-8c02-85e6a6aa838b',
          name: 'uses Interface',
          kind: 'dependency',
          source: '',
          target: 'Interface',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '055b2417-8a70-4ff1-942c-8924097fd5fb',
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
