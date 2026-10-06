// test-subject: NameUuid — the class this file tests (the pure SHA-1 lives in NameUuid since the I4b lift; H5m gate: declared = imported AND used)
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { NameUuid } from '../src/ts/EAM/layer2/NameUuid.js';

/**
 * The inputs a SHA-1 implementation gets wrong: empty, every length across the 55/56/64-byte padding boundaries and
 * into a third block, multi-byte UTF-8, emoji (UTF-16 surrogate pairs), a lone surrogate, NUL, long, and a
 * deterministic spread of mixed characters. Built by rule, not picked to pass.
 */
class DigestInputs {
  private items: string[] = [];

  constructor() {}

  init(): this {
    this.items = [''];
    for (let n = 1; n <= 200; n++) this.items.push('x'.repeat(n));
    this.items.push('abc', 'é', 'Größe', '日本語テキスト', '😀', 'a😀b', '😀'.repeat(40), '\uD800', 'x\uDFFFy', '\u0000\u0001', 'z'.repeat(1000));
    for (let i = 0; i < 300; i++) {
      let s = '';
      const length = (i * 37) % 180;
      for (let j = 0; j < length; j++) s += String.fromCharCode(32 + ((i * 131 + j * 17) % 0x2fff));
      this.items.push(s);
    }
    return this;
  }

  get all(): string[] {
    return this.items;
  }
}

/** Compares a digest function against node:crypto over the inputs: the mismatching inputs. */
class DigestDifferential {
  private inputs: string[] = [];

  constructor() {}

  init(inputs: string[]): this {
    this.inputs = inputs;
    return this;
  }

  mismatches(digest: (text: string) => string): string[] {
    return this.inputs.filter((s) => digest(s) !== createHash('sha1').update(s, 'utf8').digest('hex'));
  }
}

describe('NameUuid pure SHA-1 == node:crypto SHA-1 (spec 11 inc 2 replaced node:crypto; lifted from M2OoshClass in I4b; the OOSH uuids and the packagedIn fact depend on it)', () => {
  const oosh = new NameUuid() as unknown as { sha1(text: string): string }; // the pure SHA-1 now lives in NameUuid (I4b lift); M2OoshClass delegates
  const inputs = new DigestInputs().init().all;

  it('the pure SHA-1 equals node:crypto on every input — empty, every length 0..200 across the padding boundaries, unicode, surrogates, random', () => {
    expect(inputs.length).toBeGreaterThan(500);
    expect(oosh.sha1('abc')).toBe('a9993e364706816aba3e25717850c26c9cd0d89d'); // the FIPS 180 test vector, independent of node
    expect(new DigestDifferential().init(inputs).mismatches((s) => oosh.sha1(s))).toEqual([]);
  });

  it('is failable through the SAME comparator: a digest that is wrong only past the 55-byte padding boundary is caught', () => {
    const broken = (s: string): string => (new TextEncoder().encode(s).length > 55 ? oosh.sha1(`${s} `) : oosh.sha1(s));
    const caught = new DigestDifferential().init(inputs).mismatches(broken);
    expect(caught.length).toBeGreaterThan(0);
    expect(caught.every((s) => new TextEncoder().encode(s).length > 55)).toBe(true);
    expect(caught).toContain('x'.repeat(56));
  });
});
