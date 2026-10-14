import { Model } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { AttributeModel } from '../../../../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { FieldModel } from '../../../../../../../../latest/src/ts/EAM/layer3/FieldModel.js';
import { UcpComponent } from '../../../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';
import { M3Attribute } from '../../../../../../../M3/M3Attribute/latest/src/ts/EAM/layer2/M3Attribute.js';
import type { TypeAliasModel } from '../../../../../../../../latest/src/ts/EAM/layer3/TypeAliasModel.js';

/**
 * M2 — an attribute, language-independent (the PIM of an attribute): uuid, name, type, visibility,
 * initializer, override. The per-language attribute classes extend THIS and render it in their syntax.
 * An instance of M3Attribute.
 */
export class M2AbstractAttribute extends UcpComponent<AttributeModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractAttribute';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [AttributeModel] };
  }

  get attribute(): FieldModel {
    return this.model instanceof FieldModel ? this.model : new AttributeModel();
  }

  /** The type a diagram SHOWS (spec/puml.md rule 1): the declared type, else the primitive its initializer literal derives; '' when none. */
  get notationType(): string {
    const a = this.attribute;
    if (a.type !== '') return a.type;
    const v = a.initializer.trim();
    if (/^(['"`])[\s\S]*\1$/.test(v)) return 'string';
    if (v === 'true' || v === 'false') return 'boolean';
    if (/^-?\d+n$/.test(v)) return 'bigint';
    if (/^-?\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(v)) return 'number';
    return '';
  }

  /** Convention 10 (R4): the attribute is EXPLICITLY typed and its type is PRIMITIVE — judged with no type aliases in scope. */
  get isPrimitive(): boolean {
    return this.isPrimitiveWithin([]);
  }

  /** Convention 10 against the modelled type aliases in scope: an alias is judged by its own definition — no special case (oopPO ruling 1, R4 STATE (B)). */
  isPrimitiveWithin(aliases: TypeAliasModel[]): boolean {
    const t = this.attribute.type.trim();
    return t !== '' && this.isPrimitiveType(t, aliases, []);
  }

  /** Primitive (string, number, boolean, bigint, null, string literals), a JSON array/record of primitive-valued elements, or an alias whose definition is — recursively; a recursive alias reference already being judged holds (ruling 3). Any class-typed member is NOT. */
  private isPrimitiveType(type: string, aliases: TypeAliasModel[], seen: string[]): boolean {
    const t = type.trim();
    const members = this.members(t);
    if (members.length > 1) return members.every((x) => this.isPrimitiveType(x, aliases, seen));
    const array = /^(?:readonly )?(.+)\[\]$/.exec(t);
    if (array !== null) return this.isPrimitiveType((array[1] ?? '').replace(/^\((.*)\)$/, '$1'), aliases, seen);
    const record = /^Record<\s*string\s*,\s*(.+)>$/.exec(t) ?? /^\{\s*\[\s*\w+\s*:\s*string\s*\]\s*:\s*(.+?);?\s*\}$/.exec(t);
    if (record !== null) return this.isPrimitiveType(record[1] ?? '', aliases, seen);
    const alias = aliases.find((a) => a.name === t && a.typeParameters.length === 0);
    if (alias !== undefined) return seen.includes(t) || this.isPrimitiveType(alias.definition, aliases, [...seen, t]);
    return /^(string|number|boolean|bigint|null)$/.test(t) || /^'[^']*'$/.test(t);
  }

  /** The top-level union members of a type — split on `|` outside brackets and string literals. */
  private members(type: string): string[] {
    const out = [];
    let depth = 0;
    let quoted = false;
    let current = '';
    for (const ch of type) {
      if (ch === "'") quoted = !quoted;
      if (!quoted && '([{<'.includes(ch)) depth += 1;
      if (!quoted && ')]}>'.includes(ch)) depth -= 1;
      if (!quoted && depth === 0 && ch === '|') {
        out.push(current.trim());
        current = '';
      } else current += ch;
    }
    out.push(current.trim());
    return out;
  }

  /** The attribute as a language-independent fact: `name[: type][ = initializer]`. */
  toSource(): string {
    const a = this.attribute;
    return `${a.name}${a.type === '' ? '' : `: ${a.type}`}${a.initializer === '' ? '' : ` = ${a.initializer}`}`;
  }

  /** The model this component INCORPORATES — the ONE authored mark of the model → component map (plan 2026-10-11 ruling 4). */
  static get incorporates(): typeof AttributeModel {
    return AttributeModel; // the ONE authored mark (plan 2026-10-11 ruling 4): a stored AttributeModel unit is typed by THIS component
  }

}

M2AbstractAttribute.start();
