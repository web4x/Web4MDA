import { DefaultFolder } from './DefaultFolder.class.js';
import { UcpComponent } from './UcpComponent.class.js';

export class Namespace extends DefaultFolder {
  constructor() {
    super();
  }

  get namespace(): string {
    return this.breadcrumb.filter((f) => f instanceof Namespace).map((f) => f.name).join('.');
  }

  static declare(dotted: string, under: UcpComponent): Namespace {
    const segments = dotted.split('.');
    const leaf = segments.pop() ?? '';
    const parent = segments.reduce((folder, segment) => Namespace.child(folder, segment, Namespace), under);
    return Namespace.child(parent, leaf, this);
  }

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
