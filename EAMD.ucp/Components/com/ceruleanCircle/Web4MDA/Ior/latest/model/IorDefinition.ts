import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `Ior` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class IorDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'e16c2ca7-5be0-48f3-b72c-a9b2d5507db6',
      name: 'Ior',
      description: 'An Interoperable Object Reference as a typed graph (spec/ior.md): the string exists only at the transport boundary. Spec 14 I1.',
      level: 'M1',
      language: '',
      namespace: 'Web4MDA',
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
          uuid: '6fe5a429-406e-4f35-be5f-cdc0d5f88749',
          name: 'SecureTransport',
          declaredBy: 'SecureTransport',
        }),
        new ImportModel().init({
          uuid: 'ade5d8a0-3cdf-45ac-ba5d-8959b81267bc',
          name: 'TaggedComponent',
          declaredBy: 'TaggedComponent',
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
          uuid: '7ae58ab7-6cd0-4393-a89f-f3687278e4e4',
          name: 'UnknownTaggedComponent',
          declaredBy: 'UnknownTaggedComponent',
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
          returnType: 'RepositoryId | undefined',
          body: [
            'return this.model.typeId;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '14c8eb5e-20bf-4a2b-a88d-3a1140b263b8',
          name: 'profiles',
          returnType: 'TaggedProfile[]',
          body: [
            'return this.model.profiles ?? [];',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '25107b60-9ba8-42b5-8ed9-2e00de0a6ca7',
          name: 'objectKey',
          returnType: 'ObjectKey | undefined',
          body: [
            'return this.profiles.find((p) => p instanceof InternetProfile)?.objectKey;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'ddbbde48-e695-4781-8c4f-a3c38f815ba9',
          name: 'isTyped',
          returnType: 'boolean',
          body: [
            '// rule 4 (amended): every IOR CREATED carries its type; only a parsed legacy untyped instance string has none — never invented',
            'return this.typeId !== undefined;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '8d03a841-dd6c-486d-9e0f-1d378f7d9e52',
          name: 'toString',
          returnType: 'string',
          body: [
            'const internet = this.profiles.filter((p) => p instanceof InternetProfile);',
            'const key = internet[0]?.objectKey;',
            "const addresses = internet.map((p) => p.address).join(','); // rule 5: corbaloc's address list, one per profile",
            "const type = key?.isInstance === true && this.typeId !== undefined ? `${this.typeId.toString()}/` : ''; // rule 4: a typed instance names its type",
            "return `ior:${key?.isInstance === true ? 'instance' : 'component'}://${addresses === '' ? ':0' : addresses}/${type}${key?.toString() ?? ''}`;",
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '267458a9-a377-451f-9aa2-308f0440b804',
          name: 'parts',
          returnType: 'Array<Function>',
          body: [
            'return [TaggedProfile, TaggedComponent, RepositoryId, ObjectKey, Namespace]; // the parts an Ior OWNS (A2) — InternetProfile, Version and the concrete components by inheritance',
          ],
          visibility: 'public',
          isStatic: true,
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '6a657237-509a-4fc2-9f3b-5546ca13e2c5',
          name: 'toReference',
          returnType: 'unknown',
          body: [
            'return this.toString(); // A1: a whole Ior is stored as its IOR string',
          ],
          visibility: 'public',
          isOverride: true,
        }),
        new MethodModel().init({
          uuid: '0da5bfaa-11b9-4f75-9f9f-1d4bff458569',
          name: 'componentsJSON',
          returnType: 'Array<Record<string, unknown>>',
          body: [
            '// rule 6: the tagged components, serialized NEXT TO the IOR string (never inside it), each naming its profile',
            'return this.profiles.flatMap((p, profile) => p.components.map((c) => ({ profile: profile, ...c.json })));',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '0a332aa9-d9b5-4b62-9e89-68682b6c2d42',
          name: 'withComponents',
          parameters: [
            new ParameterModel().init({
              uuid: '5bcb42e3-6a1f-41e2-a97a-8f9edd789009',
              name: 'json',
              type: 'Array<Record<string, unknown>>',
              defaultValue: '',
            }),
          ],
          returnType: 'this',
          body: [
            'for (const entry of json) {',
            '  const { profile = 0, ...component } = entry;',
            '  this.profiles[Number(profile)]?.components.push(Ior.component(component));',
            '}',
            'return this;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '0c3bf17e-73c7-4956-8b91-e971e15797f0',
          name: 'parse',
          parameters: [
            new ParameterModel().init({
              uuid: '53e2815e-afa8-448c-90cb-ff445f06b682',
              name: 'text',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Ior',
          body: [
            'const match = /^ior:([^:/]*):\\/\\/([^/]*)\\/(.*)$/.exec(text);',
            "if (match === null) throw Ior.malformed('not an IOR', text);",
            "const scheme = match[1] ?? '';",
            "const address = match[2] ?? '';",
            "const path = match[3] ?? '';",
            "if (scheme !== 'component' && scheme !== 'instance') throw Ior.malformed('unknown scheme', text);",
            "if (path === '') throw Ior.malformed(scheme === 'instance' ? 'missing uuid' : 'missing version', text);",
            "const slash = path.lastIndexOf('/');",
            "const typed = scheme === 'component' || slash >= 0; // a legacy instance string carries NO type: it stays untyped (rule 4)",
            "const uuid = scheme === 'component' ? '' : path.slice(slash + 1);",
            "if (scheme === 'instance' && uuid === '') throw Ior.malformed('missing uuid', text);",
            "const type = typed ? Ior.repositoryId(scheme === 'component' ? path : path.slice(0, slash), text) : undefined;",
            'const key = new ObjectKey().init({',
            "  name: '',",
            "  repositoryId: scheme === 'component' ? type : undefined,",
            '  instanceUuid: uuid,',
            '});',
            'return new Ior().init({',
            "  name: '',",
            '  typeId: type,',
            "  profiles: address.split(',').map((a) => Ior.profile(a, key, text)),",
            '});',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '376129e3-9ce0-4af3-b7f8-d4549a90ee41',
          name: 'profile',
          parameters: [
            new ParameterModel().init({
              uuid: '0cbaf788-1e4f-44dc-9256-369b04cf35f7',
              name: 'address',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '5b9b2308-6b2e-43b8-b7d2-3134f6047e20',
              name: 'key',
              type: 'ObjectKey',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '9f4e2bbb-832b-4d8f-9ed9-5dd3311223ca',
              name: 'text',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'InternetProfile',
          body: [
            "const colon = address.lastIndexOf(':');",
            'const host = colon < 0 ? address : address.slice(0, colon);',
            "const port = colon < 0 ? '' : address.slice(colon + 1);",
            "if (host === '') throw Ior.malformed('empty host', text);",
            "if (port === '') throw Ior.malformed('missing port', text);",
            '// each port defect has its OWN message, so a seed proves the specific guard (oopTester I2 finding 2)',
            "if (!/^[0-9]+$/.test(port)) throw Ior.malformed('port not decimal', text);",
            "if (/^0+$/.test(port)) throw Ior.malformed('port is zero — not in 1-65535', text);",
            "if (port.startsWith('0')) throw Ior.malformed('port has leading zeros', text);",
            "if (Number(port) > 65535) throw Ior.malformed('port out of range 1-65535', text);",
            'return new InternetProfile().init({',
            "  name: '',",
            '  tag: 0,',
            '  host: host,',
            '  port: Number(port),',
            '  objectKey: key,',
            '});',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '15abdba0-6b96-4818-b33d-c2c8971335db',
          name: 'component',
          parameters: [
            new ParameterModel().init({
              uuid: '28aa165d-ae36-42eb-900f-e2a04f231c7c',
              name: 'json',
              type: 'Record<string, unknown>',
              defaultValue: '',
            }),
          ],
          returnType: 'TaggedComponent',
          body: [
            'const secure = new SecureTransport().init(); // a known tag is ITS class; an unknown tag is preserved, never dropped (rule 6)',
            "if (json['tag'] === secure.tag) {",
            '  return new SecureTransport().init({',
            "    name: '',",
            '    tag: secure.tag,',
            "    data: '',",
            "    port: Number(json['port'] ?? 0),",
            "    tlsRequired: json['tlsRequired'] !== false,",
            '  });',
            '}',
            'return new UnknownTaggedComponent().init({',
            "  name: '',",
            "  tag: Number(json['tag'] ?? 0),",
            '  data: JSON.stringify(json),',
            '});',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: '8ba75f28-ba51-4ac6-a4f6-d8caef895aae',
          name: 'repositoryId',
          parameters: [
            new ParameterModel().init({
              uuid: '248e3524-a7f8-48ce-91d0-8918ba30c57d',
              name: 'dotted',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '60b17056-502a-4f83-a9f1-01ef4f58bfc8',
              name: 'text',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'RepositoryId',
          body: [
            "const segments = dotted.split('.');",
            "if (segments.length < 2 || segments.some((s) => s === '')) throw Ior.malformed('missing version', text);",
            "const version = segments.pop() ?? '';",
            "const name = segments.pop() ?? '';",
            "const namespace = segments.join('.');",
            'return new RepositoryId().init({',
            '  name: name,',
            "  namespace: namespace === '' ? undefined : new Namespace().init({",
            '    name: namespace,',
            '  }),',
            '  version: new Version().init({',
            '    name: version,',
            '  }),',
            '});',
          ],
          visibility: 'public',
          isStatic: true,
        }),
        new MethodModel().init({
          uuid: 'd191e13a-e835-4cce-9e3c-a2e3b4bfc3fa',
          name: 'malformed',
          parameters: [
            new ParameterModel().init({
              uuid: 'b6c075ba-b39f-4639-ae5c-e5c896350d30',
              name: 'defect',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'ba847f25-46ab-4ad7-b65f-53635cfd7f43',
              name: 'text',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Error',
          body: [
            "const error = new Error(`Ior.parse: ${defect} — '${text}'`);",
            "error.name = 'IorParseError';",
            'return error;',
          ],
          visibility: 'public',
          isStatic: true,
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
