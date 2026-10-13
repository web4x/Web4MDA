import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `NodeJSFolder` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class NodeJSFolderDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'ff69e191-0a79-4e8e-9082-5ccff418106b',
      name: 'NodeJSFolder',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isEntry: true,
      typeArguments: { UcpComponent: ['FileModel'] },
      imports: [
        new ImportModel().init({
          uuid: '2aba60b1-74e2-459f-bf87-4db72a93da34',
          name: 'DefaultFile',
          declaredBy: 'DefaultFile',
        }),
        new ImportModel().init({
          uuid: '3c5a5803-6011-42df-bc91-e76eb6a00d83',
          name: 'DefaultFolder',
          declaredBy: 'DefaultFolder',
        }),
        new ImportModel().init({
          uuid: 'a6f345af-2823-450e-8591-22a5833b6446',
          name: 'FileModel',
          declaredBy: 'FileModel',
        }),
        new ImportModel().init({
          uuid: 'd85b2f54-fcf6-40d1-9eaa-38b796291a06',
          name: 'NodeJSFile',
          declaredBy: 'NodeJSFile',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'd99973c9-14da-4030-ae9f-f509565bec61',
          name: 'exists',
          returnType: 'Promise<boolean>',
          body: [
            "const fs = await import('node:fs/promises');",
            'try {',
            '  await fs.access(this.path);',
            '  return true;',
            '} catch (error) {',
            '  if (NodeJSFile.isMissing(error)) return false;',
            '  throw error;',
            '}',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'ad008cb0-71e6-4d60-9ca2-db693eccada7',
          name: 'existsSync',
          returnType: 'boolean',
          body: [
            "const fs = globalThis.process?.getBuiltinModule?.('node:fs');",
            "if (fs === undefined) return this.refuse('existsSync');",
            'return fs.statSync(this.path, { throwIfNoEntry: false })?.isDirectory() === true;',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'a4edc998-1d8b-468f-b391-e60872ae088d',
          name: 'remove',
          returnType: 'Promise<this>',
          body: [
            "const fs = await import('node:fs/promises');",
            'await fs.rm(this.path, {',
            '  recursive: true,',
            '});',
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'b925cc87-0825-43f7-a4e0-b1f4e8c63e19',
          name: 'create',
          returnType: 'Promise<this>',
          body: [
            "const fs = await import('node:fs/promises');",
            'await fs.mkdir(this.path, {',
            '  recursive: true,',
            '});',
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'd6a1c351-84bd-46f1-9c69-50accff07a86',
          name: 'list',
          returnType: 'Promise<Array<DefaultFile | DefaultFolder>>',
          body: [
            "const fs = await import('node:fs/promises');",
            'const entries = await fs.readdir(this.path, {',
            '  withFileTypes: true,',
            '});',
            'return entries.sort((a, b) => a.name.localeCompare(b.name)).map((e) => (e.isDirectory() ? this.folder(e.name) : this.file(e.name)));',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '3051bf21-884c-4e31-9606-6db4951a6b97',
          name: 'filePaths',
          description: 'Every file below this folder as its path, from ONE recursive readdir — sorted segment by segment by name, the same depth-first order list() walks; ENOENT answers none, any other error propagates.',
          returnType: 'Promise<string[]>',
          body: [
            "const fs = await import('node:fs/promises');",
            "const nodePath = await import('node:path');",
            'let entries;',
            'try {',
            '  entries = await fs.readdir(this.path, {',
            '    recursive: true,',
            '    withFileTypes: true,',
            '  });',
            '} catch (error) {',
            '  if (NodeJSFile.isMissing(error)) return [];',
            '  throw error;',
            '}',
            'return entries',
            '  .filter((e) => !e.isDirectory())',
            "  .map((e) => [this.path, nodePath.relative(this.path, e.parentPath), e.name].filter((s) => s !== '').join('/')) // the folder's OWN path as prefix: readdir NORMALIZES parentPath ('./x' -> 'x'), a derived unit path never is",
            '  .sort((a, b) => {',
            "    const x = a.split('/');",
            "    const y = b.split('/');",
            "    for (let i = 0; i < Math.min(x.length, y.length); i += 1) if (x[i] !== y[i]) return (x[i] ?? '').localeCompare(y[i] ?? '');",
            '    return x.length - y.length;',
            '  });',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '4044f6b3-07b6-408f-87ba-2efee7e60c66',
          name: 'file',
          parameters: [
            new ParameterModel().init({
              uuid: 'a5eefcf9-5350-4617-bafd-b254f45716f6',
              name: 'name',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'NodeJSFile',
          body: [
            'const file = super.file(name);',
            'if (file instanceof NodeJSFile) return file;',
            "throw new Error(`NodeJSFolder.file('${name}'): expected a NodeJSFile, the folder holds a ${file.constructor.name}`);",
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: 'f9d2f5e8-0b34-4e3f-aa19-56a4d9e95f48',
          name: 'fileKind',
          returnType: 'new () => DefaultFile',
          body: [
            'return NodeJSFile;',
          ],
          visibility: 'protected',
          isOverride: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '150ac7f7-2cdd-4cd0-b2d8-b2e8650666ed',
          name: 'folderKind',
          returnType: 'new () => DefaultFolder',
          body: [
            'return NodeJSFolder;',
          ],
          visibility: 'protected',
          isOverride: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'b023f3c2-7c8e-4012-9f98-9c130c96ab38',
          name: 'extends DefaultFolder',
          kind: 'generalization',
          source: '',
          target: 'DefaultFolder',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'e28db057-fb6a-4a2b-8b5f-8dbd14243b8b',
          name: '',
          kind: 'containedBy',
          source: 'NodeJSFolder',
          target: 'DefaultFolder',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
