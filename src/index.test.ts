import { describe, expect, it } from 'vitest';
import { Web4MDA } from './index.js';

describe('Web4MDA', () => {
  it('describes itself', () => {
    expect(new Web4MDA().describe()).toBe('Web4MDA v0.1.0');
  });
});
