import sys
R = '/root/oopExpert-wt/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'
def rep(p, a, b):
    s = open(p).read(); assert s.count(a) == 1, (p, a[:70], s.count(a)); open(p, 'w').write(s.replace(a, b))
ITEM = f'{R}/latest/src/ts/EAM/layer3/ItemModel.ts'
rep(ITEM, """    if (!('displayName' in json) && this.displayName === '') this.displayName = Defaults.displayNameOf(this.name); // the class's own value stays
    return this;
  }
}""", """    if (!('displayName' in json) && this.displayName === '') this.displayName = Defaults.displayNameOf(this.name); // the class's own value stays
    return this;
  }

  /**
   * This model as its prettified `init({ … })` literal (spec/model-json.md AC6, plan d729ecd I4): the ONE written form of a
   * model source. Keys in declaration order; `uuid` and `name` always; a displayable key only when it differs from what
   * `init({ uuid, name })` derives; a class's own string always, a boolean only when true, a list or record only when non-empty.
   */
  toLiteral(indent: string = ''): string {
    const inherited = Object.keys(Reflect.construct(ItemModel, []));
    const fresh = Reflect.construct(this.constructor, []).init({
      uuid: this.uuid,
      name: this.name,
    });
    const lines = [];
    for (const [key, value] of Object.entries(this)) {
      const shown = key === 'uuid' || key === 'name' ? true : inherited.includes(key) ? JSON.stringify(value) !== JSON.stringify(fresh[key]) : this.isWritten(value);
      if (shown) lines.push(`${indent}  ${key}: ${this.literalOf(key, value, `${indent}  `)},`);
    }
    return [`new ${this.constructor.name}().init({`, ...lines, `${indent}})`].join('\\n');
  }

  /** The model types this literal constructs — itself, then every nested model's, each once, in first-use order. */
  modelTypes(): string[] {
    const names = [this.constructor.name];
    for (const value of Object.values(this)) {
      if (!Array.isArray(value)) continue;
      for (const v of value) if (v instanceof ItemModel) for (const n of v.modelTypes()) if (!names.includes(n)) names.push(n);
    }
    return names;
  }

  /** Whether a class's own value is written: a boolean when true, a list or record when non-empty, everything else always. */
  private isWritten(value: unknown): boolean {
    if (typeof value === 'boolean') return value;
    if (Array.isArray(value)) return value.length > 0;
    if (value !== null && typeof value === 'object') return Object.keys(value).length > 0;
    return true;
  }

  /** One value in literal form: nested models and `body` one per line, other lists and records inline. */
  private literalOf(key: string, value: unknown, indent: string): string {
    if (typeof value === 'string') return this.quoted(value);
    if (Array.isArray(value) && value.some((v) => v instanceof ItemModel)) return ['[', ...value.map((v) => `${indent}  ${v.toLiteral(`${indent}  `)},`), `${indent}]`].join('\\n');
    if (Array.isArray(value) && key === 'body') return ['[', ...value.map((v) => `${indent}  ${this.quoted(String(v))},`), `${indent}]`].join('\\n');
    if (Array.isArray(value)) return `[${value.map((v) => this.quoted(String(v))).join(', ')}]`;
    if (value !== null && typeof value === 'object') return `{ ${Object.entries(value).map(([k, v]) => `${/^\\w+$/.test(k) ? k : this.quoted(k)}: ${this.literalOf(k, v, indent)}`).join(', ')} }`;
    return String(value);
  }

  /** A string in single quotes — or JSON's double-quoted, fully escaped form when it holds a single quote or a control character. */
  private quoted(text: string): string {
    return /['\\u0000-\\u001f]/.test(text) ? JSON.stringify(text) : `'${text.replace(/\\\\/g, '\\\\\\\\')}'`;
  }
}""")
CLS = f'{R}/latest/src/ts/EAM/layer3/ClassModel.ts'
s = open(CLS).read(); i = s.rstrip().rindex('}')
s = s[:i] + """
  /**
   * This class's model source, `model/<Name>Definition.ts` (spec 12 rule 4), as a PURE FUNCTION of the JSON state (plan
   * d729ecd I4, oopPO C1+C2): the header imports exactly the model types the literal constructs, ClassModel first; `prefix`
   * is the layout's walk from the Definition's folder to those types (M1Layout.definitionPrefix).
   */
  toDefinition(prefix: string): string {
    const types = this.modelTypes().filter((t) => t !== 'ClassModel').sort();
    return [
      ...['ClassModel', ...types].map((t) => `import { ${t} } from '${prefix}${t}.js';`),
      '',
      '/**',
      ` * The model source of \\`${this.name}\\` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's \\`model/\\`.`,
      " * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).",
      ' */',
      `export class ${this.name}Definition {`,
      '  constructor() {}',
      '',
      '  get model(): ClassModel {',
      `    return ${this.toLiteral('    ')};`,
      '  }',
      '}',
      '',
    ].join('\\n');
  }
}
""" + s[i+1:].lstrip('\n')
open(CLS, 'w').write(s)
LAY = f'{R}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.ts'
rep(LAY, """    const a = this.classFolder(from, directory).breadcrumb;
    const b = this.classFolder(to, directory).breadcrumb;
    let common = 0;
    while (common < a.length && common < b.length && a[common] === b[common]) common += 1;
    const up = a.length - common;
    const down = b.slice(common).map((f) => `${f.name}/`).join('');
    return `${up === 0 ? './' : '../'.repeat(up)}${down}${file}`;
  }
""", """    return this.walk(this.classFolder(from, directory).breadcrumb, this.classFolder(to, directory).breadcrumb, file);
  }

  /**
   * The import prefix of class `name`'s model source: the walk from the `model/` folder of its owner's latest (spec 12
   * rule 4) to the TypeScript folder of the model types (ClassModel's) — `ClassModel.toDefinition(prefix)` (plan d729ecd I4).
   */
  definitionPrefix(name: string): string {
    const owner = this.owners.get(name);
    if (owner === undefined) throw new Error(`M1Layout: '${name}' is not a catalogued class — no model folder is guessed for it`);
    return this.walk(this.plain(this.versionOf(owner), 'model').breadcrumb, this.classFolder('ClassModel', 'ts').breadcrumb, '');
  }

  /** The relative walk between two BREADCRUMBS (rule 8), then `file`: `./X.js`, `../../layer3/X.js`, … */
  private walk(a: { name: string }[], b: { name: string }[], file: string): string {
    let common = 0;
    while (common < a.length && common < b.length && a[common] === b[common]) common += 1;
    const up = a.length - common;
    const down = b.slice(common).map((f) => `${f.name}/`).join('');
    return `${up === 0 ? './' : '../'.repeat(up)}${down}${file}`;
  }
""")
print('held edits ok')
