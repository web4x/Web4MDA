import { DefaultFolder } from '../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * Namespace — one dotted segment of a namespace, AS A FOLDER (spec/eamd-ucp.md rule 2): `com.ceruleanCircle` is a
 * `com` Namespace holding a `ceruleanCircle` Namespace. It is a Folder by being a DefaultFolder (the concrete Folder),
 * so it has a parent, children and a derived path like every other folder. Its dotted `namespace` is DERIVED from
 * the breadcrumb, never stored — honouring ONCE 4.3.0, whose Namespace.declare derives the dotted name from the path.
 */
export class Namespace extends DefaultFolder {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Namespace';
  }

  /**
   * The dotted name: the Namespaces (Versions included) AND the components of the breadcrumb, root → self, joined by
   * `.` — a PLAIN folder (exactly a DefaultFolder: `Components`, `src`) is not a segment; a component that merely builds on DefaultFolder is. A component's version: `com.ceruleanCircle.Web4MDA.latest`.
   */
  get namespace(): string {
    return this.breadcrumb.filter((f) => f.constructor !== DefaultFolder).map((f) => f.name).join('.');
  }

  /**
   * Declares `dotted` under `under` and answers the LEAF — idempotent and nested (check-before-create, AC3): an existing
   * child Namespace of the same name is reused, never duplicated. The leaf is an instance of the class it is declared
   * through, so `Version.declare('latest', c)` yields a Version; every segment above it is a plain Namespace.
   */
  static declare(dotted: string, under: UcpComponent): Namespace {
    if (under === undefined) throw new Error('Namespace.declare: no `under` given — the parent folder is REQUIRED, there is no global root (spec/eamd-ucp.md rule 2)');
    const segments = dotted.split('.');
    const leaf = segments.pop() ?? '';
    const parent = segments.reduce((folder, segment) => Namespace.child(folder, segment, Namespace), under);
    return Namespace.child(parent, leaf, this);
  }

  /** Check-before-create: `under`'s child of this name is REUSED if it is of this kind, a NAMED ERROR if it is anything else, else created. */
  protected static child(under: UcpComponent, name: string, kind: typeof Namespace): Namespace {
    const existing = under.children.find((c) => c instanceof UcpComponent && c.name === name);
    if (existing instanceof kind) return existing;
    if (existing !== undefined) throw new Error(`Namespace.declare: '${name}' under '${under.path}' is a ${existing.constructor.name}, not a ${kind.name} — names are unique per parent regardless of kind (spec/eamd-ucp.md rule 2)`);
    const created = new kind().init({
      name: name,
    });
    under.add(created);
    return created;
  }

  static override start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    return super.start(argv, entry);
  }
}

Namespace.start();
