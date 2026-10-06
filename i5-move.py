import uuid
W='/root/oopExpert-wt/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/'
D=W+'model/UcpComponentDefinition.ts'; S=W+'src/ts/EAM/layer2/UcpComponent.ts'
def rep(s,a,b):
    assert s.count(a)==1, a[:80]; return s.replace(a,b)
u=lambda: str(uuid.uuid4())
# ---------- src
s=open(S).read()
s=rep(s,"import type { M1Catalog } from '../../../../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';\n",
 "import type { M1Catalog } from '../../../../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';\nimport type { M1Layout } from '../../../../../MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';\n")
s=rep(s,"""    model.namespace = target === '' ? layout.packageName : `${catalog.classNamed(target).namespace}.${target}`; // ONE value, relative, never empty (Tron, DRY: I4c)
    return [await catalog.persist(model)];
  }
""","""    model.namespace = target === '' ? layout.packageName : `${catalog.classNamed(target).namespace}.${target}`; // ONE value, relative, never empty (Tron, DRY: I4c)
    const written = [await catalog.persist(model)];
    for (const unit of this.rehome(catalog, [], 0)) written.push(await catalog.persist(unit)); // SAME mutation (I5 rulings A + 1)
    return written;
  }

  /**
   * After a namespace change: every unit whose HOME changed takes its new namespace — derived, never a list (I5, oopPO
   * rulings A + 1): a model a component OWNS (rule 4 b, sole user) follows its holder; a shared unit takes the Package
   * segment rule 6 now picks over ALL its users, keeping its lower segments. Components move only by their own move().
   * Repeats until nothing changes (a moved unit can change another's users' Package). Returns the changed stored models.
   */
  private rehome(catalog: M1Catalog, changed: ClassModel[], round: number): ClassModel[] {
    if (round > catalog.classes().length) throw new Error(`${this.constructor.name}.move: rehoming does not converge`);
    const layout = catalog.homeLayout('');
    const moving = catalog.classes().filter((c) => layout.ownerOf(c) !== c.name && this.homeOf(layout, catalog, c) !== c.namespace);
    if (moving.length === 0) return changed;
    for (const c of moving) {
      const stored = catalog.storedModel(c.name);
      stored.namespace = this.homeOf(layout, catalog, c);
      if (!changed.includes(stored)) changed.push(stored);
    }
    return this.rehome(catalog, changed, round + 1);
  }

  /** The namespace a unit's home DERIVES to: its holder's (rule 4 b), or rule 6's Package + the unit's own lower segments (rule 2). */
  private homeOf(layout: M1Layout, catalog: M1Catalog, c: ClassModel): string {
    const holder = layout.heldBy(c);
    if (holder !== '') return catalog.classNamed(holder).namespace;
    const segments = c.namespace.split('.');
    let i = segments.length - 1;
    while (i > 0 && !layout.isPackageSegment(segments[i] ?? '')) i -= 1;
    const owner = layout.ownerOf(c);
    const base = owner === layout.packageName ? layout.packageName : `${catalog.classNamed(owner).namespace}.${owner}`;
    return [base, ...segments.slice(i + 1)].join('.');
  }
""")
open(S,'w').write(s)
# ---------- Definition
d=open(D).read()
i=d.index("          name: 'M1Catalog',\n          declaredBy: 'M1Catalog',")
j=d.index("        }),\n", i)+len("        }),\n")
d=d[:j]+f"""        new ImportModel().init({{
          uuid: '{u()}',
          name: 'M1Layout',
          declaredBy: 'M1Layout',
          isTypeOnly: true,
        }}),
"""+d[j:]
d=rep(d,"""            'return [await catalog.persist(model)];',
          ],
          visibility: 'public',
          isAsync: true,
        }),
""",f"""            'const written = [await catalog.persist(model)];',
            'for (const unit of this.rehome(catalog, [], 0)) written.push(await catalog.persist(unit)); // SAME mutation (I5 rulings A + 1)',
            'return written;',
          ],
          visibility: 'public',
          isAsync: true,
        }}),
        new MethodModel().init({{
          uuid: '{u()}',
          name: 'rehome',
          parameters: [
            new ParameterModel().init({{
              uuid: '{u()}',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }}),
            new ParameterModel().init({{
              uuid: '{u()}',
              name: 'changed',
              type: 'ClassModel[]',
              defaultValue: '',
            }}),
            new ParameterModel().init({{
              uuid: '{u()}',
              name: 'round',
              type: 'number',
              defaultValue: '',
            }}),
          ],
          returnType: 'ClassModel[]',
          body: [
            "if (round > catalog.classes().length) throw new Error(`${{this.constructor.name}}.move: rehoming does not converge`);",
            "const layout = catalog.homeLayout('');",
            'const moving = catalog.classes().filter((c) => layout.ownerOf(c) !== c.name && this.homeOf(layout, catalog, c) !== c.namespace);',
            'if (moving.length === 0) return changed;',
            'for (const c of moving) {{',
            '  const stored = catalog.storedModel(c.name);',
            '  stored.namespace = this.homeOf(layout, catalog, c);',
            '  if (!changed.includes(stored)) changed.push(stored);',
            '}}',
            'return this.rehome(catalog, changed, round + 1);',
          ],
          visibility: 'private',
        }}),
        new MethodModel().init({{
          uuid: '{u()}',
          name: 'homeOf',
          parameters: [
            new ParameterModel().init({{
              uuid: '{u()}',
              name: 'layout',
              type: 'M1Layout',
              defaultValue: '',
            }}),
            new ParameterModel().init({{
              uuid: '{u()}',
              name: 'catalog',
              type: 'M1Catalog',
              defaultValue: '',
            }}),
            new ParameterModel().init({{
              uuid: '{u()}',
              name: 'c',
              type: 'ClassModel',
              defaultValue: '',
            }}),
          ],
          returnType: 'string',
          body: [
            'const holder = layout.heldBy(c);',
            "if (holder !== '') return catalog.classNamed(holder).namespace;",
            "const segments = c.namespace.split('.');",
            'let i = segments.length - 1;',
            "while (i > 0 && !layout.isPackageSegment(segments[i] ?? '')) i -= 1;",
            'const owner = layout.ownerOf(c);',
            'const base = owner === layout.packageName ? layout.packageName : `${{catalog.classNamed(owner).namespace}}.${{owner}}`;',
            "return [base, ...segments.slice(i + 1)].join('.');",
          ],
          visibility: 'private',
        }}),
""")
open(D,'w').write(d); print('ok')
