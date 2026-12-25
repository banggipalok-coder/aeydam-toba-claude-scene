// Karakter 2D stickman sesuai lembar standar Borobudur. Digambar di kanvas transparan 800x1040, telapak kaki di y=965.
// Tidak menyentuh DOM: story.js dan check.mjs juga memakai POSES / EXPR dari sini.
export const CW = 800, CH = 1040, CX = 400, SOLE = 965, U = 0.00225; // U = meter per satuan
export const HEAD = { y: 246, r: 158 }, HEM = 690, TOP = 70;
const INK = '#151012', WHITE = '#fffefb';

// ekspresi: semua angka, jadi bisa dilebur mulus
// ey bukaan mata, es ukuran mata (0 normal, 1 melotot), ba sudut alis, bh tinggi alis, mw/mo lebar/bukaan mulut, mc lengkung, mr bulat
export const EXPR = {
  senyum: { ey: 1, es: 0, ba: -4, bh: 0, mw: 34, mo: .10, mc: 14, mr: 0 }, ceria: { ey: 1, es: .1, ba: -6, bh: -8, mw: 38, mo: .62, mc: 12, mr: 0 },
  kaget: { ey: 1, es: 1, ba: -12, bh: -22, mw: 27, mo: 1.25, mc: 0, mr: 1 }, serius: { ey: .72, es: 0, ba: 15, bh: 8, mw: 26, mo: 0, mc: -2, mr: 0 },
  sedih: { ey: .8, es: 0, ba: -20, bh: 0, mw: 26, mo: 0, mc: -13, mr: 0 }, takut: { ey: 1, es: .62, ba: -22, bh: -10, mw: 38, mo: .22, mc: -9, mr: 0 },
  kagum: { ey: 1, es: .45, ba: -10, bh: -18, mw: 22, mo: .7, mc: 4, mr: .8 }, tekad: { ey: .85, es: 0, ba: 12, bh: 3, mw: 32, mo: .08, mc: 9, mr: 0 },
  tidur: { ey: 0, es: 0, ba: -8, bh: 4, mw: 20, mo: 0, mc: 6, mr: 0 },
};
// pose: posisi tangan relatif pusat badan (x) dan kanvas (y); hl/hr bentuk tangan; ln condong, ht miring kepala, sq jongkok
export const POSES = {
  diam: { l: [-104, 592], r: [104, 592], hl: 'rileks', hr: 'rileks' }, pinggang: { l: [-74, 628], r: [74, 628], hl: 'kepal', hr: 'kepal', out: 1 },
  tunjukR: { l: [-76, 626], r: [222, 372], hl: 'kepal', hr: 'tunjuk', ln: 2, ht: 3 }, tunjukL: { l: [-222, 372], r: [76, 626], hl: 'tunjuk', hr: 'kepal', ln: -2, ht: -3 },
  tunjukAtasR: { l: [-78, 622], r: [196, 302], hl: 'kepal', hr: 'tunjuk', ln: -2, ht: 6 }, tunjukAtasL: { l: [-196, 302], r: [78, 622], hl: 'tunjuk', hr: 'kepal', ln: 2, ht: -6 },
  tunjukBawah: { l: [-80, 624], r: [178, 566], hl: 'kepal', hr: 'tunjuk', ln: 3, ht: 5 }, tunjukBawahL: { l: [-178, 566], r: [80, 624], hl: 'tunjuk', hr: 'kepal', ln: -3, ht: -5 },
  buka: { l: [-188, 500], r: [188, 500], hl: 'buka', hr: 'buka' }, sambutR: { l: [-80, 622], r: [206, 452], hl: 'kepal', hr: 'buka', ln: 1, ht: 3 },
  pipi: { l: [-126, 338], r: [126, 338], hl: 'buka', hr: 'buka', depan: 1, sq: 8 }, angkat: { l: [-190, 318], r: [190, 318], hl: 'buka', hr: 'buka' },
  tangkis: { l: [-168, 262], r: [176, 300], hl: 'buka', hr: 'buka', ln: -5, ht: -4, sq: 26 }, gigil: { l: [44, 520], r: [-46, 548], hl: 'kepal', hr: 'kepal', depan: 1, sq: 16 },
  pikir: { l: [-20, 590], r: [84, 414], hl: 'kepal', hr: 'tunjuk', depan: 1, ht: -5 }, lambai: { l: [-78, 624], r: [186, 312], hl: 'kepal', hr: 'buka', ht: 4 }, lambaiL: { l: [-186, 312], r: [78, 624], hl: 'buka', hr: 'kepal', ht: -4 },
  pegang: { l: [-52, 566], r: [118, 520], hl: 'kepal', hr: 'kepal', depan: 1 }, dayung: { l: [40, 470], r: [124, 590], hl: 'kepal', hr: 'kepal', depan: 1 },
  limbung: { l: [-212, 400], r: [204, 480], hl: 'buka', hr: 'buka', ln: -7, ht: -6, sq: 14 }, hangat: { l: [-96, 500], r: [150, 512], hl: 'buka', hr: 'buka', ln: 3, sq: 12 },
};

const L = (g, p, w, c = INK) => { g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.lineCap = g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
const F = (g, fn, fill, w = 9, st = INK) => { g.beginPath(); fn(g); g.fillStyle = fill; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = st; g.lineJoin = 'round'; g.stroke(); } };
const ik = (a, b, l1, l2, s) => { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; const m = (l1 + l2) * .998; if (d > m) { dx *= m / d; dy *= m / d; d = m; } const k = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))), an = Math.atan2(dy, dx) + s * Math.acos(k); return [[a[0] + Math.cos(an) * l1, a[1] + Math.sin(an) * l1], [a[0] + dx, a[1] + dy]]; };

function hand(g, x, y, a, shape, sx) { // sarung tangan putih berjari
  g.save(); g.translate(x, y); g.rotate(a); g.scale(sx, 1);
  const finger = (r, len, w = 13) => { g.save(); g.rotate(r); F(g, (c) => c.roundRect(-w / 2, -len, w, len, w / 2), WHITE, 5.5); g.restore(); };
  if (shape === 'buka') { finger(-.62, 38); finger(-.18, 45); finger(.26, 43); finger(1.15, 32); }
  else if (shape === 'tunjuk') { finger(0, 50, 14); }
  F(g, (c) => c.ellipse(0, 0, 20, 21, 0, 0, 7), WHITE, 6.5);
  if (shape === 'tunjuk') { F(g, (c) => c.roundRect(-19, -6, 24, 13, 6), WHITE, 4.5); F(g, (c) => c.roundRect(-18, 5, 22, 12, 6), WHITE, 4.5); }
  g.restore();
}

const K = { // kostum
  narator: { shirt: '#17948d', shade: '#0f706d', sleeve: '#17948d', trim: '#e6b34a', skirt: '#4a2a1a', shoe: '#8a5a36' },
  purba: { shirt: '#a56a36', shade: '#7c4a22', shoe: null, fur: 1, hair: '#3a2014' }, purbaW: { shirt: '#b98148', shade: '#8a5a2c', shoe: null, fur: 1, hair: '#241310', long: 1 },
  anak: { shirt: '#c08a50', shade: '#94652f', shoe: null, fur: 1, hair: '#4a2a18', kid: 1 },
  ilmuwan: { shirt: '#3f7a4a', shade: '#2c5a36', vest: '#c3a06a', skirt: '#6d5638', shoe: '#5a3a22', hat: 'jerami', hair: '#6b3f22' },
  nelayan: { shirt: '#3c6ea8', shade: '#2a4f80', skirt: '#7d2230', shoe: null, hat: 'caping', sash: 1, must: 1 },
};

function torso(g, k, c) {
  const sl = (s) => F(g, (q) => { q.moveTo(CX + s * 48, 398); q.lineTo(CX + s * 98, 424); q.lineTo(CX + s * 88, 470); q.lineTo(CX + s * 52, 462); q.closePath(); }, k.fur ? WHITE : k.shirt, 10);
  if (!k.fur) { for (const s of [-1, 1]) { sl(s); if (k.trim) L(g, [[CX + s * 97, 428], [CX + s * 88, 467]], 8, k.trim); } }
  if (k.skirt) { F(g, (q) => { q.moveTo(CX - 76, 640); q.lineTo(CX + 76, 640); q.lineTo(CX + 82, 706); q.quadraticCurveTo(CX, 722, CX - 82, 706); q.closePath(); }, k.skirt, 10);
    if (c === 'narator' || c === 'nelayan') { g.fillStyle = c === 'narator' ? '#d79a4a' : '#e0b04a'; for (let i = -3; i <= 3; i++) for (let j = 0; j < 2; j++) { g.save(); g.translate(CX + i * 22 + (j ? 11 : 0), 672 + j * 22); g.rotate(.785); if (Math.abs(i * 22 + (j ? 11 : 0)) < 72) g.fillRect(-4.5, -4.5, 9, 9); g.restore(); } } }
  const body = (q) => { q.moveTo(CX - 58, 396); q.lineTo(CX + 58, 396); q.lineTo(CX + 70, 520); q.lineTo(CX + 78, 654); q.quadraticCurveTo(CX, 666, CX - 78, 654); q.lineTo(CX - 70, 520); q.closePath(); };
  if (!k.fur) {
    F(g, body, k.shirt, 11); g.save(); g.beginPath(); body(g); g.clip(); g.fillStyle = k.shade; g.globalAlpha = .55; g.fillRect(CX + 40, 390, 60, 280); g.globalAlpha = 1;
    if (c === 'narator') { g.fillStyle = '#f0c05c'; g.fillRect(CX - 13, 390, 26, 236); L(g, [[CX - 13, 396], [CX - 13, 626]], 4, '#8a5a1c'); L(g, [[CX + 13, 396], [CX + 13, 626]], 4, '#8a5a1c'); for (let i = 0; i < 5; i++) F(g, (q) => q.arc(CX, 432 + i * 42, 6, 0, 7), '#fff3cf', 3); g.fillStyle = '#d8392f'; g.fillRect(CX - 90, 618, 180, 12); g.fillStyle = '#f7ead0'; g.fillRect(CX - 90, 630, 180, 8); g.fillStyle = '#d8392f'; g.fillRect(CX - 90, 638, 180, 30); }
    if (k.vest) { for (const s of [-1, 1]) F(g, (q) => { q.moveTo(CX + s * 90, 390); q.lineTo(CX + s * 22, 390); q.lineTo(CX + s * 30, 670); q.lineTo(CX + s * 95, 670); q.closePath(); }, k.vest, 6); for (const s of [-1, 1]) F(g, (q) => q.roundRect(CX + s * 54 - 17, 560, 34, 34, 5), '#a9854f', 5); L(g, [[CX, 400], [CX, 660]], 4, '#1c3a24'); }
    if (k.sash) { F(g, (q) => { q.moveTo(CX - 66, 392); q.lineTo(CX - 20, 392); q.lineTo(CX + 84, 610); q.lineTo(CX + 80, 660); q.lineTo(CX + 52, 660); q.closePath(); }, '#8e1f2c', 6); L(g, [[CX - 40, 400], [CX + 66, 640]], 6, '#f0d9a0'); }
    g.restore(); g.beginPath(); body(g); g.lineWidth = 11; g.strokeStyle = INK; g.stroke();
  } else { // baju kulit
    F(g, (q) => { q.moveTo(CX - 56, 396); q.lineTo(CX + 56, 396); q.lineTo(CX + 70, 560); q.lineTo(CX - 70, 560); q.closePath(); }, WHITE, 11);
    const hem = [[-88, 700], [-62, 682], [-44, 712], [-20, 688], [2, 716], [24, 690], [46, 712], [64, 684], [88, 700]];
    F(g, (q) => { q.moveTo(CX - 62, 396); q.lineTo(CX - 14, 392); q.quadraticCurveTo(CX + 14, 462, CX + 68, 486); q.lineTo(CX + 78, 610); hem.slice().reverse().forEach(([x, y]) => q.lineTo(CX + x, y)); q.lineTo(CX - 76, 600); q.closePath(); }, k.shirt, 11);
    g.fillStyle = k.shade; for (const [x, y, r] of [[-34, 470, 13], [8, 520, 15], [-40, 560, 12], [40, 575, 14], [-6, 640, 14], [52, 650, 10], [-52, 645, 9]]) { g.beginPath(); g.ellipse(CX + x, y, r, r * .72, .4, 0, 7); g.fill(); }
    L(g, [[CX - 74, 604], [CX, 616], [CX + 76, 606]], 10, '#4b2c16'); F(g, (q) => q.roundRect(CX - 8, 600, 16, 34, 7), '#efe6cf', 5);
  }
}

function face(g, e, fx, fy, pup) {
  const x0 = CX + fx, y0 = HEAD.y + 8 + fy;
  for (const s of [-1, 1]) {
    const x = x0 + s * 58, w = 27 + e.es * 12, h = (34 + e.es * 17) * Math.max(.06, e.ey);
    if (e.ey < .12) { g.beginPath(); g.arc(x, y0 - 10, 26, .35, 2.8); g.lineWidth = 7; g.strokeStyle = INK; g.lineCap = 'round'; g.stroke(); }
    else {
      g.save(); g.beginPath(); g.ellipse(x, y0, w, h, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 5 + e.es * 2.5; g.strokeStyle = INK; g.stroke(); g.clip();
      const pr = 17 - e.es * 6.5, px = x + pup[0] * (w - pr) * .75, py = y0 + pup[1] * (h - pr) * .6; g.fillStyle = '#0b0809'; g.beginPath(); g.ellipse(px, py, pr, pr * 1.35, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(px - pr * .35, py - pr * .5, pr * .36, 0, 7); g.arc(px + pr * .35, py + pr * .5, pr * .2, 0, 7); g.fill(); g.restore();
      if (e.ey < .9 && e.es < .5) L(g, [[x - w, y0 - h * .55], [x, y0 - h], [x + w, y0 - h * .55]], 8);
    }
    const a = e.ba * Math.PI / 180 * s, by = y0 - 56 - e.es * 14 + e.bh; g.save(); g.translate(x, by); g.rotate(a); g.beginPath(); g.moveTo(-27, 5); g.quadraticCurveTo(0, -9, 27, 5); g.lineWidth = 10; g.lineCap = 'round'; g.strokeStyle = INK; g.stroke(); g.restore();
  }
  const mx = x0, my = y0 + 78, w = e.mw, o = e.mo * 34;
  if (o < 3) { g.beginPath(); g.moveTo(mx - w, my - e.mc * .5); g.quadraticCurveTo(mx, my + e.mc * 1.3, mx + w, my - e.mc * .5); g.lineWidth = 8; g.lineCap = 'round'; g.strokeStyle = INK; g.stroke(); return; }
  const mp = (q) => { const r = e.mr, up = my - o * (.12 + .88 * r) - e.mc * .5 * (1 - r), c = my - e.mc * .5; q.moveTo(mx - w, c); q.bezierCurveTo(mx - w, up - o * .2 * r, mx - w * .55, up + e.mc * .35, mx, up + e.mc * .35); q.bezierCurveTo(mx + w * .55, up + e.mc * .35, mx + w, up - o * .2 * r, mx + w, c); q.bezierCurveTo(mx + w, my + o * 1.05 + e.mc * .4, mx + w * .55, my + o * 1.25 + e.mc * .4, mx, my + o * 1.25 + e.mc * .4); q.bezierCurveTo(mx - w * .55, my + o * 1.25 + e.mc * .4, mx - w, my + o * 1.05 + e.mc * .4, mx - w, c); q.closePath(); };
  F(g, mp, '#5a0c18', 7); g.save(); g.beginPath(); mp(g); g.clip(); g.fillStyle = '#ef7f7a'; g.beginPath(); g.ellipse(mx, my + o * 1.25 + e.mc * .4, w * .72, o * .55, 0, 0, 7); g.fill(); if (e.mr < .5 && o > 8) { g.fillStyle = '#fff'; g.fillRect(mx - w * .8, my - o * .5 - e.mc, w * 1.6, o * .42 + e.mc * .55); } g.restore(); g.beginPath(); mp(g); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
}

function hairBack(g, k) { const y = HEAD.y, r = HEAD.r;
  if (k.fur) F(g, (q) => { const n = 15; for (let i = 0; i <= n; i++) { const a = Math.PI * (.86 + 1.28 * i / n), R = r + (i % 2 ? 34 : 6), x = CX + Math.cos(a) * R, yy = y + Math.sin(a) * R; i ? q.lineTo(x, yy) : q.moveTo(x, yy); } if (k.long) { q.lineTo(CX + 176, 452); q.lineTo(CX + 128, 432); q.lineTo(CX - 128, 432); q.lineTo(CX - 176, 452); } q.closePath(); }, k.hair, 10);
  else if (k.hat === 'jerami') F(g, (q) => { q.arc(CX, y, r + 12, Math.PI * .92, Math.PI * 2.08); q.lineTo(CX + 150, y + 78); q.lineTo(CX - 150, y + 78); q.closePath(); }, k.hair, 9);
  else if (!k.hat) F(g, (q) => { const p = [[-78, 118], [-88, 74], [-52, 92], [-46, 48], [-14, 78], [6, 36], [28, 76], [62, 52], [58, 94], [92, 84], [80, 122]]; p.forEach(([x, yy], i) => i ? q.lineTo(CX + x, yy) : q.moveTo(CX + x, yy)); q.closePath(); }, '#1c1414', 7);
}
function headTop(g, k, sway) { const y = HEAD.y, r = HEAD.r;
  if (k === K.narator) { // ikat kepala merah bintik emas
    const band = (q) => { q.moveTo(CX - r + 4, y - 38); q.arc(CX, y, r + 2, Math.PI + .24, -.24); q.quadraticCurveTo(CX, y - 98, CX - r + 4, y - 38); q.closePath(); };
    const tail = (a, l) => { g.save(); g.translate(CX + r - 4, y - 50); g.rotate(a + sway); F(g, (q) => { q.moveTo(0, -9); q.quadraticCurveTo(l * .5, -20, l, -4); q.lineTo(l * .86, 10); q.lineTo(l * .98, 26); q.quadraticCurveTo(l * .45, 20, 0, 10); q.closePath(); }, '#c7202c', 8); g.restore(); };
    tail(.62, 84); tail(.12, 74); F(g, band, '#d32733', 10); g.save(); g.beginPath(); band(g); g.clip(); g.fillStyle = '#8f1420'; g.globalAlpha = .5; g.beginPath(); g.ellipse(CX + 120, y - 60, 70, 110, 0, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = '#ffd873'; for (let j = 0; j < 4; j++) for (let i = -5; i <= 5; i++) { g.beginPath(); g.arc(CX + i * 32 + (j % 2) * 16, y - 150 + j * 27 + Math.abs(i) * Math.abs(i) * 1.6, 5.2, 0, 7); g.fill(); } g.restore(); g.beginPath(); band(g); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
    F(g, (q) => q.ellipse(CX + r - 6, y - 50, 17, 20, .3, 0, 7), '#d32733', 8);
  } else if (k.fur) { F(g, (q) => { q.moveTo(CX - r + 3, y - 34); q.arc(CX, y, r + 3, Math.PI + .22, -.22); const p = k.long ? [[70, -92], [6, -112], [-70, -88]] : [[118, -84], [84, -52], [58, -98], [22, -62], [-12, -104], [-46, -64], [-78, -98], [-112, -54]]; p.forEach(([x, yy]) => q.lineTo(CX + x, y + yy)); q.closePath(); }, k.hair, 9);
    if (k.long) { g.save(); g.translate(CX + 74, y - 128); g.rotate(-.5); F(g, (q) => { q.roundRect(-42, -7, 84, 14, 7); }, '#f3ead2', 6); for (const s of [-1, 1]) F(g, (q) => { q.arc(s * 44, -7, 9, 0, 7); q.moveTo(s * 44 + 9, 7); q.arc(s * 44, 7, 9, 0, 7); }, '#f3ead2', 5); g.restore(); }
  } else if (k.hat === 'jerami') { F(g, (q) => { q.moveTo(CX - 92, y - 92); q.bezierCurveTo(CX - 88, y - 200, CX - 40, y - 200, CX, y - 186); q.bezierCurveTo(CX + 40, y - 200, CX + 88, y - 200, CX + 92, y - 92); q.closePath(); }, '#dcb268', 10); F(g, (q) => { q.moveTo(CX - 94, y - 116); q.quadraticCurveTo(CX, y - 96, CX + 94, y - 116); q.lineTo(CX + 95, y - 86); q.quadraticCurveTo(CX, y - 66, CX - 95, y - 86); q.closePath(); }, '#5a3420', 6); F(g, (q) => q.ellipse(CX, y - 82, 202, 27, 0, 0, 7), '#e8c27a', 10); L(g, [[CX - 150, y - 84], [CX, y - 72], [CX + 150, y - 84]], 4, '#b98c44'); }
  else if (k.hat === 'caping') { F(g, (q) => { q.moveTo(CX - 208, y - 58); q.quadraticCurveTo(CX - 60, y - 124, CX, y - 196); q.quadraticCurveTo(CX + 60, y - 124, CX + 208, y - 58); q.quadraticCurveTo(CX, y - 24, CX - 208, y - 58); q.closePath(); }, '#e2bd74', 10); for (const t of [.3, .55, .8]) L(g, [[CX - 208 * t, y - 196 + 138 * t], [CX, y - 196 + 158 * t + 8], [CX + 208 * t, y - 196 + 138 * t]], 4, '#a87d38'); for (const a of [-.6, -.2, .2, .6]) L(g, [[CX, y - 190], [CX + a * 200, y - 48]], 3.5, '#a87d38'); }
}

function prop(g, p, h) { g.save(); g.translate(h[0], h[1]);
  if (p === 'dayung') { g.rotate(.10); L(g, [[0, -210], [0, 330]], 20); L(g, [[0, -210], [0, 330]], 9, '#b5803f'); F(g, (q) => q.ellipse(0, 330, 27, 70, 0, 0, 7), '#b5803f', 8); }
  if (p === 'tombak') { L(g, [[4, -250], [-4, 392]], 19); L(g, [[4, -250], [-4, 392]], 9, '#8b5a30'); F(g, (q) => { q.moveTo(-20, -246); q.lineTo(5, -330); q.lineTo(28, -246); q.closePath(); }, '#9aa0a6', 8); }
  if (p === 'kuas') { g.rotate(1.9); L(g, [[0, 10], [0, -62]], 19); L(g, [[0, 10], [0, -62]], 9, '#c98a45'); F(g, (q) => { q.moveTo(-14, -60); q.lineTo(14, -60); q.lineTo(18, -98); q.lineTo(-18, -98); q.closePath(); }, '#f0d9a6', 7); }
  if (p === 'batu') { F(g, (q) => { q.moveTo(-6, 8); q.quadraticCurveTo(-44, -30, 2, -78); q.quadraticCurveTo(44, -32, 14, 8); q.closePath(); }, '#8f8a86', 8); L(g, [[-12, -30], [4, -48], [16, -26]], 4, '#5b5754'); L(g, [[2, -70], [4, -48]], 4, '#5b5754'); }
  g.restore();
}

/** o: {kind, e(ekspresi), P(pose hasil lebur), blink, look:[x,y], fx, feet:[[x,y],[x,y]], hip, bob, sway, propR, sweat} */
export const stickmanFront = (g, o) => {
  const k = K[o.kind], e = { ...o.e }, P = o.P; if (o.blink) e.ey *= 1 - o.blink;
  const hipY = 696 + P.sq + o.bob, hx = CX + (o.hip || 0);
  // kaki: telapak terkunci di titik pijak, lutut dihitung IK
  [-1, 1].forEach((s, i) => { const ft = o.feet[i], a = [hx + s * 36, hipY], b = [CX + ft[0], SOLE - 14 - ft[1]]; const [kn, an] = ik(a, b, 130, 130, s * (o.dir ? -Math.sign(o.dir) * s : -1) ); L(g, [a, kn, an], 13); const d = o.dir || s; F(g, (q) => { q.moveTo(an[0] - d * 14, SOLE - ft[1]); q.quadraticCurveTo(an[0] - d * 16, SOLE - 26 - ft[1], an[0] + d * 6, SOLE - 26 - ft[1]); q.quadraticCurveTo(an[0] + d * 48, SOLE - 20 - ft[1], an[0] + d * 48, SOLE - ft[1]); q.closePath(); }, k.shoe || WHITE, 7); });
  g.save(); g.translate(hx - CX, P.sq + o.bob); g.translate(CX, 700); g.rotate(P.ln * Math.PI / 180); g.translate(-CX, -700);
  const arm = (s) => { const h = s < 0 ? P.l : P.r, a = [CX + s * 78, 436], b = [CX + h[0], h[1]]; const up = b[1] < 420, bend = P.out ? -s : up ? s * (Math.abs(h[0]) > 150 ? 1 : 1) : -s; const [el, w] = ik(a, b, 100, 100, bend); return { a, el, w, s, an: Math.atan2(w[0] - el[0], -(w[1] - el[1])) }; };
  const A = [arm(-1), arm(1)], limb = (m) => L(g, [m.a, m.el, m.w], 13), hd = (m) => { if (o.propR && m.s > 0) prop(g, o.propR, m.w); hand(g, m.w[0], m.w[1], (m.s < 0 ? P.hl : P.hr) === 'buka' ? m.an * .35 + (o.wv || 0) * (m.w[1] < 380 ? 1 : 0) : m.an, m.s < 0 ? P.hl : P.hr, m.s); };
  if (!P.depan) A.forEach(limb); torso(g, k, o.kind);
  // kepala besar putih
  g.save(); g.translate(CX, 396); g.rotate((P.ht + o.sway) * Math.PI / 180); g.translate(-CX, -396);
  hairBack(g, k); F(g, (q) => q.arc(CX, HEAD.y, HEAD.r, 0, 7), WHITE, 12);
  g.save(); g.beginPath(); g.arc(CX, HEAD.y, HEAD.r - 5, 0, 7); g.clip(); g.fillStyle = '#c9d3ea'; g.globalAlpha = .62; g.beginPath(); g.rect(0, 0, CW, CH); g.moveTo(CX - 26 + HEAD.r + 4, HEAD.y - 22); g.arc(CX - 26, HEAD.y - 22, HEAD.r + 4, 0, Math.PI * 2); g.fill('evenodd'); g.restore();
  if (k.fur && !k.long && !k.kid) F(g, (q) => { q.moveTo(CX - 144, HEAD.y + 30); const pt = [[-128, 104], [-92, 128], [-74, 170], [-38, 150], [-6, 186], [28, 150], [64, 172], [90, 128], [128, 104], [144, 30]]; pt.forEach(([x, y]) => q.lineTo(CX + x, HEAD.y + y)); q.quadraticCurveTo(CX + 96, HEAD.y + 62, CX + 62, HEAD.y + 52); q.quadraticCurveTo(CX + o.fx, HEAD.y + 34, CX - 62, HEAD.y + 52); q.quadraticCurveTo(CX - 96, HEAD.y + 62, CX - 144, HEAD.y + 30); q.closePath(); }, k.hair, 9);
  if (k.fur && !k.long && !k.kid) F(g, (q) => q.ellipse(CX + o.fx, HEAD.y + 88, 52, 36, 0, 0, 7), WHITE, 0);
  face(g, e, o.fx, 0, o.look);
  if (k.must) for (const s of [-1, 1]) F(g, (q) => { q.moveTo(CX + o.fx, HEAD.y + 56); q.quadraticCurveTo(CX + o.fx + s * 28, HEAD.y + 44, CX + o.fx + s * 50, HEAD.y + 66); q.quadraticCurveTo(CX + o.fx + s * 22, HEAD.y + 68, CX + o.fx, HEAD.y + 62); q.closePath(); }, INK, 3);
  headTop(g, k, (o.sway || 0) * .06);
  if (o.kind === 'ilmuwan') { g.lineWidth = 7; g.strokeStyle = '#7a5a2a'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(CX + o.fx + s * 58, HEAD.y + 8, 45 + e.es * 4, 47 + e.es * 8, 0, 0, 7); g.stroke(); } L(g, [[CX + o.fx - 13, HEAD.y + 6], [CX + o.fx + 13, HEAD.y + 6]], 7, '#7a5a2a'); }
  if (o.sweat > 0) for (const [x, y] of [[-128, -30], [132, 6]]) F(g, (q) => { const yy = HEAD.y + y + o.sweat * 26; q.moveTo(CX + x, yy - 24); q.quadraticCurveTo(CX + x + 18, yy + 4, CX + x, yy + 10); q.quadraticCurveTo(CX + x - 18, yy + 4, CX + x, yy - 24); }, '#a8dcff', 5);
  g.restore();
  if (P.depan) A.forEach(limb); A.forEach(hd); g.restore();
};
