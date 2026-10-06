p='/root/oopExpert-s2/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/UnitReferencesInc2.test.ts'; s=open(p).read()
old_start=s.index("  it('no src file (derived walk, comments + strings stripped) reaches for a link API")
old_end=s.index("  it('the Unit API surface (Unit, UcpUnit, TypedModel, RelationshipModel prototypes)")
helper='''/**
 * spec 13 §4 ALLOWANCE (oopTester ruling, 2026-10-01): REACH stays; an EXACT allowance for member DECLARATIONS ONLY.
 * An allowed hit is a declaration of a listed member in its own class's file (held TS or a generated copy), and that
 * member's body must be EXACTLY the declared stub (ScenarioUnit / ScenarioIndex / NodeJSFile) or EXACTLY one
 * refuse(...) delegation (DefaultFile / BrowserFile). Every listed pair MUST hit; any other hit stays RED.
 */
const NEXT = 'implemented in the following spec iteration (spec/scenario.md)';
const ALLOWED: Record<string, string[]> = { link: ['ScenarioUnit', 'ScenarioIndex', 'DefaultFile', 'BrowserFile', 'NodeJSFile'], sync: ['ScenarioUnit', 'ScenarioIndex'] };
const REFUSERS = ['DefaultFile', 'BrowserFile'];

/** Every REACH hit of one file, each classified as an allowed declaration or a violation. */
class ReachScan {
  private code = new Code().init();
  constructor() {}
  init(): this {
    return this;
  }
  /** The class a file holds — file = class (`X.ts`, `X.class.ts`, `X.interface.ts`, `X.js`). */
  owner(file: string): string {
    return (file.split('/').pop() ?? '').replace(/(\\.class|\\.interface)?\\.(ts|js)$/, '');
  }
  /** The trimmed, non-empty body lines of the member declared on `line` (to its closing brace at the same indent). */
  body(lines: string[], line: number): string[] {
    const indent = (/^\\s*/.exec(lines[line] ?? '') ?? [''])[0];
    const out = [];
    for (let k = line + 1; k < lines.length && lines[k] !== `${indent}}`; k += 1) if ((lines[k] ?? '').trim() !== '') out.push((lines[k] ?? '').trim());
    return out;
  }
  expected(owner: string, member: string): string[] {
    return REFUSERS.includes(owner) ? [`return this.refuse('${member}');`] : [`// ${NEXT}`, `return new SpecIteration().init().fail('${owner}.${member}');`];
  }
  /** { allowed: 'Owner.member' per allowed declaration, violations: 'file: reason' }. */
  scan(file: string, text: string): { allowed: string[]; violations: string[] } {
    const allowed: string[] = [];
    const violations: string[] = [];
    const stripped = this.code.of(text).split('\\n');
    const raw = text.split('\\n');
    const owner = this.owner(file);
    stripped.forEach((line, k) => {
      const global = new RegExp(REACH.source, 'g');
      for (const m of line.matchAll(global)) {
        const declared = /^\\s+(?:override\\s+)?(?:async\\s+)?(link|sync)\\s*\\(/.exec(line);
        const member = declared?.[1] ?? '';
        const listed = declared !== null && (ALLOWED[member] ?? []).includes(owner) && line.indexOf(m[0]) === line.indexOf(`${member}`);
        if (!listed) {
          violations.push(`${file}: ${m[0]}`);
          continue;
        }
        const body = this.body(raw, k);
        if (JSON.stringify(body) !== JSON.stringify(this.expected(owner, member))) violations.push(`${file}: ${owner}.${member} body is not the declared stub/refusal: ${JSON.stringify(body)}`);
        else allowed.push(`${owner}.${member}`);
      }
    });
    const ln = SHELL_LN.exec(this.code.commentless(text));
    if (ln !== null) violations.push(`${file}: ${ln[0]}`);
    return { allowed, violations };
  }
}

'''
new_test='''  it('no src file (derived walk, comments + strings stripped) reaches for a link API, a shell ln, a store/synchroniser type or a sync call — EXCEPT the spec 13 §4 declarations (exact allowance, both ways)', () => {
    const code = new Code().init();
    const reach = new ReachScan().init();
    const files = code.files('EAMD.ucp/Components').filter((f) => !f.includes('/latest/test/'));
    expect(files.length).toBeGreaterThan(50);
    const scans = files.map((f) => reach.scan(f, readFileSync(f, 'utf8')));
    expect(scans.flatMap((x) => x.violations)).toEqual([]);
    const listed = Object.entries(ALLOWED).flatMap(([member, owners]) => owners.map((o) => `${o}.${member}`)).sort();
    expect([...new Set(scans.flatMap((x) => x.allowed))].sort()).toEqual(listed); // every listed pair HITS (no dead entry)
    expect(listed).toHaveLength(7);
  });

  it('the spec 13 §4 allowance is failable: RED on a link/sync CALL in a body, a listed member doing real work, link in an UNLISTED class; GREEN on the declarations', () => {
    const reach = new ReachScan().init();
    const stub = (o: string, m: string): string => `export class ${o} {\\n  async ${m}(_t: string): Promise<this> {\\n    // ${NEXT}\\n    return new SpecIteration().init().fail('${o}.${m}');\\n  }\\n}\\n`;
    expect(reach.scan('x/ScenarioUnit.ts', stub('ScenarioUnit', 'link'))).toEqual({ allowed: ['ScenarioUnit.link'], violations: [] }); // GREEN
    expect(reach.scan('x/DefaultFile.ts', "export class DefaultFile {\\n  async link(_t: string): Promise<this> {\\n    return this.refuse('link');\\n  }\\n}\\n").allowed).toEqual(['DefaultFile.link']); // GREEN
    expect(reach.scan('x/ScenarioUnit.ts', "export class ScenarioUnit {\\n  save(): void {\\n    this.sync();\\n  }\\n}\\n").violations).toHaveLength(1); // a CALL in a body
    expect(reach.scan('x/NodeJSFile.ts', "export class NodeJSFile {\\n  async link(t: string): Promise<this> {\\n    await fs.symlink(this.path, t);\\n    return this;\\n  }\\n}\\n").violations.length).toBeGreaterThan(0); // real work
    expect(reach.scan('x/Folder.ts', stub('Folder', 'link')).violations).toHaveLength(1); // an UNLISTED class
    expect(reach.scan('x/ScenarioIndex.ts', stub('ScenarioIndex', 'unlink')).violations).toEqual([]); // unlink does not match REACH
  });

'''
s=s[:old_start]+new_test+s[old_end:]
k="describe('T5.2/3/5 HELD"; assert s.count(k)==1
s=s.replace(k, helper+k)
open(p,'w').write(s); print('ruling1 applied')
