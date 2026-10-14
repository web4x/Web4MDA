import { AttributeModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/AttributeModel.class.js';
import { FieldModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/FieldModel.class.js';
import { ClassModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ClassModel.class.js';
import { MethodModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/MethodModel.class.js';
import { ParameterModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ParameterModel.class.js';
import { RelationshipModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/RelationshipModel.class.js';
import { M2AbstractRelationship } from '../../../../../../M2AbstractRelationship/latest/src/thinglish.js/EAM/layer2/M2AbstractRelationship.class.js';
import { M2ES2020Class } from '../../../../../../M2ES2020Class/latest/src/thinglish.js/EAM/layer2/M2ES2020Class.class.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/thinglish.js/EAM/layer2/M3Class.class.js';
import { M2TypescriptAttribute } from '../../../../../../M2TypescriptAttribute/latest/src/thinglish.js/EAM/layer2/M2TypescriptAttribute.class.js';

export class M2TypescriptClass extends M2ES2020Class {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2TypescriptClass';
  }

  get extension() {
    return 'ts';
  }

  parseDeclaration(source) {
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

  hierarchy(source, target, kind) {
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

  defaults() {
    return {
      ...super.defaults(),
      name: 'M2TypescriptClass',
      language: 'TypeScript',
      namespace: '',
    };
  }

  classHeader(c) {
    const abstract = c.isAbstract ? 'abstract ' : '';
    const implemented = c.interfaces.length === 0 ? '' : ` implements ${c.interfaces.join(', ')}`;
    const generic = c.typeParameters.length === 0 ? '' : `<${c.typeParameters.join(', ')}>`;
    return `export ${abstract}class ${c.name}${generic}${c.superclass === '' ? '' : ` extends ${c.superclass}`}${implemented} {`;
  }

  importLines(c) {
    return c.imports.map((i) => (i.isTypeOnly ? this.importLine(i, c).replace(/^import \{/, 'import type {') : this.importLine(i, c)));
  }

  typeAliasLines(c) {
    const lines = [];
    for (const t of c.typeAliases) {
      const generic = t.typeParameters.length === 0 ? '' : `<${t.typeParameters.join(', ')}>`;
      lines.push(`export type ${t.name}${generic} = ${t.definition};`, '');
    }
    return lines;
  }

  renders(_m) {
    return true;
  }

  methodLines(m, c) {
    if (!m.isAbstract) return super.methodLines(m, c);
    return [`  ${this.visibilityText(m)}abstract ${this.signature(m)};`];
  }

  endType(end) {
    if (end.declaredType !== '') return end.isMany || (end.initializer !== '' && end.initializer !== 'null') ? end.declaredType : `${end.declaredType} | null`;
    return end.isMany ? `${end.target}[]` : `${end.target} | null`;
  }

  relationshipFieldLines(end) {
    return [`  ${end.visibility === 'public' ? '' : `${end.visibility} `}${end.redefines === '' ? '' : 'override '}${end.name}: ${this.endType(end)} = ${end.initializer !== '' ? end.initializer : end.isMany ? '[]' : 'null'};`];
  }

  relationshipMemberLines(end, _c) {
    return ['', `  abstract ${end.redefines === '' ? '' : 'override '}get ${end.name}(): ${end.isMany ? 'readonly ' : ''}${this.endType(end)};`]; // a many-end read through an accessor is a read-only VIEW (ucp.md T6)
  }

  bodyLine(line) {
    return line;
  }

  namespaceReturnType() {
    return ': string';
  }

  implementsReturnType() {
    return ': Array<typeof Interface>';
  }

  overrideKeyword(c) {
    return c.superclass === '' ? '' : 'override ';
  }

  typeParametersReturnType() {
    return ': string[]';
  }

  typeArgumentsReturnType() {
    return ': Record<string, Array<abstract new () => object>>';
  }

  referencesReturnType() {
    return ': Record<string, (abstract new () => { init(json?: unknown): unknown }) | string>';
  }

  partsReturnType() {
    return ': Record<string, string>';
  }

  attributeLine(a) {
    return `  ${new M2TypescriptAttribute().init(a).toSource()}`;
  }

  parameterText(p) {
    return `${p.isRest ? '...' : ''}${p.name}${p.isOptional ? '?' : ''}${p.type === '' ? '' : `: ${p.type}`}${p.defaultValue === '' ? '' : ` = ${p.defaultValue}`}`;
  }

  methodTypeParametersText(m) {
    return m.typeParameters.length === 0 ? '' : `<${m.typeParameters.join(', ')}>`;
  }

  returnTypeText(m) {
    return m.returnType === '' ? '' : `: ${m.returnType}`;
  }

  visibilityText(m) {
    return m.visibility === 'public' ? '' : `${m.visibility} `;
  }

  overrideText(m) {
    return m.isOverride ? 'override ' : '';
  }
}

M2TypescriptClass.start();
