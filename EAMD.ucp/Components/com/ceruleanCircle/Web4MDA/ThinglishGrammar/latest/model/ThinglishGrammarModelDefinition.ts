import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { AttributeModel } from '../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ImportModel } from '../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { RelationshipModel } from '../../../latest/src/ts/EAM/layer3/RelationshipModel.js';

/**
 * The model source of `ThinglishGrammarModel` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class ThinglishGrammarModelDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: '9da9f743-ea8b-4d52-8349-2b058cab7d24',
      name: 'ThinglishGrammarModel',
      description: 'The model generates the `ThinglishGrammarModel` class; `M1Catalog.load()` collects it (rule 5). Spec 13 S2.',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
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
          initializer: "`unit              = namespace , { dependency } , ( class | interface ) ;\nnamespace         = \"namespace\" , qualifiedName ;\ndependency        = \"dependency\" , qualifiedName , \".\" , version ;\nclass             = [ \"abstract\" ] , \"class\" , Name , [ typeParams ] , [ \"extends\" , type ] , [ \"implements\" , type , { \",\" , type } ] , [ \"containedBy\" , type ] , [ \"instanceOf\" , type , { \",\" , type } ] , \"{\" , body , \"}\" ;\ninterface         = \"interface\" , Name , [ typeParams ] , [ \"extends\" , type , { \",\" , type } ] , [ \"containedBy\" , type ] , \"{\" , body , \"}\" ;\nbody              = { attribute } , { relationship } , { collection } , { property } , { method } ;\nattributeModifier = \"static\" | \"private\" | \"protected\" | \"override\" | \"readonly\" ;\nmethodModifier    = \"abstract\" | \"static\" | \"private\" | \"protected\" | \"override\" | \"async\" ;\nattribute         = { attributeModifier } , \"attribute\" , name , [ \":\" , type ] , [ \"=\" , expr ] ;\nproperty          = { methodModifier } , \"property\" , name , \":\" , type , [ \"get\" , ( block | \";\" ) ] , [ \"set\" , \"(\" , name , \")\" , ( block | \";\" ) ] ;\nrelationship      = \"relationship\" , name , [ \"?\" ] , \":\" , type , [ kind ] , [ \"redefines\" , name ] ;\ncollection        = \"collection\" , name , [ \"?\" ] , \":\" , type , [ kind ] , [ \"redefines\" , name ] ;\nkind              = \"contains\" | \"containedBy\" | \"references\" | \"instanceOf\" ;\nmethod            = { methodModifier } , name , [ typeParams ] , \"(\" , [ params ] , \")\" , [ \":\" , type ] , ( block | \";\" ) ;\nparams            = param , { \",\" , param } ;\nparam             = [ \"...\" ] , name , [ \"?\" ] , [ \":\" , type ] , [ \"=\" , expr ] ;\nblock             = \"{\" , { TypeScriptStatement } , \"}\" ;\nversion           = \"latest\" | \"prod\" | tag ;`",
        }),
        new AttributeModel().init({
          uuid: 'c690f250-f48d-4a40-b06c-1486c4f9d579',
          name: 'elements',
          type: 'Record<string, string>',
          visibility: 'public',
          initializer: "{ class: 'M3Class', extends: 'M3Relationship', implements: 'M3Relationship', interface: 'M3Class', attribute: 'M3Attribute', property: 'M3Method', get: 'M3Method', set: 'M3Method', relationship: 'M3Relationship', collection: 'M3Relationship' }",
        }),
        new AttributeModel().init({
          uuid: 'b58f873d-f737-4546-b996-c46878df43a9',
          name: 'held',
          type: 'Record<string, string>',
          visibility: 'public',
          initializer: '{}',
        }),
        new AttributeModel().init({
          uuid: 'd2263775-8e0e-4359-869e-5eb10ad4c75b',
          name: 'instances',
          type: 'Record<string, string>',
          visibility: 'public',
          initializer: "{ namespace: 'Namespace' }",
        }),
        new AttributeModel().init({
          uuid: 'c839a89d-aaa1-484d-8ae6-bee9b6418871',
          name: 'modifiers',
          type: 'Record<string, string[]>',
          visibility: 'public',
          initializer: "{ abstract: ['M3Class.isAbstract', 'M3Method.isAbstract'], static: ['M3Attribute.isStatic', 'M3Method.isStatic'], private: ['M3Attribute.visibility', 'M3Method.visibility'], protected: ['M3Attribute.visibility', 'M3Method.visibility'], override: ['M3Attribute.isOverride', 'M3Method.isOverride'], async: ['M3Method.isAsync'], readonly: ['M3Attribute.isReadonly'], contains: ['M3Relationship.kind'], containedBy: ['M3Relationship.kind'], references: ['M3Relationship.kind'], instanceOf: ['M3Relationship.kind'], dependency: ['M3Relationship.kind'], redefines: ['M3Relationship.redefines'] }",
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
          initializer: '',
        }),
        new RelationshipModel().init({
          uuid: '295a13cf-7ae2-4805-9018-9cf61c8958af',
          name: 'uses ItemModel',
          kind: 'dependency',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
          initializer: '',
        }),
      ],
    });
  }
}
