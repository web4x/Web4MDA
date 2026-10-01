import { ItemModel } from '../../../../../../latest/src/ts/EAM/layer3/ItemModel.js';

/** The model of a ThinglishGrammar: `ebnf` (the grammar of record), `elements` (keyword → M3 element, Tron's ruling) and `held` (open rows). */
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
  elements: Record<string, string> = { dependency: 'M3Relationship', class: 'M3Class', extends: 'M3Relationship', implements: 'M3Relationship', interface: 'M3Class', attribute: 'M3Attribute', property: 'M3Method', get: 'M3Method', set: 'M3Method', relationship: 'M3Relationship', collection: 'M3Relationship' };
  held: Record<string, string> = { namespace: 'OPEN (Tron, 2026-10-01): M3Relationship (containedBy its package) or a new M3Package — not mapped until he rules' };
  constructor() {
    super();
  }
}
