import { AttributeModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/AttributeModel.class.js';
import { FieldModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/FieldModel.class.js';
import { ClassModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ClassModel.class.js';
import type { Init } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { MethodModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/MethodModel.class.js';
import { ParameterModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ParameterModel.class.js';
import { RelationshipModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/RelationshipModel.class.js';
import { M2AbstractRelationship } from '../../../../../../M2AbstractRelationship/latest/src/thinglish.ts/EAM/layer2/M2AbstractRelationship.class.js';
import { M2ES2020Class } from '../../../../../../M2ES2020Class/latest/src/thinglish.ts/EAM/layer2/M2ES2020Class.class.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/thinglish.ts/EAM/layer2/M3Class.class.js';
import { M2TypescriptAttribute } from '../../../../../../M2TypescriptAttribute/latest/src/thinglish.ts/EAM/layer2/M2TypescriptAttribute.class.js';

export class M2TypescriptClass extends M2ES2020Class {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2TypescriptClass';
  }

  override get extension(): string {
    return 'ts';
  }

  parseDeclaration(source: string): ClassModel {
    const m = /^export (abstract )?class (\w+)(?:<((?:[\w, =]|<[\w, ]*>)+)>)?(?: extends ([\w<>, ]+?))?(?: implements ([\w<>, ]+))? \{$/m.exec(source);
    if (m === null) {
      return new ClassModel().init({
        name: '',
        level: '',
        language: '',
        namespace: '',
      });
    }
    const name = m[2] ?? '';
    const extended = m[4] === undefined ? [] : [m[4]];
    const implemented = (m[5] ?? '').split(',').map((x) => x.trim()).filter((x) => x !== '');
    const typeArguments = Object.fromEntries(
      [...extended, ...implemented]
        .map((w) => /^(\w+)<([\w, ]+)>$/.exec(w))
        .filter((b) => b !== null)
        .map((b) => [b[1] ?? '', (b[2] ?? '').split(',').map((t) => t.trim())]),
    );
    return new ClassModel().init({
      name,
      level: '',
      language: 'TypeScript',
      namespace: '',
      isAbstract: m[1] !== undefined,
      typeParameters: (m[3] ?? '').split(',').map((t) => t.trim()).filter((t) => t !== ''),
      typeArguments,
      relationships: [...extended.map((w) => this.hierarchy(name, w.replace(/<.*>$/, ''), 'generalization')), ...implemented.map((w) => this.hierarchy(name, w.replace(/<.*>$/, ''), 'realization'))],
    });
  }

  private hierarchy(source: string, target: string, kind: 'generalization' | 'realization'): RelationshipModel {
    return new RelationshipModel().init({
      name: `${source} ${kind === 'generalization' ? 'extends' : 'implements'} ${target}`,
      kind,
      source,
      target,
      multiplicity: '1',
      redefines: '',
      type: '',
      visibility: 'public',
      initializer: '',
    });
  }

  protected override defaults(): Init<ClassModel> {
    return {
      ...super.defaults(),
      name: 'M2TypescriptClass',
      language: 'TypeScript',
      namespace: '',
    };
  }

  protected override classHeader(c: ClassModel): string {
    const abstract = c.isAbstract ? 'abstract ' : '';
    const implemented = c.interfaces.length === 0 ? '' : ` implements ${c.interfaces.join(', ')}`;
    const generic = c.typeParameters.length === 0 ? '' : `<${c.typeParameters.join(', ')}>`;
    return `export ${abstract}class ${c.name}${generic}${c.superclass === '' ? '' : ` extends ${c.superclass}`}${implemented} {`;
  }

  protected override importLines(c: ClassModel): string[] {
    return c.imports.map((i) => (i.isTypeOnly ? this.importLine(i, c).replace(/^import \{/, 'import type {') : this.importLine(i, c)));
  }

  protected override typeAliasLines(c: ClassModel): string[] {
    const lines = [];
    for (const t of c.typeAliases) {
      const generic = t.typeParameters.length === 0 ? '' : `<${t.typeParameters.join(', ')}>`;
      lines.push(`export type ${t.name}${generic} = ${t.definition};`, '');
    }
    return lines;
  }

  protected override renders(_m: MethodModel): boolean {
    return true;
  }

  protected override methodLines(m: MethodModel, c: ClassModel): string[] {
    if (!m.isAbstract) return super.methodLines(m, c);
    return [`  ${this.visibilityText(m)}abstract ${this.signature(m)};`];
  }

  protected endType(end: M2AbstractRelationship): string {
    if (end.declaredType !== '') return end.isMany || (end.initializer !== '' && end.initializer !== 'null') ? end.declaredType : `${end.declaredType} | null`;
    return end.isMany ? `${end.target}[]` : `${end.target} | null`;
  }

  protected override relationshipFieldLines(end: M2AbstractRelationship): string[] {
    return [`  ${end.visibility === 'public' ? '' : `${end.visibility} `}${end.redefines === '' ? '' : 'override '}${end.name}: ${this.endType(end)} = ${end.initializer !== '' ? end.initializer : end.isMany ? '[]' : 'null'};`];
  }

  protected override relationshipMemberLines(end: M2AbstractRelationship, _c: ClassModel): string[] {
    return ['', `  abstract ${end.redefines === '' ? '' : 'override '}get ${end.name}(): ${end.isMany ? 'readonly ' : ''}${this.endType(end)};`]; // a many-end read through an accessor is a read-only VIEW (ucp.md T6)
  }

  protected override bodyLine(line: string): string {
    return line;
  }

  protected override namespaceReturnType(): string {
    return ': string';
  }

  protected override implementsReturnType(): string {
    return ': Array<typeof Interface>';
  }

  protected override overrideKeyword(c: ClassModel): string {
    return c.superclass === '' ? '' : 'override ';
  }

  protected override typeParametersReturnType(): string {
    return ': string[]';
  }

  protected override typeArgumentsReturnType(): string {
    return ': Record<string, Array<abstract new () => object>>';
  }

  protected override referencesReturnType(): string {
    return ': Record<string, (abstract new () => { init(json?: unknown): unknown }) | string>';
  }

  protected override partsReturnType(): string {
    return ': Record<string, string>';
  }

  protected override attributeLine(a: FieldModel): string {
    return `  ${new M2TypescriptAttribute().init(a).toSource()}`;
  }

  protected override parameterText(p: ParameterModel): string {
    return `${p.isRest ? '...' : ''}${p.name}${p.isOptional ? '?' : ''}${p.type === '' ? '' : `: ${p.type}`}${p.defaultValue === '' ? '' : ` = ${p.defaultValue}`}`;
  }

  protected override methodTypeParametersText(m: MethodModel): string {
    return m.typeParameters.length === 0 ? '' : `<${m.typeParameters.join(', ')}>`;
  }

  protected override returnTypeText(m: MethodModel): string {
    return m.returnType === '' ? '' : `: ${m.returnType}`;
  }

  protected override visibilityText(m: MethodModel): string {
    return m.visibility === 'public' ? '' : `${m.visibility} `;
  }

  protected override overrideText(m: MethodModel): string {
    return m.isOverride ? 'override ' : '';
  }
}

M2TypescriptClass.start();
