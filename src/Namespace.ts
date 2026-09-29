import { DefaultFolder } from './DefaultFolder.js';
import { UcpComponent } from './UcpComponent.js';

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

  /** The dotted name: the Namespaces of the breadcrumb, root → self, joined by `.`. */
  get namespace(): string {
    return this.breadcrumb.filter((f) => f instanceof Namespace).map((f) => f.name).join('.');
  }

  /**
   * Declares `dotted` under `under` and answers the LEAF — idempotent and nested (check-before-create, AC3): an existing
   * child Namespace of the same name is reused, never duplicated. The leaf is an instance of the class it is declared
   * through, so `Version.declare('latest', c)` yields a Version; every segment above it is a plain Namespace.
   */
  static declare(dotted: string, under: UcpComponent): Namespace {
    const segments = dotted.split('.');
    const leaf = segments.pop() ?? '';
    const parent = segments.reduce((folder, segment) => Namespace.child(folder, segment, Namespace), under);
    return Namespace.child(parent, leaf, this);
  }

  /** Check-before-create: `under`'s existing child of this name AND kind, else a new one, added to `under`. */
  protected static child(under: UcpComponent, name: string, kind: typeof Namespace): Namespace {
    const existing = under.children.find((c) => c instanceof kind && c.name === name);
    if (existing instanceof kind) return existing;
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
