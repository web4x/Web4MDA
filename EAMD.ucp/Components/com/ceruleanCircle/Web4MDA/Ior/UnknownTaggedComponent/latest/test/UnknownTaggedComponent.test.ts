import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { UnknownTaggedComponent } from '../src/ts/EAM/layer2/UnknownTaggedComponent.js';
import { TaggedComponent } from '../../../latest/src/ts/EAM/layer2/TaggedComponent.js';

/** An unknown tag is PRESERVED, never dropped (spec 14 rule 6, CORBA): its raw JSON is kept and re-emitted unchanged. */
describe('UnknownTaggedComponent', () => {
  it('has the radical-OOP shape and IS a TaggedComponent', () => {
    expect(new RadicalOopGate().init().check(UnknownTaggedComponent)).toEqual([]);
    expect(new UnknownTaggedComponent().init()).toBeInstanceOf(TaggedComponent);
  });

  it('re-emits the raw JSON it was given, byte-identical (key order included)', () => {
    const raw = '{"tag":77,"opaque":"kept","n":3,"nested":{"b":1,"a":2}}';
    const unknown = new UnknownTaggedComponent().init({ name: '', tag: 77, data: raw });
    expect(unknown.tag).toBe(77);
    expect(JSON.stringify(unknown.json)).toBe(raw);
  });

  it('without data, its JSON is just its tag', () => {
    expect(new UnknownTaggedComponent().init({ name: '', tag: 5, data: '' }).json).toEqual({ tag: 5 });
  });
});
