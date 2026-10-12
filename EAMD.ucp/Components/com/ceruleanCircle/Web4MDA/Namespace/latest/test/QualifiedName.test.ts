// test-subject: Namespace
import { describe, expect, it } from 'vitest';
import { DefaultFolder } from '../../../DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import { Namespace } from '../src/ts/EAM/layer2/Namespace.js';
import { Package } from '../../../Package/latest/src/ts/EAM/layer2/Package.js';

/** The ONE root of eamd-ucp rule 7a as the layout builds it: a `Components` folder held by `EAMD.ucp` (fixed spec names). */
class OneRoot {
  private held: DefaultFolder = new DefaultFolder();
  constructor() {}
  init(): this {
    const eamd = new DefaultFolder().init({ name: 'EAMD.ucp' });
    this.held = new DefaultFolder().init({ name: 'Components' });
    eamd.add(this.held);
    return this;
  }
  get components(): DefaultFolder {
    return this.held;
  }
}

describe('qualifiedName — a Namespace (Folder) READS its namespace from the folder path below EAMD.ucp/Components (spec/eamd-ucp.md rule 7a, P2b′ step 1)', () => {
  it('is the dotted folder path below Components — every segment, the UcpComponent folder included — and agrees with rule 1 path', () => {
    const root = new OneRoot().init();
    const web4mda = Namespace.declare('com.ceruleanCircle.Web4MDA', root.components);
    expect(web4mda.qualifiedName).toBe('com.ceruleanCircle.Web4MDA');
    const link = new Package().init({ name: 'Link' });
    web4mda.add(link);
    expect(link.qualifiedName).toBe('com.ceruleanCircle.Web4MDA.Link');
    expect(link.path).toBe('EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Link'); // rule 1: the same walk, '/'-joined from the root
    expect(link.qualifiedName).toBe(link.path.split('/').slice(2).join('.')); // nothing but the path below EAMD.ucp/Components
  });

  it('is DERIVED, never stored: re-parenting the folder changes it', () => {
    const root = new OneRoot().init();
    const leaf = Namespace.declare('com.ceruleanCircle', root.components);
    expect(leaf.qualifiedName).toBe('com.ceruleanCircle');
    Namespace.declare('org', root.components).add(leaf.parent as Namespace);
    expect(leaf.qualifiedName).toBe('org.com.ceruleanCircle');
  });

  it('is refused BY NAME outside the one root: no root, a stray Components not held by EAMD.ucp, and Components itself', () => {
    const unrooted = Namespace.declare('com.x', new DefaultFolder().init({ name: 'src' }));
    expect(() => unrooted.qualifiedName).toThrow(/Namespace 'src\/com\/x': not below EAMD\.ucp\/Components/);
    const elsewhere = new DefaultFolder().init({ name: 'elsewhere' });
    const strayComponents = new DefaultFolder().init({ name: 'Components' });
    elsewhere.add(strayComponents);
    const stray = Namespace.declare('com', strayComponents);
    expect(() => stray.qualifiedName).toThrow(/Namespace 'elsewhere\/Components\/com': not below EAMD\.ucp\/Components/);
    expect(() => new OneRoot().init().components.qualifiedName).toThrow(/'EAMD\.ucp\/Components': not below EAMD\.ucp\/Components/);
  });

  it('is failable: a reader that drops the UcpComponent folder (stops one segment short) is SEEN by the same expectation', () => {
    class OneShort extends Package {
      override get qualifiedName(): string {
        return super.qualifiedName.split('.').slice(0, -1).join('.'); // the seed: the old "drop one segment" anti-pattern
      }
    }
    const web4mda = Namespace.declare('com.ceruleanCircle.Web4MDA', new OneRoot().init().components);
    const seeded = new OneShort().init({ name: 'Link' });
    web4mda.add(seeded);
    expect(seeded.qualifiedName).not.toBe('com.ceruleanCircle.Web4MDA.Link');
    expect(seeded.qualifiedName).toBe('com.ceruleanCircle.Web4MDA');
  });

  it('reads the NEAREST enclosing EAMD.ucp (oopPO 2026-10-12): a checkout nested inside another root reads its own root — and a FIRST-match reader is SEEN', () => {
    const outer = new OneRoot().init(); // an enclosing checkout, with a second checkout nested somewhere below it
    const clone = Namespace.declare('org.outer.work.clone', outer.components);
    const inner = new OneRoot().init();
    clone.add(inner.components.parent as DefaultFolder); // the clone's own EAMD.ucp
    const link = new Package().init({ name: 'Link' });
    const web4mda = Namespace.declare('com.ceruleanCircle.Web4MDA', inner.components);
    web4mda.add(link);
    expect(link.path).toBe('EAMD.ucp/Components/org/outer/work/clone/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Link'); // two roots on the walk
    expect(link.qualifiedName).toBe('com.ceruleanCircle.Web4MDA.Link'); // the nearest one
    class FirstMatch extends Package {
      override get qualifiedName(): string {
        return this.path.split('/').slice(2).join('.'); // the seed: the old FIRST-match scan from the outer end
      }
    }
    const seeded = new FirstMatch().init({ name: 'Seeded' });
    web4mda.add(seeded);
    expect(seeded.qualifiedName).not.toBe('com.ceruleanCircle.Web4MDA.Seeded'); // RED by name: the nearest-root value is what the first-match scan misses
    expect(seeded.qualifiedName).toContain('EAMD.ucp.Components'); // it walked through the inner root
  });
});
