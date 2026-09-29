import { DefaultFolder } from './DefaultFolder.class.js';
import { UcpComponent } from './UcpComponent.class.js';

export class Namespace extends DefaultFolder {
  constructor() {
    super();
  }

  get namespace() {
    return this.breadcrumb.filter((f) => f instanceof Namespace).map((f) => f.name).join('.');
  }

  static declare(dotted, under) {
    const segments = dotted.split('.');
    const leaf = segments.pop() ?? '';
    const parent = segments.reduce((folder, segment) => Namespace.child(folder, segment, Namespace), under);
    return Namespace.child(parent, leaf, this);
  }

  static child(under, name, kind) {
    const existing = under.children.find((c) => c instanceof kind && c.name === name);
    if (existing instanceof kind) return existing;
    const created = new kind().init({
      name: name,
    });
    under.add(created);
    return created;
  }

  static start(argv = globalThis.process?.argv ?? [], entry = import.meta.url) {
    return super.start(argv, entry);
  }
}

Namespace.start();
