import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { NameUuid } from '../src/ts/EAM/layer2/NameUuid.js';

describe('NameUuid — the ONE owner of deterministic, name-derived identity (oopPO ruling (a), I4b)', () => {
  it('the same seed is the same id, in every process; different seeds differ', () => {
    const ids = new NameUuid();
    expect(ids.of('RepositoryId-uuid:packagedIn')).toBe(new NameUuid().of('RepositoryId-uuid:packagedIn'));
    expect(ids.of('a:packagedIn')).not.toBe(ids.of('b:packagedIn'));
  });

  it('is SHA-1(seed) laid out as a uuid — checked against node:crypto, independently', () => {
    const seed = 'x:packagedIn';
    const h = createHash('sha1').update(seed, 'utf8').digest('hex');
    const id = new NameUuid().of(seed);
    expect(id.replace(/-/g, '').slice(0, 12)).toBe(h.slice(0, 12));
    expect(id.slice(15, 18)).toBe(h.slice(13, 16));
    expect(id.slice(24)).toBe(h.slice(20, 32));
  });

  it('HONEST version: the nibble is a literal 4 (pure lift of M2OoshClass.hashUuid, OOSH byte-identical) — name-derived, NOT random', () => {
    const id = new NameUuid().of('any');
    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(new NameUuid().of('any')).toBe(id); // a random v4 could never repeat — this one always does
  });
});
