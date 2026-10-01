import { AttributeModel } from '../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ThinglishGrammarModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5). Spec 13 S2.
 */
export class ThinglishGrammarModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '9da9f743-ea8b-4d52-8349-2b058cab7d24',
      name: 'ThinglishGrammarModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: 'f8eb2092-0657-4479-a996-5557e3083ddc',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      attributes: [
        new AttributeModel().init({
          uuid: 'f79bb554-1074-4199-8135-43fec2941eed',
          name: 'ebnf',
          type: '',
          visibility: 'public',
          initializer: "`unit         = namespace , { dependency } , ( class | interface ) ;\nnamespace    = \"namespace\" , qualifiedName ;\ndependency   = \"dependency\" , qualifiedName , \".\" , version ;\nclass        = \"class\" , Name , [ typeParams ] , [ \"extends\" , type ] , [ \"implements\" , type , { \",\" , type } ] , \"{\" , { member } , \"}\" ;\ninterface    = \"interface\" , Name , [ typeParams ] , [ \"extends\" , type , { \",\" , type } ] , \"{\" , { member } , \"}\" ;\nmember       = attribute | property | relationship | collection | method ;\nattribute    = \"attribute\" , name , \":\" , type , [ \"=\" , expr ] ;\nproperty     = \"property\" , name , \":\" , type , [ \"get\" , block ] , [ \"set\" , \"(\" , name , \")\" , block ] ;\nrelationship = \"relationship\" , name , \":\" , type ;\ncollection   = \"collection\" , name , \":\" , type ;\nmethod       = name , \"(\" , [ params ] , \")\" , [ \":\" , type ] , block ;\nparams       = param , { \",\" , param } ;\nparam        = name , \":\" , type , [ \"=\" , expr ] ;\nversion      = \"latest\" | \"prod\" | tag ;`",
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '579c4bfc-a922-4421-adff-c20585804a0b',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });
  }
}
