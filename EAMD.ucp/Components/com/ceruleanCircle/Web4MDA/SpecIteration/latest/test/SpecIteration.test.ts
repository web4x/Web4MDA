import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { SpecIteration } from '../src/ts/EAM/layer2/SpecIteration.js';

describe('SpecIteration — the ONE named stub error (spec 13 S2)', () => {
  it('has the radical-OOP shape', () => {
    expect(new RadicalOopGate().init().check(SpecIteration)).toEqual([]);
  });

  it("fail('X.y') throws an Error NAMED SpecIteration with the exact message of record", () => {
    let thrown: unknown;
    try {
      new SpecIteration().init().fail('Demo.member');
    } catch (e) {
      thrown = e;
    }
    expect(thrown).toBeInstanceOf(Error);
    expect((thrown as Error).name).toBe('SpecIteration');
    expect((thrown as Error).message).toBe('Demo.member: implemented in the following spec iteration (spec/scenario.md)');
  });
});
