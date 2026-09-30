import { describe, expect, it } from 'vitest';
import type { ClassModel } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ClassModel.js';
import { DefaultFile } from '../Components/com/ceruleanCircle/Web4MDA/DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';
import { DefaultFolder } from '../Components/com/ceruleanCircle/Web4MDA/DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import { File } from '../Components/com/ceruleanCircle/Web4MDA/DefaultFile/latest/src/ts/EAM/layer3/File.js';
import { Interface } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Interface.js';
import { ItemModel } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ItemModel.js';
import { M1Catalog } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { NodeShell } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/NodeShell.js';
import { Package } from '../Components/com/ceruleanCircle/Web4MDA/Package/latest/src/ts/EAM/layer2/Package.js';
import { Tree } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Tree.js';
import { UcpComponent } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/UcpComponent.js';
import { UcpUnit } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/UcpUnit.js';
import { Unit } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Unit.js';
import { Web4MDA } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Web4MDA.js';
import { Source } from './Source.js';

class LeafModel extends ItemModel {
  constructor() {
    super();
  }
}

/** A plain unit that is not a component: the smallest concrete UcpUnit — a File leaf that is also a Unit, WITH its model. */
class Leaf extends UcpUnit<LeafModel> {
  constructor() {
    super();
  }
  protected defaultModel(): LeafModel {
    return new LeafModel();
  }
}

/** A raw file: a File (tree leaf) that is NOT a unit — what a Node.js fs file is (Tron 2026-09-30: no uuid). */
class RawFile extends File {
  constructor() {
    super();
  }
  get parent(): Tree | undefined {
    return undefined;
  }
  get children(): Tree[] {
    return RawFile.none;
  }
  get path(): string {
    return 'raw.txt';
  }
  private static readonly none: Tree[] = Object.freeze([]) as unknown as Tree[]; // a leaf's children: frozen (spec/ucp.md T2)
}

/** spec/ucp.md T1–T6 as checks — each answers its violations; an empty list is green. */
class TreeRules {
  constructor() {}
  init(): this {
    return this;
  }
  /** Leaf (spec/ucp.md T2): children empty and FROZEN — a push THROWS, never held, never silently lost; no `add` on the chain. */
  leaf(ctor: new () => Tree): string[] {
    const out = [];
    const node = new ctor();
    let threw = false;
    try {
      // @ts-expect-error — children is a READ-ONLY view (ucp.md T6): tsc refuses the push; the runtime must THROW too
      node.children.push(new Leaf());
    } catch {
      threw = true;
    }
    if (!threw && node.children.length !== 0) out.push(`${ctor.name}: a pushed child is HELD — not a leaf`);
    if (!threw && node.children.length === 0) out.push(`${ctor.name}: a push into the leaf SUCCEEDED and vanished — not frozen`);
    if ('add' in ctor.prototype) out.push(`${ctor.name}: has add() — a leaf cannot hold`);
    return out;
  }
  /** Not a unit: nothing on the class chain is Unit, and Unit is in no cumulative implements. */
  notUnit(ctor: abstract new () => object): string[] {
    const out = [];
    for (let c: unknown = ctor; typeof c === 'function' && c !== Function.prototype; c = Object.getPrototypeOf(c)) if (c === Unit) out.push(`${ctor.name}: extends Unit`);
    const implemented = (ctor as unknown as { implements?: unknown[] }).implements ?? [];
    if (implemented.includes(Unit)) out.push(`${ctor.name}: implements Unit`);
    return out;
  }
  /** Container retired: every place a class model can name another class — derived from the catalog, not a list. */
  containerMentions(models: ClassModel[]): string[] {
    return models.flatMap((c) => {
      const named = [c.name, c.superclass, ...c.interfaces, ...Object.keys(c.typeArguments), ...Object.values(c.typeArguments).flat(), ...c.imports.map((i) => i.declaredBy), ...c.relationships.map((r) => r.target)];
      return named.filter((n) => /^Container\b/.test(n)).map((n) => `${c.name}: ${n}`);
    });
  }
}

describe('spec/ucp.md T1–T6 — Tree = TreeNode, File a non-unit leaf, UcpUnit extends File (Tron 2026-09-30)', () => {
  const rules = new TreeRules().init();

  it('Tree is the TreeNode: parent + children of kind C (default Tree); a tree IS a container', () => {
    expect(Object.getPrototypeOf(Tree)).toBe(Interface);
    expect(Tree.typeParameters).toEqual(['C']);
    expect(Object.getPrototypeOf(File)).toBe(Tree);
    const folder = new DefaultFolder().init();
    const readme = new DefaultFile().init();
    folder.add(readme);
    expect([folder.children, readme.parent]).toEqual([[readme], folder]);
  });

  it('LEAF: a File (a plain UcpUnit and a raw file alike) holds no children, by VALUE, and has no add()', () => {
    expect(rules.leaf(Leaf)).toEqual([]);
    expect(rules.leaf(RawFile)).toEqual([]);
    expect('add' in File.prototype).toBe(false);
    expect('add' in UcpUnit.prototype).toBe(false);
    expect(new Leaf().children).toBe(new Leaf().children); // ONE shared array for every leaf …
    expect(Object.isFrozen(new Leaf().children)).toBe(true); // … frozen
    // @ts-expect-error — a read-only view: tsc refuses; the runtime push THROWS (never a silent success)
    expect(() => new Leaf().children.push(new Leaf())).toThrow(TypeError); // so a push into a leaf THROWS (never a silent success)
    expect(new Leaf().children).toEqual([]);
  });

  it('LEAF is failable: a seeded File that HOLDS a pushed child, that silently LOSES it (a fresh [] per read), or that has add(), is reported (seed -> RED)', () => {
    class Holding extends RawFile {
      private kept: Tree[] = [];
      constructor() {
        super();
      }
      override get children(): Tree[] {
        return this.kept;
      }
    }
    class Adding extends RawFile {
      constructor() {
        super();
      }
      add(): this {
        return this;
      }
    }
    class Vanishing extends RawFile {
      constructor() {
        super();
      }
      override get children(): Tree[] {
        return []; // the seed: the pre-fix UcpUnit — a push succeeds and is gone
      }
    }
    expect(rules.leaf(Holding)).toEqual(['Holding: a pushed child is HELD — not a leaf']);
    expect(rules.leaf(Vanishing)).toEqual(['Vanishing: a push into the leaf SUCCEEDED and vanished — not frozen']);
    expect(rules.leaf(Adding)).toEqual(['Adding: has add() — a leaf cannot hold']);
  });

  it('NOT A UNIT: File reaches Unit neither by extends nor by implements; UcpUnit IS a File and realises Unit', () => {
    expect(rules.notUnit(File)).toEqual([]);
    expect(rules.notUnit(RawFile)).toEqual([]);
    expect(new Leaf()).toBeInstanceOf(File);
    expect(UcpUnit.implements).toContain(Unit);
    expect(rules.notUnit(UcpUnit)).toEqual(['UcpUnit: implements Unit']); // the rule SEES a unit: UcpUnit is the file that IS one
  });

  it('NOT A UNIT is failable: a seeded "File extends Unit" is reported (seed -> RED)', () => {
    abstract class UnitFile extends Unit {
      constructor() {
        super();
      }
    }
    expect(rules.notUnit(UnitFile)).toEqual(['UnitFile: extends Unit']);
  });

  it('CONTAINERS: Folder (UcpComponent) and Package add and NARROW children; a raw File as a UcpComponent child is refused — by type and at runtime', () => {
    const pkg = new Package().init();
    const mda = new Web4MDA().init();
    pkg.add(mda);
    expect(pkg.children).toEqual([mda]);
    expect(pkg.children.every((c) => c instanceof UcpComponent)).toBe(true);
    const folder = new DefaultFolder().init();
    // @ts-expect-error — the type refuses it: a raw File is not a UcpUnit
    expect(() => folder.add(new RawFile())).toThrow(/holds UcpUnits only/);
    expect(folder.children).toEqual([]); // nothing was held
    expect(() => folder.add(new Leaf())).not.toThrow(); // a UcpUnit that is not a component IS accepted
  });

  it('typeArguments catalog vs runtime (the plan\'s stale spot): the runtime getter == the catalog binding minus FORWARDED type parameters (header-only: `extends UcpUnit<M>`)', () => {
    const models = new M1Catalog().init().classes();
    const runtime = (ctor: { typeArguments: Record<string, unknown[]> }): string[] => Object.keys(ctor.typeArguments).sort();
    for (const [name, ctor] of [['UcpComponent', UcpComponent], ['Package', Package], ['DefaultFile', DefaultFile], ['DefaultFolder', DefaultFolder]] as const) {
      const m = models.find((c) => c.name === name);
      if (m === undefined) throw new Error(`fixture: ${name}`);
      const params = m.typeParameters.map((t) => t.split(' ')[0]);
      const classBound = Object.entries(m.typeArguments).filter(([, v]) => !v.every((t) => params.includes(t))).map(([k]) => k).sort();
      expect(runtime(ctor), name).toEqual(classBound);
    }
    expect(models.find((c) => c.name === 'UcpComponent')?.typeArguments).toEqual({ UcpUnit: ['M'] }); // the forward stays: it renders the header
    expect(UcpComponent.typeArguments).toEqual({}); // and has no runtime class — no Container, no mismatch left
  });

  it('UNIT = uuid, UNREPRESENTABLE otherwise (oopPO ruling on oopTester finding 1): a concrete UcpUnit without a model does not COMPILE; NodeShell has its model and a uuid', () => {
    // @ts-expect-error — TS2515: UcpUnit.defaultModel() is abstract. If it ever stops being abstract this directive is UNUSED and tsc REDs (SrcTypecheck).
    class ModelLess extends UcpUnit {
      constructor() {
        super();
      }
    }
    expect(typeof ModelLess).toBe('function'); // the class exists only to be refused by the type checker
    const shell = new NodeShell().init();
    expect(shell.uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(new NodeShell().init().uuid).not.toBe(shell.uuid); // minted per unit, never a shared or empty identity
    expect(new Leaf().init().uuid).not.toBe('');
  });

  it('PACKAGE REFUSES a non-component (oopPO ruling on oopTester finding 2): held-then-hidden was a silent loss — tsc rejects, runtime throws, nothing is held', () => {
    const pkg = new Package().init();
    const shell = new NodeShell().init();
    // @ts-expect-error — a NodeShell is a UcpUnit, not a UcpComponent: Package.add(child: UcpComponent) refuses it
    expect(() => pkg.add(shell)).toThrow(/a Package holds UcpComponents only/);
    expect(pkg.children).toEqual([]);
    expect(shell.parent).toBeUndefined(); // refused BEFORE anything was attached
    const mda = new Web4MDA().init();
    expect(pkg.add(mda).children).toEqual([mda]); // a component IS accepted
  });

  it('PACKAGE REFUSES is failable: the base UcpComponent.add (the pre-fix path) ACCEPTS the NodeShell — the refusal is load-bearing; and children never HIDE what is held (ucp.md T6, 2026-09-30)', () => {
    const pkg = new Package().init();
    const shell = new NodeShell().init();
    UcpComponent.prototype.add.call(pkg, shell); // the seed: bypass Package's own add — exactly what happened before the ruling
    expect(shell.parent).toBe(pkg); // the base path ACCEPTS it — only Package.add stands between a leaf and a Package
    expect(pkg.children).toEqual([shell]); // and nothing hides it any more: a held unit is always SEEN in children
    expect(pkg.components).toEqual([]); // the NAMED narrowed view is where narrowing lives — not children
  });

  it('CONTAINER RETIRED: no src/Container.ts, no catalog entry, no Container in any extends/implements/typeArguments/import/relationship', () => {
    expect(new Source().init().names).not.toContain('Container'); // no Container source file anywhere in the tree
    const models = new M1Catalog().init().classes();
    expect(models.length).toBeGreaterThan(40); // derived; guards only a vacuous pass
    expect(rules.containerMentions(models)).toEqual([]);
  });

  it('CONTAINER RETIRED is failable: a seeded realization of Container in one entry is SEEN (seed -> RED)', () => {
    const models = new M1Catalog().init().classes();
    const folder = models.find((c) => c.name === 'Folder');
    if (folder === undefined) throw new Error('fixture: no Folder entry');
    folder.typeArguments = { Container: ['File'] }; // the seed
    expect(rules.containerMentions(models)).toEqual(['Folder: Container']);
  });
});
