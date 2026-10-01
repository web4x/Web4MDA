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
