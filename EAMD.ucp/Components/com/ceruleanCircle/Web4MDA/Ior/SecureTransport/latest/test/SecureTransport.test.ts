import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { SecureTransport } from '../src/ts/EAM/layer2/SecureTransport.js';
import { TaggedComponent } from '../../../latest/src/ts/EAM/layer2/TaggedComponent.js';

/** TAG_SSL_SEC_TRANS (spec 14 rule 6, F3): the first concrete TaggedComponent. */
describe('SecureTransport', () => {
  it('has the radical-OOP shape and IS a TaggedComponent', () => {
    expect(new RadicalOopGate().init().check(SecureTransport)).toEqual([]);
    expect(new SecureTransport().init()).toBeInstanceOf(TaggedComponent);
  });

  it('defaults: CORBA tag 20, TLS required', () => {
    const secure = new SecureTransport().init();
    expect(secure.tag).toBe(20);
    expect(secure.isTlsRequired).toBe(true);
  });

  it('its JSON is tag, port, TLS-required — the form the scenario unit carries next to the IOR string', () => {
    const secure = new SecureTransport().init({ name: '', tag: 20, data: '', port: 443, tlsRequired: true });
    expect(secure.json).toEqual({ tag: 20, port: 443, tlsRequired: true });
    expect(JSON.stringify(secure.json)).toBe('{"tag":20,"port":443,"tlsRequired":true}');
  });
});
