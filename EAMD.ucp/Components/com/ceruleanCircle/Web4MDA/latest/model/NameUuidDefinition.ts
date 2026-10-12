import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { MethodModel } from '../src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../src/ts/EAM/layer3/ParameterModel.js';

/**
 * The model source of `NameUuid` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).
 */
export class NameUuidDefinition {
  constructor() {}

  get model(): ClassModel {
    return new ClassModel().init({
      uuid: 'ee93eb4c-8b17-4498-afbd-c11349724357',
      name: 'NameUuid',
      level: 'M1',
      language: '',
      namespace: 'com.ceruleanCircle.Web4MDA',
      component: 'com.ceruleanCircle.Web4MDA',
      methods: [
        new MethodModel().init({
          uuid: 'e73dd784-4b2b-405c-9a01-30c9c513c0cf',
          name: 'of',
          displayName: 'hash Uuid',
          parameters: [
            new ParameterModel().init({
              uuid: '91ad99e6-445a-4e79-a2b2-1a72a58a04a8',
              name: 'seed',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const h = this.sha1(seed); // pure (no node:crypto): identical digest, so the uuids are byte-identical',
            "const variant = ((parseInt(h[16] ?? '8', 16) & 0x3) | 0x8).toString(16);",
            'return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;',
          ],
          visibility: 'public',
        }),
        new MethodModel().init({
          uuid: 'b0e9b7e6-a791-4c0a-a6f7-720b0d62cdd9',
          name: 'sha1',
          parameters: [
            new ParameterModel().init({
              uuid: 'a454fa7f-3213-4fbe-89b7-6c0d19f067ec',
              name: 'text',
              type: 'string',
              defaultValue: '',
            }),
          ],
          returnType: 'string',
          body: [
            'const bytes = [...new TextEncoder().encode(text)];',
            'const bitLength = bytes.length * 8;',
            'bytes.push(0x80);',
            'while (bytes.length % 64 !== 56) bytes.push(0);',
            'for (let i = 7; i >= 0; i -= 1) bytes.push(Math.floor(bitLength / 2 ** (8 * i)) & 0xff);',
            'const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];',
            'const w = new Array(80).fill(0);',
            'for (let c = 0; c < bytes.length; c += 64) {',
            '  for (let t = 0; t < 16; t += 1) w[t] = (((bytes[c + 4 * t] ?? 0) << 24) | ((bytes[c + 4 * t + 1] ?? 0) << 16) | ((bytes[c + 4 * t + 2] ?? 0) << 8) | (bytes[c + 4 * t + 3] ?? 0)) >>> 0;',
            '  for (let t = 16; t < 80; t += 1) w[t] = this.rotl((w[t - 3] ?? 0) ^ (w[t - 8] ?? 0) ^ (w[t - 14] ?? 0) ^ (w[t - 16] ?? 0), 1);',
            '  let a = h[0] ?? 0;',
            '  let b = h[1] ?? 0;',
            '  let cc = h[2] ?? 0;',
            '  let d = h[3] ?? 0;',
            '  let e = h[4] ?? 0;',
            '  for (let t = 0; t < 80; t += 1) {',
            '    const f = t < 20 ? (b & cc) | (~b & d) : t < 40 ? b ^ cc ^ d : t < 60 ? (b & cc) | (b & d) | (cc & d) : b ^ cc ^ d;',
            '    const k = t < 20 ? 0x5a827999 : t < 40 ? 0x6ed9eba1 : t < 60 ? 0x8f1bbcdc : 0xca62c1d6;',
            '    const temp = (this.rotl(a, 5) + (f >>> 0) + e + k + (w[t] ?? 0)) >>> 0;',
            '    e = d;',
            '    d = cc;',
            '    cc = this.rotl(b, 30);',
            '    b = a;',
            '    a = temp;',
            '  }',
            '  h[0] = ((h[0] ?? 0) + a) >>> 0;',
            '  h[1] = ((h[1] ?? 0) + b) >>> 0;',
            '  h[2] = ((h[2] ?? 0) + cc) >>> 0;',
            '  h[3] = ((h[3] ?? 0) + d) >>> 0;',
            '  h[4] = ((h[4] ?? 0) + e) >>> 0;',
            '}',
            "return h.map((x) => x.toString(16).padStart(8, '0')).join('');",
          ],
          visibility: 'private',
        }),
        new MethodModel().init({
          uuid: '7bdc4477-7466-4530-906a-36b15d91f930',
          name: 'rotl',
          parameters: [
            new ParameterModel().init({
              uuid: '73688329-025e-44e6-98a4-6daab097b24d',
              name: 'x',
              type: 'number',
              defaultValue: '',
            }),
            new ParameterModel().init({
              uuid: 'c8b28bbc-557b-48f4-93cf-b7ab8b349e55',
              name: 'n',
              type: 'number',
              defaultValue: '',
            }),
          ],
          returnType: 'number',
          body: [
            'return ((x << n) | (x >>> (32 - n))) >>> 0;',
          ],
          visibility: 'private',
        }),
      ],
    });
  }
}
