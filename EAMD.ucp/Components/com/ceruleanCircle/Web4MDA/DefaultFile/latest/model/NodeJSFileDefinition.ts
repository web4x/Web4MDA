import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `NodeJSFile` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class NodeJSFileDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'f32ea01b-e811-466b-a5f4-19264c628c2b',
      name: 'NodeJSFile',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      component: 'com.ceruleanCircle.Web4MDA.DefaultFile',
      isEntry: true,
      typeArguments: { UcpComponent: ['FileModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'efae66ed-d736-47e5-9ee4-664ef11e1d39',
          name: 'SpecIteration',
          declaredBy: 'SpecIteration',
        }),
        new ImportModel().init({
          uuid: '3918b3b2-061c-4f2e-9a0a-fc02ebbcb2e7',
          name: 'DefaultFile',
          declaredBy: 'DefaultFile',
        }),
        new ImportModel().init({
          uuid: '90b9519a-3b9e-4763-9124-6d780b1eec0e',
          name: 'DefaultFolder',
          declaredBy: 'DefaultFolder',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: '0134bacf-7066-4a50-bd64-c79934d1012c',
          name: 'FileModel',
          declaredBy: 'FileModel',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '4578d4b6-b411-45e6-8e42-c53a6f9613c1',
          name: 'isMissing',
          parameters: [
            new ParameterModel().init({
              uuid: 'fefde932-67cf-48d8-b281-ad7d2ecc106f',
              name: 'error',
              type: 'unknown',
              defaultValue: '',
            }),
          ],
          returnType: 'boolean',
          body: [
            "return error instanceof Error && Reflect.get(error, 'code') === 'ENOENT';",
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: 'c4d1dbbe-5c4e-4024-bf64-2545b39b8bcd',
          name: 'whereIs',
          parameters: [
            new ParameterModel().init({
              uuid: 'a2f1b3b3-01cf-41b5-a02d-c3dd844aef7c',
              name: 'unit',
              type: 'DefaultFile | DefaultFolder',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<string>',
          body: [
            "const fs = await import('node:fs/promises');",
            'try {',
            '  return await fs.realpath(unit.path);',
            '} catch (error) {',
            '  if (!NodeJSFile.isMissing(error)) throw error;',
            '}',
            'try {',
            '  await fs.lstat(unit.path);',
            '} catch (error) {',
            "  if (NodeJSFile.isMissing(error)) return '';",
            '  throw error;',
            '}',
            "throw new Error(`NodeJSFile.whereIs: '${unit.path}' is a dangling link`);",
          ],
          visibility: 'public',
          isStatic: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '0185414e-ec5f-45b4-ac8f-2baf699cc9a8',
          name: 'read',
          returnType: 'Promise<string>',
          body: [
            "const fs = await import('node:fs/promises');",
            "return fs.readFile(this.path, 'utf8');",
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '6f9ad07b-b438-4afc-87df-b9a6cc385930',
          name: 'write',
          parameters: [
            new ParameterModel().init({
              uuid: '4a460c48-8b8e-4e98-b1cd-90900c9d483d',
              name: 'text',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            "const fs = await import('node:fs/promises');",
            'await fs.writeFile(this.path, text);',
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'fdf19f2c-0707-4143-ac45-abfdcd841426',
          name: 'writeAtomic',
          parameters: [
            new ParameterModel().init({
              uuid: '34fa5e4f-770f-4374-b423-63a51a69f862',
              name: 'text',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            "const fs = await import('node:fs/promises');",
            'const temp = `${this.path}.${crypto.randomUUID()}.tmp`;',
            'await fs.writeFile(temp, text);',
            'try {',
            '  await fs.rename(temp, this.path);',
            '} catch (error) {',
            '  await fs.rm(temp, {',
            '    force: true,',
            '  });',
            '  throw error;',
            '}',
            'return this;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'b6b563b9-c9dc-4b5d-a2dc-9264d90e64c5',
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
          uuid: '79869de9-1270-42f2-8fbb-94a7b2d7dd3b',
          name: 'isLink',
          description: 'Whether this entry IS a symlink — its own entry, never its target; false when nothing is there (S4b: a prune deletes only links).',
          returnType: 'Promise<boolean>',
          body: [
            "const fs = await import('node:fs/promises');",
            'try {',
            '  return (await fs.lstat(this.path)).isSymbolicLink();',
            '} catch (error) {',
            '  if (NodeJSFile.isMissing(error)) return false;',
            '  throw error;',
            '}',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'e2d91c16-c7cb-4161-a8e6-a10cd1d364bc',
          name: 'remove',
          returnType: 'Promise<this>',
          body: [
            "const fs = await import('node:fs/promises');",
            'await fs.rm(this.path);',
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '8f51c669-6192-4b70-b7da-1ef0a5700c36',
          name: 'link',
          parameters: [
            new ParameterModel().init({
              uuid: '8f62b255-d6a4-41a9-aa3b-c55b34254847',
              name: 'target',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            "const fs = await import('node:fs/promises');",
            "const paths = await import('node:path');",
            'const relative = paths.relative(paths.dirname(this.path), target); // RELATIVE: the link and its target move together',
            "let existing = '';",
            'try {',
            '  existing = await fs.readlink(this.path);',
            '} catch (error) {',
            '  if (!NodeJSFile.isMissing(error)) throw error;',
            '}',
            'if (existing === relative) return this; // idempotent: a second run changes nothing',
            "if (existing !== '') throw new Error(`NodeJSFile.link: '${this.path}' already links '${existing}' — refusing to relink it to '${relative}' (a name collision)`);",
            'await fs.mkdir(paths.dirname(this.path), { recursive: true });',
            'await fs.symlink(relative, this.path);',
            'return this;',
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '6c6b52aa-d067-4874-bddd-c89e83248477',
          name: 'copyTo',
          parameters: [
            new ParameterModel().init({
              uuid: '721741fe-8e5f-4a10-8123-07378b3892f1',
              name: 'target',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<this>',
          body: [
            '// implemented in the following spec iteration (spec/scenario.md)',
            "return new SpecIteration().init().fail('NodeJSFile.copyTo');",
          ],
          visibility: 'public',
          isOverride: true,
          isAsync: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '6c2ffb11-0d61-452d-81a2-a437a11a5253',
          name: 'extends DefaultFile',
          kind: 'generalization',
          source: '',
          target: 'DefaultFile',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'dab1a29d-ba5b-4811-b0bf-bc83e5792b44',
          name: '',
          kind: 'containedBy',
          source: 'NodeJSFile',
          target: 'DefaultFile',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
