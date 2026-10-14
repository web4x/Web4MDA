import { Model } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { AttributeModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/AttributeModel.class.js';
import { FieldModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/FieldModel.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';
import { M3Attribute } from '../../../../../../../M3/M3Attribute/latest/src/thinglish.ts/EAM/layer2/M3Attribute.class.js';
import type { TypeAliasModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/TypeAliasModel.class.js';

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

  get isPrimitive(): boolean {
    return this.isPrimitiveWithin([]);
  }

  isPrimitiveWithin(aliases: TypeAliasModel[]): boolean {
    const t = this.attribute.type.trim();
    return t !== '' && this.isPrimitiveType(t, aliases, []);
  }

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

  toSource(): string {
    const a = this.attribute;
    return `${a.name}${a.type === '' ? '' : `: ${a.type}`}${a.initializer === '' ? '' : ` = ${a.initializer}`}`;
  }

  static get incorporates(): typeof AttributeModel {
    return AttributeModel; // the ONE authored mark (plan 2026-10-11 ruling 4): a stored AttributeModel unit is typed by THIS component
  }
}

M2AbstractAttribute.start();
