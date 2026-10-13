import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `PlantUmlServer` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class PlantUmlServerDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '303848e9-8a4b-4e13-89f4-9a542f38bbd6',
      name: 'PlantUmlServer',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      isEntry: true,
      typeArguments: { UcpComponent: ['PlantUmlServerModel'] },
      imports: [
        new ImportModel().init({
          uuid: 'a36a031a-6100-41d9-9f2a-eb2161868d99',
          name: 'PlantUmlServerModel',
          declaredBy: 'PlantUmlServerModel',
        }),
        new ImportModel().init({
          uuid: '6876ce85-8bd9-4cf5-bbec-a2c4f6a71547',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: '030a7fda-6524-4b7c-a510-aff316205509',
          name: 'alphabet',
          type: '',
          visibility: 'private',
          initializer: "'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'",
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '0f077845-b9c8-4a23-aecd-8f615968a282',
          name: 'url',
          returnType: 'string',
          body: [
            "return this.model.url ?? '';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'd87c5469-10ca-408c-a307-195fba21890d',
          name: 'encode',
          parameters: [
            new ParameterModel().init({
              uuid: '549a57a4-cf3e-4521-893d-61ba2b098346',
              name: 'source',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<string>',
          body: [
            'const bytes = await this.deflate(new TextEncoder().encode(source));',
            "let out = '';",
            'for (let i = 0; i < bytes.length; i += 3) {',
            '  const b1 = bytes[i] ?? 0;',
            '  const b2 = bytes[i + 1] ?? 0;',
            '  const b3 = bytes[i + 2] ?? 0;',
            '  out += this.char(b1 >> 2) + this.char(((b1 & 0x3) << 4) | (b2 >> 4)) + this.char(((b2 & 0xf) << 2) | (b3 >> 6)) + this.char(b3 & 0x3f);',
            '}',
            'return out;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'ed60ff73-5fba-48e4-9cb5-c217287bc235',
          name: 'svgUrl',
          parameters: [
            new ParameterModel().init({
              uuid: 'e600c69a-c9fc-41aa-9f43-301ebd59afd6',
              name: 'source',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<string>',
          body: [
            'return `${this.url}/svg/${await this.encode(source)}`;',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '3de0eaf3-7928-4cac-ad67-99d0c91be969',
          name: 'isReachable',
          returnType: 'Promise<boolean>',
          body: [
            'try {',
            "  const res = await fetch(await this.svgUrl('@startuml\\nclass Probe\\n@enduml'));",
            '  return res.ok;',
            '} catch {',
            '  return false;',
            '}',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '4a51bf24-9095-4204-b252-7402d3931a50',
          name: 'svg',
          parameters: [
            new ParameterModel().init({
              uuid: '0e64a21d-dd11-417a-9648-88bc8968bfb8',
              name: 'source',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<string>',
          body: [
            'const res = await fetch(await this.svgUrl(source));',
            'if (!res.ok) throw new Error(`PlantUML server ${this.url} answered ${res.status}`);',
            'return res.text();',
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'e4b61752-75ac-4d21-aa02-84d6693a445d',
          name: 'deflate',
          parameters: [
            new ParameterModel().init({
              uuid: '3c90b70e-564d-4046-b844-9d3e8e3d6e5a',
              name: 'bytes',
              type: 'Uint8Array<ArrayBuffer>',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<Uint8Array>',
          body: [
            "const compressed = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));",
            'return new Uint8Array(await new Response(compressed).arrayBuffer());',
          ],
          visibility: 'private',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'd6dc1a75-ce82-4039-986a-f02508c90435',
          name: 'char',
          parameters: [
            new ParameterModel().init({
              uuid: '6e076410-972b-469e-a02c-91f62bff4a86',
              name: 'n',
              type: 'number',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'return this.alphabet.charAt(n & 0x3f);',
          ],
          visibility: 'private',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '8d02f055-d534-4ca6-ab1c-9750c62c5a4d',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: 'cad498cd-be6a-4452-ae59-a9f15d8dae40',
          name: 'uses PlantUmlServerModel',
          kind: 'dependency',
          source: '',
          target: 'PlantUmlServerModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '26d4c168-184f-404d-8616-41afb2d488e5',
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
