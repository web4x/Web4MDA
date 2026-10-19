import { ItemModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/ItemModel.class.js';

export class ThinglishGrammarModel extends ItemModel {
  ebnf: string = `unit              = namespace , { dependency } , ( class | interface ) ;
namespace         = "namespace" , qualifiedName ;
dependency        = "dependency" , qualifiedName , "." , version ;
class             = [ "abstract" ] , "class" , Name , [ typeParams ] , [ "extends" , type ] , [ "implements" , type , { "," , type } ] , [ "nesting" , type ] , [ "instanceOf" , type , { "," , type } ] , "{" , body , "}" ;
interface         = "interface" , Name , [ typeParams ] , [ "extends" , type , { "," , type } ] , [ "nesting" , type ] , "{" , body , "}" ;
body              = { attribute } , { relationship } , { collection } , { property } , { method } ;
attributeModifier = "static" | "private" | "protected" | "override" | "readonly" ;
methodModifier    = "abstract" | "static" | "private" | "protected" | "override" | "async" ;
attribute         = { attributeModifier } , "attribute" , name , [ ":" , type ] , [ "=" , expr ] ;
property          = { methodModifier } , "property" , name , ":" , type , [ "get" , ( block | ";" ) ] , [ "set" , "(" , name , ")" , ( block | ";" ) ] ;
relationship      = "relationship" , name , ":" , type , [ "|" , "null" ] , [ kind ] , [ "redefines" , name ] ;
collection        = "collection" , name , [ "?" ] , ":" , type , [ kind ] , [ "redefines" , name ] ;
kind              = "contains" | "containedBy" | "references" | "instanceOf" ;
method            = { methodModifier } , name , [ typeParams ] , "(" , [ params ] , ")" , [ ":" , type ] , ( block | ";" ) ;
params            = param , { "," , param } ;
param             = [ "..." ] , name , [ "?" ] , [ ":" , type ] , [ "=" , expr ] ;
block             = "{" , { TypeScriptStatement } , "}" ;
version           = "latest" | "prod" | tag ;`;
  elements: Record<string, string> = { class: 'M3Class', extends: 'M3Relationship', implements: 'M3Relationship', interface: 'M3Class', attribute: 'M3Attribute', property: 'M3Method', get: 'M3Method', set: 'M3Method', relationship: 'M3Relationship', collection: 'M3Relationship' };
  held: Record<string, string> = {};
  instances: Record<string, string> = { namespace: 'Namespace' };
  modifiers: Record<string, string[]> = { abstract: ['M3Class.isAbstract', 'M3Method.isAbstract'], static: ['M3Attribute.isStatic', 'M3Method.isStatic'], private: ['M3Attribute.visibility', 'M3Method.visibility'], protected: ['M3Attribute.visibility', 'M3Method.visibility'], override: ['M3Attribute.isOverride', 'M3Method.isOverride'], async: ['M3Method.isAsync'], readonly: ['M3Attribute.isReadonly'], contains: ['M3Relationship.kind'], containedBy: ['M3Relationship.kind'], references: ['M3Relationship.kind'], instanceOf: ['M3Relationship.kind'], nesting: ['M3Relationship.kind'], dependency: ['M3Relationship.kind'], redefines: ['M3Relationship.redefines'] };
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.ThinglishGrammar';
  }
}
