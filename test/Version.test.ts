import { describe, expect, it } from 'vitest';
import { DefaultFolder } from '../Components/com/ceruleanCircle/Web4MDA/DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import { Namespace } from '../Components/com/ceruleanCircle/Web4MDA/Namespace/latest/src/ts/EAM/layer2/Namespace.js';
import { RadicalOopGate } from '../Components/com/ceruleanCircle/Web4MDA/RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { Version } from '../Components/com/ceruleanCircle/Web4MDA/Version/latest/src/ts/EAM/layer2/Version.js';
import { Web4MDA } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Web4MDA.js';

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

  it('Version.latest over an existing NON-Version child named latest is a NAMED error — one latest per component', () => {
    const component = new DefaultFolder().init({ name: 'GoogleMap' });
    component.add(new Namespace().init({ name: 'latest' })); // a plain Namespace already holds the name
    expect(() => Version.latest(component)).toThrow(/'latest' under 'GoogleMap' is a Namespace, not a Version — names are unique per parent/);
    expect(new Versions().init(component).names()).toEqual([]);
  });

  it('AC3 — a component version namespace is com.ceruleanCircle.Web4MDA.latest: Namespaces, the component and its Version; plain folders are not segments', () => {
    const components = new DefaultFolder().init({ name: 'Components' });
    const mda = new Web4MDA().init();
    Namespace.declare('com.ceruleanCircle', components).add(mda);
    const latest = Version.latest(mda);
    expect(latest.namespace).toBe('com.ceruleanCircle.Web4MDA.latest');
    expect(latest.path).toBe('Components/com/ceruleanCircle/Web4MDA/latest');
  });
});
