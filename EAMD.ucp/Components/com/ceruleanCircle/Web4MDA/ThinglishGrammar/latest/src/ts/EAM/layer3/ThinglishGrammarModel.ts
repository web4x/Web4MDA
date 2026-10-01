import { ItemModel } from '../../../../../../latest/src/ts/EAM/layer3/ItemModel.js';

/** The model of a ThinglishGrammar: `ebnf` = the grammar of record (spec/thinglish.md). */
export class ThinglishGrammarModel extends ItemModel {
  ebnf = `unit         = namespace , { dependency } , ( class | interface ) ;
namespace    = "namespace" , qualifiedName ;
dependency   = "dependency" , qualifiedName , "." , version ;
class        = "class" , Name , [ typeParams ] , [ "extends" , type ] , [ "implements" , type , { "," , type } ] , "{" , { member } , "}" ;
interface    = "interface" , Name , [ typeParams ] , [ "extends" , type , { "," , type } ] , "{" , { member } , "}" ;
member       = attribute | property | relationship | collection | method ;
attribute    = "attribute" , name , ":" , type , [ "=" , expr ] ;
property     = "property" , name , ":" , type , [ "get" , block ] , [ "set" , "(" , name , ")" , block ] ;
relationship = "relationship" , name , ":" , type ;
collection   = "collection" , name , ":" , type ;
method       = name , "(" , [ params ] , ")" , [ ":" , type ] , block ;
params       = param , { "," , param } ;
param        = name , ":" , type , [ "=" , expr ] ;
version      = "latest" | "prod" | tag ;`;
  constructor() {
    super();
  }
}
