import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `OoshUnit` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class OoshUnitDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '0890b8bd-4585-4fe6-91a4-07a9677cb040',
      name: 'OoshUnit',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isEntry: true,
      typeArguments: { UcpComponent: ['OoshUnitModel'] },
      imports: [
        new ImportModel().init({
          uuid: '169e40dc-6bfa-49d1-b9b7-7de8bbc4a447',
          name: 'Init',
          declaredBy: 'Model',
          isTypeOnly: true,
        }),
        new ImportModel().init({
          uuid: 'aa7610fe-4b5a-41f8-89cb-5f544ab7fd68',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: '3ca971e4-6908-4ca2-9b23-7f1d404d383b',
          name: 'NodeJSFile',
          declaredBy: 'NodeJSFile',
        }),
        new ImportModel().init({
          uuid: '371a9e3b-437a-461c-b25b-5d95b64c26a2',
          name: 'OoshUnitModel',
          declaredBy: 'OoshUnitModel',
        }),
        new ImportModel().init({
          uuid: '59a597c9-2646-457a-8f6e-5156100aab82',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '977524b1-9a88-4216-a5b4-99021a82fd2b',
          name: 'render',
          parameters: [
            new ParameterModel().init({
              uuid: '43c67afb-9cfb-4d20-9d05-ae00b09ef660',
              name: 'model',
              type: 'Model',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const json = model.toJSON();',
            'return Object.entries(json)',
            '  .filter(([, value]) => value !== undefined) // an UNSET reference is OMITTED: the form JSON.stringify already writes (I6.4, model-json AC12)',
            '  .map(([key, value]) => `${key}=${this.quote(JSON.stringify(value))}`)',
            "  .join('\\n')",
            "  .concat('\\n');",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '16e42920-6eb6-414e-b078-28c11289861a',
          name: 'parse',
          parameters: [
            new ParameterModel().init({
              uuid: '32954482-aebe-491e-a483-966dc1bc5504',
              name: 'text',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '7a7a1b8a-c0bb-40ed-bd7c-294722ccd0fb',
              name: 'model',
              type: 'M',
              defaultValue: '',
            }),
          ],
          returnType: 'M',
          body: [
            'const declared = new Set(Object.keys(model.toJSON())); // from the LIVE instance prototype (R3: generated-from-model, never parsed-from-source)',
            "for (let k = model.constructor; k !== null; k = Object.getPrototypeOf(k)) { // ior.md rule 6 (R5): a SET reference end carries its tagged components BESIDE its IOR string - exactly the keys Model.init consumes, derived from the model's own referenceEnds",
            "  const own = Object.getOwnPropertyDescriptor(k, 'referenceEnds');",
            '  for (const end of Object.keys(own === undefined || own.get === undefined ? {} : own.get.call(k))) declared.add(Model.companionKeyOf(end));',
            '}',
            'const json = Object.create(null);',
            "for (const raw of text.split('\\n')) {",
            '  const line = raw.trim();',
            "  if (line === '' || line.startsWith('#')) continue; // comments + blanks are allowed (§4a AC-R1)",
            '  const assignment = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);',
            '  if (assignment === null) throw new Error(`OoshUnit.parse: not a unit — executable (non-assignment) line refused: ${line}`);',
            "  const key = assignment[1] ?? '';",
            "  if (!declared.has(key)) throw new Error(`OoshUnit.parse: undeclared key '${key}' for ${model.constructor.name} — refuse rather than guess (§4a AC-R3)`);",
            "  json[key] = JSON.parse(this.unquote(assignment[2] ?? '', line));",
            '}',
            'return model.init(json as Init<M>);',
          ],
          visibility: 'public',
          typeParameters: ['M extends Model'],
        }),
        new MethodModel().init({
          uuid: 'f99e63e0-df8f-42c8-92a2-b3f90642bdc7',
          name: 'parseFile',
          parameters: [
            new ParameterModel().init({
              uuid: '7d2faf72-d9e2-4ba6-86c6-6e1ea287b32e',
              name: 'path',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '98990547-b819-4566-9fae-d80aacfd2cad',
              name: 'model',
              type: 'M',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<M>',
          body: [
            "if (path === '') throw new Error('OoshUnit.parseFile: no unit path given — the path is a required parameter, there is no machine default (§4a AC-R5)');",
            'const file = new NodeJSFile().init({',
            '  name: path,',
            '});',
            'if (!(await file.exists())) throw new Error(`OoshUnit.parseFile: no unit at ${path}`);',
            'return this.parse(await file.read(), model);',
          ],
          visibility: 'public',
          isAsync: true,
          typeParameters: ['M extends Model'],
        }),
        new MethodModel().init({
          uuid: '3fcc32b2-39b4-469f-9d15-e14f165e49a9',
          name: 'writeFile',
          parameters: [
            new ParameterModel().init({
              uuid: 'dfa2ac27-c233-49d8-9aca-cec7c02a3eab',
              name: 'model',
              type: 'Model',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'c1d72f46-cb03-475c-afd9-d5d3a2fa9c80',
              name: 'path',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<string>',
          body: [
            "if (path === '') throw new Error('OoshUnit.writeFile: no unit path given — the path is a required parameter (§4a AC-R5)');",
            'const file = new NodeJSFile().init({',
            '  name: path,',
            '});',
            'await file.writeAtomic(this.render(model));',
            'return file.path;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '1e9e70db-f501-43a1-a3b3-92ec4966dec7',
          name: 'quote',
          parameters: [
            new ParameterModel().init({
              uuid: 'c35af0a2-89f4-4211-94d4-178a1bc6ae04',
              name: 's',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "return `'${s.replaceAll(\"'\", \"'\\\\''\")}'`;",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '2dc600b3-80fc-430f-b97b-470f58604a1f',
          name: 'unquote',
          parameters: [
            new ParameterModel().init({
              uuid: '7398484b-f9ff-48a9-9bca-ff68b118856a',
              name: 'rhs',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'bfacd79e-2444-4dbd-910d-795b21dfa5b3',
              name: 'line',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            "if (rhs.length >= 2 && rhs.startsWith(\"'\") && rhs.endsWith(\"'\")) return rhs.slice(1, -1).replaceAll(\"'\\\\''\", \"'\");",
            "if (rhs.length >= 2 && rhs.startsWith('\"') && rhs.endsWith('\"')) return rhs.slice(1, -1);",
            'throw new Error(`OoshUnit.parse: value is not a quoted unit value: ${line}`);',
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '3ccaf650-49c3-4641-a3c8-7eba978a50e2',
          name: 'start',
          parameters: [
            new ParameterModel().init({
              uuid: '87b7396a-60ca-47a6-960a-2b65505e4ffa',
              name: 'argv',
              type: 'readonly string[]',
              defaultValue: 'globalThis.process?.argv ?? []',
            }),
            new ParameterModel().init({
              uuid: '55b61dc9-9c65-4243-91f0-9d053a6f0b9d',
              name: 'entry',
              type: 'string',
              defaultValue: 'import.meta.url',
            }),
          ],
          returnType: 'boolean',
          body: [
            'return super.start(argv, entry);',
          ],
          visibility: 'public',
          isStatic: true,
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'c8f18068-02d2-4c78-94b6-f3af27b49799',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '23ad31cf-b3e0-4d7b-8e48-6df0c8d0bb27',
          name: 'uses Init',
          kind: 'dependency',
          source: '',
          target: 'Init',
          multiplicity: '1',
          redefines: '',
          initializer: '',
          isTypeOnly: true,
        }),
        new RelationshipModel().init({
          uuid: '8ee2e763-3959-4744-a8f3-70c67ed70398',
          name: 'uses Model',
          kind: 'dependency',
          source: '',
          target: 'Model',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'e3249917-17e5-4eb5-b018-f895d5d3fdb9',
          name: 'uses NodeJSFile',
          kind: 'dependency',
          source: '',
          target: 'NodeJSFile',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'c8dc8a0b-7de2-4633-a5bd-1df7cd07ed6e',
          name: 'uses OoshUnitModel',
          kind: 'dependency',
          source: '',
          target: 'OoshUnitModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '7caa631d-6cb0-45a8-9aa4-9ce7cd4cc42e',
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
