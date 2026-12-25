// Pemeriksaan tanpa render: subtitle vs wajah/torso, pijakan kaki, telapak meluncur, kamera menembus tanah, batas layar.
import * as S from './web/story.js'; import { ground } from './web/terrain.js'; import { CX, SOLE, U, HEAD } from './web/stickman.js';
import { lookAt, persp, mul4 } from './web/lib/gl.js';
const err = {}, add = (k, f, m) => { (err[k + ' | ' + S.shotAt(f).id + ' | ' + m] ||= []).push(f); }; let prev = null, tested = 0;
for (let f = 0; f < S.TOTAL; f++) {
  const s = S.shotAt(f), c = S.camAt(f), w = S.worldAt(f), VP = mul4(persp(c.fov, 1080 / 1920, .12, 1700), lookAt(c.pos, c.look, c.roll || 0)), A = S.actorsAt(f);
  const pj = (p) => { const q = [0, 1, 2, 3].map((r) => VP[r] * p[0] + VP[4 + r] * p[1] + VP[8 + r] * p[2] + VP[12 + r]); return [(q[0] / q[3] * .5 + .5) * 1080, (.5 - q[1] / q[3] * .5) * 1920, q[3]]; };
  const gy = s.set === 'cut' && c.pos[2] > 0 ? -99 : ground(s.set, c.pos[0], c.pos[2], w.k); if (c.pos[1] < gy + .25) add('KAMERA', f, 'di bawah tanah');
  const sub = S.subAt(f), sy = 1920 * S.SUB.y, bw = sub ? sub.words.join(' ').length * 26 / 2 + 8 : 0, box = [540 - bw, sy - 36, 540 + bw, sy + 36];
  if (!A.some((a) => a.kind === 'narator')) add('NARATOR', f, 'tidak ada di layar');
  for (const a of A) { tested++; const dx = c.pos[0] - a.p[0], dz = c.pos[2] - a.p[2], y = Math.atan2(dx, dz) * .85, at = (x, yy) => pj([a.p[0] + Math.cos(y) * x * U * a.s, a.p[1] + (SOLE - yy) * U * a.s, a.p[2] - Math.sin(y) * x * U * a.s]);
    const hd = at(0, HEAD.y), hr = Math.abs(at(165, HEAD.y)[0] - hd[0]), hm = at(0, 706 + a.o.P.sq), tp = at(0, 400), tw = Math.abs(at(82, 600)[0] - at(0, 600)[0]);
    if (sub && a.a > .5 && hr > 14) { const o = (b) => b[0] < box[2] && b[2] > box[0] && b[1] < box[3] - 4 && b[3] > box[1] + 4; if (o([hd[0] - hr, hd[1] - hr, hd[0] + hr, hd[1] + hr])) add('SUBTITLE', f, 'menimpa wajah ' + a.kind); else if (o([tp[0] - tw, tp[1], tp[0] + tw, hm[1]])) add('SUBTITLE', f, 'menimpa torso ' + a.kind + ' '); }
    if (a.kind === 'narator' && (hd[0] - hr < -4 || hd[0] + hr > 1084 || hd[1] - hr < 0)) add('BINGKAI', f, 'kepala narator terpotong');
    if (['toba', 'plains', 'dig', 'map'].includes(s.set) && !w.boat && Math.abs(a.p[1] - ground(s.set, a.p[0], a.p[2], w.pave ? 1 : 0)) > .08) add('PIJAKAN', f, a.kind + ' tidak di tanah');
    if (a.o.dir && prev && prev.id === s.id) { const wf = a.o.feet.map((q) => [a.p[0] + q[0] * U, q[1]]); prev.wf?.forEach((q, i) => { if (q[1] < .01 && wf[i][1] < .01 && Math.abs(q[0] - wf[i][0]) > .004) add('MELUNCUR', f, 'kaki ' + a.kind + ' ' + Math.abs(q[0] - wf[i][0]).toFixed(3)); }); prev = { id: s.id, wf }; } else if (a.kind === 'narator') prev = { id: s.id, wf: a.o.feet.map((q) => [a.p[0] + q[0] * U, q[1]]) }; }
}
for (const k in err) console.log('!', k, `${err[k].length} frame (${err[k][0]}-${err[k].at(-1)})`); console.log(`${S.TOTAL} frame, ${tested} posisi tokoh diperiksa, ${Object.keys(err).length} temuan`); process.exit(Object.keys(err).length ? 1 : 0);
