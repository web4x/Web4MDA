import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import type { M1Layout } from '../../MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';

/**
 * Generated — where a generated file IS, answered by the component layout (spec 12 rule 6 (a): every generated
 * language lives in its component, `[<home>/]EAMD.ucp/Components/…/<Owner>/latest/src/<language>`), never by a pinned path
 * string. Every test that reads generated output asks this class, so a layout change moves the tests with it.
 */
export class Generated {
  private home: M1Layout | undefined = undefined;
  private base = '';

  constructor() {}

  /** `home` = the base of the component tree the generator wrote to — '' = the repository's own (a test passes its scratch base); no default: every reader NAMES it. */
  init(home: string): this {
    this.base = home;
    this.home = new M1Catalog().init().homeLayout(home);
    return this;
  }

  /** A catalogued class's file in one language directory: `<its Folder in its component>/<file>`. */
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

  /** The same path relative to the home base (what a printed/committed file list shows). */
  relative(path: string): string {
    return this.base !== '' && path.startsWith(`${this.base}/`) ? path.slice(this.base.length + 1) : path;
  }

  private get tree(): M1Layout {
    if (this.home === undefined) throw new Error('Generated: call init() first');
    return this.home;
  }
}
