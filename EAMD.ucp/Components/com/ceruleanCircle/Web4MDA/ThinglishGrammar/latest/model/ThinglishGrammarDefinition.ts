import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { MethodModel } from '../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ThinglishGrammar` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5). Spec 13 S2.
 */
export class ThinglishGrammarDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'f1818ced-0a11-4688-926d-34dd6456dd91',
      name: 'ThinglishGrammar',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['ThinglishGrammarModel'] },
      imports: [
        new ImportModel().init({
          uuid: '5bb6a09b-dbbe-4390-8d82-3d7aeceb1430',
          name: 'Namespace',
          declaredBy: 'Namespace',
        }),
        new ImportModel().init({
          uuid: 'ec486a04-438a-4e7e-8fec-e2c82e78d479',
          name: 'M3Attribute',
          declaredBy: 'M3Attribute',
        }),
        new ImportModel().init({
          uuid: 'f85344a4-9499-4bb2-876b-313cad6cddb0',
          name: 'M3Class',
          declaredBy: 'M3Class',
        }),
        new ImportModel().init({
          uuid: 'bbacc4b4-5105-46cb-9724-f7b0994574b6',
          name: 'M3Method',
          declaredBy: 'M3Method',
        }),
        new ImportModel().init({
          uuid: 'ef1f1088-bd29-485f-bccd-a2d5ef439cbf',
          name: 'M3Relationship',
          declaredBy: 'M3Relationship',
        }),
        new ImportModel().init({
          uuid: '4773a949-ae6e-4ca6-a79a-141b9c2906c8',
          name: 'Version',
          declaredBy: 'Version',
        }),
        new ImportModel().init({
          uuid: 'c2e9a4bd-c69d-4cab-af58-9e46ac2f4985',
          name: 'ThinglishGrammarModel',
          declaredBy: 'ThinglishGrammarModel',
        }),
        new ImportModel().init({
          uuid: 'de91ec20-eed5-4f54-af7b-77207efe5b0d',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '2a6df277-487b-4c48-9632-ce9a94cedbd0',
          name: 'ebnf',
          parameters: [
          ],
          returnType: "string",
          body: [
            "return this.model.ebnf ?? '';",
          ],
          isGetter: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '714dfe98-9b8d-4f46-a7ab-bb1330f6d6cd',
          name: 'keywords',
          parameters: [
          ],
          returnType: "string[]",
          body: [
            "const values = this.versionValues;",
            "return [...new Set([...this.ebnf.matchAll(/\"([A-Za-z]+)\"/g)].map((t) => t[1] ?? ''))].filter((k) => !values.includes(k));",
          ],
          isGetter: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '56feea67-4405-4210-a4a2-300fff04bb3c',
          name: 'versionValues',
          parameters: [
          ],
          returnType: "string[]",
          body: [
            "const production = /^version\\s*=([^;]*);/m.exec(this.ebnf)?.[1] ?? '';",
            "return [...production.matchAll(/\"([A-Za-z]+)\"/g)].map((t) => t[1] ?? '');",
          ],
          isGetter: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '095a6470-43d5-4a1a-a5cb-9a6af353f7db',
          name: 'elements',
          parameters: [
          ],
          returnType: "Record<string, string>",
          body: [
            "return this.model.elements ?? {};",
          ],
          isGetter: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'b0e8581a-f9fd-4933-9e84-e33beec6b382',
          name: 'held',
          parameters: [
          ],
          returnType: "Record<string, string>",
          body: [
            "return this.model.held ?? {};",
          ],
          isGetter: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '2cd8b824-f569-4655-b328-ea188b55a75e',
          name: 'elementOf',
          parameters: [
            new ParameterModel().init({
              uuid: '8f9e61b9-32f6-493b-b24d-f5bfa651fe70',
              name: 'keyword',
              type: "string",
              defaultValue: '',
            }),
          ],
          returnType: "object | undefined",
          body: [
            "const m3 = { M3Attribute, M3Class, M3Method, M3Relationship };",
            "return Reflect.get(m3, this.elements[keyword] ?? '');",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '3e311094-7333-49ef-a271-1c9e7d9e4da8',
          name: 'versionOf',
          parameters: [
            new ParameterModel().init({
              uuid: 'bde30129-d846-498a-bda4-986cf6553b32',
              name: 'value',
              type: "string",
              defaultValue: '',
            }),
          ],
          returnType: "Version",
          body: [
            "return Version.named(value, this);",
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: '3bf92e62-8a70-491c-b59a-6a7d9ca891b1',
          name: 'instances',
          parameters: [
          ],
          returnType: 'Record<string, string>',
          body: [
            'return this.model.instances ?? {};',
          ],
          isGetter: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'b7490614-0bf1-4341-bff8-f793a28fc415',
          name: 'modifiers',
          parameters: [
          ],
          returnType: 'Record<string, string[]>',
          body: [
            '// SC8 (Step A, G1/G4): a modifier or relationship-kind keyword maps to ATTRIBUTES of M3 elements — never an element itself',
            'return this.model.modifiers ?? {};',
          ],
          isGetter: true,
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'c047a2c6-522d-470c-81f1-569d09c5479b',
          name: 'namespaceOf',
          parameters: [
            new ParameterModel().init({
              uuid: '3c5b6bd7-8f61-4f34-ba28-1fe151c14990',
              name: 'value',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'Namespace',
          body: [
            'return Namespace.declare(value, this);',
          ],
          visibility: 'public',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '87b0db44-83ea-4dca-9740-34f0cf025a5e',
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
