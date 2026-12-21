import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../latest/src/ts/EAM/layer3/AttributeModel.js';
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
          uuid: 'e8c911b7-15e9-455b-8571-15948a2c3940',
          name: 'port',
          returnType: 'string',
          body: [
            'const at = new URL(this.url);',
            "return at.port === '' ? (at.protocol === 'https:' ? '443' : '80') : at.port;",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '6da0c9ce-8290-46b1-8111-65e2893465df',
          name: 'ensure',
          returnType: 'Promise<string>',
          body: [
            "if (await this.isReachable()) return 'present';",
            "const container = this.model.container ?? 'plantuml-server';",
            "if ((await this.command('docker', ['info'])) === 0) {",
            "  if ((await this.command('docker', ['start', container])) !== 0) await this.command('docker', ['run', '-d', '--name', container, '-p', `${this.port}:8080`, this.model.image ?? '']);",
            "  if (await this.reachableWithin()) return 'docker';",
            '}',
            "if ((await this.command('java', ['-version'])) === 0 && (await this.served())) return 'java';",
            "throw new Error(`PlantUmlServer.ensure: no PlantUML server answers at ${this.url} and none could be provisioned. Remedies: upgrade docker to >= 20.10.10 (an older engine's seccomp profile stops the server's JVM), or run the server yourself with seccomp=unconfined (docker run -d --name ${container} --security-opt seccomp=unconfined -p ${this.port}:8080 ${this.model.image ?? ''}), or point PLANTUML_SERVER at a running server, or install java (it serves the pinned ${this.model.jar ?? ''}).`);",
          ],
          visibility: 'public',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: '9f37d363-dd78-4b7c-b5bf-445f8d6ed05b',
          name: 'reachableWithin',
          returnType: 'Promise<boolean>',
          body: [
            'const until = Date.now() + (this.model.wait ?? 60) * 1000;',
            'while (Date.now() < until) {',
            '  if (await this.isReachable()) return true;',
            '  await new Promise((resolve) => setTimeout(resolve, 500));',
            '}',
            'return this.isReachable();',
          ],
          visibility: 'private',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'a0fcb607-8ac9-4405-8166-a459d9194d70',
          name: 'served',
          returnType: 'Promise<boolean>',
          body: [
            "const fs = await import('node:fs');",
            "const child = await import('node:child_process');",
            "const dir = `${await new NodeShell().init().root()}/${this.model.cache ?? ''}`;",
            "const jar = `${dir}/${(this.model.jar ?? '').split('/').pop() ?? 'plantuml.jar'}`;",
            'if (!fs.existsSync(jar)) {',
            "  const res = await fetch(this.model.jar ?? '');",
            '  if (!res.ok) return false;',
            '  fs.mkdirSync(dir, { recursive: true });',
            '  fs.writeFileSync(jar, new Uint8Array(await res.arrayBuffer()));',
            '}',
            "child.spawn('java', ['-jar', jar, `-picoweb:${this.port}`], { detached: true, stdio: 'ignore' }).unref();",
            'this.model.url = `${this.url}/plantuml`;',
            "if (globalThis.process !== undefined) globalThis.process.env['PLANTUML_SERVER'] = this.model.url;",
            'return this.reachableWithin();',
          ],
          visibility: 'private',
          isAsync: true,
        }),
        new MethodModel().init({
          uuid: 'c4851bd4-1774-4d6a-9fea-8822cae7f28e',
          name: 'command',
          parameters: [
            new ParameterModel().init({
              uuid: 'b14b98fb-aa9a-448d-b825-e2922f22e478',
              name: 'program',
              type: 'string',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: '018c2364-76ab-4ef2-b324-b46de79c5ab0',
              name: 'args',
              type: 'string[]',
              defaultValue: '',
            }),
          ],
          returnType: 'Promise<number>',
          body: [
            "const child = await import('node:child_process');",
            "return child.spawnSync(program, args, { stdio: 'ignore' }).status ?? 1;",
          ],
          visibility: 'private',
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
          uuid: 'e058e315-b57c-4dd0-aedf-877b6ca90379',
          name: 'uses NodeShell',
          kind: 'dependency',
          source: '',
          target: 'NodeShell',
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
