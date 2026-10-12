import { DefaultFolder } from '../../../../../../DefaultFolder/latest/src/thinglish.ts/EAM/layer2/DefaultFolder.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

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

  get namespace(): string {
    return this.breadcrumb.filter((f) => f.constructor !== DefaultFolder).map((f) => f.name).join('.');
  }

  static declare(dotted: string, under: UcpComponent): Namespace {
    if (under === undefined) throw new Error('Namespace.declare: no `under` given — the parent folder is REQUIRED, there is no global root (spec/eamd-ucp.md rule 2)');
    const segments = dotted.split('.');
    const leaf = segments.pop() ?? '';
    const parent = segments.reduce((folder, segment) => Namespace.child(folder, segment, Namespace), under);
    return Namespace.child(parent, leaf, this);
  }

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
