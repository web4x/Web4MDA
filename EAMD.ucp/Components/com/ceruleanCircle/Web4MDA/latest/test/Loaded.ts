import { pathToFileURL } from 'node:url';
import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { UcpComponent } from '../src/ts/EAM/layer2/UcpComponent.js';
import { Source } from './Source.js';

/** Every catalogued class, LOADED — derived from the catalog, never a hand list (AC7). */
export class Loaded {
  private classes: ClassModel[] = [];
  private byName: Map<string, unknown> = new Map();
  constructor() {}
  async init(): Promise<this> {
    const catalog = new M1Catalog().init();
    this.classes = catalog.classes();
    for (const c of this.classes) {
      const url = pathToFileURL(`${process.cwd()}/${new Source().init().of(c.name)}`).href;
      const module = (await import(/* @vite-ignore */ url)) as Record<string, unknown>;
      this.byName.set(c.name, module[c.name]);
    }
    catalog.attach();
    return this;
  }
  get models(): ClassModel[] {
    return this.classes;
  }
  ctor(name: string): unknown {
    return this.byName.get(name);
  }
  /**
   * An instance of a catalogued class that CARRIES the accessor — i.e. a UcpComponent descendant. Interfaces and
   * model classes are not components and have no `type()`, so they are not in AC7's scope; membership is DERIVED
   * from the loaded prototype chain, never from a hand list.
   */
  instance(name: string): UcpComponent | undefined {
    const ctor = this.byName.get(name) as (new () => UcpComponent) | undefined;
    if (ctor === undefined || !(ctor.prototype instanceof UcpComponent)) return undefined;
    try {
      return new ctor();
    } catch {
      return undefined;
    }
  }

  /** The catalogued classes that are components — AC7's scope, derived from the RUNTIME prototype chain. */
  get components(): string[] {
    // an ABSTRACT class is constructible at runtime (TS erases `abstract`), so abstractness is read as DECLARED data
    return this.classes.filter((c) => !c.isAbstract && this.instance(c.name) !== undefined).map((c) => c.name);
  }

  /** The same set derived INDEPENDENTLY from the MODEL side: a concrete class whose superclass chain reaches UcpComponent. */
  get modelledComponents(): string[] {
    const reaches = (name: string, depth = 0): boolean => {
      const m = this.classes.find((c) => c.name === name);
      if (m === undefined || depth > 20) return false;
      const sup = m.superclass.replace(/<.*>$/, '');
      return sup === 'UcpComponent' || reaches(sup, depth + 1);
    };
    return this.classes.filter((c) => !c.isAbstract && !c.isInterface && reaches(c.name)).map((c) => c.name);
  }
}
