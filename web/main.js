// Penyusun frame: bayangan -> pantulan danau -> dunia + tokoh -> letusan -> efek -> AO, DOF, bloom, warna -> subtitle.
import { GL, V, mul4, persp, ortho, lookAt, inv4, MAT } from './lib/gl.js';
import * as X from './shaders.js'; import * as S from './story.js'; import { paintMap, paintSign, noiseData, billow3 } from './paint.js';
import { buildWorld, bombGeo } from './world.js'; import { stickmanFront, CW, CH, SOLE, U } from './stickman.js';

const q = new URLSearchParams(location.search), SC = +(q.get('s') || 1), Wd = Math.round(1080 * SC / 4) * 4, Hd = Math.round(1920 * SC / 4) * 4;
const out = document.getElementById('c'); out.width = Wd; out.height = Hd; const ctx = out.getContext('2d');
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
await document.fonts.load('64px Anton');
const cv = mk(Wd, Hd), G = new GL(cv), gl = G.gl;
const P = { main: G.prog(X.VS, X.FS), shad: G.prog(X.VS, X.FS_SH), gr: G.prog(X.VS_GR, X.FS_GR), wa: G.prog(X.VS, X.FS_WA), sky: G.prog(X.VS_F, X.FS_SKY), card: G.prog(X.VS_CARD, X.FS_CARD), csh: G.prog(X.VS_CARD, X.FS_CSH), sp: G.prog(X.VS_SP, X.FS_SP), pl: G.prog(X.VS_F, X.FS_PL), plc: G.prog(X.VS_F, X.FS_PLC), bl: G.prog(X.VS_F, X.FS_BL), ao: G.prog(X.VS_F, X.FS_AO), dof: G.prog(X.VS_F, X.FS_DOF), post: G.prog(X.VS_F, X.FS_POST), bake: G.prog(X.VS_F, X.FS_BAKE) };
const uN = G.tex(512, 512, { ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE, data: noiseData(), rep: true, mip: true });
const uN3 = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, uN3); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, 48, 48, 48, 0, gl.RED, gl.UNSIGNED_BYTE, billow3()); G.par(gl.TEXTURE_3D, true, true, false);
const map = paintMap(mk); const uMap = G.canvasTex(map), uSign = G.canvasTex(paintSign(mk));
const world = buildWorld(G, null, map), bombM = G.mesh(bombGeo(), new Float32Array(8));
const quad = G.mesh({ v: new Float32Array([0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 0]), i: new Uint32Array([0, 1, 2, 0, 2, 3]) });
// atlas awan dan asap
const uAt = G.tex(2048, 1024, { ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE }); { G.fbo([uAt]); gl.viewport(0, 0, 2048, 1024); gl.disable(gl.DEPTH_TEST); G.use(P.bake, { uN, uN3 }); G.full(); gl.bindTexture(gl.TEXTURE_2D, uAt); G.par(gl.TEXTURE_2D, true, false, true); }
// target render
const ms = G.msaa(Wd, Hd, 4), col = G.hdr(Wd, Hd), dep = G.depth(Wd, Hd), fR = G.fbo([col], dep), fC = G.fbo([col]), shT = G.depth(2048, 2048, true), fS = G.fbo([], shT);
const hw = Wd >> 1, hh = Hd >> 1, qw = Wd >> 2, qh = Hd >> 2, rf = G.hdr(hw, hh), fRf = G.fbo([rf], G.depth(hw, hh)), pl = G.hdr(hw, hh), plD = G.hdr(hw, hh), fPl = G.fbo([pl, plD]), ao = G.tex(hw, hh, { ifmt: gl.RGBA8, fmt: gl.RGBA, type: gl.UNSIGNED_BYTE }), fAo = G.fbo([ao]), df = G.hdr(hw, hh), fDf = G.fbo([df]), b1 = G.hdr(qw, qh), b2 = G.hdr(qw, qh), fB1 = G.fbo([b1]), fB2 = G.fbo([b2]);
const ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), at = (p) => { const m = ID.slice(); m[12] = p[0]; m[13] = p[1]; m[14] = p[2]; return m; };
// kartu tokoh
const cards = []; const card = (i, a) => { const c = cards[i] || (cards[i] = { c: mk(2, 2), key: '', t: null }); const res = Math.max(.4, a.res * Math.max(.5, SC)), w = Math.round(CW * res), h = Math.round(CH * res), key = JSON.stringify([a.o, res], (k, v) => typeof v === 'number' ? Math.round(v * 100) / 100 : v); if (key !== c.key) { c.key = key; c.c.width = w; c.c.height = h; const g = c.c.getContext('2d'); g.setTransform(res, 0, 0, res, 0, 0); stickmanFront(g, a.o); c.t = G.canvasTex(c.c, c.t); } return c; };
const CLOUDS = [[-300, 118, -780, 190, 0], [40, 175, -900, 230, 1], [330, 125, -800, 200, 2], [-90, 80, -950, 170, 3], [210, 70, -960, 150, 0], [-420, 60, -900, 180, 2], [500, 210, -700, 210, 3], [-560, 200, -600, 210, 1], [620, 90, -300, 190, 0], [-650, 95, -250, 200, 2], [-240, 270, -650, 200, 3], [260, 290, -620, 210, 1]];

window.renderFrame = (f) => {
  const w = S.worldAt(f), L = S.lightAt(f), cam = S.camAt(f), D = S.dofAt(f), A = S.actorsAt(f), set = world[w.set], t = f / 30, N = .12, F = 1700;
  const az = L.az * Math.PI / 180, el = L.el * Math.PI / 180, sun = [Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)];
  const PM = persp(cam.fov, Wd / Hd, N, F), VM = lookAt(cam.pos, cam.look, cam.roll || 0), VP = mul4(PM, VM), IVP = inv4(VP), fwd = V.mul(VM.back, -1);
  // bayangan dipusatkan pada tokoh utama; layar udara memakai area lebar
  const hero = A.find((a) => a.kind === 'narator'), wide = ['perahu', 'samosir', 'turun', 'terisi', 'runtuh'].includes(S.shotAt(f).id), ce = S.shotAt(f).id === 'samosir' ? [10, 0, CZ0] : S.shotAt(f).id === 'perahu' ? [6, 0, -200] : hero ? [hero.p[0], hero.p[1] + 1, hero.p[2] - (wide ? 0 : 3)] : [0, 0, 0], ex = { samosir: 150, perahu: 95, turun: 26 }[S.shotAt(f).id] || 13;
  const SV = lookAt(V.add(ce, V.mul(sun, 260)), ce), SM = mul4(ortho(ex, ex, 60, 460), SV);
  const pr = [2 * N * F / (F - N), (F + N) / (F - N), .5, 1 / Math.tan(cam.fov * Math.PI / 360)], com = { uN, uN3, uT: t, uSun: sun, uSunC: L.sun, uAmbU: L.up, uAmbD: L.dn, uFog: L.fog, uFogD: L.fd, uEye: cam.pos, uSh: shT, uSM: SM, uGlowP: w.glow ? w.glow.p : [0, -999, 0], uGlowC: w.glow ? w.glow.c : [0, 0, 0], uGlowK: w.glow ? w.glow.k : 1 };
  const list = set.list(w), gr = set.grass(w), wat = set.water && set.water(w), feet = new Float32Array(32); A.slice(0, 8).forEach((a, i) => feet.set([a.p[0], a.p[2], .85 * a.s, 0], i * 4)); for (let i = A.length; i < 8; i++) feet.set([999, 999, 1, 0], i * 4);
  const bombs = S.bombsAt(f); if (bombs.length) G.updI(bombM, new Float32Array(bombs.flatMap((b) => [...b.p, b.r, b.rot, 0, 1, 0])));
  // kartu tokoh menghadap kamera pada sumbu tegak
  const cd = A.map((a, i) => { const c = card(i, a), dx = cam.pos[0] - a.p[0], dz = cam.pos[2] - a.p[2], y = Math.atan2(dx, dz) * .85; return { a, c, u: { uO: a.p, uX: [Math.cos(y), 0, -Math.sin(y)], uQ: [CW * U * a.s, CH * U * a.s, (CH - SOLE) * U * a.s, 0], uTex: c.t, uA: a.a } }; });
  const geo = (pg, vals, vp) => { G.use(pg, { ...vals, uVP: vp }); for (const [m, p] of list) { G.set(pg, { uMo: p ? at(p) : ID }); G.draw(m); } if (bombs.length) { G.set(pg, { uMo: ID }); G.draw(bombM); } };
  gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fS); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT); geo(P.shad, { uT: t }, SM);
  { const sx = V.norm([sun[2], 0, -sun[0]]); G.use(P.csh, { uVP: SM }); for (const c of cd) if (c.a.a > .5) { G.set(P.csh, { ...c.u, uX: sx }); G.draw(quad); } }
  const mv = { ...com, uAsh: w.ash, uSnow: w.snow, uLava: w.lava, uHot: w.hot, uLush: w.lush, uWet: w.set === 'toba' && w.k > .5 ? 1 : w.set === 'cut' ? .6 : 0, uFront: w.front, uClip: -999, uMap, uSign };
  const bolt = S.boltAt(f), sky = { uN, uN3, uZen: L.zen, uHor: L.hor, uSun: sun, uSunC: L.sun, uDisc: L.disc || 0, uCeil: L.ceil || 0, uCeA: L.ca || [0, 0, 0], uCeB: L.cb || [0, 0, 0], uT: t, uFlash: bolt };
  const spr = (x, vp, r, u, useD) => { G.set(P.sp, { uSp: [x.k, x.sel || 0, x.a, x.ph || 0], uLc: x.lc || [1, 1, 1], uSc: x.sc || [0, 0, 0] }); gl.bindVertexArray(quad.vao); gl.vertexAttrib4f(4, x.p[0], x.p[1], x.p[2], x.s); gl.vertexAttrib4f(5, x.rot || 0, x.asp || 1, 1, 0); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_INT, 0); };
  const clouds = (vp, r, u, eye, res) => { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); G.use(P.sp, { uN, uAt, uVP: vp, uRt: r, uUp: u, uUseD: 0, uEye: eye, uFog: L.hor, uFogD: .0006, uT: t, uRes: res, uPr: pr }); const d = L.ceil ? 1 - L.ceil : 1; if (d > .2) for (const [x, y, z, s, k] of CLOUDS) spr({ k: 0, sel: k, p: [x + cam.pos[0] * .6 + t * 2.4, y + cam.pos[1] * .5, z + cam.pos[2] * .3], s: s * .62, asp: 1.35, a: d, lc: L.cl, sc: L.cs }); gl.disable(gl.BLEND); gl.depthMask(true); };
  // pantulan danau
  if (wat && cam.pos[1] > wat.y) { const mr = ID.slice(); mr[5] = -1; mr[13] = 2 * wat.y; const RV = mul4(VP, mr), e2 = [cam.pos[0], 2 * wat.y - cam.pos[1], cam.pos[2]]; gl.bindFramebuffer(gl.FRAMEBUFFER, fRf); gl.viewport(0, 0, hw, hh); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT); gl.depthMask(false); G.use(P.sky, { ...sky, uIVP: inv4(RV), uEye: e2 }); G.full(); gl.depthMask(true); const rt = VM.right, up = [-VM.up[0], VM.up[1], -VM.up[2]]; clouds(RV, rt, [0, 1, 0], e2, [hw, hh]); geo(P.main, { ...mv, uClip: wat.y - .02, uEye: e2 }, RV); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, ms); gl.viewport(0, 0, Wd, Hd); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT); gl.depthMask(false); G.use(P.sky, { ...sky, uIVP: IVP, uEye: cam.pos }); G.full(); gl.depthMask(true); clouds(VP, VM.right, VM.up, cam.pos, [Wd, Hd]);
  geo(P.main, mv, VP); G.use(P.gr, { ...com, uVP: VP, uFeet: feet, uCamP: cam.pos, uAsh: w.ash, uSnow: w.snow, uDry: w.dry }); gr.forEach((m) => G.draw(m));
  if (wat) { G.use(P.wa, { ...com, uVP: VP, uMo: ID, uRefl: rf, uRes: [Wd, Hd], uCalm: .16, uDeep: w.ash > .1 ? [.05, .09, .10] : [.010, .085, .135], uShal: w.ash > .1 ? [.18, .22, .20] : [.05, .33, .33], uSkyR: L.hor }); G.draw(wat.m); }
  gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); G.use(P.card, { ...com, uVP: VP, uTint: L.card, uRim: L.rim || [0, 0, 0] }); for (const c of cd) { G.set(P.card, { ...c.u, uRimD: w.fire ? [Math.sign(0 - c.a.p[0]) * .6 || .3, .8] : [0, -1] }); G.draw(quad); } gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fR); gl.blitFramebuffer(0, 0, Wd, Hd, 0, 0, Wd, Hd, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.blitFramebuffer(0, 0, Wd, Hd, 0, 0, Wd, Hd, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
  gl.disable(gl.DEPTH_TEST);
  // AO sebelum asap
  gl.bindFramebuffer(gl.FRAMEBUFFER, fAo); gl.viewport(0, 0, hw, hh); G.use(P.ao, { uDep: dep, uPr: pr, uRes: [hw, hh] }); G.full();
  if (w.plume) { const p = w.plume; gl.bindFramebuffer(gl.FRAMEBUFFER, fPl); G.use(P.pl, { ...com, uIVP: IVP, uFwd: fwd, uDep: dep, uPr: pr, uV: [0, 122, CZ0], uP: [p.H, p.R, p.cap, p.surge], uHeat: p.heat, uT: p.t, uFlash: bolt }); G.full(); gl.bindFramebuffer(gl.FRAMEBUFFER, fC); gl.viewport(0, 0, Wd, Hd); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); G.use(P.plc, { uTex: pl, uD: plD, uDep: dep, uPr: pr }); G.full(); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, fC); gl.viewport(0, 0, Wd, Hd); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  { const fx = S.fxAt(f), dz = (p) => V.dot(V.sub(p, cam.pos), fwd); G.use(P.sp, { uN, uAt, uDep: dep, uVP: VP, uRt: VM.right, uUp: VM.up, uUseD: 1, uEye: cam.pos, uFog: L.fog, uFogD: L.fd, uT: t, uRes: [Wd, Hd], uPr: pr });
    for (const x of fx.map((x) => [dz(x.p), x]).filter((x) => x[0] > .4).sort((a, b) => b[0] - a[0])) { G.set(P.sp, { uPr: [pr[0], pr[1], Math.min(6, Math.max(.05, x[1].s * .5)), 0] }); spr(x[1]); }
    const fl = S.flakesAt(f); if (fl) { G.set(P.sp, { uPr: [pr[0], pr[1], .05, 0] }); const h = (i, k) => { const v = Math.sin(i * 91.7 + k * 47.3) * 43758.5; return v - Math.floor(v); }, wr = (v, n) => ((v % n) + n) % n; for (let i = 0; i < fl.n; i++) { const bx = 9, vy = fl.leaf ? .55 : .8 + h(i, 5) * .5, z = 2.2 + h(i, 3) * 9, px = wr(h(i, 1) * bx + t * (fl.leaf ? .8 : .35) + Math.sin(t * 1.3 + i) * .3, bx) - bx / 2, py = wr(h(i, 2) * bx - t * vy, bx) - bx / 2; const p = V.add(cam.pos, V.add(V.mul(VM.right, px), V.add(V.mul(VM.up, py), V.mul(fwd, z)))); const c = fl.leaf ? [[.22, .5, .05], [.7, .32, .04], [.62, .5, .06]][i % 3] : L.up.map((v) => v * 1.25 + .06); spr({ k: fl.leaf ? 3 : 4, p, s: fl.leaf ? .045 + h(i, 4) * .025 : .012 + h(i, 4) * .018, a: fl.leaf ? 1 : .8, rot: t * (1 + h(i, 6) * 2) + i, asp: fl.leaf ? .35 + .65 * Math.abs(Math.sin(t * 2 + i)) : 1, lc: c }); } } }
  gl.disable(gl.BLEND);
  const ci = D.ci * SC; if (ci > .4) { gl.bindFramebuffer(gl.FRAMEBUFFER, fDf); gl.viewport(0, 0, hw, hh); G.use(P.dof, { uTex: col, uDep: dep, uPr: pr, uRes: [hw, hh], uFoc: D.focus, uCi: ci }); G.full(); }
  gl.viewport(0, 0, qw, qh); gl.bindFramebuffer(gl.FRAMEBUFFER, fB1); G.use(P.bl, { uTex: col, uD: [1.5 / qw, 0], uTh: 1.35 }); G.full(); gl.bindFramebuffer(gl.FRAMEBUFFER, fB2); G.use(P.bl, { uTex: b1, uD: [0, 1.5 / qh], uTh: 0 }); G.full(); gl.bindFramebuffer(gl.FRAMEBUFFER, fB1); G.use(P.bl, { uTex: b2, uD: [3.5 / qw, 0], uTh: 0 }); G.full(); gl.bindFramebuffer(gl.FRAMEBUFFER, fB2); G.use(P.bl, { uTex: b1, uD: [0, 3.5 / qh], uTh: 0 }); G.full();
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, Wd, Hd); G.use(P.post, { uTex: col, uBl: b2, uAO: ao, uDof: df, uDep: dep, uPr: pr, uRes: [Wd, Hd], uExp: L.exp, uSat: L.sat, uVig: L.vig, uFl: S.flashAt(f), uCi: ci, uFoc: D.focus, uBloom: L.bloom * 2.2, uCon: L.con, uGain: [1, 1, 1] }); G.full();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(cv, 0, 0); if (q.get('sub') !== '0') subtitle(f);
};
const CZ0 = -235;
function subtitle(f) { // Anton 64, putih, kata berjalan kuning; watermark menempel tepat di bawah barisnya
  const s = S.subAt(f), B = S.SUB; ctx.setTransform(SC, 0, 0, SC, 0, 0); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (s) { ctx.font = `${B.size}px Anton`; const sp = ctx.measureText(' ').width, ws = s.words.map((x) => ctx.measureText(x).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1); let x = 540 - tw / 2; const y = 1920 * B.y; const pos = ws.map((v) => { const o = x; x += v + sp; return o; });
    ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 10 * SC; ctx.shadowOffsetY = 5 * SC; ctx.lineWidth = 13; ctx.strokeStyle = '#0c0a0a'; s.words.forEach((k, i) => ctx.strokeText(k, pos[i], y)); ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; s.words.forEach((k, i) => { ctx.fillStyle = i === s.on ? '#ffe600' : '#ffffff'; ctx.fillText(k, pos[i], y); }); }
  ctx.globalAlpha = .46; ctx.font = '25px Anton'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.strokeText(B.wm, 540, 1920 * B.wmY); ctx.fillStyle = '#fff'; ctx.fillText(B.wm, 540, 1920 * B.wmY); ctx.globalAlpha = 1;
}
window.ready = true;
