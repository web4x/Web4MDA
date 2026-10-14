import { readdirSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

/**
 * The OWNERSHIP oracle, independent of the producer's lift (`M1Layout.ownerOf`): where each class's model source SITS —
 * `<Owner>/latest/model/<Class>Definition.ts` (spec 12 rule 4: one file per class, in its owning component's `model/`).
 * A component is a class that sits in its OWN folder. Read from the disk layout, never from the producer.
 * Its own file so its INDEPENDENCE is provable by its import lines (oopPO 2026-10-14): node only, no model, no producer.
 */
export class DefinitionHomes {
  private modelFolders = new Map<string, string>();
  private sourceFolders = new Map<string, string>();
  private root = '';
  constructor() {}
  init(root: string): this {
    this.root = root.replace(/\/$/, '');
    this.walk(this.root);
    return this;
  }
  /**
   * The component a class belongs to: the NEAREST enclosing folder that is itself a component (a class sitting in its own
   * folder), walking up from where its model sits (`<F>/latest/model/<C>Definition.ts`, or for a class whose model is not
   * a Definition file — M1Catalog — where its held source sits, `<F>/latest/src/ts/EAM/layerN/<C>.ts`); the root is the Package.
   */
  ownerOf(name: string): string | undefined {
    const folder = this.modelFolders.get(name) ?? this.sourceFolders.get(name);
    if (folder === undefined) return undefined;
    for (let f = folder; ; f = dirname(f)) {
      if (f === this.root || f.length <= this.root.length) return basename(this.root);
      if (this.sitsInOwnFolder(basename(f))) return basename(f);
    }
  }
  isComponent(name: string): boolean {
    return this.ownerOf(name) === name;
  }
  /** The Package: the root folder's own class. */
  get package(): string {
    return basename(this.root);
  }
  get components(): string[] {
    return [...new Set([...this.modelFolders.keys(), ...this.sourceFolders.keys()])].filter((c) => this.isComponent(c)).sort();
  }
  folderOf(component: string): string {
    if (component === basename(this.root)) return this.root;
    const f = this.modelFolders.get(component) ?? this.sourceFolders.get(component);
    if (f === undefined || basename(f) !== component) throw new Error(`DefinitionHomes: '${component}' has no component folder`);
    return f;
  }
  private sitsInOwnFolder(name: string): boolean {
    const f = this.modelFolders.get(name) ?? this.sourceFolders.get(name);
    return f !== undefined && basename(f) === name;
  }
  private walk(dir: string): void {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, e.name);
      if (e.isDirectory()) {
        if (['node_modules', 'gen', 'Scenario', '.git', 'test', 'scenarios'].includes(e.name)) continue;
        if (basename(dir) === 'src' && e.name !== 'ts') continue; // of src/ only the HELD language
        this.walk(path);
      } else if (e.name.endsWith('Definition.ts') && dir.endsWith(join('latest', 'model'))) {
        this.modelFolders.set(e.name.replace(/Definition\.ts$/, ''), dirname(dirname(dir)));
      } else if (e.name.endsWith('.ts') && dir.includes(join('latest', 'src', 'ts', 'EAM'))) {
        this.sourceFolders.set(e.name.replace(/\.ts$/, ''), dir.slice(0, dir.indexOf(join('latest', 'src', 'ts')) - 1));
      }
    }
  }
}
