/**
 * NameUuid — the ONE owner of deterministic, NAME-DERIVED identity (oopPO ruling (a), I4b): `of(seed)` is SHA-1(seed) laid out
 * as a uuid, so the same seed always yields the same id (OOSH members — location is NOT a fact with an identity: it is the
 * class's relative `namespace`, Tron, I4c). HONEST VERSION: it is NOT random, yet its version nibble is a literal `4` with the RFC 4122
 * variant bits — a PURE LIFT of M2OoshClass.hashUuid, kept so the generated OOSH stays byte-identical. RFC 4122 names a
 * SHA-1 name-based uuid version 5; switching the nibble moves every derived id and is a separate, ruled change.
 */
export class NameUuid {
  constructor() {}

  static get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  /** The uuid derived from `seed` — stable across runs and processes. */
  of(seed: string): string {
    const h = this.sha1(seed); // pure (no node:crypto): identical digest, so the uuids are byte-identical
    const variant = ((parseInt(h[16] ?? '8', 16) & 0x3) | 0x8).toString(16);
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;
  }

  private sha1(text: string): string {
    const bytes = [...new TextEncoder().encode(text)];
    const bitLength = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    for (let i = 7; i >= 0; i -= 1) bytes.push(Math.floor(bitLength / 2 ** (8 * i)) & 0xff);
    const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
    const w = new Array(80).fill(0);
    for (let c = 0; c < bytes.length; c += 64) {
      for (let t = 0; t < 16; t += 1) w[t] = (((bytes[c + 4 * t] ?? 0) << 24) | ((bytes[c + 4 * t + 1] ?? 0) << 16) | ((bytes[c + 4 * t + 2] ?? 0) << 8) | (bytes[c + 4 * t + 3] ?? 0)) >>> 0;
      for (let t = 16; t < 80; t += 1) w[t] = this.rotl((w[t - 3] ?? 0) ^ (w[t - 8] ?? 0) ^ (w[t - 14] ?? 0) ^ (w[t - 16] ?? 0), 1);
      let a = h[0] ?? 0;
      let b = h[1] ?? 0;
      let cc = h[2] ?? 0;
      let d = h[3] ?? 0;
      let e = h[4] ?? 0;
      for (let t = 0; t < 80; t += 1) {
        const f = t < 20 ? (b & cc) | (~b & d) : t < 40 ? b ^ cc ^ d : t < 60 ? (b & cc) | (b & d) | (cc & d) : b ^ cc ^ d;
        const k = t < 20 ? 0x5a827999 : t < 40 ? 0x6ed9eba1 : t < 60 ? 0x8f1bbcdc : 0xca62c1d6;
        const temp = (this.rotl(a, 5) + (f >>> 0) + e + k + (w[t] ?? 0)) >>> 0;
        e = d;
        d = cc;
        cc = this.rotl(b, 30);
        b = a;
        a = temp;
      }
      h[0] = ((h[0] ?? 0) + a) >>> 0;
      h[1] = ((h[1] ?? 0) + b) >>> 0;
      h[2] = ((h[2] ?? 0) + cc) >>> 0;
      h[3] = ((h[3] ?? 0) + d) >>> 0;
      h[4] = ((h[4] ?? 0) + e) >>> 0;
    }
    return h.map((x) => x.toString(16).padStart(8, '0')).join('');
  }

  private rotl(x: number, n: number): number {
    return ((x << n) | (x >>> (32 - n))) >>> 0;
  }
}
