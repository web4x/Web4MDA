import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { ThinglishGrammar } from '../src/ts/EAM/layer2/ThinglishGrammar.js';

/** The ```ebnf blocks of a spec text — derived from the document, never copied into the test. */
class EbnfBlocks {
  private text = '';
  constructor() {}
  init(text: string): this {
    this.text = text;
    return this;
  }
  get all(): string[] {
    return [...this.text.matchAll(/^```ebnf\n([\s\S]*?)\n```$/gm)].map((m) => m[1] ?? '');
  }
}

describe('ThinglishGrammar — the grammar of record (spec/thinglish.md, spec 13 S2)', () => {
  const spec = readFileSync('spec/thinglish.md', 'utf8');

  it('has the radical-OOP shape', () => {
    expect(new RadicalOopGate().init().check(ThinglishGrammar)).toEqual([]);
  });

  it('SC8 — ONE source: the model attribute ebnf EQUALS the one ```ebnf block of spec/thinglish.md', () => {
    const blocks = new EbnfBlocks().init(spec).all;
    expect(blocks).toHaveLength(1); // exactly one grammar of record in the spec
    expect(new ThinglishGrammar().init().ebnf).toBe(blocks[0]);
    expect(new ThinglishGrammar().init().ebnf).toContain('unit         = namespace'); // non-vacuous: the real grammar, not ''
  });

  it('SC8 is failable: a DRIFT in the spec block (or in the model) no longer equals (seed -> RED)', () => {
    const grammar = new ThinglishGrammar().init().ebnf;
    const drifted = spec.replace('collection   = "collection"', 'collection   = "kollection"'); // the seed, in the SPEC
    expect(drifted).not.toBe(spec);
    expect(new EbnfBlocks().init(drifted).all[0]).not.toBe(grammar);
    expect(grammar.replace('relationship = ', 'relation = ')).not.toBe(new EbnfBlocks().init(spec).all[0]); // the seed, in the MODEL
  });
});
