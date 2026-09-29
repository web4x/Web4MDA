import { describe, expect, it } from 'vitest';
import { DefaultFolder } from '../src/DefaultFolder.js';
import { Namespace } from '../src/Namespace.js';
import { RadicalOopGate } from '../src/RadicalOopGate.js';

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
});
