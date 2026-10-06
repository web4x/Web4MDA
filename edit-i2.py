p = '/tmp/oopTester-c3c4/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Ior/latest/test/IorAcceptance.test.ts'
s = open(p).read()
def sub(old, new):
    global s
    assert s.count(old) == 1, (old[:70], s.count(old)); s = s.replace(old, new)

sub("import { Version } from '../../../Version/latest/src/ts/EAM/layer2/Version.js';\n",
    "import { Version } from '../../../Version/latest/src/ts/EAM/layer2/Version.js';\nimport { Link } from '../../../Link/latest/src/ts/EAM/layer2/Link.js';\nimport { ScenarioUnit } from '../../../ScenarioUnit/latest/src/ts/EAM/layer2/ScenarioUnit.js';\n")
# port rule (spec 14 I2): decimal 1-65535, no leading zeros
sub("/** The canonical I1 form (spec 14 I1 = spec 13 SC4): component AND instance strings, untyped instance until I3. */\nconst CANONICAL = /^ior:(component:\\/\\/([\\w.-]+):(\\d+)\\/([\\w.]+)\\.([\\w-]+)|instance:\\/\\/([\\w.-]+):(\\d+)\\/([0-9a-f-]{36}))$/;",
    "/**\n * The canonical form (spec 14 I1 = spec 13 SC4): component AND instance strings, untyped instance until I3. Port per the\n * I2 rule: decimal 1-65535, NO leading zeros (`:01234` is malformed) — the digits here, the 65535 bound in `canonical`.\n */\nconst CANONICAL = /^ior:(component:\\/\\/([\\w.-]+):([1-9]\\d{0,4})\\/([\\w.]+)\\.([\\w-]+)|instance:\\/\\/([\\w.-]+):([1-9]\\d{0,4})\\/([0-9a-f-]{36}))$/;\nconst inPortRange = (text: string): boolean => {\n  const g = CANONICAL.exec(text) ?? [];\n  return Number(g[3] ?? g[7] ?? 0) <= 65535;\n};")
sub("    return this.found.filter((s) => CANONICAL.test(s.text));",
    "    return this.found.filter((s) => CANONICAL.test(s.text) && inPortRange(s.text));")
# local link paths, derived the same way
sub("  get jsonFiles(): number {",
    "  /** Local scenario-unit link paths in the specs: every relative `….scenario.json` token (no scheme) — the local Link variant. */\n  get localLinks(): string[] {\n    const out = new Set<string>();\n    for (const file of this.files) {\n      const body = readFileSync(file, 'utf8').replace(/~~[\\s\\S]*?~~/g, '');\n      for (const m of body.matchAll(/`([\\w.-]+(?:\\/[\\w.-]+)*\\.scenario\\.json)`/g)) out.add(m[1] ?? '');\n    }\n    return [...out].filter((x) => x !== '' && !x.startsWith('/'));\n  }\n  get jsonFiles(): number {")
sub("  private found: Array<{ file: string; text: string }> = [];\n  constructor() {}\n  init(): this {\n    const files = String(",
    "  private found: Array<{ file: string; text: string }> = [];\n  private files: string[] = [];\n  constructor() {}\n  init(): this {\n    const files = String(")
sub("      for (const m of body.matchAll(/ior:(?:component|instance):\\/\\/[^\\s`\"'()<>|*,\\]]+/g)) this.found.push({ file, text: m[0].replace(/[.,;:]+$/, '') });\n    }\n    return this;",
    "      for (const m of body.matchAll(/ior:(?:component|instance):\\/\\/[^\\s`\"'()<>|*,\\]]+/g)) this.found.push({ file, text: m[0].replace(/[.,;:]+$/, '') });\n    }\n    this.files = files;\n    return this;")
# IOR5 port cases
sub("      ['ior:corba://h:1/a.B.latest', 'unknown scheme'],\n    ];\n    const errors",
    "      ['ior:corba://h:1/a.B.latest', 'unknown scheme'],\n      ['ior:component://h:01234/a.B.latest', 'leading zeros'], // spec 14 I2 port rule\n      ['ior:component://h:65536/a.B.latest', '1-65535'],\n      ['ior:instance://h:0/276e4981-4415-4e31-af3f-c19217322725', '1-65535'],\n    ];\n    const errors")
sub("describe('Ior — spec 14 I1 acceptance (IOR1-IOR5) — oopTester gate', () => {",
    "describe('Ior — spec 14 I1+I2 acceptance (IOR1-IOR6, port rule, Link) — oopTester gate', () => {")
new_arms = r"""
  it('IOR6 no bare IOR string in code (I2): NO catalogued ClassModel has an attribute named like an IOR, and ScenarioUnit ior / ownerIor / links / copies are relationship ends to Ior / Link', () => {
    const catalog = new M1Catalog().init();
    const named = catalog.classes().flatMap((c) => c.attributes.filter((a) => /ior/i.test(a.name)).map((a) => `${c.name}.${a.name}`));
    expect(named, 'IOR6: a catalogued ClassModel holds an IOR-valued member as an attribute').toEqual([]);
    const unit = catalog.classes().find((c) => c.name === 'ScenarioUnitModel');
    expect(unit, 'IOR6: no ScenarioUnitModel in the catalog').toBeDefined();
    const ends = Object.fromEntries((unit?.relationships ?? []).map((r) => [r.name, r.target]));
    expect([ends['ior'], ends['ownerIor'], ends['links'], ends['copies']], 'IOR6: ScenarioUnit ior/ownerIor/links/copies are not ends to Ior/Link').toEqual(['Ior', 'Ior', 'Link', 'Ior']);
  });

  it('IOR6 at RUNTIME + JSON unchanged: a ScenarioUnit read from scenario JSON (built from the derived canonical + local strings) holds NO raw ior: string anywhere in its model, and toJSON() is byte-identical', () => {
    const component = strings.canonical.find((s) => s.text.startsWith('ior:component://'))?.text ?? '';
    const instance = strings.canonical.find((s) => s.text.startsWith('ior:instance://'))?.text ?? '';
    const local = strings.localLinks[0] ?? '';
    expect([component !== '', instance !== '', local !== ''], 'IOR6: the derived scan holds no component / instance / local-link example').toEqual([true, true, true]);
    const json = { ior: component, model: { uuid: '276e4981-4415-4e31-af3f-c19217322725', name: 'name', links: [local, instance], copies: [instance] }, ownerIor: instance };
    const unit = ScenarioUnit.from(json);
    const raw: string[] = [];
    const walk = (v: unknown, path: string, seen: Set<unknown>): void => {
      if (typeof v === 'string') {
        if (v.startsWith('ior:')) raw.push(path);
        return;
      }
      if (v === null || typeof v !== 'object' || seen.has(v)) return;
      seen.add(v);
      for (const [k, x] of Object.entries(v as object)) walk(x, `${path}.${k}`, seen);
    };
    walk(Reflect.get(unit, 'model'), 'model', new Set());
    expect(raw, 'IOR6: a raw ior: STRING is held in the unit after from(json)').toEqual([]);
    expect(JSON.stringify(unit.toJSON()), 'IOR6 / I2: from(json).toJSON() is not byte-identical to the scenario JSON').toBe(JSON.stringify(json));
  });

  it('Link (I2): BOTH variants round-trip byte-identical over the derived strings — remote = every canonical IOR, local = every spec .scenario.json path — and each is exactly one variant', () => {
    const remote = [...new Set(strings.canonical.map((s) => s.text))];
    const local = strings.localLinks;
    expect([remote.length > 0, local.length > 0], 'Link: no remote or no local example derived').toEqual([true, true]);
    for (const text of remote) {
      const link = Link.parse(text);
      expect([link.toString(), link.ior instanceof Ior, link.folder], `Link remote ${text}`).toEqual([text, true, undefined]);
    }
    for (const text of local) {
      const link = Link.parse(text);
      expect([link.toString(), link.ior, link.relativePath], `Link local ${text}`).toEqual([text, undefined, text]);
    }
  });

  it('Link (I2, eamd-ucp AC2): a local link\'s path is DERIVED from its folder and name, never stored — renaming the folder changes it, observed BEFORE and AFTER', () => {
    const link = Link.parse('Scenario/type/x/name.scenario.json');
    const before = link.relativePath;
    expect(before).toBe('Scenario/type/x/name.scenario.json');
    Reflect.set(Reflect.get(link.folder ?? {}, 'model') as object, 'name', 'y');
    expect(link.relativePath, 'Link: relativePath did not follow its folder (a stored / memoized path)').toBe('Scenario/type/y/name.scenario.json');
  });
"""
end = s.rstrip().rfind('});')
s = s[:end] + new_arms.lstrip('\n') + s[end:]
open(p, 'w').write(s.rstrip() + '\n')
print('gate extended for I2')
