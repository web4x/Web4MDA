p = '/root/oopExpert-wt/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2ThingClass/latest/src/ts/EAM/layer2/M2ThingClass.ts'
s = open(p).read()
def rep(a, b):
    global s
    assert s.count(a) == 1, a[:90]
    s = s.replace(a, b)
def cut(start, end_incl):
    """remove from the line starting `start` through the first occurrence of `end_incl` after it (inclusive)."""
    global s
    i = s.index(start); j = s.index(end_incl, i) + len(end_incl)
    s = s[:i] + s[j:]

# fields: inlining state retired
rep("  private models: Set<string> = new Set();\n  private inlined: Map<string, ClassModel> = new Map();\n  private hosts: Map<string, string> = new Map();\n",
    "  private models: Set<string> = new Set();\n")
# plan(): only the model set
cut("  /**\n   * Which model is inlined where", "      this.hosts.set(name, owner.name);\n    }\n  }\n")
rep("    this.plan(classes);\n", "    this.models = new Set(classes.filter((c) => c.name === 'Model' || this.descends(c, 'Model')).map((c) => c.name));\n")
# sourceOf / derived(): every class its own unit, no renamed ItemView file
cut("  /** No file of its own for an inlined model;", "    return [file.path];\n  }\n")
rep("  /**\n   * One unit:", "  /** Every class, model and interface is its own unit (plan 4907913: no inlining, no renamed ItemView file). */\n  override sourceOf(c: ClassModel): string {\n    return this.unitOf(c);\n  }\n\n  /**\n   * One unit:")
# unitOf: no hosted model; NEW member order attribute -> relationship -> collection -> property -> method
rep("""   * One unit: namespace, dependencies, header, then the members in Tron's order, one per line — attributes, properties,
   * relationships, collections, methods. An owner lists its inlined model's members first, the model's own then its own.
   */
  protected unitOf(c: ClassModel): string {
    const hosted = this.inlined.get(c.name);
    const imports = this.dependenciesOf(c, hosted);""", """   * One unit: namespace, dependencies, header, then the members in Tron's order (plan 4907913), one per line — attributes,
   * relationships, collections, properties, methods: data members above, properties next to the other methods.
   */
  protected unitOf(c: ClassModel): string {
    const imports = this.dependenciesOf(c);""")
rep("""    const from = hosted === undefined ? [c] : [hosted, c];
    const methods = from.flatMap((k) => k.methods);
    const ends = from.flatMap((k) => this.ends(k));
    const groups = [
      from.flatMap((k) => k.attributes).map((a) => [this.attributeLine(a)]),
      methods.filter((m) => m.isGetter).map((m) => this.methodLines(m, c)),
      ends.filter((r) => !this.end(r).isMany).map((r) => [this.endLine(r)]),
      ends.filter((r) => this.end(r).isMany).map((r) => [this.endLine(r)]),
      methods.filter((m) => !m.isGetter).map((m) => this.methodLines(m, c)),
    ];""", """    const ends = this.ends(c);
    const groups = [
      c.attributes.map((a) => [this.attributeLine(a)]),
      ends.filter((r) => !this.end(r).isMany).map((r) => [this.endLine(r)]),
      ends.filter((r) => this.end(r).isMany).map((r) => [this.endLine(r)]),
      c.methods.filter((m) => m.isGetter).map((m) => this.methodLines(m, c)),
      c.methods.filter((m) => !m.isGetter).map((m) => this.methodLines(m, c)),
    ];""")
# dependencies: own only, minus self, minus the Interface marker of an interface; one per declaring unit
i = s.index("  /**\n   * The dependencies a unit shows:"); j = s.index("  /**\n   * The model facts of `c`")
s = s[:i] + """  /** The dependencies a unit shows: its own, minus itself, minus the TS/JS `Interface` marker of an interface (ruling 2). */
  protected dependenciesOf(c: ClassModel): ImportModel[] {
    const own = c.imports.filter((i) => i.declaredBy !== c.name);
    const shown = this.isInterfaceLike(c) ? own.filter((i) => i.declaredBy !== 'Interface') : own;
    return shown.filter((i, k) => shown.findIndex((j) => j.declaredBy === i.declaredBy) === k); // ONE dependency per declaring unit (D1: `{ Model }` + `type { Init }` are one unit)
  }

""" + s[j:]
# held: no hosted model
rep("""   * the identity every element carries (F3: `ModelUnit.uuid` — the presentation fields are rendered on ItemView, ruling 6),""",
    """   * the identity every element carries (F3: `ModelUnit.uuid`),""")
rep("""    const carried = ['ModelUnit.uuid']; // the presentation fields are RENDERED on ItemView now (ruling 6, spec v6 held table, oopTester D3)
    const hosted = this.inlined.get(c.name);
    const from = hosted === undefined ? [c] : [hosted, c];
    return [...carried, ...from.flatMap((k) => k.typeAliases.map((t) => `TypeAliasModel ${t.name}`)), ...from.flatMap((k) => k.imports.filter((i) => i.isTypeOnly).map((i) => `ImportModel.isTypeOnly ${i.name}`))];""",
    """    const carried = ['ModelUnit.uuid'];
    return [...carried, ...c.typeAliases.map((t) => `TypeAliasModel ${t.name}`), ...c.imports.filter((i) => i.isTypeOnly).map((i) => `ImportModel.isTypeOnly ${i.name}`)];""")
# translated: the <XModel> binding is RENDERED again; nothing is inlined
rep("""   * The TRANSLATION facts of `c` pure Thinglish does not show (rulings 1, 2, 4, 5): `isEntry`, the `<XModel>` binding,
   * an interface's `isAbstract`, the `Interface` marker — each by name, so a gate can tell them from a dropped fact.
   */
  translated(c: ClassModel): string[] {
    const bindings = Object.entries(c.typeArguments).flatMap(([k, v]) => v.filter((t) => this.models.has(t)).map((t) => `binding ${k}<${t}>`));
    const marker""", """   * The TRANSLATION facts of `c` pure Thinglish does not show (rulings 1, 2): `isEntry`, an interface's `isAbstract`, the
   * `Interface` marker — each by name, so a gate can tell them from a dropped fact. The `<XModel>` binding is RENDERED (plan 4907913).
   */
  translated(c: ClassModel): string[] {
    const marker""")
rep("""    return [...(c.isEntry ? ['isEntry'] : []), ...(this.isInterfaceLike(c) && c.isAbstract ? ['isAbstract'] : []), ...bindings, ...marker, ...(this.hosts.has(c.name) ? [`inlined into ${this.hosts.get(c.name) ?? ''}`] : [])];""",
    """    return [...(c.isEntry ? ['isEntry'] : []), ...(this.isInterfaceLike(c) && c.isAbstract ? ['isAbstract'] : []), ...marker];""")
# dependency names: no rename
rep("    return `${this.namespaceOf(declaring)}.${this.renamed(i.declaredBy)}.${this.versionOf(declaring)}`;", "    return `${this.namespaceOf(declaring)}.${i.declaredBy}.${this.versionOf(declaring)}`;")
# header: interface name as is; class keeps its bindings; no model implements
rep("      return `interface ${this.renamed(c.name)}${params}${this.listed(' extends ', this.supersOf(c))} {`;", "      return `interface ${c.name}${params}${this.listed(' extends ', this.supersOf(c))} {`;")
rep("""    const extended = c.superclass === '' ? '' : ` extends ${this.unbound(c.superclass)}`;
    const implemented = this.listed(' implements ', [...c.interfaces.map((i) => this.unbound(i)), ...this.implementedModels(c)]);""",
    """    const extended = c.superclass === '' ? '' : ` extends ${c.superclass}`; // the owner HOLDS its model: `<XModel>` rendered (plan 4907913)
    const implemented = this.listed(' implements ', c.interfaces);""")
# levelTargets: no hosted model
rep("""  /** The class-level targets of one kind for a class AND its inlined model (the model's facts move with it), each target once. */
  protected levelTargets(c: ClassModel, kind: string): string[] {
    const hosted = this.inlined.get(c.name);
    const targets = [...this.classLevel(c, kind), ...(hosted === undefined ? [] : this.classLevel(hosted, kind))].map((r) => r.target);""",
    """  /** The class-level targets of one kind, each target once. */
  protected levelTargets(c: ClassModel, kind: string): string[] {
    const targets = this.classLevel(c, kind).map((r) => r.target);""")
# interface-like = every model; renamed/rebased/implementedModels/unbound retired
i = s.index("  /** An original interface, or a model rendered as one"); j = s.index("  /** The models a class binds through its type arguments. */")
s = s[:i] + """  /** An original interface, or a model — in pure Thinglish EVERY model is an interface (plan 4907913, Tron 2026-10-03). */
  protected isInterfaceLike(c: ClassModel): boolean {
    return c.isInterface || this.models.has(c.name);
  }

  /** The supertypes of an interface: its extends + implements minus the TS/JS marker `Interface` (ruling 2). */
  protected supersOf(c: ClassModel): string[] {
    if (!this.isInterfaceLike(c)) return [];
    return [...(c.superclass === '' ? [] : [c.superclass]), ...c.interfaces].filter((t) => this.bare(t) !== 'Interface');
  }

""" + s[j:]
# boundModels now unused -> remove
cut("  /** The models a class binds through its type arguments. */", "    return Object.values(c.typeArguments).flatMap((v) => v.filter((t) => this.models.has(t)));\n  }\n\n")
# a model rendered as interface must not silently drop class-level facts
rep("    if (c.isInterface && c.relationships.some((r) => r.kind === 'instanceOf' || (r.kind === 'containedBy' && r.name === ''))) throw new Error(`M2ThingClass: interface ${c.name} has a class-level relationship — the interface rule has no clause for it`);",
    "    if (this.isInterfaceLike(c) && c.relationships.some((r) => r.kind === 'instanceOf' || (r.kind === 'containedBy' && r.name === ''))) throw new Error(`M2ThingClass: interface ${c.name} has a class-level relationship — the interface rule has no clause for it`);")
open(p, 'w').write(s)
print('edited; residue:', [w for w in ['inlined', 'hosts', 'renamed(', 'rebased', 'ItemView', 'unbound(', 'implementedModels', 'boundModels', 'plan('] if w in s])
