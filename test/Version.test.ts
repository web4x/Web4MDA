import { describe, expect, it } from 'vitest';
import { DefaultFolder } from '../src/DefaultFolder.js';
import { Namespace } from '../src/Namespace.js';
import { RadicalOopGate } from '../src/RadicalOopGate.js';
import { Version } from '../src/Version.js';

/** The Versions a component folder holds. */
class Versions {
  private folder: DefaultFolder = new DefaultFolder();
  constructor() {}
  init(folder: DefaultFolder): this {
    this.folder = folder;
    return this;
  }
  names(): string[] {
    return this.folder.children.filter((c) => c instanceof Version).map((v) => v.name);
  }
}

describe('Version — a Namespace inside a UcpComponent folder (spec/eamd-ucp.md rule 3, AC4)', () => {
  it('has the radical-OOP shape and IS a Namespace (so a Folder)', () => {
    expect(new RadicalOopGate().init().check(Version)).toEqual([]);
    expect(new Version().init()).toBeInstanceOf(Namespace);
  });

  it('AC4 — a component folder holds exactly ONE `latest` Version, however often it is asked for', () => {
    const component = new DefaultFolder().init({ name: 'GoogleMap' });
    const latest = Version.latest(component);
    expect(Version.latest(component)).toBe(latest);
    expect(latest).toBeInstanceOf(Version);
    expect(new Versions().init(component).names()).toEqual(['latest']);
    expect(latest.path).toBe('GoogleMap/latest');
    expect(latest.namespace).toBe('latest'); // the version folder is a namespace segment (ONCE 4.3.0)
  });

  it('AC4 is failable: the "exactly one latest" check SEES a second Version when one exists', () => {
    const component = new DefaultFolder().init({ name: 'GoogleMap' });
    Version.latest(component);
    component.add(new Version().init({ name: 'latest' })); // the seed
    expect(new Versions().init(component).names()).toEqual(['latest', 'latest']);
  });

  it('the model admits named siblings (a semver tag) beside latest', () => {
    const component = new DefaultFolder().init({ name: 'GoogleMap' });
    Version.latest(component);
    const tag = Version.named('1.0.0', component);
    expect(new Versions().init(component).names()).toEqual(['latest', '1.0.0']);
    expect(tag.children).toEqual([]); // a semver tag is ONE folder, never split into 1/0/0
    expect(Version.named('1.0.0', component)).toBe(tag);
  });
});
