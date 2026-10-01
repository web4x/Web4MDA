import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `Ior` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * An Interoperable Object Reference as a typed graph (spec/ior.md): the string exists only at the transport boundary. Spec 14 I1.
 */
export class IorDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'e16c2ca7-5be0-48f3-b72c-a9b2d5507db6',
      name: 'Ior',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['IorModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'e03f48a0-32c2-415f-8881-50af8d323be4',
          name: 'InternetProfile',
          declaredBy: 'InternetProfile',
        }),
        new ImportModel().init({
          uuid: 'e2f3efed-0825-4933-8ad4-e30c0f09935b',
          name: 'IorModel',
          declaredBy: 'IorModel',
        }),
        new ImportModel().init({
          uuid: '85eb49e4-53ca-466b-abf4-ec6f2445cc0e',
          name: 'Namespace',
          declaredBy: 'Namespace',
        }),
        new ImportModel().init({
          uuid: 'f079cc5b-5547-4ac0-ae9a-2f3d055c2b9f',
          name: 'ObjectKey',
          declaredBy: 'ObjectKey',
        }),
        new ImportModel().init({
          uuid: '02b410c3-f709-4d04-afe2-65b2aae59a81',
          name: 'RepositoryId',
          declaredBy: 'RepositoryId',
        }),
        new ImportModel().init({
          uuid: '33d70494-808e-40c2-a98d-d2bd2ca20e34',
          name: 'TaggedProfile',
          declaredBy: 'TaggedProfile',
        }),
        new ImportModel().init({
          uuid: 'dc247e29-9237-4e3a-968d-77eb6b6d0325',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
        new ImportModel().init({
          uuid: 'ecb2adc1-5f90-4de1-a124-c2392bd0f6b5',
          name: 'Version',
          declaredBy: 'Version',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '08521459-1930-4579-8dd0-56c84719778f',
          name: 'typeId',
          parameters: [
          ],
          returnType: "RepositoryId | undefined",
          body: [
            "return this.model.typeId;",
          ],
          isGetter: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '14c8eb5e-20bf-4a2b-a88d-3a1140b263b8',
          name: 'profiles',
          parameters: [
          ],
          returnType: "TaggedProfile[]",
          body: [
            "return this.model.profiles ?? [];",
          ],
          isGetter: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '25107b60-9ba8-42b5-8ed9-2e00de0a6ca7',
          name: 'objectKey',
          parameters: [
          ],
          returnType: "ObjectKey | undefined",
          body: [
            "return this.profiles.find((p) => p instanceof InternetProfile)?.objectKey;",
          ],
          isGetter: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '8d03a841-dd6c-486d-9e0f-1d378f7d9e52',
          name: 'toString',
          parameters: [
          ],
          returnType: "string",
          body: [
            "const profile = this.profiles.find((p) => p instanceof InternetProfile);",
            "const key = profile?.objectKey;",
            "return `ior:${key?.isInstance === true ? 'instance' : 'component'}://${profile?.address ?? ':0'}/${key?.toString() ?? ''}`;",
          ],
          isOverride: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '0c3bf17e-73c7-4956-8b91-e971e15797f0',
          name: 'parse',
          parameters: [
            new ParameterModel().init({
              uuid: '53e2815e-afa8-448c-90cb-ff445f06b682',
              name: 'text',
              type: "string",
              defaultValue: "",
            }),
          ],
          returnType: "Ior",
          body: [
            "const match = /^ior:([^:/]*):\\/\\/([^/]*)\\/(.*)$/.exec(text);",
            "if (match === null) throw Ior.malformed('not an IOR', text);",
            "const scheme = match[1] ?? '';",
            "const address = match[2] ?? '';",
            "const path = match[3] ?? '';",
            "if (scheme !== 'component' && scheme !== 'instance') throw Ior.malformed('unknown scheme', text);",
            "const colon = address.lastIndexOf(':');",
            "const host = colon < 0 ? address : address.slice(0, colon);",
            "const port = colon < 0 ? '' : address.slice(colon + 1);",
            "if (host === '') throw Ior.malformed('empty host', text);",
            "if (port === '') throw Ior.malformed('missing port', text);",
            "if (!/^[1-9][0-9]{0,4}$/.test(port) || Number(port) > 65535) throw Ior.malformed('port not decimal 1-65535 without leading zeros', text);",
            "if (path === '') throw Ior.malformed(scheme === 'instance' ? 'missing uuid' : 'missing version', text);",
            "const type = scheme === 'component' ? Ior.repositoryId(path, text) : undefined;",
            "const key = new ObjectKey().init({",
            "  name: '',",
            "  repositoryId: type,",
            "  instanceUuid: scheme === 'instance' ? path : '',",
            "});",
            "const profile = new InternetProfile().init({",
            "  name: '',",
            "  tag: 0,",
            "  host: host,",
            "  port: Number(port),",
            "  objectKey: key,",
            "});",
            "return new Ior().init({",
            "  name: '',",
            "  typeId: type,",
            "  profiles: [profile],",
            "});",
          ],
          isStatic: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '8ba75f28-ba51-4ac6-a4f6-d8caef895aae',
          name: 'repositoryId',
          parameters: [
            new ParameterModel().init({
              uuid: '248e3524-a7f8-48ce-91d0-8918ba30c57d',
              name: 'dotted',
              type: "string",
              defaultValue: "",
            }),
            new ParameterModel().init({
              uuid: '60b17056-502a-4f83-a9f1-01ef4f58bfc8',
              name: 'text',
              type: "string",
              defaultValue: "",
            }),
          ],
          returnType: "RepositoryId",
          body: [
            "const segments = dotted.split('.');",
            "if (segments.length < 2 || segments.some((s) => s === '')) throw Ior.malformed('missing version', text);",
            "const version = segments.pop() ?? '';",
            "const name = segments.pop() ?? '';",
            "const namespace = segments.join('.');",
            "return new RepositoryId().init({",
            "  name: name,",
            "  namespace: namespace === '' ? undefined : new Namespace().init({",
            "    name: namespace,",
            "  }),",
            "  version: new Version().init({",
            "    name: version,",
            "  }),",
            "});",
          ],
          isStatic: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'd191e13a-e835-4cce-9e3c-a2e3b4bfc3fa',
          name: 'malformed',
          parameters: [
            new ParameterModel().init({
              uuid: 'b6c075ba-b39f-4639-ae5c-e5c896350d30',
              name: 'defect',
              type: "string",
              defaultValue: "",
            }),
            new ParameterModel().init({
              uuid: 'ba847f25-46ab-4ad7-b65f-53635cfd7f43',
              name: 'text',
              type: "string",
              defaultValue: "",
            }),
          ],
          returnType: "Error",
          body: [
            "const error = new Error(`Ior.parse: ${defect} — '${text}'`);",
            "error.name = 'IorParseError';",
            "return error;",
          ],
          isStatic: true,
          visibility: 'public',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '943ddb35-ad28-4b6d-9fe4-eb29902195bc',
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
