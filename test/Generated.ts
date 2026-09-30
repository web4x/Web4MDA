import { ClassModel } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ClassModel.js';
import { M1Catalog } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import type { M1Layout } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';

/**
 * Generated — where a generated file IS, answered by the EAMD.ucp layout (spec/eamd-ucp.md AC5), never by a pinned
 * path string. Every test that reads generated output asks this class, so a layout change moves the tests with it.
 */
export class Generated {
  private layout: M1Layout | undefined = undefined;
  private root = 'gen';

  constructor() {}

  init(root = 'gen'): this {
    this.root = root;
    this.layout = new M1Catalog().init().layout(root);
    return this;
  }

  /** A catalogued class's file in one language directory: `<its Folder>/<file>`. */
  classFile(name: string, directory: string, file: string): string {
    return `${this.tree.classFolder(name, directory).path}/${file}`;
  }

  /** A package-level file (the package diagrams, the M0 sample): `<Package latest>/<segments…>/<file>`. */
  packageFile(file: string, ...segments: string[]): string {
    return `${this.tree.packageFolder(...segments).path}/${file}`;
  }

  /** A generated OOSH script: the Package's unit Folder for `oosh` (a plain parsed class → its derived layer). */
  oosh(name: string): string {
    return `${this.ooshFolder()}/${name}`;
  }

  ooshFolder(): string {
    return this.tree.packageUnitFolder(new ClassModel(), 'oosh').path;
  }

  /** The same path relative to the root directory (what a printed/committed file list shows under `gen/`). */
  relative(path: string): string {
    return path.startsWith(`${this.root}/`) ? path.slice(this.root.length + 1) : path;
  }

  private get tree(): M1Layout {
    if (this.layout === undefined) throw new Error('Generated: call init(root) first');
    return this.layout;
  }
}
