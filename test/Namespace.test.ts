import { describe, expect, it } from 'vitest';
import { DefaultFolder } from '../Components/com/ceruleanCircle/Web4MDA/DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import { Namespace } from '../Components/com/ceruleanCircle/Web4MDA/Namespace/latest/src/ts/EAM/layer2/Namespace.js';
import { RadicalOopGate } from '../Components/com/ceruleanCircle/Web4MDA/RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';

describe('Namespace — a Folder per dotted segment (spec/eamd-ucp.md rule 2, AC3)', () => {
  it('has the radical-OOP shape and IS a Folder (a DefaultFolder)', () => {
    expect(new RadicalOopGate().init().check(Namespace)).toEqual([]);
    expect(new Namespace().init()).toBeInstanceOf(DefaultFolder);
  });

  it('AC3 — declare is idempotent and nested: twice → one com → one ceruleanCircle; the same leaf both times', () => {
    const root = new DefaultFolder().init({ name: 'src' });
    const first = Namespace.declare('com.ceruleanCircle', root);
    const second = Namespace.declare('com.ceruleanCircle', root);
    expect(second).toBe(first);
    const com = root.children.filter((c) => c instanceof Namespace && c.name === 'com');
    expect(com).toHaveLength(1);
    expect((com[0] as Namespace).children.filter((c) => c instanceof Namespace && c.name === 'ceruleanCircle')).toHaveLength(1);
    expect(first.namespace).toBe('com.ceruleanCircle');
    expect(first.path).toBe('src/com/ceruleanCircle'); // a Namespace is a Folder: its path is derived like any other
  });

  it('AC3 is failable: the "exactly one" count SEES a duplicate segment when one exists', () => {
    const root = new DefaultFolder().init({ name: 'src' });
    Namespace.declare('com.ceruleanCircle', root);
    root.add(new Namespace().init({ name: 'com' })); // the seed: what a non-idempotent declare would leave
    expect(root.children.filter((c) => c instanceof Namespace && c.name === 'com')).toHaveLength(2);
  });

  it('the dotted namespace is DERIVED from the breadcrumb, never stored: re-parenting under another Namespace changes it', () => {
    const root = new DefaultFolder().init({ name: 'src' });
    const leaf = Namespace.declare('com.ceruleanCircle', root);
    const org = Namespace.declare('org', root);
    org.add(leaf.parent as Namespace);
    expect(leaf.namespace).toBe('org.com.ceruleanCircle');
    expect(Namespace.declare('org.com.ceruleanCircle', root)).toBe(leaf); // and declare finds it at its new place
  });

  it('names are unique per parent REGARDLESS of kind: a same-named non-Namespace sibling is a NAMED error, never a 2nd sibling', () => {
    const root = new DefaultFolder().init({ name: 'src' });
    root.add(new DefaultFolder().init({ name: 'com' })); // a plain folder already holds the name
    expect(() => Namespace.declare('com.ceruleanCircle', root)).toThrow(/'com' under 'src' is a DefaultFolder, not a Namespace — names are unique per parent/);
    expect(root.children.filter((c) => c instanceof DefaultFolder && c.name === 'com')).toHaveLength(1); // no second sibling was added
  });

  it('a missing `under` is a NAMED error, never a raw TypeError', () => {
    const declare = Namespace.declare as (dotted: string, under?: DefaultFolder) => Namespace;
    expect(() => declare('com.ceruleanCircle')).toThrow(/Namespace.declare: no `under` given — the parent folder is REQUIRED/);
  });

  it('a plain folder is identified by EXACT class: a component that builds on DefaultFolder IS a namespace segment (oopTester finding C)', () => {
    class Widget extends DefaultFolder {} // a future component whose base happens to be DefaultFolder
    const root = new DefaultFolder().init({ name: 'Components' });
    const widget = new Widget().init({ name: 'Widget' });
    Namespace.declare('com.ceruleanCircle', root).add(widget);
    const inner = Namespace.declare('parts', widget);
    expect(inner.namespace).toBe('com.ceruleanCircle.Widget.parts'); // the old `instanceof DefaultFolder` test dropped Widget
  });
});
