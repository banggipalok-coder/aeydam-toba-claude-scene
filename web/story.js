// Naskah gambar "Danau Toba: supervulkan 74.000 tahun lalu". Murni fungsi dari nomor frame (30 fps).
// Semua pose, ekspresi, dan kejadian dikunci ke kata lewat W('kata'), yang membaca web/words.js.
import { M, clamp, lerp, ramp, blinkAt, camFromKeys, q } from './motion.js';
import { WORDS, ENV } from './words.js';
import { ground, tobaH, CRATER, CUT, LEDGE } from './terrain.js';
import { EXPR, POSES } from './stickman.js';

export const FPS = 30, TOTAL = 1710; // 52,3 dtk voiceover + penutup = 57 dtk
/** frame awal kata; n = kemunculan ke berapa */
export const W = (w, n = 1) => { for (const [t, a] of WORDS) if (t.replace(/[.,]/g, '').toLowerCase() === w.toLowerCase() && --n === 0) return a; throw new Error('kata tidak ada: ' + w); };
const E = (w, n) => W(w, n) - 1; // reaksi mendarat 1 frame sebelum kata

// ---------------------------------------------------------------- daftar shot
const S0 = [
  ['hook', 0, 'toba', 'siang'], ['wajah', W('hampir') - 2, 'toba', 'siang'], ['perahu', W('Tujuh') - 5, 'toba', 'siang'], ['purba', W('di') - 4, 'toba', 'purba'],
  ['raksasa', W('Ini', 2) - 6, 'toba', 'letusan'], ['bom', W('Ribuan') - 4, 'toba', 'letusan'], ['peta', W('Abu', 2) - 4, 'map', 'abu'],
  ['runtuh', W('Tanah') - 5, 'toba', 'runtuh'], ['terisi', W('yang') - 2, 'toba', 'siang'], ['samosir', W('dengan') - 3, 'toba', 'siang'],
  ['dingin', W('Langit', 2) - 4, 'plains', 'beku'], ['susut', W('Ilmuwan') - 5, 'plains', 'kelabu'], ['punah', W('nyaris') - 3, 'plains', 'kelabu'],
  ['galian', W('Bukti') - 6, 'dig', 'galian'], ['lapisan', W('alat') - 4, 'dig', 'galian'], ['penyintas', W('Jadi', 2) - 7, 'plains', 'fajar'],
  ['belum', W('Dan', 3) - 8, 'toba', 'sore'], ['turun', W('Di', 7) - 5, 'cut', 'siang'], ['magma', W('masih') - 3, 'cut', 'magma'], ['follow', W('Jangan') - 10, 'toba', 'siang'],
];
export const SHOTS = S0.map(([id, a, set, light], i) => ({ id, a, b: (S0[i + 1] ? S0[i + 1][1] : TOTAL) - 1, set, light }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------------------------------------------------------------- cahaya
const LIGHTS = {
  siang: { az: 52, el: 44, sun: [3.5, 3.05, 2.45], up: [.62, .86, 1.22], dn: [.36, .34, .24], zen: [.035, .20, .72], hor: [.40, .68, 1.0], fog: [.30, .54, .86], fd: .00075, disc: 0, cl: [1.75, 1.72, 1.68], cs: [.50, .58, .74], card: [1.02, 1.01, 1.0], exp: 1.0, sat: 1.12, vig: .26, bloom: .10, con: .62 },
  purba: { az: 40, el: 30, sun: [3.7, 2.75, 1.75], up: [.55, .70, .92], dn: [.36, .30, .20], zen: [.07, .20, .50], hor: [.92, .72, .52], fog: [.74, .64, .54], fd: .0009, cl: [1.75, 1.42, 1.15], cs: [.56, .50, .56], card: [1.02, .98, .93], exp: 1.0, sat: 1.12, vig: .28, bloom: .14, con: .62 },
  letusan: { az: 28, el: 26, sun: [2.7, 1.95, 1.35], up: [.40, .34, .40], dn: [.34, .17, .11], zen: [.055, .05, .075], hor: [1.05, .42, .14], fog: [.50, .23, .12], fd: .0010, ceil: .85, ca: [.028, .024, .030], cb: [.34, .19, .13], cl: [.6, .4, .3], cs: [.14, .10, .10], card: [.96, .84, .76], rim: [1.0, .42, .12], exp: 1.1, sat: 1.12, vig: .36, bloom: .26, con: .62 },
  runtuh: { az: 42, el: 32, sun: [2.6, 1.9, 1.3], up: [.46, .44, .50], dn: [.40, .26, .18], zen: [.14, .14, .19], hor: [.78, .52, .36], fog: [.50, .37, .30], fd: .0009, ceil: .75, ca: [.09, .085, .10], cb: [.42, .33, .28], cl: [.8, .65, .55], cs: [.25, .22, .23], card: [.96, .90, .85], exp: 1.05, sat: 1.05, vig: .32, bloom: .2, con: .62 },
  abu: { az: 50, el: 48, sun: [3.0, 2.6, 2.1], up: [.62, .72, .92], dn: [.36, .32, .26], zen: [.12, .24, .52], hor: [.66, .74, .86], fog: [.62, .68, .78], fd: .0022, cl: [1.5, 1.45, 1.4], cs: [.5, .53, .6], card: [1, .99, .97], exp: 1.0, sat: 1.08, vig: .30, bloom: .10, con: .62 },
  beku: { az: 120, el: 38, sun: [.42, .56, .95], up: [.20, .28, .50], dn: [.10, .13, .22], zen: [.018, .028, .065], hor: [.10, .15, .27], fog: [.10, .145, .25], fd: .010, ceil: .9, ca: [.012, .016, .032], cb: [.10, .135, .23], cl: [.2, .25, .4], cs: [.05, .07, .12], card: [.62, .70, .92], rim: [.9, .40, .12], exp: 1.18, sat: 1.05, vig: .42, bloom: .3, con: .62 },
  kelabu: { az: 60, el: 40, sun: [1.15, 1.15, 1.2], up: [.48, .52, .62], dn: [.24, .24, .27], zen: [.16, .18, .23], hor: [.42, .44, .50], fog: [.40, .42, .48], fd: .013, ceil: .8, ca: [.11, .12, .155], cb: [.38, .40, .46], cl: [.6, .6, .65], cs: [.25, .26, .3], card: [.88, .90, .96], exp: 1.08, sat: .92, vig: .36, bloom: .1, con: .62 },
  galian: { az: 62, el: 50, sun: [3.4, 2.9, 2.2], up: [.66, .82, 1.08], dn: [.44, .34, .24], zen: [.04, .22, .72], hor: [.50, .74, 1.0], fog: [.55, .72, .92], fd: .002, cl: [1.75, 1.72, 1.68], cs: [.5, .58, .74], card: [1.02, 1.01, .99], exp: 1.0, sat: 1.12, vig: .28, bloom: .08, con: .62 },
  fajar: { az: 236, el: 13, sun: [3.9, 2.25, 1.05], up: [.52, .56, .80], dn: [.46, .34, .24], zen: [.10, .20, .52], hor: [1.25, .70, .36], fog: [.98, .62, .42], fd: .0034, disc: 1, cl: [1.7, 1.12, .82], cs: [.55, .42, .52], card: [1.04, .96, .88], rim: [1.0, .62, .25], exp: 1.02, sat: 1.12, vig: .28, bloom: .22, con: .62 },
  sore: { az: 30, el: 24, sun: [3.6, 2.35, 1.3], up: [.50, .60, .84], dn: [.38, .30, .22], zen: [.07, .17, .46], hor: [1.0, .66, .46], fog: [.80, .60, .50], fd: .001, cl: [1.6, 1.2, .95], cs: [.5, .45, .55], card: [1.0, .95, .89], exp: 1.0, sat: 1.12, vig: .32, bloom: .16, con: .62 },
  magma: { az: 60, el: 40, sun: [.55, .50, .55], up: [.22, .20, .26], dn: [.50, .18, .07], zen: [.1, .1, .1], hor: [.1, .1, .1], fog: [.16, .06, .03], fd: .004, cl: [1, 1, 1], cs: [.5, .5, .5], card: [.86, .70, .60], rim: [1.3, .50, .12], exp: 1.05, sat: 1.12, vig: .40, bloom: .34, con: .62 },
};
const mixL = (a, b, t) => { const o = {}; for (const k in { ...a, ...b }) { const x = a[k] ?? (Array.isArray(b[k]) ? [0, 0, 0] : 0), y = b[k] ?? (Array.isArray(x) ? [0, 0, 0] : 0); o[k] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], t)) : lerp(x, y, t); } return o; };
const BOOM = E('meletus');
export const lightAt = (f) => {
  const s = shotAt(f);
  if (s.id === 'purba') return mixL(LIGHTS.purba, LIGHTS.letusan, M.smooth(ramp(f, BOOM, BOOM + 16)));
  if (s.id === 'terisi') return mixL(LIGHTS.runtuh, LIGHTS.siang, M.smooth(ramp(f, s.a, s.a + 42)));
  return LIGHTS[s.light];
};

// ---------------------------------------------------------------- kamera
const Rr = Math.PI / 180;
/** Kamera dari komposisi: tokoh di `at` setinggi h layar, telapak di `feet` (0 atas, 1 bawah), kamera cy meter di atas tanah.
 *  feet otomatis: ujung baju selalu di atas garis subtitle. */
const fr = (o) => { const { at, h, fov = 40, cy = 1.5, yaw = 0, side = 0, roll = 0 } = o, t = Math.tan(fov * Rr / 2), d = 2.25 / (h * 2 * t), feet = o.feet ?? .748 - (o.up || 0) + .262 * h * Math.cos(Math.atan(Math.max(0, cy - .6) / d)), y = yaw * Rr;
  const pos = [at[0] + Math.sin(y) * d + Math.cos(y) * side, at[1] + cy, at[2] + Math.cos(y) * d - Math.sin(y) * side], tilt = Math.atan(cy / d) - Math.atan((feet - .5) * 2 * t);
  return { pos, look: [pos[0] - Math.sin(y) * Math.cos(tilt) * 10, pos[1] - Math.sin(tilt) * 10, pos[2] - Math.cos(y) * Math.cos(tilt) * 10], fov, roll, d }; };
const L = (x, z) => [x, ground('toba', x, z, 1), z], A = (x, z) => [x, ground('toba', x, z, 0), z], P = (x, z) => [x, ground('plains', x, z), z];
const BOAT = [9, 0, -146], BOAT2 = [47, 0, -168];
const sh = (id) => SHOTS.find((s) => s.id === id);
const keys = (id, list) => { const s = sh(id), n = s.b - s.a; return list.map(([t, c, x]) => ({ f: s.a + t * n, ...c, ...x })); };
const CAM = {
  hook: () => keys('hook', [[0, fr({ at: L(.1, .4), h: .27, cy: 7.5, yaw: 12, fov: 50, up: .03 })], [1, fr({ at: L(.1, .4), h: .42, cy: 4.2, yaw: 3, fov: 46, up: .008 }), { ease: 'easeOut' }]]),
  wajah: () => keys('wajah', [[0, fr({ at: L(0, .6), h: .62, cy: 1.5, yaw: -4, fov: 36 })], [.28, fr({ at: L(0, .6), h: .80, cy: 1.35, yaw: -4, fov: 34 }), { ease: 'easeOut' }], [1, fr({ at: L(0, .6), h: .88, cy: 1.3, yaw: -5, fov: 33 })]]),
  perahu: () => keys('perahu', [[0, { pos: [BOAT[0] + 3.5, 5.2, BOAT[2] + 10.5], look: [BOAT[0] - .2, 1.6, BOAT[2] - 2], fov: 50, roll: 0 }], [1, { pos: [BOAT[0] + 10, 17, BOAT[2] + 21], look: [BOAT[0] - 1, .5, BOAT[2] - 9], fov: 54, roll: 0 }]]),
  purba: () => { const s = sh('purba'), b = BOOM; return [{ f: s.a, ...fr({ at: A(0, .3), h: .44, cy: 2.3, yaw: 9, fov: 50, side: .1 }) }, { f: b - 4, ...fr({ at: A(0, .3), h: .37, cy: 1.2, yaw: 2, fov: 54 }) }, { f: b + 12, ...fr({ at: A(0, .3), h: .32, cy: .75, yaw: 0, fov: 62 }), ease: 'easeOut' }, { f: s.b, ...fr({ at: A(0, .3), h: .31, cy: .65, yaw: -1, fov: 62 }) }]; },
  raksasa: () => keys('raksasa', [[0, fr({ at: A(0, .3), h: .22, cy: .42, yaw: -5, fov: 66 })], [1, fr({ at: A(0, .3), h: .27, cy: .55, yaw: 5, fov: 68 })]]),
  bom: () => keys('bom', [[0, fr({ at: A(0, .3), h: .40, cy: .7, yaw: 13, fov: 58 })], [1, fr({ at: A(0, .3), h: .45, cy: .85, yaw: -8, fov: 58, roll: -2 })]]),
  peta: () => { const s = sh('peta'), z = .75; return [{ f: s.a, ...fr({ at: [2.25, 0, z], h: .40, cy: 1.9, yaw: 5, fov: 46 }) }, { f: W('India') + 4, ...fr({ at: [1.75, 0, z], h: .345, cy: 2.3, yaw: 1, fov: 46 }) }, { f: W('sampai', 2) + 2, ...fr({ at: [-2.3, 0, z], h: .355, cy: 2.2, yaw: -2, fov: 46 }) }, { f: s.b, ...fr({ at: [-2.45, 0, z], h: .375, cy: 2.0, yaw: -4, fov: 46 }) }]; },
  runtuh: () => keys('runtuh', [[0, fr({ at: L(-.2, .6), h: .36, cy: 3.4, yaw: -3, fov: 56, up: .022 })], [1, fr({ at: L(-.2, .6), h: .28, cy: 6.6, yaw: 3, fov: 58, up: .024 })]]),
  terisi: () => keys('terisi', [[0, fr({ at: L(-.2, .6), h: .28, cy: 6.6, yaw: 3, fov: 58, up: .024 })], [1, fr({ at: L(-.2, .6), h: .35, cy: 4.6, yaw: 9, fov: 52 })]]),
  samosir: () => keys('samosir', [[0, { pos: [84, 50, -100], look: [24, -2, -206], fov: 50, roll: 2 }], [1, { pos: [62, 27, -124], look: [30, 0, -204], fov: 48, roll: -1 }]]),
  dingin: () => keys('dingin', [[0, fr({ at: P(0, -.5), h: .36, cy: 2.6, yaw: 16, fov: 42 })], [1, fr({ at: P(0, -.5), h: .47, cy: 1.6, yaw: 1, fov: 40 })]]),
  susut: () => keys('susut', [[0, fr({ at: P(0, 1.2), h: .47, cy: 2.2, yaw: -7, fov: 42 })], [1, fr({ at: P(0, 1.2), h: .41, cy: 2.9, yaw: 5, fov: 44 })]]),
  punah: () => keys('punah', [[0, fr({ at: P(-.7, 1.2), h: .76, cy: 1.4, yaw: 4, fov: 34 })], [1, fr({ at: P(-.7, 1.2), h: .87, cy: 1.3, yaw: 5, fov: 33 })]]),
  galian: () => keys('galian', [[0, fr({ at: [0, 0, -.7], h: .36, cy: 3.0, yaw: -15, fov: 42, up: .02 })], [1, fr({ at: [0, 0, -.7], h: .47, cy: 1.7, yaw: -3, fov: 40, up: .008 })]]),
  lapisan: () => keys('lapisan', [[0, fr({ at: [-.38, 0, -1.15], h: .48, cy: 1.6, yaw: 6, fov: 40 })], [1, fr({ at: [-.34, 0, -1.15], h: .56, cy: 1.6, yaw: -5, fov: 38 })]]),
  penyintas: () => keys('penyintas', [[0, fr({ at: P(0, .6), h: .50, cy: .9, yaw: -6, fov: 42 })], [1, fr({ at: P(0, .6), h: .385, cy: .8, yaw: 5, fov: 44 })]]),
  belum: () => keys('belum', [[0, fr({ at: L(-.1, .6), h: .54, cy: 2.0, yaw: 6, fov: 40 })], [1, fr({ at: L(-.1, .6), h: .66, cy: 1.8, yaw: 3, fov: 38 })]]),
  turun: () => { const s = sh('turun'); return [{ f: s.a, pos: [2.6, 2.4, 6.2], look: [1.2, .7, -4], fov: 46, roll: 0 }, { f: s.b + 1, pos: [-1.5, 17, 60], look: [-1.5, -13.5, 0], fov: 50, roll: 0 }]; },
  magma: () => { const p = CUT.shelf, s = sh('magma'); return [{ f: s.a, ...fr({ at: [p[0] - .8, p[1], p[2]], h: .27, cy: 1.7, yaw: -9, fov: 50 }) }, { f: s.b, ...fr({ at: [p[0] - .7, p[1], p[2]], h: .37, cy: 1.5, yaw: 5, fov: 48 }) }]; },
  follow: () => { const s = sh('follow'); return [{ f: s.a, ...fr({ at: L(0, .4), h: .40, cy: 1.7, yaw: -8, fov: 44 }) }, { f: W('follow') + 14, ...fr({ at: L(0, .4), h: .345, cy: 1.9, yaw: 0, fov: 46 }) }, { f: TOTAL - 1, ...fr({ at: L(0, .4), h: .30, cy: 3.6, yaw: 6, fov: 48 }) }]; },
};
const KICKS = [{ f: BOOM, a: .05 }, { f: BOOM + 7, a: .035 }, { f: W('Ini', 2) + 8, a: .03 }, { f: W('terlempar') + 2, a: .035 }, { f: W('runtuh') - 1, a: .05 }, { f: W('runtuh') + 9, a: .03 }, { f: W('mati') - 1, a: .012 }];
const cache = {};
export const camAt = (f) => {
  const s = shotAt(f); const K = cache[s.id] || (cache[s.id] = CAM[s.id]()); const c = camFromKeys(K, f, { creep: 0, kicks: KICKS });
  c.pos = [...c.pos]; if (['raksasa', 'bom'].includes(s.id)) { c.look = [c.look[0] + .05 * Math.sin(f * 1.7), c.look[1] + .05 * Math.sin(f * 2.3), c.look[2]]; } // gemuruh
  return c;
};
export const dofAt = (f) => { const s = shotAt(f), c = camAt(f); const D = { hook: 0, wajah: 11, purba: 0, dingin: 5, susut: 4, punah: 11, galian: 3, lapisan: 3, penyintas: 4, belum: 7, follow: 2 }[s.id] || 0; const a = actorsAt(f).find((x) => x.kind === 'narator'); return { focus: a ? Math.hypot(c.pos[0] - a.p[0], c.pos[1] - a.p[1] - 1.2, c.pos[2] - a.p[2]) : 50, ci: D }; };

// ---------------------------------------------------------------- akting
const mixP = (a, b, t) => { const n = (k, d = 0) => lerp(a[k] ?? d, b[k] ?? d, t), v = (k) => [lerp(a[k][0], b[k][0], t), lerp(a[k][1], b[k][1], t)], h = t > .45 ? b : a; return { l: v('l'), r: v('r'), hl: h.hl, hr: h.hr, ln: n('ln'), ht: n('ht'), sq: n('sq'), depan: h.depan, out: h.out }; };
const mixE = (a, b, t) => { const o = {}; for (const k in a) o[k] = lerp(a[k], b[k], t); return o; };
/** trek: [[frame, pose, ekspresi, [lihatX, lihatY]], ...] tiap kunci mendarat 6 frame dengan sedikit lewat lalu diam */
const act = (f, T) => {
  let i = 0; while (i < T.length - 1 && f >= T[i + 1][0] - 4) i++;
  const [, p1, e1, l1 = [0, 0]] = T[i]; let P1 = POSES[p1], E1 = EXPR[e1], lk = l1;
  if (i > 0) { const [, p0, e0, l0 = [0, 0]] = T[i - 1], t = (f - (T[i][0] - 4)) / 7; if (t < 1) { P1 = mixP(POSES[p0], P1, M.back(t, 1.5)); E1 = mixE(EXPR[e0], E1, M.smooth(Math.min(1, t * 1.3))); lk = [lerp(l0[0], l1[0], M.smooth(t)), lerp(l0[1], l1[1], M.smooth(t))]; } else P1 = mixP(P1, P1, 1); } else P1 = mixP(P1, P1, 1);
  return { P: P1, e: E1, look: lk };
};
const STAND = [[-40, 0], [40, 0]];
/** jalan menyamping tanpa meluncur: tiap telapak terkunci di dunia selama menapak */
const walk = (f, f0, f1, x0, x1) => {
  const D = Math.abs(x1 - x0), dir = Math.sign(x1 - x0), s = D * M.smooth(ramp(f, f0, f1)) * .85 + D * .15 * ramp(f, f0, f1), SL = .46, feet = [0, 1].map((i) => { const u = s / (2 * SL) + i * .5 + .3, n = Math.floor(u), k = u - n, at = (m) => (m - i * .5) * 2 * SL; if (k < .6) return [at(n), 0]; const t = (k - .6) / .4; return [lerp(at(n), at(n + 1), M.smooth(t)), Math.sin(t * Math.PI) * .10]; });
  return { x: x0 + dir * s, world: feet.map(([d, y]) => [x0 + dir * d, y]), feet: feet.map(([d, y]) => [(d - s) * dir / .00225, y / .00225]), dir, bob: -6 * Math.abs(Math.sin(s / SL * Math.PI)), on: f > f0 && f < f1 };
};
const mk = (f, kind, p, T, x = {}) => {
  const a = act(f, T), sd = x.seed || kind.length * 3 + Math.round(p[0] * 7), v = x.talk === false || kind !== 'narator' ? 0 : ENV[f] || 0, e = { ...a.e };
  if (v > .12 && e.mr < .5) e.mo = Math.max(e.mo * .55, .12 + v * .85); else if (v > .12) e.mo *= .8 + .35 * v;
  const tr = x.tremble ? x.tremble * Math.sin(f * 2.6 + sd) : 0;
  return { kind, p, s: x.s || 1, a: x.a ?? 1, res: x.res || 1.3, propR: x.propR, o: { kind, e, P: { ...a.P, ln: a.P.ln + tr }, blink: e.es > .5 ? 0 : blinkAt(f, sd), look: [clamp(a.look[0], -1, 1), clamp(a.look[1], -1, 1)], fx: a.look[0] * 20, feet: x.feet || STAND, dir: x.dir || 0, hip: x.feet ? 0 : 5 * Math.sin((f + sd * 9) * .045), bob: 3 * Math.sin((f + sd * 11) * .11) + (x.bob || 0) + (x.cheer ? -14 * Math.abs(Math.sin((f + sd * 5) * .2)) + 7 : 0), sway: 1.6 * Math.sin((f + sd * 7) * .05) + (v > .3 ? 1.2 * Math.sin(f * .5) : 0) + tr, wv: .4 * Math.sin((f + sd) * .42), propR: x.propR, sweat: x.sweat ? ((f * .03) % 1) : 0 } };
};
const CROWD = Array.from({ length: 24 }, (_, i) => { const r = Math.floor(i / 6), c = i % 6; return { x: (c - 2.5) * (1.25 + r * .22) + (r % 2) * .55 + Math.sin(i * 5.1) * .22, z: -2.4 - r * 2.3 + Math.cos(i * 3.7) * .35, k: ['purba', 'purbaW', 'anak'][(i * 7 + r) % 3], o: (i * 11 + 3) % 24 }; });
const KEEP = [2, 9, 16];

export const actorsAt = (f) => {
  const s = shotAt(f), a = s.a;
  switch (s.id) {
    case 'hook': return [mk(f, 'narator', L(-.62, .5), [[-9, 'sambutR', 'ceria', [.4, 0]], [E('tenang'), 'buka', 'ceria', [0, 0]], [E('pernah'), 'pikir', 'serius', [.3, .1]]]), mk(f, 'nelayan', L(.92, .1), [[-9, 'pegang', 'senyum', [-.5, 0]], [E('tenang') + 4, 'pegang', 'ceria', [-.3, -.2]]], { propR: 'dayung', s: .97 })];
    case 'wajah': return [mk(f, 'narator', L(0, .6), [[a - 9, 'pikir', 'serius', [.2, .1]], [E('hampir') + 3, 'pipi', 'takut', [-.3, 0]], [E('menghapus') + 1, 'pipi', 'kaget'], [E('bumi') - 1, 'angkat', 'kaget']], { res: 2.1, sweat: 1 })];
    case 'perahu': { const b = .06 * Math.sin(f * .09); return [mk(f, 'narator', [BOAT[0] + .55, b + .16, BOAT[2]], [[a - 9, 'sambutR', 'senyum', [.5, 0]], [E('empat'), 'angkat', 'kagum', [0, -.3]], [E('lalu'), 'tunjukAtasL', 'serius', [-.4, -.2]]]), mk(f, 'nelayan', [BOAT[0] - 1.35, b + .16, BOAT[2]], [[a - 9, 'dayung', 'senyum', [.4, 0]]], { propR: 'dayung', s: .96 })]; }
    case 'purba': return [mk(f, 'narator', A(-.72, .5), [[a - 9, 'pikir', 'serius', [.3, 0]], [E('bawah') + 1, 'tunjukBawah', 'serius', [.3, .6]], [E('Sumatera,'.replace(',', '')), 'tunjukAtasR', 'serius', [.5, -.3]], [BOOM, 'angkat', 'kaget'], [BOOM + 12, 'pipi', 'kaget']], { tremble: f > BOOM ? .8 : 0 }), mk(f, 'purba', A(.82, .1), [[a - 9, 'pegang', 'serius', [-.4, 0]], [E('sebuah'), 'pegang', 'takut', [-.2, -.6]], [BOOM + 2, 'limbung', 'kaget']], { propR: f < BOOM ? 'tombak' : null, tremble: f > BOOM ? 1 : 0 })];
    case 'raksasa': return [mk(f, 'narator', A(-.75, .4), [[a - 9, 'pipi', 'kaget'], [E('terbesar'), 'buka', 'kaget', [0, -.2]], [E('juta'), 'tunjukAtasR', 'kaget', [.3, -.4]], [E('terakhir'), 'angkat', 'takut']], { tremble: .7 }), mk(f, 'purba', A(.85, .3), [[a - 9, 'limbung', 'kaget'], [E('dalam'), 'tangkis', 'takut', [-.4, -.2]]], { tremble: 1 })];
    case 'bom': return [mk(f, 'narator', A(-.55, .5), [[a - 9, 'angkat', 'kaget'], [E('batu'), 'tangkis', 'kaget', [-.2, -.5]], [E('terlempar'), 'tunjukAtasR', 'kaget', [.4, -.6]], [E('langit') + 1, 'tangkis', 'takut', [.1, -.5]]], { res: 1.6, sweat: 1, tremble: .8 }), mk(f, 'purbaW', A(1.0, -.2), [[a - 9, 'pipi', 'kaget'], [E('batu') + 3, 'tangkis', 'takut', [-.3, -.4]]], { tremble: 1 })];
    case 'peta': { const w1 = walk(f, a + 4, W('ditemukan') + 8, 2.6, 2.05), w2 = walk(f, W('bahkan') - 6, W('sampai', 2) + 6, 2.05, -1.75), w = f < W('bahkan') - 6 ? w1 : w2; const z = .75;
      return [mk(f, 'narator', [w.x, 0, z], [[a - 9, 'tunjukAtasR', 'serius', [.4, -.3]], [E('ditemukan'), 'diam', 'serius', [-.5, .1]], [E('India'), 'tunjukAtasL', 'kagum', [-.4, -.5]], [E('bahkan'), 'diam', 'takut', [-.6, 0]], [E('Afrika'), 'tunjukAtasL', 'kaget', [-.4, -.4]]], { feet: w.feet, dir: w.on ? w.dir : 0, bob: w.bob, walk: w })]; }
    case 'runtuh': return [mk(f, 'narator', L(-.75, .6), [[a - 9, 'buka', 'takut', [.2, .2]], [E('runtuh'), 'limbung', 'kaget'], [E('lubang'), 'tunjukBawah', 'kaget', [.5, .5]], [E('seratus'), 'buka', 'kaget'], [E('kilometer', 2) + 5, 'tunjukR', 'kagum', [.6, 0]]], { tremble: f < W('lubang') ? 1 : 0 })];
    case 'terisi': return [mk(f, 'narator', L(-.75, .6), [[a - 9, 'tunjukR', 'kagum', [.6, 0]], [E('danau', 3), 'buka', 'ceria'], [E('terbesar', 2), 'angkat', 'ceria', [0, -.1]], [E('Indonesia'), 'sambutR', 'ceria', [.4, 0]]])];
    case 'samosir': { const b = .06 * Math.sin(f * .09); return [mk(f, 'narator', [BOAT2[0] + .55, b + .16, BOAT2[2]], [[a - 9, 'tunjukAtasL', 'ceria', [-.5, 0]]]), mk(f, 'nelayan', [BOAT2[0] - 1.35, b + .16, BOAT2[2]], [[a - 9, 'dayung', 'senyum']], { propR: 'dayung', s: .96 })]; }
    case 'dingin': return [mk(f, 'narator', P(-.02, -.75), [[a - 9, 'gigil', 'takut', [0, -.5]], [E('gelap'), 'gigil', 'takut', [.2, -.8]], [E('mendingin'), 'hangat', 'sedih', [0, .7]], [E('bertahun-tahun') + 3, 'gigil', 'sedih', [0, .4]]], { tremble: 1.5 }), mk(f, 'purba', P(-1.22, -.35), [[a - 9, 'gigil', 'sedih', [.4, .3]]], { tremble: 1.6, s: .96 }), mk(f, 'purbaW', P(1.2, -.45), [[a - 9, 'hangat', 'sedih', [-.4, .5]]], { tremble: 1.3, s: .94 }), mk(f, 'anak', P(.60, -2.3), [[a - 9, 'gigil', 'takut', [-.3, .4]]], { tremble: 2, s: .62 })];
    case 'susut': { const t0 = E('menyusut'), t1 = W('orang') + 4; return [mk(f, 'narator', P(-.78, 1.2), [[a - 9, 'pikir', 'serius', [.5, 0]], [E('manusia', 2), 'buka', 'serius'], [E('menyusut'), 'tunjukBawah', 'sedih', [.3, .3]], [E('beberapa'), 'buka', 'sedih']]), mk(f, 'ilmuwan', P(.80, 1.05), [[a - 9, 'pinggang', 'serius', [-.3, 0]], [E('dulu') + 2, 'tunjukAtasL', 'tekad', [-.3, -.2]], [E('menyusut'), 'buka', 'sedih'], [E('orang'), 'pikir', 'sedih', [-.3, .3]]]),
      ...CROWD.map((c, i) => ({ c, i, al: KEEP.includes(i) ? 1 : 1 - ramp(f, lerp(t0, t1, c.o / 24) - 4, lerp(t0, t1, c.o / 24) + 9) })).filter((x) => x.al > .02).map(({ c, i, al }) => mk(f, c.k, P(c.x, c.z), [[a - 9, i % 2 ? 'gigil' : 'diam', i % 3 ? 'sedih' : 'takut', [Math.sin(i) * .5, .2]]], { a: al, s: c.k === 'anak' ? .64 : .95, seed: i * 3 + 5, res: .8, tremble: .6 }))]; }
    case 'punah': return [mk(f, 'narator', P(-.7, 1.2), [[a - 9, 'buka', 'sedih'], [E('nyaris') + 2, 'pipi', 'takut'], [E('punah'), 'pipi', 'kaget']], { res: 2.1, sweat: 1 })];
    case 'galian': return [mk(f, 'narator', [-.80, 0, -.55], [[a - 9, 'pinggang', 'serius', [.5, 0]], [E('terbaru'), 'tunjukAtasR', 'ceria', [.4, -.1]], [E('manusia', 3), 'buka', 'ceria'], [E('bertahan'), 'angkat', 'ceria']]), mk(f, 'ilmuwan', [.86, 0, -1.35], [[a - 9, 'tunjukR', 'tekad', [.6, 0]], [E('bilang'), 'tunjukL', 'ceria', [-.4, 0]], [E('bertahan'), 'pegang', 'ceria', [-.3, 0]]], { propR: 'kuas' })];
    case 'lapisan': return [mk(f, 'narator', [-.98, 0, -1.2], [[a - 9, 'sambutR', 'senyum', [.5, 0]], [E('batu', 2), 'tunjukR', 'ceria', [.6, 0]], [E('atas'), 'tunjukAtasR', 'kagum', [.5, -.7]], [E('bawah', 2) - 2, 'tunjukBawah', 'kagum', [.5, .7]], [E('lapisan'), 'tunjukR', 'serius', [.6, .1]], [E('Toba', 3), 'pinggang', 'tekad']], { res: 1.6 })];
    case 'penyintas': { const A0 = (e) => [[a - 9, 'diam', 'senyum'], [E('kita') + 2, 'buka', 'ceria'], [E('penyintas'), 'angkat', 'ceria', [0, -.1]], [E('Indonesia', 2), e, 'ceria']]; const g = { cheer: f > W('penyintas') };
      return [mk(f, 'narator', P(0, .9), [[a - 9, 'tunjukAtasR', 'tekad'], [E('kita'), 'buka', 'ceria'], [E('keturunan'), 'pinggang', 'tekad'], [E('penyintas'), 'angkat', 'ceria'], [E('Indonesia', 2), 'lambai', 'ceria']]), mk(f, 'purba', P(-1.12, .2), A0('angkat'), { ...g, s: .97 }), mk(f, 'purbaW', P(1.14, .15), A0('lambai'), { ...g, s: .94 }), mk(f, 'ilmuwan', P(-.72, -1.3), A0('lambaiL'), g), mk(f, 'nelayan', P(.72, -1.35), A0('lambai'), g)]; }
    case 'belum': return [mk(f, 'narator', L(-.1, .6), [[a - 9, 'diam', 'serius', [.4, 0]], [E('Toba', 4), 'tunjukAtasR', 'serius', [.5, -.1]], [E('belum'), 'pinggang', 'serius'], [E('mati'), 'buka', 'takut', [0, 0]]], { res: 1.8 })];
    case 'turun': return [mk(f, 'narator', [1.5, ground('cut', 1.5, -1.3), -1.3], [[a - 9, 'buka', 'takut'], [E('bawah', 3), 'tunjukBawah', 'takut', [.2, .8]]])];
    case 'magma': { const p = CUT.shelf; return [mk(f, 'narator', [p[0] - .55, p[1], p[2]], [[a - 9, 'tangkis', 'takut', [-.3, .4]], [E('masih') + 3, 'tunjukL', 'kaget', [-.4, .2]], [E('sampai', 3), 'buka', 'kagum'], [E('hari'), 'tunjukAtasL', 'kaget', [-.4, -.2]]], { res: 1.5, sweat: 1 })]; }
    case 'follow': { const jl = E('follow'); const T0 = (e, d) => [[a - 9, 'diam', 'senyum'], [jl + d, e, 'ceria']]; return [mk(f, 'narator', L(-.02, .7), [[a - 9, 'pinggang', 'tekad'], [E('Jangan'), 'tunjukAtasR', 'ceria', [.2, -.4]], [jl, 'lambai', 'ceria'], [1640, 'angkat', 'ceria']], { cheer: f > 1600 }), mk(f, 'nelayan', L(-1.2, .0), T0('lambaiL', 5), { cheer: f > jl + 10, s: .96 }), mk(f, 'purba', L(1.2, .05), T0('lambai', 9), { cheer: f > jl + 10, s: .97 })]; }
  }
  return [];
};

// ---------------------------------------------------------------- dunia + letusan
const erupt = (t) => { const g = 1 - Math.exp(-Math.max(0, t) * .95); return { t: 4 + t * .55, H: 20 + 178 * g, R: 13 + 15 * g, cap: 118 * clamp((g - .32) / .68) ** 1.2, surge: 104 * clamp((t - .25) / 13) ** .75, heat: 1.0 + .7 * Math.exp(-t * 2.2) }; };
export const worldAt = (f) => {
  const s = shotAt(f), W0 = { set: s.set, k: 1, water: 0, ash: 0, snow: 0, lava: 0, hot: 0, lush: 0, dry: 0, banner: false, sign: false, house: false, boat: null, fire: false, dead: false, front: 0, fill: 0, plume: null, sundown: 0, pave: true, glow: null };
  switch (s.id) {
    case 'hook': case 'wajah': case 'belum': return { ...W0, house: true };
    case 'perahu': return { ...W0, boat: [BOAT[0] - .3, .06 * Math.sin(f * .09), BOAT[2]] };
    case 'samosir': return { ...W0, boat: [BOAT2[0] - .3, .06 * Math.sin(f * .09), BOAT2[2]] };
    case 'purba': { const t = (f - BOOM) / 30; return { ...W0, k: 0, water: -99, lush: 1, pave: false, lava: t > 0 ? clamp(t) * .7 : 0, hot: 0, plume: t > 0 ? erupt(t * 1.9 + .12) : null, glow: t > 0 ? { p: CRATER, c: [420, 135, 26], k: .012 } : null }; }
    case 'raksasa': case 'bom': { const t = (f - BOOM) / 30; return { ...W0, k: 0, water: -99, lush: 1, pave: false, lava: 1, ash: clamp((t - 1.5) / 14) * .5, plume: erupt(t * 1.9), glow: { p: [0, 170, CRATER[2]], c: [560, 180, 34], k: .012 } }; }
    case 'runtuh': { const k = M.smooth(ramp(f, W('runtuh') - 6, W('kilometer', 2) + 4)); return { ...W0, k: q(k, 3), water: -99, lush: 1 - k, ash: .62, hot: .9 * (1 - ramp(f, W('raksasa'), W('kilometer', 2))), pave: false, sign: f >= W('lubang') - 4 ? M.back(ramp(f, W('lubang') - 4, W('lubang') + 8)) : 0 }; }
    case 'terisi': { const t = M.smooth(ramp(f, s.a + 2, W('terbesar', 2) + 6)); return { ...W0, k: 1, water: -25 + 25 * t, ash: .62 * (1 - M.smooth(ramp(f, s.a, s.a + 40))), pave: false, sign: 1 }; }
    case 'dingin': return { ...W0, ash: .75, snow: .32, dry: 1, fire: true, dead: true, glow: { p: [.02, .75, .55], c: [3.4 + .5 * Math.sin(f * .9), 1.25, .26], k: .5 } };
    case 'susut': case 'punah': return { ...W0, ash: .95, dry: 1, dead: true };
    case 'penyintas': return { ...W0, dry: .55, dead: false };
    case 'peta': return { ...W0, front: M.smooth(ramp(f, s.a, W('India') + 10)) * .46 + .54 * M.smooth(ramp(f, W('bahkan'), W('Afrika') + 8)) };
    case 'magma': return { ...W0, glow: { p: [1, -31, 6], c: [9, 2.6, .4], k: .11 } };
    case 'follow': return { ...W0, banner: true };
  }
  return W0;
};
export const flashAt = (f) => { let v = 0; for (const [g, n, a] of [[sh('purba').a, 7, .9], [BOOM, 6, .75], [sh('terisi').a, 5, .35], [sh('galian').a, 5, .5]]) if (f >= g && f < g + n) v = Math.max(v, a * (1 - (f - g) / n)); return v; };
export const boltAt = (f) => { const s = shotAt(f); if (!['raksasa', 'bom'].includes(s.id)) return 0; for (const g of [W('terbesar'), W('juta') - 2, W('terakhir') + 5, W('kubik'), W('terlempar') + 6]) { const d = f - g; if (d >= 0 && d < 5) return [1, .25, .8, .4, .15][d]; } return 0; };

// ---------------------------------------------------------------- efek (sprite + batu pijar)
const h = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const bombsAt = (f) => { // lintasan balistik dari kawah; hilang saat menyentuh tanah
  const s = shotAt(f); if (!['purba', 'raksasa', 'bom'].includes(s.id) || f < BOOM) return []; const o = [];
  for (let i = 0; i < 46; i++) { const T = 2.6 + h(i, 1) * 2.2, per = T + .6, t0 = h(i, 2) * per, el = (f - BOOM) / 30; const t = el - t0; if (t < 0) continue; const tt = t % per; if (tt > T) continue;
    const near = i % 6 === 0, an = h(i, 3) * 6.283, R = near ? 0 : 60 + h(i, 4) * 120, ex = near ? (i % 12 ? 1 : -1) * (13 + h(i, 5) * 20) : Math.cos(an) * R, ez = near ? -34 - h(i, 6) * 46 : CRATER[2] + Math.sin(an) * R * .8 + 26;
    const at = (u) => { const k = u / T, y1 = tobaH(ex, ez, 0), g = 70 * (near ? 1.5 : 1); return [ex * k, CRATER[1] + (y1 - CRATER[1]) * k + g * T * T * .125 * 4 * k * (1 - k) * .55, CRATER[2] + (ez - CRATER[2]) * k]; };
    o.push({ p: at(tt), r: near ? 1.5 + h(i, 7) : 1.2 + h(i, 7) * 1.6, tr: [1, 2, 3, 4, 5, 6, 7].map((n) => at(Math.max(0, tt - n * .055))), rot: tt * 5 + i, i, age: tt }); }
  return o;
};
const puff = (p, s, a, sel, lc, sc, rot = 0) => ({ k: 0, p, s, a, sel, lc, sc, rot });
export const fxAt = (f) => {
  const s = shotAt(f), o = [], L0 = lightAt(f), t = f / 30;
  const dust = [L0.cl.map((v) => v * .62), L0.cs.map((v) => v * .8)];
  for (const b of bombsAt(f)) { b.tr.forEach((p, n) => o.push(puff(p, b.r * (1.1 + n * .5), .85 * (1 - n / 8), 4 + (b.i + n) % 4, n < 2 ? [2.4, .8, .15] : [.42, .30, .25], n < 2 ? [1.2, .25, .04] : [.12, .09, .09], b.i + n))); o.push({ k: 2, p: b.p, s: b.r * 3.2, a: .9, lc: [2.6, .85, .16] }); }
  if (s.id === 'purba' && f < BOOM) for (let i = 0; i < 7; i++) { const u = (t * .16 + i / 7) % 1; o.push(puff([CRATER[0] + u * u * 26 + Math.sin(i * 4) * 3, CRATER[1] + 4 + u * 52, CRATER[2]], 7 + u * 17, .8 * (1 - u) * clamp(u * 6), 4 + i % 4, [.95, .82, .70], [.36, .30, .30], i + u)); }
  if (['raksasa', 'bom'].includes(s.id)) for (let i = 0; i < 26; i++) { const u = (t * .22 + h(i, 1)) % 1; o.push({ k: 2, p: [(h(i, 2) - .5) * 9, LEDGE + .2 + u * 6, -3 + h(i, 3) * 6 + Math.sin(t + i) * .3], s: .05 + h(i, 4) * .05, a: 1 - u, lc: [3.2, 1.1, .2] }); }
  if (s.id === 'runtuh') { const el = (f - W('runtuh') + 6) / 30; if (el > 0) for (let i = 0; i < 42; i++) { const an = i / 42 * 6.283 + h(i, 1), u = clamp(el / 3.4 - h(i, 2) * .25), r = 118 + 22 * h(i, 3); if (u > 0 && u < 1) o.push(puff([Math.cos(an) * r * 1.3, 6 + 34 * u + 26 * (1 - el / 4) * h(i, 4), CRATER[2] + Math.sin(an) * r * .92], 15 + 30 * M.easeOut(u), .92 * (1 - u) ** .8 * clamp(u * 8), 4 + i % 4, dust[0], dust[1], i + u * .6)); } }
  if (s.id === 'dingin') { for (let i = 0; i < 4; i++) o.push({ k: 1, p: [Math.sin(i * 2.4) * .13, .12 + .48, .55 + Math.cos(i * 2.4) * .08], s: .52 + .08 * Math.sin(t * 9 + i * 2), a: .95, ph: i * 1.7, asp: .62 }); o.push({ k: 2, p: [0, .55, .6], s: 1.7, a: .32, lc: [2.2, .7, .12] }); for (let i = 0; i < 8; i++) { const u = (t * .5 + i / 8) % 1; o.push({ k: 2, p: [Math.sin(i * 7 + u * 3) * .3, .6 + u * 2.2, .5], s: .035, a: 1 - u, lc: [4, 1.4, .3] }); } }
  if (s.id === 'susut' || s.id === 'punah') { const u = ramp(f, W('menyusut') - 14, W('orang')); for (let i = 0; i < 20; i++) o.push(puff([(h(i, 1) - .5) * 15 + Math.sin(t * .5 + i) * .8, .8 + h(i, 2) * 1.5, -3.2 - h(i, 3) * 9], 2.0 + h(i, 4) * 1.8, .16 + .30 * u, 4 + i % 4, [.52, .54, .60], [.34, .35, .40], i + t * .05)); }
  if (s.id === 'peta') { const T = [2.65, 3.5, -.50]; for (let i = 0; i < 20; i++) { const u = (t * .22 + i / 20) % 1, w = clamp((u - .3) / .7); o.push(puff([T[0] - w * 1.5 + Math.sin(i * 5) * .05, T[1] + Math.min(1, u * 3) * .62 + w * .12 + Math.sin(i * 3) * .06, T[2] + .05], .06 + Math.min(1, u * 3) * .12 + w * .14, .9 * (1 - w) ** .8, 4 + i % 4, [.80, .74, .70], [.24, .20, .19], i + u)); } o.push({ k: 2, p: [T[0], T[1], T[2] + .08], s: .26, a: .9, lc: [2.6, .7, .1] }); }
  if (s.id === 'galian') for (let i = 0; i < 5; i++) { const u = (t * .8 + i / 5) % 1; o.push(puff([1.34 + u * .3 * Math.sin(i * 3), 1.35 - u * .8, -1.95 + u * .3], .05 + u * .16, .5 * (1 - u), 4 + i % 4, [1.5, 1.45, 1.35], [.8, .78, .74], i)); }
  if (s.id === 'belum') { const e = clamp((f - W('belum')) / 20); for (let i = 0; i < 9; i++) { const u = (t * .3 + i / 9) % 1; o.push(puff([24 + Math.sin(i * 3) * 6 + u * 8, 1 + u * 26, -150 + Math.cos(i * 5) * 5], 3 + u * 10, .7 * e * (1 - u) * clamp(u * 6), 4 + i % 4, [1.5, 1.3, 1.15], [.7, .62, .62], i + u)); } }
  if (s.id === 'magma') { for (let i = 0; i < 16; i++) { const u = (t * .25 + h(i, 1)) % 1; o.push({ k: 2, p: [-4 + h(i, 2) * 11, -33 + u * 7, .6 + h(i, 3) * 2.5], s: .06 + .05 * h(i, 4), a: 1 - u, lc: [4, 1.4, .3] }); } o.push({ k: 2, p: [-2, -33, 1], s: 13, a: .05, lc: [1.8, .45, .06] }); }
  return o;
};
/** partikel dekat kamera: daun melayang (siang) seperti standar, abu/salju saat gelap */
export const flakesAt = (f) => { const s = shotAt(f); if (['turun', 'magma'].includes(s.id)) return null; const day = ['siang', 'galian', 'sore', 'fajar'].includes(s.light) && !(s.id === 'terisi' && f < s.a + 25); if (s.id === 'purba' && f < BOOM + 10) return { n: 14, leaf: 1 }; return day ? { n: 14, leaf: 1 } : { n: { dingin: 170, susut: 120, punah: 90, raksasa: 90, bom: 120, purba: 60, runtuh: 80, peta: 30 }[s.id] || 60, leaf: 0 }; };

// ---------------------------------------------------------------- subtitle: 3 kata, kata aktif kuning
const CH = (() => { const o = []; let c = []; WORDS.forEach((w, i) => { c.push(w); const end = /[.,]$/.test(w[0]), len = c.reduce((n, x) => n + x[0].length + 1, 0), nx = WORDS[i + 1]; const left = nx && (() => { let k = 0; for (let j = i + 1; j < WORDS.length; j++) { k++; if (/[.,]$/.test(WORDS[j][0])) break; } return k; })(); if (end || (c.length >= 3 && left !== 1) || c.length >= 4 || len + (nx ? nx[0].length : 0) > 25) { o.push(c); c = []; } }); if (c.length) o.push(c); return o; })();
export const CHUNKS = CH;
export const subAt = (f) => { for (let i = 0; i < CH.length; i++) { const c = CH[i], a = c[0][1] - 1, e = c[c.length - 1][2], nx = CH[i + 1] ? CH[i + 1][0][1] - 1 : 1e9; if (f >= a && f < Math.min(nx, e + 12)) { let k = 0; c.forEach((w, j) => { if (f >= w[1] - 1) k = j; }); return { words: c.map((w) => w[0]), on: k, id: i }; } } return null; };
export const SUB = { size: 64, y: .782, wm: '@aeydmotion', wmY: .8155 };
