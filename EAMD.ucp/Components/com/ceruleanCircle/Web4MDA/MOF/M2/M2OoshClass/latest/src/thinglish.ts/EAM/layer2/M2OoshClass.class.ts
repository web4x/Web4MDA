import { ClassModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ClassModel.class.js';
import { NodeJSFile } from '../../../../../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer2/NodeJSFile.class.js';
import { NodeJSFolder } from '../../../../../../../../DefaultFolder/latest/src/thinglish.ts/EAM/layer2/NodeJSFolder.class.js';
import type { Init } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { Defaults } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer2/Defaults.class.js';
import { AttributeModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/AttributeModel.class.js';
import { ImportModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ImportModel.class.js';
import { MethodModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/MethodModel.class.js';
import { ParameterModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ParameterModel.class.js';
import { M2ES2020Class } from '../../../../../../M2ES2020Class/latest/src/thinglish.ts/EAM/layer2/M2ES2020Class.class.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/thinglish.ts/EAM/layer2/M3Class.class.js';
import { M1Catalog } from '../../../../../../../M1/M1Catalog/latest/src/thinglish.ts/EAM/layer2/M1Catalog.class.js';
import { M1Layout } from '../../../../../../../M1/M1Layout/latest/src/thinglish.ts/EAM/layer2/M1Layout.class.js';
import { NameUuid } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer2/NameUuid.class.js';

export class M2OoshClass extends M2ES2020Class {
  sources: string[] = ['odocker', 'oo'];
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2OoshClass';
  }

  override get extension(): string {
    return '';
  }

  override get directory(): string {
    return 'oosh';
  }

  override get rendersDefaultChains(): boolean {
    return true;
  }

  override sourceOf(c: ClassModel): string {
    const lines = ['#!/usr/bin/env bash', `# ${c.name} — OOSH class ${c.uuid}`];
    if (c.description !== '' && c.description !== Defaults.description) lines.push(`# ${c.description}`); // a script says what IT is; the central default is not a script's word
    const sources = [...(c.superclass === '' ? [] : [c.superclass]), ...c.imports.map((i) => i.declaredBy)];
    if (sources.length > 0) {
      lines.push('');
      for (const s of sources) lines.push(`source ${s}`); // source = extends (superclass) + import (imports)
    }
    if (c.attributes.length > 0) {
      lines.push('');
      for (const a of c.attributes) for (const link of [a.initializer, ...a.fallbacks]) lines.push(': ${' + a.name + ':=' + link + '}'); // one variable = one attribute; one line per link of its default chain (I6.2)
    }
    for (const m of c.methods) {
      lines.push('');
      lines.push(...this.methodSource(c, m));
    }
    if (c.isEntry) {
      lines.push('');
      lines.push(`${c.name}.start "$@"`); // the process constructor, invoked with all arguments (isEntry, oosh-mda s3)
    }
    return lines.join('\n') + '\n';
  }

  private methodSource(c: ClassModel, m: MethodModel): string[] {
    const fq = m.visibility === 'private' ? `private.${c.name}.${m.name}` : `${c.name}.${m.name}`;
    const params = m.parameters.map((p) => this.paramToken(p)).join(' ');
    const hasDoc = m.parameters.length > 0 || m.description !== '';
    const signature = hasDoc ? `${fq}() # ${params} # ${m.description}` : `${fq}()`;
    return [signature, '{', ...m.body, '}'];
  }

  private paramToken(p: ParameterModel): string {
    const inner = p.defaultValue === '' ? p.name : `${p.name}:${p.defaultValue}`;
    return p.isOptional ? `<?${inner}>` : `<${inner}>`;
  }

  parse(name: string, source: string): ClassModel {
    const c = new ClassModel().init({
      uuid: this.stableUuid(name), // deterministic so the generated oosh does not churn (only the class uuid reaches the output)
      name,
      level: 'M1',
      language: 'OOSH',
      namespace: '',
    });
    const lines = source.split('\n');
    let seenFunction = false;
    let lastDefault = '';
    let i = 0;
    while (i < lines.length) {
      const line = lines[i] ?? '';
      const sourced = line.match(/^(?:source|\.)\s+(\S+)/);
      if (sourced !== null && !seenFunction) {
        c.imports.push(this.importOf(c.uuid, sourced[1] ?? ''));
        lastDefault = '';
        i += 1;
        continue;
      }
      const header = line.match(/^([A-Za-z0-9_.]+)\(\)(.*)$/);
      if (header !== null) {
        seenFunction = true;
        const parsed = this.parseFunction(name, c.uuid, lines, i, header[1] ?? '', header[2] ?? '');
        c.methods.push(parsed.method);
        lastDefault = '';
        i = parsed.next;
        continue;
      }
      if (line.trimEnd() === `${name}.start "$@"`) {
        c.isEntry = true; // the top-level process-constructor call is MODELLED, never dropped (I6 D1)
        lastDefault = '';
        i += 1;
        continue;
      }
      const defaulted = line.match(/^:\s+\$\{([A-Za-z_][A-Za-z0-9_]*):=(.*)\}\s*$/);
      if (defaulted !== null) {
        const variable = defaulted[1] ?? '';
        const link = defaulted[2] ?? '';
        const declared = c.attributes.find((a) => a.name === variable);
        if (declared === undefined) {
          c.attributes.push(
            new AttributeModel().init({
              uuid: this.memberUuid(c.uuid, variable),
              name: variable,
              type: '',
              visibility: 'public',
              initializer: link,
            }),
          );
        } else if (lastDefault === variable) {
          declared.fallbacks.push(link);
        } else {
          throw new Error(`M2OoshClass.parse: ${name} line ${i + 1} redefines the default of ${variable} non-contiguously - one variable is ONE attribute with ONE contiguous default chain (I6.2)`);
        }
        lastDefault = variable;
        i += 1;
        continue;
      }
      if (line.trim() !== '' && !line.trimStart().startsWith('#')) throw new Error(`M2OoshClass.parse: ${name} line ${i + 1} is not modelled (neither source, function, entry call nor a default) - refused, never dropped (I6.2): ${line}`);
      i += 1;
    }
    return c;
  }

  async parseFile(path: string): Promise<ClassModel> {
    const name = path.slice(path.lastIndexOf('/') + 1);
    const file = new NodeJSFile().init({
      name: path,
    });
    return this.parse(name, await file.read());
  }

  async generate(sourceDir: string, names: string[] = this.sources, home = '', allowMissing = false): Promise<string[]> {
    if (sourceDir === '') throw new Error('generate:oosh — no source directory given; OOSH lives outside this repository, so its location must be NAMED (OOSH_DIR), never guessed');
    const layout = new M1Catalog().init().homeLayout(home);
    const written = [];
    for (const name of names) {
      const source = new NodeJSFolder().init({
        name: sourceDir,
      }).file(name);
      const path = source.path;
      if (!(await source.exists())) {
        const msg = `generate:oosh — SKIPPED ${name}: no source at ${path}`;
        if (!allowMissing) throw new Error(msg);
        console.warn(msg); // VISIBLE skip, never silent (spec/oosh-mda.md; a gate/pipeline that skips silently is blind)
        continue;
      }
      const model = await this.parseFile(path);
      const m2 = new M2OoshClass().init(); // M3 → M2 (top-down)
      const dir = layout.packageUnitFolder(model, this.directory).path; // the tree is the address (eamd-ucp AC5)
      await new NodeJSFolder().init({
        name: dir,
      }).create();
      written.push(await m2.create(model).save(dir)); // M2 → M1 → disk
    }
    return written;
  }

  private importOf(classUuid: string, target: string): ImportModel {
    return new ImportModel().init({
      uuid: this.memberUuid(classUuid, target), // deterministic (option C): imports round-trip WITH identity, no crypto.randomUUID
      name: target,
      declaredBy: target,
    });
  }

  private parseFunction(script: string, classUuid: string, lines: string[], start: number, fullName: string, rest: string): { method: MethodModel; next: number } {
    const isPrivate = fullName.startsWith('private.');
    const unprefixed = isPrivate ? fullName.slice('private.'.length) : fullName;
    const prefix = `${script}.`;
    const name = unprefixed.startsWith(prefix) ? unprefixed.slice(prefix.length) : unprefixed;
    const uuid = this.memberUuid(classUuid, name); // deterministic (option C): identity-stable round-trip, no crypto.randomUUID
    
    const braceOnHeader = rest.includes('{');
    const doc = (braceOnHeader ? rest.slice(0, rest.indexOf('{')) : rest).trim();
    const parsedDoc = this.parseDoc(doc);
    for (const p of parsedDoc.parameters) p.uuid = this.memberUuid(uuid, p.name); // deterministic param uuids
    
    const braceStart = braceOnHeader ? start : this.findBrace(lines, start + 1);
    const captured = this.captureBody(lines, braceStart, braceOnHeader ? rest : (lines[braceStart] ?? ''));
    const m = new MethodModel().init({
      uuid,
      name,
      description: parsedDoc.description,
      parameters: parsedDoc.parameters,
      returnType: '',
      body: captured.body,
      visibility: isPrivate ? 'private' : 'public',
    });
    return { method: m, next: captured.next };
  }

  private parseDoc(doc: string): { parameters: ParameterModel[]; description: string } {
    if (!doc.startsWith('#')) return { parameters: [], description: '' };
    const parameters = [];
    const parts = doc.replace(/^#\s?/, '').split('#');
    const paramSection = parts[0] ?? '';
    const description = parts.length > 1 ? parts.slice(1).join('#').trim() : '';
    for (const token of paramSection.match(/<[^>]*>/g) ?? []) {
      const raw = token.slice(1, -1);
      const isOptional = raw.startsWith('?');
      const inner = isOptional ? raw.slice(1) : raw;
      const colon = inner.indexOf(':');
      parameters.push(
        new ParameterModel().init({
          name: colon >= 0 ? inner.slice(0, colon) : inner,
          type: '',
          defaultValue: colon >= 0 ? inner.slice(colon + 1) : '',
          isOptional,
        }),
      );
    }
    return { parameters, description };
  }

  private findBrace(lines: string[], from: number): number {
    for (let k = from; k < lines.length; k += 1) {
      const l = (lines[k] ?? '').trim();
      if (l === '' || l.startsWith('#')) continue;
      return k;
    }
    return from;
  }

  private captureBody(lines: string[], braceLine: number, braceLineText: string): { body: string[]; next: number } {
    const body = [];
    let depth = 0;
    const scan = { quote: '', heredoc: '', dash: false }; // bash lexical state, carried across lines: a brace counts only OUTSIDE quotes, comments and heredoc bodies
    for (let k = braceLine; k < lines.length; k += 1) {
      const text = k === braceLine ? braceLineText : (lines[k] ?? '');
      let opens = 0;
      let closes = 0;
      if (scan.heredoc !== '') {
        if ((scan.dash ? text.replace(/^\t+/, '') : text) === scan.heredoc) scan.heredoc = '';
      } else {
        let pending = '';
        for (let i = 0; i < text.length; i += 1) {
          const ch = text.charAt(i);
          if (scan.quote === "'") {
            if (ch === "'") scan.quote = '';
          } else if (ch === '\\') {
            i += 1;
          } else if (scan.quote === '"') {
            if (ch === '"') scan.quote = '';
          } else if (ch === "'" || ch === '"') {
            scan.quote = ch;
          } else if (ch === '#' && (i === 0 || /\s/.test(text.charAt(i - 1)))) {
            break;
          } else if (ch === '<' && text.startsWith('<<', i) && !text.startsWith('<<<', i)) {
            const h = /^<<(-?)\s*['"]?([A-Za-z_][A-Za-z0-9_]*)['"]?/.exec(text.slice(i));
            if (h !== null) {
              pending = h[2] ?? '';
              scan.dash = h[1] === '-';
              i += h[0].length - 1;
            }
          } else if (ch === '{') {
            opens += 1;
          } else if (ch === '}') {
            closes += 1;
          }
        }
        if (pending !== '') scan.heredoc = pending;
      }
      if (k === braceLine) {
        depth = opens - closes;
        if (depth <= 0) {
          const open = text.indexOf('{');
          const close = text.lastIndexOf('}');
          const inner = close > open ? text.slice(open + 1, close).trim() : '';
          if (inner !== '') body.push(inner);
          return { body, next: k + 1 };
        }
        continue;
      }
      depth += opens - closes;
      if (depth <= 0) return { body, next: k + 1 };
      body.push(lines[k] ?? '');
    }
    return { body, next: lines.length };
  }

  private stableUuid(name: string): string {
    return new NameUuid().of(`oosh:${name}`);
  }

  memberUuid(ownerUuid: string, memberName: string): string {
    return new NameUuid().of(`${ownerUuid}:${memberName}`);
  }

  protected override defaults(): Init<ClassModel> {
    return {
      ...super.defaults(),
      name: 'M2OoshClass',
      language: 'OOSH',
      namespace: '',
    };
  }

  static override start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    if (!super.start(argv, entry)) return false;
    // OOSH is an EXTERNAL product: Web4MDA cannot compute its install path from its own root, so the location is
    // carved out of root-relativity (AC15) — but NOT out of refuse-rather-than-guess. `OOSH_DIR` must be NAMED;
    // a machine-specific default (`/root/oosh` is WODA.prod, `/Users/donges/oosh` is the Mac) would be a positional
    // guess in an env-var costume and silently wrong off this box. Absent → the step SKIPS VISIBLY, never silently.
    const sourceDir = globalThis.process?.env['OOSH_DIR'] ?? '';
    if (sourceDir === '') {
      console.log('generate:oosh — SKIPPED: OOSH_DIR is not set, so the OOSH target is not generated on this box (set OOSH_DIR to an oosh checkout to generate the OOSH target)');
      return true;
    }
    void M1Catalog.load()
      .then(() => M1Layout.load(new M1Catalog().init()))
      .then(() => {
      void new M2OoshClass().init().generate(sourceDir, undefined, '', true).then((paths) => paths.forEach((p) => console.log(p)));
    });
    return true;
  }
}

M2OoshClass.start();
