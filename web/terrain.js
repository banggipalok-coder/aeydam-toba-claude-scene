// Bentuk tanah semua set (murni matematika, dipakai mesin render DAN check.mjs).
const h2 = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; };
export const fbm = (x, y, o = 4) => { let s = 0, a = .5; for (let k = 0; k < o; k++) { s += a * vn(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= .5; } return s; };
export const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
export const LEDGE = 56, CZ = -235, CRATER = [0, 128, CZ];   // teras pandang, pusat gunung/kaldera
const ledge = (x, z) => 1 - ss(13, 34, Math.hypot(x * .8, (z - 5) * (z < 5 ? 1.8 : .5)));

const ancient = (x, z) => {
  const dx = x / 1.12, dz = z - CZ, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx);
  const gully = Math.abs(vn(a * 6.5 + 40, r * .012) - .5) * 2, g2 = vn(a * 17 + 9, r * .02);
  let h = 142 * Math.exp(-Math.pow(r / 88, 1.12)) + 9 * fbm(x * .018, z * .018);
  h += (gully * 12 + g2 * 4) * ss(8, 45, r) * (1 - ss(95, 165, r));
  if (r < 24) h = mix(104, h, ss(5, 24, r));
  return h + far(x, z);
};
const far = (x, z) => { const d = Math.hypot(x * .85, z - CZ + 30); const m = ss(215, 330, d) * (z < -60 ? 1 : ss(120, 300, Math.abs(x))); const rd = 1 - Math.abs(fbm(x * .009 + 3, z * .009, 5) - .5) * 2; return m * (18 + 78 * rd * rd); };
export const samosir = (x, z) => Math.hypot((x - 10) / 66, (z - CZ + 22 + (x - 10) * .12) / 33);
const modern = (x, z) => {
  const dx = x / 172, dz = (z - CZ) / 132, r = Math.hypot(dx, dz) + (fbm(x * .02 + 7, z * .02) - .5) * .16;
  const front = ss(CZ + 10, CZ + 90, z);
  let h = mix(-26, 26 * (1 - front * .86) + 5, ss(.86, 1.1, r)) * 1 - 8 * ss(1.1, 1.9, r) * (1 - front);
  const s = samosir(x, z) + (fbm(x * .035, z * .035) - .5) * .3;
  h = Math.max(h, mix(-26, 7 + 17 * ss(.75, .1, s) + 9 * (fbm(x * .05, z * .05) - .4), ss(1.12, .74, s)));
  h += ss(1, 1.2, r) * 12 * (fbm(x * .022, z * .022) - .35);
  return h + far(x, z);
};
/** k: 0 = gunung purba, 1 = kaldera masa kini */
export const tobaH = (x, z, k) => {
  const r = Math.hypot(x / 1.12, z - CZ);
  const kk = ss(0, 1, Math.max(0, Math.min(1, k * 1.7 - Math.min(1, r / 150) * .7)));
  let h = kk <= 0 ? ancient(x, z) : kk >= 1 ? modern(x, z) : mix(ancient(x, z), modern(x, z), kk);
  const l = ledge(x, z); return l > 0 ? mix(h, LEDGE, l) : h;
};
export const plainsH = (x, z) => { const d = Math.hypot(x, z); const m = ss(110, 200, d); const rd = fbm(x * .012 + 5, z * .012 + 2); return ss(12, 60, d) * 5 * (fbm(x * .03, z * .03) - .45) + m * 46 * ss(.38, .6, rd); };
export const DIG = { wall: -2.2, top: 3.1 };
export const digH = (x, z) => (z < DIG.wall ? DIG.top + .5 * ss(3, 20, DIG.wall - z) * fbm(x * .1, z * .1) + ss(40, 120, -z) * 26 * fbm(x * .02, z * .02) : 0);
export const CUT = { shelf: [5.6, -33.2, 1.9] };
export const cutH = (x, z) => { // potongan danau: permukaan air y=-3
  if (z > -4) return 0; const r = Math.hypot(x / 62, (z + 52) / 40) + (fbm(x * .06, z * .06) - .5) * .15, s = Math.hypot(x / 25, (z + 50) / 13) + (fbm(x * .12, z * .12) - .5) * .3;
  let h = mix(-9, 0, ss(.9, 1.06, r)) + ss(1.1, 1.6, r) * 16 * fbm(x * .04, z * .04) * ss(-40, -80, z); h = Math.max(h, mix(-9, 3.4, ss(1.1, .6, s))); return mix(h, 0, ss(-8, -4, z));
};
/** tinggi pijakan kaki untuk tiap set */
export const ground = (set, x, z, k = 1) => set === 'toba' ? tobaH(x, z, k) + (k >= .99 && Math.hypot(x, z - 3) < 5.1 ? .06 : 0) : set === 'plains' ? plainsH(x, z) : set === 'dig' ? digH(x, z) : set === "map" ? 0 : set === "cut" ? cutH(x, z) : 0;
