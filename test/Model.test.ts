import { describe, expect, it } from 'vitest';
import { Model } from '../src/Model.js';

describe('Model', () => {
  it('is abstract with a parameterless constructor; {} is a valid empty Model (spec §3)', () => {
    expect(Model.length).toBe(0);
    const empty: Model = {};
    expect(empty).toEqual({});
    class Concrete extends Model {
      constructor() {
        super();
      }
    }
    expect(new Concrete()).toBeInstanceOf(Model);
  });
});
