'use strict';
// =============================================================
//  PROTAGONISTA — ritratto a strati disegnato in vettoriale (nitido a ogni scala)
//  + sprite pixel 16x16 costruito dagli stessi strati: taglio, maglia, giacca,
//  pantaloni, scarpe e accessorio coincidono sempre fra ritratto e omino.
// =============================================================
const HERO_OPTS = {
  body: [{ n: 'Ragazza', k: 'girl' }, { n: 'Ragazzo', k: 'boy' }],
  skin: [{ n: 'Chiara', s: 1, l: 1 }, { n: 'Rosata', h: 12, s: 0.9, l: 0.97 }, { n: 'Dorata', s: 0.95, l: 0.9 }, { n: 'Olivastra', h: 30, s: 0.6, l: 0.84 },
    { n: 'Ambrata', s: 0.72, l: 0.78 }, { n: 'Bruna', s: 0.52, l: 0.62 }, { n: 'Scura', s: 0.42, l: 0.46 }],
  hair: [{ n: 'Blu cobalto', s: 1, l: 1 }, { n: 'Castano', h: 25, s: 0.55, l: 0.78 }, { n: 'Castano chiaro', h: 30, s: 0.5, l: 1.15 }, { n: 'Nero', h: 230, s: 0.22, l: 0.48 },
    { n: 'Biondo', h: 44, s: 0.85, l: 1.6 }, { n: 'Biondo platino', h: 48, s: 0.35, l: 2.2 }, { n: 'Rosso fuoco', h: 8, s: 0.95, l: 1.05 }, { n: 'Ramato', h: 20, s: 0.8, l: 1.1 },
    { n: 'Rosa', h: 330, s: 0.75, l: 1.45 }, { n: 'Viola', h: 275, s: 0.7, l: 1.1 }, { n: 'Lilla', h: 270, s: 0.45, l: 1.6 }, { n: 'Argento', h: 225, s: 0.08, l: 1.7 },
    { n: 'Bianco', h: 220, s: 0.05, l: 2.6 }, { n: 'Verde acqua', h: 172, s: 0.8, l: 1.2 }, { n: 'Verde bosco', h: 130, s: 0.55, l: 0.8 }, { n: 'Azzurro', h: 200, s: 0.8, l: 1.5 }],
  // tagli: nessuno è "da ragazzo" o "da ragazza"
  cut: [{ n: 'Spettinati', k: 'spiky' }, { n: 'Caschetto', k: 'bob' }, { n: 'Corti', k: 'short' }, { n: 'Ciuffo laterale', k: 'swoop' }, { n: 'Lunghi', k: 'long' },
    { n: 'Coda alta', k: 'pony' }, { n: 'Chignon', k: 'bun' }, { n: 'Ricci', k: 'curly' }, { n: 'Rasati', k: 'buzz' }, { n: 'Trecce', k: 'braids' }],
  top: [{ n: 'T-shirt', k: 'tee' }, { n: 'Canotta', k: 'tank' }, { n: 'Maglia a righe', k: 'stripe' }, { n: 'Polo', k: 'polo' }, { n: 'Camicia', k: 'shirt' },
    { n: 'Felpa', k: 'sweat' }, { n: 'Dolcevita', k: 'turtle' }],
  topC: [{ n: 'Bianca', c: '#f4f2f6' }, { n: 'Nera', c: '#2e2a3a' }, { n: 'Grigia', c: '#9a98a8' }, { n: 'Rossa', c: '#d8434a' }, { n: 'Blu', c: '#3a62c8' },
    { n: 'Azzurra', c: '#7cc4f0' }, { n: 'Verde', c: '#3aa860' }, { n: 'Gialla', c: '#f2c84a' }, { n: 'Arancio', c: '#f08a3a' }, { n: 'Rosa', c: '#f28ab8' },
    { n: 'Viola', c: '#8a5ad0' }, { n: 'Crema', c: '#f0e2c0' }, { n: 'Bordeaux', c: '#8a2a40' }, { n: 'Turchese', c: '#2ab8b0' }, { n: 'Oliva', c: '#7a8a40' }, { n: 'Marrone', c: '#8a5a3a' }],
  outer: [{ n: 'Nessuna', k: '' }, { n: 'Felpa col cappuccio', k: 'hoodie' }, { n: 'Giacca a vento', k: 'wind' }, { n: 'Giubbotto', k: 'denim' },
    { n: 'Giacca elegante', k: 'blazer' }, { n: 'Gilet', k: 'vest' }, { n: 'Giacca della tuta', k: 'track' }, { n: 'Cappotto', k: 'coat' }],
  jacket: [{ n: 'Verde', s: 1, l: 1 }, { n: 'Rossa', h: 356, s: 1, l: 1.05 }, { n: 'Blu', h: 214, s: 1, l: 1 }, { n: 'Gialla', h: 46, s: 1, l: 1.35 },
    { n: 'Viola', h: 275, s: 0.9, l: 1.05 }, { n: 'Arancio', h: 24, s: 1, l: 1.2 }, { n: 'Nera', s: 0.1, l: 0.55 }, { n: 'Rosa', h: 332, s: 0.8, l: 1.35 },
    { n: 'Bianca', s: 0.05, l: 2.8 }, { n: 'Turchese', h: 180, s: 0.9, l: 1.1 }, { n: 'Bordeaux', h: 345, s: 0.7, l: 0.7 }, { n: 'Verde oliva', h: 75, s: 0.5, l: 0.85 },
    { n: 'Azzurra', h: 200, s: 0.75, l: 1.45 }, { n: 'Marrone', h: 28, s: 0.55, l: 0.7 }, { n: 'Grigia', s: 0.06, l: 1.3 }, { n: 'Lilla', h: 268, s: 0.45, l: 1.55 }],
  legs: [{ n: 'Pantaloncini', k: 'shorts' }, { n: 'Bermuda cargo', k: 'cargo' }, { n: 'Pantaloni', k: 'pants' }, { n: 'Jeans', k: 'jeans' },
    { n: 'Pantaloni della tuta', k: 'jogger' }, { n: 'Gonna', k: 'skirt' }, { n: 'Salopette', k: 'overall' }, { n: 'Leggings', k: 'leggings' }],
  pants: [{ n: 'Blu notte', s: 1, l: 1 }, { n: 'Neri', s: 0.15, l: 0.6 }, { n: 'Grigi', s: 0.08, l: 1.6 }, { n: 'Kaki', h: 40, s: 0.45, l: 1.7 },
    { n: 'Marroni', h: 25, s: 0.5, l: 1.05 }, { n: 'Verdi', h: 130, s: 0.5, l: 1.0 }, { n: 'Rossi', h: 355, s: 0.8, l: 1.15 }, { n: 'Jeans', h: 212, s: 0.55, l: 1.6 },
    { n: 'Bianchi', s: 0.05, l: 3.2 }, { n: 'Viola', h: 275, s: 0.7, l: 1.15 }, { n: 'Beige', h: 34, s: 0.35, l: 2.3 }, { n: 'Azzurri', h: 200, s: 0.6, l: 2.0 },
    { n: 'Bordeaux', h: 345, s: 0.6, l: 0.95 }, { n: 'Senape', h: 45, s: 0.75, l: 1.9 }, { n: 'Oliva', h: 75, s: 0.45, l: 1.2 }, { n: 'Rosa', h: 332, s: 0.6, l: 2.1 }],
  feet: [{ n: 'Sneakers', k: 'sneak' }, { n: 'Stivaletti', k: 'boots' }, { n: 'Sandali', k: 'sandal' }, { n: 'Scarpe eleganti', k: 'formal' }],
  // scarpe bianche: colore impostato in assoluto (sa) e luminosità (lm)
  shoes: [{ n: 'Bianche', s: 1, l: 1 }, { n: 'Nere', h: 230, sa: 0.12, lm: 0.28 }, { n: 'Rosse', h: 356, sa: 0.75, lm: 0.6 }, { n: 'Blu', h: 215, sa: 0.7, lm: 0.55 },
    { n: 'Gialle', h: 48, sa: 0.85, lm: 0.72 }, { n: 'Verdi', h: 140, sa: 0.6, lm: 0.55 }, { n: 'Marroni', h: 26, sa: 0.5, lm: 0.42 }, { n: 'Rosa', h: 330, sa: 0.65, lm: 0.75 }],
  acc: [{ n: 'Borsa a tracolla', k: 'bag' }, { n: 'Nessuno', k: '' }, { n: 'Zainetto', k: 'pack' }, { n: 'Sciarpa', k: 'scarf' }, { n: 'Occhiali', k: 'glasses' }, { n: 'Cappellino', k: 'cap' }],
};
const LOOK_KEYS = ['body', 'skin', 'hair', 'cut', 'top', 'topC', 'outer', 'jacket', 'legs', 'pants', 'feet', 'shoes', 'acc'];
// cut -1: taglio iniziale secondo il corpo (solo come proposta: si può cambiare liberamente)
const DEFAULT_LOOK = { body: 0, skin: 0, hair: 0, cut: -1, top: 0, topC: 0, outer: 1, jacket: 0, legs: 1, pants: 0, feet: 0, shoes: 0, acc: 0 };
const heroLook = () => Object.assign({}, DEFAULT_LOOK, (typeof G !== 'undefined' && G.look) || {});
const heroKey = lk => JSON.stringify(LOOK_KEYS.map(k => lk[k] ?? DEFAULT_LOOK[k]));
// un'opzione può essere un indice di HERO_OPTS o una trasformazione HSL libera (per gli NPC)
const heroOpt = (lk, k) => typeof lk[k] === 'object' ? lk[k] : HERO_OPTS[k][lk[k] ?? DEFAULT_LOOK[k]] || HERO_OPTS[k][0];
const heroBody = lk => HERO_OPTS.body[lk.body || 0].k;
const heroCut = lk => { const c = lk.cut ?? -1; return c < 0 ? (heroBody(lk) === 'girl' ? 'bob' : 'spiky') : HERO_OPTS.cut[c].k; };
const heroK = (lk, k) => heroOpt(lk, k).k;
// accordo di genere per le frasi rivolte al/alla protagonista: gx('pronto', 'pronta')
const gx = (m, f) => heroBody(heroLook()) === 'girl' ? f : m;

// ---------- colore ----------
function rgb2hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hsl2rgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360;
  if (s === 0) { const v = Math.round(l * 255); return [v, v, v]; }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [Math.round(f(h + 1 / 3) * 255), Math.round(f(h) * 255), Math.round(f(h - 1 / 3) * 255)];
}
function xfHsl(h, s, l, o) {
  if (o.sa !== undefined) return [o.h ?? h, o.sa, clamp(l * o.lm, 0, 0.97)];
  const nh = o.h ?? h, ns = clamp(s * (o.s ?? 1), 0, 1);
  const L = o.l ?? 1, nl = L <= 1 ? l * L : clamp(1 - (1 - l) / L, 0, 0.97);
  return [nh, ns, nl];
}
const hex2hsl = hex => { const n = parseInt(hex.slice(1), 16); return rgb2hsl(n >> 16, (n >> 8) & 255, n & 255); };
const hsl2hex = (h, s, l) => { const [r, g, b] = hsl2rgb(h, clamp(s, 0, 1), clamp(l, 0, 1)); return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1); };
function xfHex(hex, o) { const [h, s, l] = hex2hsl(hex); return hsl2hex(...xfHsl(h, s, l, o)); }
// ombra (più scura, leggermente verso il viola) e luce
function shd(hex, k = 0.74) { const [h, s, l] = hex2hsl(hex); const dh = ((250 - h + 540) % 360) - 180; return hsl2hex(h + dh * 0.1, s * 1.06 + 0.03, l * k); }
function lit(hex, k = 0.3) { const [h, s, l] = hex2hsl(hex); return hsl2hex(h, s * 0.95, l + (1 - l) * k); }
const HERO_BASE = { s: '#f6cfac', h: '#2f58d6', j: '#2fa35c', p: '#2a3466', q: '#f0f0f4' };
// colori effettivi di un look
function heroColors(lk) {
  return {
    skin: xfHex(HERO_BASE.s, heroOpt(lk, 'skin')), hair: xfHex(HERO_BASE.h, heroOpt(lk, 'hair')), outer: xfHex(HERO_BASE.j, heroOpt(lk, 'jacket')),
    top: heroOpt(lk, 'topC').c || '#f4f2f6', pants: xfHex(HERO_BASE.p, heroOpt(lk, 'pants')), shoes: xfHex(HERO_BASE.q, heroOpt(lk, 'shoes')),
  };
}
const COLOR_OF = { skin: 'skin', hair: 'hair', topC: 'top', jacket: 'outer', pants: 'pants', shoes: 'shoes' };

// ritratti HD dei personaggi (assets/npc/<look>_face.png)
const NPCIMG = {};
for (const k of (typeof NPC_FACES !== 'undefined' ? NPC_FACES : [])) { const im = new Image(); im.onload = () => { NPCIMG[k] = im; }; im.src = `assets/npc/${k}_face.png`; }

// =============================================================
//  RITRATTO VETTORIALE A STRATI
// =============================================================
// spazio di disegno: 120 x 222 unità, piedi a y = 216, centro x = 60
const HU = 120, HV = 222, HR = 4, INK = '#1a1426', CX = 60;
let _hl = null, _ho = null;
// ogni strato si disegna a parte e riceve un contorno scuro tutto intorno (come un'illustrazione inchiostrata)
function hLayer(main, draw) {
  if (!_hl) { _hl = mkCanvas(HU * HR, HV * HR); _ho = mkCanvas(HU * HR, HV * HR); }
  const g = _hl.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, _hl.width, _hl.height);
  g.setTransform(HR, 0, 0, HR, 0, 0); g.lineJoin = 'round'; g.lineCap = 'round';
  if (draw(g) === false) return;
  const o = _ho.getContext('2d'); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, _ho.width, _ho.height); o.drawImage(_hl, 0, 0);
  o.globalCompositeOperation = 'source-in'; o.fillStyle = INK; o.fillRect(0, 0, _ho.width, _ho.height);
  const r = 1.15 * HR;
  for (let a = 0; a < 12; a++) main.drawImage(_ho, Math.cos(a * Math.PI / 6) * r, Math.sin(a * Math.PI / 6) * r);
  main.drawImage(_hl, 0, 0);
}
// riempimento con ombra a cel (luce da in alto a sinistra)
function sf(g, p, col, o = {}) {
  g.fillStyle = o.dark || shd(col); g.fill(p);
  g.save(); g.clip(p); g.translate(o.dx ?? -2.3, o.dy ?? -1.7); g.fillStyle = col; g.fill(p);
  g.restore();
}
function cap(ax, ay, bx, by, ra, rb) { const p = new Path2D(), a = Math.atan2(by - ay, bx - ax); p.arc(ax, ay, ra, a + Math.PI / 2, a + Math.PI * 1.5); p.arc(bx, by, rb, a - Math.PI / 2, a + Math.PI / 2); p.closePath(); return p; }
function poly(pts) { const p = new Path2D(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); return p; }
function polyS(pts) { // poligono con angoli arrotondati
  const p = new Path2D(), n = pts.length, m = i => { const a = pts[i % n], b = pts[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  p.moveTo(...m(n - 1)); for (let i = 0; i < n; i++) { const v = pts[i], q = m(i); p.quadraticCurveTo(v[0], v[1], q[0], q[1]); }
  p.closePath(); return p;
}
function ell(x, y, rx, ry, rot = 0) { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); return p; }
function rect(x, y, w, h) { const p = new Path2D(); p.rect(x, y, w, h); return p; }
function ln(g, col, w, pts) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function heroGeo(lk, pose) {
  const girl = heroBody(lk) === 'girl', sh = girl ? 18.5 : 20.5, wa = girl ? 13.2 : 15, hi = girl ? 17.2 : 16.5;
  const arm = s => {
    if (pose === 'win' && s > 0) return { a0: [CX + sh - 1.5, 76], a1: [CX + sh + 11, 62], a2: [CX + sh + 15, 41], hd: [CX + sh + 15.5, 34], fist: true };
    return { a0: [CX + s * (sh - 1.5), 76], a1: [CX + s * (sh + 2.6), 100], a2: [CX + s * (sh + 3.6), 122], hd: [CX + s * (sh + 3.9), 127.5] };
  };
  return { girl, sh, wa, hi, arms: [arm(-1), arm(1)] };
}
// sagoma del busto (maglia o giacca chiusa) fino a y = hem
function torsoPath(G, hem, widen = 0) {
  const { sh, wa, hi } = G, w = widen, p = new Path2D();
  p.moveTo(CX - 8, 67); p.lineTo(CX - sh + 3 - w, 69.5); p.quadraticCurveTo(CX - sh - 1 - w, 70.5, CX - sh - w, 78);
  p.lineTo(CX - wa - 0.6 - w, 108); p.lineTo(CX - hi + 0.4 - w, hem); p.lineTo(CX + hi - 0.4 + w, hem); p.lineTo(CX + wa + 0.6 + w, 108);
  p.lineTo(CX + sh + w, 78); p.quadraticCurveTo(CX + sh + 1 + w, 70.5, CX + sh - 3 + w, 69.5); p.lineTo(CX + 8, 67); p.quadraticCurveTo(CX, 73, CX - 8, 67);
  p.closePath(); return p;
}
// pannello di una giacca aperta (s = -1 sinistra, +1 destra)
function panelPath(G, s, hem, gapTop, gapBot, vDepth = 0) {
  const { sh, wa, hi } = G, X = d => CX + s * d, flare = hem > 140 ? hi + 5 + (hem - 140) * 0.1 : hi + 1.2;
  const pts = [[X(7.5), 66.5], [X(sh - 3), 69.5], [X(sh + 0.8), 76], [X(wa + 1.8), 108], [X(flare), hem], [X(gapBot), hem]];
  if (vDepth) pts.push([X(gapBot - 0.5), vDepth], [X(gapTop), 70]); else pts.push([X(gapTop), 74]);
  return poly(pts);
}
function sleevePaths(a, kind, extra = 0) {
  if (kind === 'short') { const m = lerp2(a.a0, a.a1, 0.55); return [cap(...a.a0, ...m, 7 + extra, 6.5 + extra)]; }
  return [cap(...a.a0, ...a.a1, 6.7 + extra, 6.1 + extra), cap(...a.a1, ...a.a2, 6.1 + extra, 5.5 + extra)];
}
const OPEN_OUTER = { hoodie: 1, denim: 1, blazer: 1, vest: 1, coat: 1 };

function drawHeroArt(main, lk, pose) {
  const C = heroColors(lk), G = heroGeo(lk, pose), cut = heroCut(lk), top = heroK(lk, 'top'), outer = heroK(lk, 'outer'), legs = heroK(lk, 'legs'),
    feet = heroK(lk, 'feet'), acc = heroK(lk, 'acc'), { sh, wa, hi } = G, hc = C.hair, sk = C.skin, win = pose === 'win';
  const hairBack = HAIR_BACK[cut], hairFront = HAIR_FRONT[cut];
  // 1 · capelli dietro, cappuccio, zainetto
  hLayer(main, g => {
    if (acc === 'pack') sf(g, polyS([[CX - 17, 66], [CX + 17, 66], [CX + 19, 104], [CX - 19, 104]]), '#d8574a');
    if (outer === 'hoodie') sf(g, polyS([[CX - 19, 58], [CX + 19, 58], [CX + 22, 77], [CX - 22, 77]]), shd(C.outer, 0.9));
    if (hairBack) hairBack(g, hc); else return false;
  });
  // 2 · gambe e scarpe
  hLayer(main, g => {
    for (const s of [-1, 1]) {
      sf(g, cap(CX + s * 8.5, 128, CX + s * 9.6, 170, 8, 5.9), sk); sf(g, cap(CX + s * 9.6, 170, CX + s * 10.2, 201, 5.9, 4.3), sk);
    }
    for (const s of [-1, 1]) drawShoe(g, feet, CX + s * 11, C.shoes, sk, s);
  });
  // 3 · pantaloni / gonna
  hLayer(main, g => drawBottoms(g, legs, C.pants, G));
  // 4 · collo
  hLayer(main, g => { sf(g, polyS([[CX - 6.5, 54], [CX + 6.5, 54], [CX + 7, 72], [CX - 7, 72]]), sk); g.fillStyle = shd(sk, 0.8); g.fill(polyS([[CX - 6.5, 58], [CX + 6.5, 58], [CX + 6.5, 64], [CX, 66.5], [CX - 6.5, 64]])); });
  // 5 · maglia
  hLayer(main, g => drawTop(g, top, C.top, G, outer));
  // 6 · braccia (pelle + maniche della maglia)
  hLayer(main, g => {
    for (const a of G.arms) {
      sf(g, cap(...a.a0, ...a.a1, 5.8, 5.1), sk); sf(g, cap(...a.a1, ...a.a2, 5.1, 4.3), sk);
      if (top === 'tank') continue;
      const kind = top === 'tee' || top === 'polo' || top === 'stripe' ? 'short' : 'long';
      for (const p of sleevePaths(a, kind)) sf(g, p, C.top);
      if (top === 'stripe') { g.save(); for (const p of sleevePaths(a, kind)) g.clip(p); for (let y = 66; y < 130; y += 7) { g.fillStyle = stripeCol(C.top); g.fillRect(0, y, HU, 3); } g.restore(); }
      if (kind === 'long') { const c0 = lerp2(a.a1, a.a2, 0.84); sf(g, cap(...c0, ...a.a2, 5.4, 5.2), shd(C.top, 0.88)); }
    }
  });
  // 7 · pettorina della salopette
  if (legs === 'overall') hLayer(main, g => {
    sf(g, polyS([[CX - 11, 88], [CX + 11, 88], [CX + 12.5, 120], [CX - 12.5, 120]]), C.pants);
    for (const s of [-1, 1]) { sf(g, cap(CX + s * 9, 90, CX + s * (sh - 5), 71, 2.3, 2.3), C.pants); g.fillStyle = '#f2d26a'; g.fill(ell(CX + s * 8, 92, 1.7, 1.7)); }
    g.strokeStyle = shd(C.pants, 0.7); g.lineWidth = 0.8; g.strokeRect(CX - 5, 96, 10, 8);
  });
  // 8 · giacca
  if (outer) hLayer(main, g => drawOuter(g, outer, C.outer, G));
  // 9 · maniche della giacca
  if (outer && outer !== 'vest') hLayer(main, g => {
    for (const a of G.arms) {
      for (const p of sleevePaths(a, 'long', 1)) sf(g, p, C.outer);
      const c0 = lerp2(a.a1, a.a2, 0.84), cuff = outer === 'blazer' || outer === 'coat' ? shd(C.outer, 0.85) : outer === 'wind' ? lit(C.outer, 0.35) : shd(C.outer, 0.82);
      sf(g, cap(...c0, ...a.a2, 6.3, 6.1), cuff);
      if (outer === 'track') { ln(g, '#f4f2f6', 1.3, [[a.a0[0] + (a.a0[0] < CX ? -4.5 : 4.5), a.a0[1] + 2], [a.a1[0] + (a.a1[0] < CX ? -4.4 : 4.4), a.a1[1]], [a.a2[0] + (a.a2[0] < CX ? -3.5 : 3.5), a.a2[1] - 6]]); }
    }
  });
  // 10 · mani
  hLayer(main, g => { for (const a of G.arms) { if (a.fist) { sf(g, ell(a.hd[0], a.hd[1], 5.6, 5.4), sk); ln(g, shd(sk, 0.7), 0.7, [[a.hd[0] - 3, a.hd[1] + 0.5], [a.hd[0] + 3, a.hd[1] + 0.5]]); } else sf(g, ell(a.hd[0], a.hd[1], 4.6, 5.6), sk); } });
  // 11 · accessori sul corpo
  if (acc === 'bag' || acc === 'pack' || acc === 'scarf') hLayer(main, g => {
    if (acc === 'bag') {
      ln(g, '#6e4422', 3.2, [[CX + sh - 5, 70], [CX - hi + 1, 113]]); ln(g, '#8a5a2e', 2, [[CX + sh - 5, 70], [CX - hi + 1, 113]]);
      sf(g, polyS([[CX - hi - 7, 108], [CX - hi + 8, 108], [CX - hi + 8.5, 123], [CX - hi - 7.5, 123]]), '#b07a40');
      g.fillStyle = '#8a5a2e'; g.fill(polyS([[CX - hi - 7, 108], [CX - hi + 8, 108], [CX - hi + 7.5, 115], [CX - hi - 6.5, 115]])); g.fillStyle = '#e8c870'; g.fillRect(CX - hi - 0.5, 113.5, 2.6, 3.2);
    }
    if (acc === 'pack') for (const s of [-1, 1]) sf(g, cap(CX + s * (sh - 6.5), 70, CX + s * (sh - 4.5), 104, 2.5, 2.3), '#c4473e');
    if (acc === 'scarf') { sf(g, polyS([[CX - 12.5, 62], [CX + 12.5, 62], [CX + 13.5, 75], [CX - 13.5, 75]]), '#e8b84a'); sf(g, cap(CX + 5, 72, CX + 8, 100, 3.8, 3.4), '#e8b84a'); for (const y of [94, 97]) ln(g, shd('#e8b84a'), 0.8, [[CX + 5.5, y], [CX + 10.5, y]]); }
  });
  // 12 · testa e viso
  hLayer(main, g => drawHead(g, sk, hc, win, acc === 'glasses'));
  // 13 · capelli davanti (+ cappellino)
  hLayer(main, g => { hairFront(g, hc); if (acc === 'cap') drawCap(g); });
}
function stripeCol(c) { const l = hex2hsl(c)[2]; return l < 0.55 ? '#f4f2f6' : shd(c, 0.62); }

function drawShoe(g, feet, fx, col, sk, s) {
  if (feet === 'boots') {
    sf(g, polyS([[fx - 6.6, 183], [fx + 6.6, 183], [fx + 7.2, 204], [fx + 9.4, 210], [fx + 9.4, 216.5], [fx - 9.4, 216.5], [fx - 9.4, 210], [fx - 7.2, 204]]), col);
    g.fillStyle = lit(col, 0.25); g.fillRect(fx - 6.6, 183.5, 13.2, 3.2); g.fillStyle = shd(col, 0.55); g.fillRect(fx - 9.4, 213.5, 18.8, 3);
  } else if (feet === 'sandal') {
    sf(g, polyS([[fx - 6.5, 199], [fx + 6.5, 199], [fx + 8.4, 213], [fx - 8.4, 213]]), sk);
    g.fillStyle = col; g.fillRect(fx - 7, 203.5, 14, 2.6); g.fillRect(fx - 8, 208.5, 16, 2.4); sf(g, rect(fx - 9, 213, 18, 3.2), shd(col, 0.7));
  } else if (feet === 'formal') {
    sf(g, polyS([[fx - 6.2, 201], [fx + 6.2, 201], [fx + 8.8, 209], [fx + 8.8, 215.5], [fx - 8.8, 215.5], [fx - 8.8, 209]]), col);
    g.fillStyle = 'rgba(255,255,255,0.45)'; g.fill(ell(fx - 2.5 * s, 206, 3.2, 1.4)); g.fillStyle = shd(col, 0.5); g.fillRect(fx - 8.8, 214, 17.6, 1.8);
  } else {
    sf(g, polyS([[fx - 7, 198], [fx + 7, 198], [fx + 9.2, 209], [fx + 9.2, 216.5], [fx - 9.2, 216.5], [fx - 9.2, 209]]), col);
    const sole = hex2hsl(col)[2] > 0.8 ? '#c8c6d4' : '#f4f2f6';
    g.fillStyle = sole; g.fillRect(fx - 9.2, 212, 18.4, 4.5); ln(g, shd(col, 0.7), 0.8, [[fx - 3, 202], [fx + 3, 202]]); ln(g, shd(col, 0.7), 0.8, [[fx - 3.4, 205], [fx + 3.4, 205]]);
  }
}
function drawBottoms(g, legs, pc, G) {
  const { hi, wa } = G, dk = shd(pc, 0.7), lt = lit(pc, 0.3);
  const longPants = (bot, w) => poly([[CX - hi, 115], [CX + hi, 115], [CX + hi + w, 140], [CX + bot, 201], [CX + 3, 201], [CX + 1.5, 152], [CX, 138], [CX - 1.5, 152], [CX - 3, 201], [CX - bot, 201], [CX - hi - w, 140]]);
  if (legs === 'shorts' || legs === 'cargo') {
    const L = legs === 'cargo' ? 160 : 149, w = legs === 'cargo' ? 2.6 : 1.6;
    sf(g, poly([[CX - hi, 115], [CX + hi, 115], [CX + hi + w, L], [CX + 1.2, L], [CX, 136], [CX - 1.2, L], [CX - hi - w, L]]), pc);
    ln(g, dk, 0.8, [[CX - hi - w + 0.5, L - 3], [CX - 2, L - 3]]); ln(g, dk, 0.8, [[CX + 2, L - 3], [CX + hi + w - 0.5, L - 3]]);
    if (legs === 'cargo') for (const s of [-1, 1]) { const x0 = CX + s * (hi + 2.4); sf(g, poly([[x0, 137], [x0 - s * 7, 137], [x0 - s * 7, 152], [x0, 152]]), shd(pc, 0.88)); ln(g, dk, 0.8, [[x0, 141], [x0 - s * 7, 141]]); }
  } else if (legs === 'skirt') {
    const p = new Path2D(); p.moveTo(CX - wa - 1.5, 113); p.lineTo(CX + wa + 1.5, 113); p.lineTo(CX + 26, 157); p.quadraticCurveTo(CX, 163, CX - 26, 157); p.closePath();
    sf(g, p, pc); for (const i of [-2, -1, 0, 1, 2]) ln(g, dk, 0.8, [[CX + i * 5.5, 120], [CX + i * 9.2, 158 + (2 - Math.abs(i)) * 1.2]]);
    g.fillStyle = dk; g.fillRect(CX - wa - 1.5, 113, (wa + 1.5) * 2, 3);
  } else if (legs === 'leggings') {
    sf(g, poly([[CX - hi, 115], [CX + hi, 115], [CX + hi + 0.6, 136], [CX - hi - 0.6, 136]]), pc);
    for (const s of [-1, 1]) { sf(g, cap(CX + s * 8.5, 128, CX + s * 9.6, 170, 8.6, 6.5), pc); sf(g, cap(CX + s * 9.6, 170, CX + s * 10.2, 196, 6.5, 5), pc); }
  } else if (legs === 'jogger') {
    sf(g, longPants(15.5, 2.6), pc);
    for (const s of [-1, 1]) { sf(g, polyS([[CX + s * 3.2, 192], [CX + s * 14.6, 192], [CX + s * 13.6, 201], [CX + s * 4, 201]]), shd(pc, 0.86)); ln(g, '#f4f2f6', 1.2, [[CX + s * (hi + 1.4), 120], [CX + s * (hi + 2.6), 140], [CX + s * 15.2, 190]]); }
  } else { // pants · jeans · overall
    const jeans = legs === 'jeans';
    sf(g, longPants(jeans ? 13.8 : 15.4, jeans ? 0.6 : 1.2), pc);
    for (const s of [-1, 1]) ln(g, dk, 0.7, [[CX + s * 9, 152], [CX + s * 9.4, 197]]);
    if (jeans) {
      g.setLineDash([1.3, 1.3]); for (const s of [-1, 1]) { ln(g, lt, 0.7, [[CX + s * (hi - 0.5), 119], [CX + s * (hi + 0.1), 140], [CX + s * 13.2, 192]]); ln(g, lt, 0.7, [[CX + s * 3, 117], [CX + s * 4, 125], [CX + s * 13, 124]]); } g.setLineDash([]);
      for (const s of [-1, 1]) { g.fillStyle = lt; g.fill(poly([[CX + s * 3, 195], [CX + s * 13.8, 195], [CX + s * 13.8, 201], [CX + s * 3, 201]])); }
    }
  }
  if (legs !== 'skirt') { ln(g, dk, 0.9, [[CX - hi + 0.5, 119.5], [CX + hi - 0.5, 119.5]]); }
}
function drawTop(g, top, tc, G, outer) {
  const hem = 124, dk = shd(tc, 0.72);
  if (top === 'tank') {
    const { sh, wa, hi } = G, p = new Path2D();
    p.moveTo(CX - 7, 67); p.lineTo(CX - sh + 6, 69); p.lineTo(CX - sh + 5.5, 80); p.quadraticCurveTo(CX - sh + 1, 86, CX - wa - 0.6, 96); p.lineTo(CX - wa - 0.6, 108); p.lineTo(CX - hi + 0.4, hem);
    p.lineTo(CX + hi - 0.4, hem); p.lineTo(CX + wa + 0.6, 108); p.lineTo(CX + wa + 0.6, 96); p.quadraticCurveTo(CX + sh - 1, 86, CX + sh - 5.5, 80); p.lineTo(CX + sh - 6, 69); p.lineTo(CX + 7, 67);
    p.quadraticCurveTo(CX, 78, CX - 7, 67); p.closePath(); sf(g, p, tc); return;
  }
  const T = torsoPath(G, hem); sf(g, T, tc);
  if (top === 'stripe') { g.save(); g.clip(T); for (let y = 75; y < hem; y += 7) { g.fillStyle = stripeCol(tc); g.fillRect(0, y, HU, 3); } g.restore(); }
  if (top === 'tee' || top === 'stripe') ln(g, dk, 1.1, [[CX - 7.5, 67.5], [CX, 72.5], [CX + 7.5, 67.5]]);
  if (top === 'sweat') { g.save(); g.clip(T); g.fillStyle = shd(tc, 0.86); g.fillRect(0, hem - 5, HU, 5); g.restore(); ln(g, dk, 1.2, [[CX - 7.5, 67.5], [CX, 73], [CX + 7.5, 67.5]]); }
  if (top === 'polo' || top === 'shirt') {
    for (const s of [-1, 1]) sf(g, poly([[CX + s * 8.5, 65.5], [CX + s * 0.8, 73.5], [CX + s * 1.5, 76], [CX + s * 10, 72]]), lit(tc, 0.15));
    ln(g, dk, 0.8, [[CX, 74], [CX, top === 'shirt' ? hem : 86]]);
    g.fillStyle = shd(tc, 0.6); for (let y = 79; y < (top === 'shirt' ? hem - 2 : 86); y += 9) g.fill(ell(CX + 1.6, y, 0.9, 0.9));
    if (top === 'shirt' && !outer) { g.strokeStyle = dk; g.lineWidth = 0.8; g.strokeRect(CX + 5, 82, 6.5, 6.5); }
  }
  if (top === 'turtle') { sf(g, polyS([[CX - 8.6, 56.5], [CX + 8.6, 56.5], [CX + 9.4, 71], [CX - 9.4, 71]]), tc); for (const y of [60, 63.5, 67]) ln(g, dk, 0.6, [[CX - 7.6, y], [CX + 7.6, y]]); }
}
function drawOuter(g, outer, oc, G) {
  const dk = shd(oc, 0.7), lt = lit(oc, 0.3);
  if (outer === 'wind' || outer === 'track') {
    const hem = 124, T = torsoPath(G, hem, 1); sf(g, T, oc);
    sf(g, polyS([[CX - 9.5, 61], [CX + 9.5, 61], [CX + 10.5, 73], [CX - 10.5, 73]]), outer === 'wind' ? lt : shd(oc, 0.88));
    ln(g, outer === 'wind' ? dk : '#f4f2f6', 1, [[CX, 70], [CX, hem]]);
    if (outer === 'wind') { g.save(); g.clip(T); g.fillStyle = lit(oc, 0.4); g.fillRect(0, 86, HU, 6); g.restore(); }
    else for (const s of [-1, 1]) ln(g, '#f4f2f6', 1.2, [[CX + s * (G.sh - 1), 78], [CX + s * (G.wa + 1.2), 108], [CX + s * (G.hi + 0.6), hem - 1]]);
    g.save(); g.clip(T); g.fillStyle = shd(oc, 0.84); g.fillRect(0, hem - 4.5, HU, 5); g.restore(); return;
  }
  const P = { hoodie: [126, 3.6, 3.6, 0], denim: [113, 5, 5, 0], blazer: [131, 7, 0.4, 104], vest: [123, 6.5, 0.4, 100], coat: [174, 6.5, 4.5, 0] }[outer];
  for (const s of [-1, 1]) {
    const p = panelPath(G, s, P[0], P[1], P[2], P[3]); sf(g, p, oc);
    if (outer === 'hoodie') {
      g.save(); g.clip(p); g.fillStyle = shd(oc, 0.84); g.fillRect(0, P[0] - 5, HU, 5); g.restore();
      g.strokeStyle = dk; g.lineWidth = 0.8; g.beginPath(); g.moveTo(CX + s * (P[2] + 0.5), 104); g.lineTo(CX + s * 12, 104); g.quadraticCurveTo(CX + s * 15.5, 110, CX + s * 14.5, 119); g.stroke();
      ln(g, '#f4f2f6', 1.3, [[CX + s * 5.5, 71], [CX + s * 5.8, 90]]);
    }
    if (outer === 'denim') { g.strokeStyle = dk; g.lineWidth = 0.8; g.strokeRect(s < 0 ? CX - 14.5 : CX + 7, 84, 7.5, 7); ln(g, dk, 0.8, [[s < 0 ? CX - 14.5 : CX + 7, 87], [s < 0 ? CX - 7 : CX + 14.5, 87]]); g.save(); g.clip(p); g.fillStyle = shd(oc, 0.84); g.fillRect(0, P[0] - 4, HU, 4); g.restore(); }
    if (outer === 'coat') { g.fillStyle = shd(oc, 0.55); for (const y of [100, 114, 128]) g.fill(ell(CX + s * 9.5, y, 1.3, 1.3)); ln(g, dk, 0.8, [[CX + s * 13, 140], [CX + s * 19, 140]]); }
    if (outer === 'vest') { g.fillStyle = shd(oc, 0.5); if (s > 0) for (const y of [104, 111, 118]) g.fill(ell(CX + 2.4, y, 1, 1)); }
  }
  // revers
  if (outer === 'blazer' || outer === 'coat' || outer === 'denim') for (const s of [-1, 1]) {
    const lap = outer === 'blazer' ? [[CX + s * 7.8, 66.5], [CX + s * 13.5, 73], [CX + s * 10, 80], [CX + s * 2.6, 99]] : outer === 'coat' ? [[CX + s * 7.8, 66.5], [CX + s * 16, 74], [CX + s * 12, 82], [CX + s * 7, 96]] : [[CX + s * 7.8, 66.5], [CX + s * 13, 72], [CX + s * 8.8, 77], [CX + s * 5.2, 80]];
    sf(g, poly(lap), outer === 'denim' ? lt : shd(oc, 0.86));
  }
  if (outer === 'blazer') { g.fillStyle = shd(oc, 0.5); g.fill(ell(CX + 1.4, 109, 1.3, 1.3)); }
}
function drawHead(g, sk, hc, win, glasses) {
  for (const s of [-1, 1]) sf(g, ell(CX + s * 22.6, 45, 4, 5.6), sk);
  const f = new Path2D(); f.moveTo(CX - 23, 34); f.bezierCurveTo(CX - 23, 5, CX + 23, 5, CX + 23, 34); f.bezierCurveTo(CX + 23, 49, CX + 12, 63.5, CX, 64.5); f.bezierCurveTo(CX - 12, 63.5, CX - 23, 49, CX - 23, 34); f.closePath();
  sf(g, f, sk, { dx: -2.8, dy: -1.2 });
  g.fillStyle = 'rgba(255,110,140,0.32)'; g.fill(ell(CX - 13.5, 53, 4, 2)); g.fill(ell(CX + 13.5, 53, 4, 2));
  const brow = shd(hc, 0.62);
  for (const s of [-1, 1]) {
    const ex = CX + s * 10.5, ey = 44.5;
    ln(g, brow, 1.6, [[ex - 4.2, ey - 10.5], [ex, ey - 12.2], [ex + 4.2, ey - 10.8]]);
    if (win) { g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(ex - 5, ey + 1); g.quadraticCurveTo(ex, ey - 6, ex + 5, ey + 1); g.stroke(); continue; }
    g.fillStyle = '#ffffff'; g.fill(ell(ex, ey, 5.3, 6.2));
    const ir = g.createLinearGradient(0, ey - 5, 0, ey + 5); ir.addColorStop(0, '#3a2440'); ir.addColorStop(1, '#b8743a');
    g.fillStyle = ir; g.fill(ell(ex + s * 0.3, ey + 0.8, 4, 5.1));
    g.fillStyle = '#1a1426'; g.fill(ell(ex + s * 0.3, ey + 1.2, 1.9, 2.7));
    g.fillStyle = '#ffffff'; g.fill(ell(ex - 1.6, ey - 1.6, 1.5, 1.5)); g.fill(ell(ex + 1.6, ey + 2.6, 0.7, 0.7));
    g.strokeStyle = INK; g.lineWidth = 2.1; g.beginPath(); g.moveTo(ex - 5.8, ey - 2.6); g.quadraticCurveTo(ex, ey - 8.4, ex + 5.8, ey - 2.8); g.stroke();
    ln(g, INK, 1.4, [[ex + s * 5.6, ey - 3], [ex + s * 7.4, ey - 5.2]]);
    ln(g, shd(sk, 0.62), 0.7, [[ex - 3, ey + 6.5], [ex + 3, ey + 6.5]]);
  }
  ln(g, shd(sk, 0.66), 0.9, [[CX + 0.6, 50.5], [CX - 0.4, 53]]);
  if (win) { const m = new Path2D(); m.moveTo(CX - 5.5, 56); m.quadraticCurveTo(CX, 64, CX + 5.5, 56); m.closePath(); g.fillStyle = '#7a2436'; g.fill(m); g.fillStyle = '#ff8a9a'; g.fill(ell(CX, 59.5, 2.6, 1.4)); }
  else { g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.moveTo(CX - 4.5, 56.5); g.quadraticCurveTo(CX, 60, CX + 4.5, 56.5); g.stroke(); }
  if (glasses) { g.strokeStyle = '#2a2440'; g.lineWidth = 1.3; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(CX + s * 10.5, 44.5, 6.8, 6.4, 0, 0, Math.PI * 2); g.stroke(); } ln(g, '#2a2440', 1.2, [[CX - 3.8, 43.5], [CX + 3.8, 43.5]]); g.fillStyle = 'rgba(190,230,255,0.18)'; g.fill(ell(CX - 10.5, 44.5, 6, 5.6)); g.fill(ell(CX + 10.5, 44.5, 6, 5.6)); }
}
function drawCap(g) {
  const c = '#d8434a', p = new Path2D(); p.moveTo(CX - 24, 26); p.bezierCurveTo(CX - 24, 2, CX + 24, 2, CX + 24, 26); p.closePath();
  sf(g, p, c); sf(g, polyS([[CX - 26, 24], [CX + 22, 24], [CX + 31, 29], [CX - 26, 30]]), shd(c, 0.85)); g.fillStyle = '#f4f2f6'; g.fill(ell(CX, 13, 4, 3.2));
}
// --- capelli: forma posteriore e frangia per ogni taglio ---
function shine(g, hc) { g.strokeStyle = lit(hc, 0.45); g.globalAlpha = 0.7; g.lineWidth = 2.2; g.beginPath(); g.moveTo(CX - 13, 15); g.quadraticCurveTo(CX - 2, 9, CX + 9, 13); g.stroke(); g.globalAlpha = 1; }
function crownPath(edge) { // calotta sopra la testa + bordo della frangia (da destra a sinistra)
  const p = new Path2D(); p.moveTo(CX - 25, 40); p.bezierCurveTo(CX - 26, 0, CX + 26, 0, CX + 25, 40); for (const [x, y] of edge) p.lineTo(x, y); p.closePath(); return p;
}
function strands(g, hc, pts) { for (const [x, y] of pts) ln(g, shd(hc, 0.72), 0.8, [[CX + (x - CX) * 0.35, 12], [x, y]]); }
const HAIR_BACK = {
  bob: (g, c) => sf(g, polyS([[CX - 27, 28], [CX, 2], [CX + 27, 28], [CX + 29, 64], [CX + 20, 70], [CX - 20, 70], [CX - 29, 64]]), shd(c, 0.86)),
  long: (g, c) => sf(g, polyS([[CX - 27, 28], [CX, 2], [CX + 27, 28], [CX + 31, 80], [CX + 32, 110], [CX + 16, 114], [CX - 16, 114], [CX - 32, 110], [CX - 31, 80]]), shd(c, 0.86)),
  braids: (g, c) => sf(g, polyS([[CX - 26, 28], [CX, 2], [CX + 26, 28], [CX + 27, 60], [CX - 27, 60]]), shd(c, 0.86)),
  pony: (g, c) => { sf(g, cap(CX + 20, 14, CX + 33, 58, 8.5, 4.5), c); sf(g, cap(CX + 30, 50, CX + 27, 74, 5, 2.5), c); g.fillStyle = '#e0486a'; g.fill(ell(CX + 20, 14, 4, 4)); },
  bun: (g, c) => { sf(g, ell(CX, 6, 11, 9.5), c); },
  curly: (g, c) => { for (let a = 0; a <= 14; a++) { const t = Math.PI * (0.9 + a / 14 * 1.2); sf(g, ell(CX + Math.cos(t) * 26, 32 + Math.sin(t) * 26, 9, 9), c); } for (const s of [-1, 1]) { sf(g, ell(CX + s * 27, 50, 8, 8), c); sf(g, ell(CX + s * 25, 61, 6.5, 6.5), c); } },
  spiky: (g, c) => { const pts = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (0.92 + i / 12 * 1.16), r = i % 2 ? 26 : 34; pts.push([CX + Math.cos(a) * r, 33 + Math.sin(a) * r]); } pts.push([CX + 25, 46], [CX - 25, 46]); sf(g, poly(pts), shd(c, 0.9)); },
  short: (g, c) => sf(g, polyS([[CX - 25, 30], [CX, 3], [CX + 25, 30], [CX + 25.5, 46], [CX - 25.5, 46]]), shd(c, 0.86)),
  swoop: (g, c) => sf(g, polyS([[CX - 25, 30], [CX, 3], [CX + 25, 30], [CX + 25.5, 46], [CX - 25.5, 46]]), shd(c, 0.86)),
  buzz: null,
};
const HAIR_FRONT = {
  spiky: (g, c) => {
    for (const t of [[[CX - 16, 14], [CX - 22, 1], [CX - 7, 8]], [[CX - 6, 8], [CX - 2, -1], [CX + 6, 7]], [[CX + 6, 8], [CX + 18, 1], [CX + 15, 14]]]) sf(g, poly(t), c);
    sf(g, crownPath([[CX + 25, 40], [CX + 23, 29], [CX + 18, 36], [CX + 13, 25], [CX + 8, 35], [CX + 2, 24], [CX - 4, 35], [CX - 10, 25], [CX - 15, 36], [CX - 20, 28], [CX - 25, 40]]), c);
    strands(g, c, [[CX + 13, 25], [CX + 2, 24], [CX - 10, 25]]); shine(g, c);
  },
  bob: (g, c) => {
    sf(g, crownPath([[CX + 26, 46], [CX + 24, 31], [CX + 16, 32.5], [CX + 8, 31.5], [CX, 33], [CX - 8, 31.5], [CX - 16, 32.5], [CX - 24, 31], [CX - 26, 46]]), c);
    for (const s of [-1, 1]) sf(g, polyS([[CX + s * 26, 32], [CX + s * 19.5, 35], [CX + s * 20.5, 63], [CX + s * 27.5, 66]]), c);
    strands(g, c, [[CX + 8, 31.5], [CX - 8, 31.5]]); shine(g, c);
  },
  short: (g, c) => { sf(g, crownPath([[CX + 25, 40], [CX + 23, 31], [CX + 17, 30], [CX + 12, 33], [CX + 6, 28], [CX, 32], [CX - 7, 28], [CX - 13, 33], [CX - 19, 30], [CX - 23, 32], [CX - 25, 40]]), c); shine(g, c); },
  swoop: (g, c) => { sf(g, crownPath([[CX + 25, 40], [CX + 24, 27], [CX + 10, 23], [CX - 2, 28], [CX - 12, 36], [CX - 17, 40], [CX - 20, 33], [CX - 25, 40]]), c); strands(g, c, [[CX - 2, 28], [CX - 12, 36]]); shine(g, c); },
  long: (g, c) => {
    sf(g, crownPath([[CX + 26, 48], [CX + 24, 30], [CX + 10, 24], [CX + 2, 30], [CX, 24], [CX - 2, 30], [CX - 10, 24], [CX - 24, 30], [CX - 26, 48]]), c);
    for (const s of [-1, 1]) sf(g, polyS([[CX + s * 26, 32], [CX + s * 19, 36], [CX + s * 19.5, 80], [CX + s * 27, 86]]), c); shine(g, c);
  },
  braids: (g, c) => {
    sf(g, crownPath([[CX + 26, 46], [CX + 24, 30], [CX + 10, 24], [CX + 1, 30], [CX - 1, 30], [CX - 10, 24], [CX - 24, 30], [CX - 26, 46]]), c);
    for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) sf(g, ell(CX + s * (24 - i * 0.6), 56 + i * 8, 4.6, 5.2), c); g.fillStyle = '#e0486a'; g.fill(ell(CX + s * 20.6, 104, 3, 2)); }
    shine(g, c);
  },
  pony: (g, c) => { sf(g, crownPath([[CX + 25, 40], [CX + 22, 27], [CX + 10, 21], [CX, 25], [CX - 10, 21], [CX - 22, 27], [CX - 25, 40]]), c); strands(g, c, [[CX + 10, 21], [CX - 10, 21]]); shine(g, c); },
  bun: (g, c) => { sf(g, crownPath([[CX + 25, 40], [CX + 22, 27], [CX + 10, 21], [CX, 25], [CX - 10, 21], [CX - 22, 27], [CX - 25, 40]]), c); for (const s of [-1, 1]) sf(g, cap(CX + s * 21, 30, CX + s * 21.5, 48, 2.4, 1.4), c); g.fillStyle = '#e0486a'; g.fillRect(CX - 7, 12, 14, 2.6); shine(g, c); },
  curly: (g, c) => { sf(g, crownPath([[CX + 26, 40], [CX + 22, 32], [CX + 18, 27], [CX + 12, 32], [CX + 6, 26], [CX, 31], [CX - 6, 26], [CX - 12, 32], [CX - 18, 27], [CX - 22, 32], [CX - 26, 40]]), c); for (const [x, y] of [[CX - 12, 15], [CX + 4, 11], [CX + 15, 19]]) { g.strokeStyle = lit(c, 0.35); g.lineWidth = 1.1; g.beginPath(); g.arc(x, y, 3.2, Math.PI, Math.PI * 1.9); g.stroke(); } },
  buzz: (g, c) => { const p = new Path2D(); p.moveTo(CX - 23.5, 36); p.bezierCurveTo(CX - 24, 5, CX + 24, 5, CX + 23.5, 36); p.lineTo(CX + 21, 24); p.quadraticCurveTo(CX, 16, CX - 21, 24); p.closePath(); sf(g, p, shd(c, 0.92)); },
};

const HEROVAR = new Map();
function heroVariant(pose, lk = heroLook()) {
  if (pose !== 'win') pose = 'front';
  const id = pose + heroKey(lk); if (HEROVAR.has(id)) return HEROVAR.get(id);
  const c = mkCanvas(HU * HR, HV * HR), g = c.getContext('2d');
  drawHeroArt(g, lk, pose);
  HEROVAR.set(id, c); if (HEROVAR.size > 40) HEROVAR.delete(HEROVAR.keys().next().value);
  return c;
}
const heroHas = pose => pose !== 'back';
// disegna il protagonista con piede in (x, y) alto hgt
function drawHero(g, pose, x, y, hgt, o = {}) {
  const c = heroVariant(pose, o.look); if (!c) return false;
  const t = o.t ?? world.t, breathe = o.still ? 0 : Math.sin(t * 2.4) * 0.012;
  const hh = hgt * HV / 216 * (1 + breathe), ww = hh * c.width / c.height;
  g.save(); g.globalAlpha *= o.alpha ?? 1;
  g.translate(x, y); if (o.mirror) g.scale(-1, 1);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, -ww / 2, -hh + hh * 6 / HV, ww, hh);
  g.restore(); return true;
}

// =============================================================
//  SPRITE PIXEL 16x16 COSTRUITO DAGLI STESSI STRATI
// =============================================================
// gambe del profilo per i personaggi pixel (people.js)
const SIDE_LEGS = [['....kppppk......', '...kpp.kppk.....', '..kqqk..kqqk....'], ['....kppppk......', '.....kpppk......', '.....kqqqk......']];
function heroSprPal(lk) {
  const C = heroColors(lk);
  return { k: INK, h: C.hair, H: shd(C.hair, 0.7), s: C.skin, S: shd(C.skin, 0.84), e: '#1a1426', w: '#ffffff', j: C.outer, J: shd(C.outer, 0.72), t: C.top, T: shd(C.top, 0.78),
    m: stripeCol(C.top), p: C.pants, P: shd(C.pants, 0.72), q: C.shoes, Q: shd(C.shoes, 0.75), a: '#a8703a', r: '#d8574a', x: '#e8b84a', c: '#d8434a', C: '#a02a36', g: '#2a2440', o: '#f4f2f6' };
}
// costruisce la griglia di un fotogramma: dir down|up|left, step 0|1|2, run, blink
function heroGrid(lk, dir, step, run, blink) {
  const M = Array.from({ length: 16 }, () => Array(16).fill('.'));
  const put = (x, y, c) => { if (x >= 0 && x < 16 && y >= 0 && y < 16) M[y][x] = c; };
  const row = (y, x0, x1, c) => { for (let x = x0; x <= x1; x++) put(x, y, c); };
  const cut = heroCut(lk), top = heroK(lk, 'top'), outer = heroK(lk, 'outer'), legs = heroK(lk, 'legs'), feet = heroK(lk, 'feet'), acc = heroK(lk, 'acc');
  const closed = outer === 'wind' || outer === 'track', side = outer ? 'j' : (top === 'stripe' ? 'm' : 't'), sideD = outer ? 'J' : 'T';
  const center = closed ? 'j' : 't', armC = outer && outer !== 'vest' ? 'j' : top === 'tank' ? 's' : 't';
  const longL = ['pants', 'jeans', 'jogger', 'overall', 'leggings'].includes(legs), legC = longL ? 'p' : feet === 'boots' ? 'q' : 's';
  if (dir === 'down' || dir === 'up') {
    const back = dir === 'up';
    // busto
    row(10, 3, 12, side); row(11, 2, 13, side); row(12, 2, 13, side);
    for (const y of [11, 12]) { put(3, y, sideD); put(12, y, sideD); }
    if (!back) {
      row(10, 6, 9, center); row(11, 6, 9, center); row(12, 6, 9, center);
      if (top !== 'turtle' && !closed) { put(7, 10, 's'); put(8, 10, 's'); } else if (closed) { put(7, 10, 'J'); put(8, 10, 'J'); }
      if (top === 'stripe' && !closed) { row(11, 6, 9, 'm'); }
      if (legs === 'overall') { row(12, 5, 10, 'p'); put(5, 11, 'p'); put(10, 11, 'p'); }
      if (outer === 'track' || outer === 'wind') put(7, 11, outer === 'track' ? 'o' : 'J');
      if (acc === 'bag') { put(4, 12, 'a'); put(5, 11, 'a'); put(6, 10, 'a'); put(9, 10, 'a'); }
      if (acc === 'pack') { put(4, 10, 'r'); put(11, 10, 'r'); }
    } else {
      if (outer === 'hoodie') row(10, 5, 10, 'J');
      if (acc === 'pack') { row(10, 5, 10, 'r'); row(11, 4, 11, 'r'); row(12, 5, 10, 'C'); }
    }
    put(2, 11, armC); put(13, 11, armC);
    if (!run) { put(2, 12, 's'); put(13, 12, 's'); } else { put(2, 12, '.'); put(13, 12, '.'); }
    if (acc === 'scarf') { row(10, 5, 10, 'x'); if (!back) put(9, 11, 'x'); }
    // gambe
    if (legs === 'skirt') row(13, 3, 12, 'p'); else row(13, 4, 11, legs === 'overall' || longL ? 'p' : 'p');
    if (legs === 'cargo') { put(4, 13, 'P'); put(11, 13, 'P'); }
    if (outer === 'coat') { for (const y of [13, 14]) { put(4, y, 'j'); put(11, y, 'j'); } }
    row(14, 4, 6, legC); row(14, 9, 11, legC);
    if (outer === 'coat') { put(4, 14, 'j'); put(11, 14, 'j'); }
    row(15, 4, 5, 'q'); row(15, 10, 11, 'q');
    if (step === 1) { row(15, 10, 11, '.'); row(14, 9, 11, '.'); row(14, 10, 11, 'q'); }
    if (step === 2) { row(15, 4, 5, '.'); row(14, 4, 6, '.'); row(14, 4, 5, 'q'); }
    // testa
    if (back) { row(9, 5, 10, 'S'); }
    else {
      row(5, 4, 11, 's'); row(6, 4, 11, 's'); row(7, 4, 11, 's'); row(8, 4, 11, 's'); row(9, 5, 10, 's'); put(5, 9, 'S'); put(10, 9, 'S');
      if (!blink) { put(5, 7, 'e'); put(6, 7, 'w'); put(9, 7, 'w'); put(10, 7, 'e'); }
      if (acc === 'glasses') { put(4, 7, 'g'); put(7, 7, 'g'); put(8, 7, 'g'); put(11, 7, 'g'); }
    }
    hairDown(cut, back, put, row);
    if (acc === 'cap') { row(1, 5, 10, 'c'); row(2, 4, 11, 'c'); row(3, 3, 12, 'c'); if (!back) row(4, 3, 12, 'C'); }
  } else { // left (right = specchio)
    row(10, 5, 9, side); row(11, 4, 10, side); row(12, 4, 10, side); put(10, 11, sideD); put(10, 12, sideD);
    if (!closed) { put(4, 11, center); put(4, 12, center); put(5, 10, center); }
    if (legs === 'overall') { put(4, 12, 'p'); put(5, 12, 'p'); }
    if (top === 'stripe' && !outer) row(11, 4, 10, 'm');
    put(6, 11, armC); put(7, 11, armC); put(6, 12, armC); put(run ? 5 : 6, run ? 11 : 13, 's');
    if (acc === 'bag') { put(8, 12, 'a'); put(9, 11, 'a'); }
    if (acc === 'pack') { put(10, 10, 'r'); put(10, 11, 'r'); put(11, 11, 'r'); put(10, 12, 'r'); put(11, 12, 'r'); }
    if (acc === 'scarf') row(10, 5, 8, 'x');
    if (outer === 'hoodie') { put(9, 10, 'J'); put(10, 10, 'J'); }
    if (legs === 'skirt') row(13, 4, 9, 'p'); else row(13, 5, 8, 'p');
    if (outer === 'coat') { put(9, 13, 'j'); }
    if (step === 1) { row(14, 4, 5, legC); row(14, 8, 9, legC); row(15, 3, 4, 'q'); row(15, 9, 10, 'Q'); }
    else if (step === 2) { row(14, 6, 8, legC); row(15, 6, 8, 'q'); }
    else { row(14, 5, 6, legC); row(14, 8, 9, legC); row(15, 5, 6, 'q'); row(15, 8, 9, 'Q'); }
    // testa di profilo
    row(5, 3, 8, 's'); row(6, 3, 8, 's'); row(7, 3, 8, 's'); row(8, 3, 8, 's'); row(9, 4, 7, 'S');
    if (!blink) { put(3, 7, 'e'); put(4, 7, 'w'); }
    if (acc === 'glasses') { put(3, 6, 'g'); put(5, 7, 'g'); put(6, 6, 'g'); }
    hairLeft(cut, put, row);
    if (acc === 'cap') { row(1, 5, 9, 'c'); row(2, 4, 10, 'c'); row(3, 3, 11, 'c'); row(4, 1, 5, 'C'); }
  }
  // contorno automatico
  const out = M.map(r => r.slice());
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    if (M[y][x] !== '.') continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const v = M[y + dy] && M[y + dy][x + dx]; return v && v !== '.'; })) out[y][x] = 'k';
  }
  return out;
}
function hairDown(cut, back, put, row) {
  const h = 'h', H = 'H';
  if (cut === 'buzz') { row(2, 6, 9, H); row(3, 4, 11, H); row(4, 4, 11, H); if (back) { row(5, 4, 11, H); row(6, 4, 11, H); row(7, 5, 10, 's'); row(8, 5, 10, 's'); } return; }
  if (cut === 'curly') { row(2, 5, 10, h); row(3, 3, 12, h); row(4, 2, 13, h); for (let x = 2; x <= 13; x += 2) put(x, 4, H); for (const y of [5, 6, 7]) { put(2, y, y % 2 ? H : h); put(3, y, h); put(12, y, h); put(13, y, y % 2 ? h : H); } put(1, 0, '.'); }
  else { row(2, 5, 10, h); row(3, 4, 11, h); row(4, 3, 12, h); put(3, 4, H); put(12, 4, H); }
  if (back) {
    for (let y = 5; y <= 8; y++) row(y, 3, 12, y > 6 ? H : h);
    if (cut === 'bob') { row(9, 3, 12, H); }
    if (cut === 'long') { row(9, 4, 11, H); row(10, 4, 11, h); row(11, 5, 10, h); row(12, 5, 10, H); }
    if (cut === 'pony') { row(4, 7, 8, 'c'); for (let y = 5; y <= 11; y++) { put(7, y, y % 2 ? h : H); put(8, y, h); } }
    if (cut === 'braids') for (let y = 9; y <= 12; y++) { put(5, y, y % 2 ? h : H); put(10, y, y % 2 ? H : h); }
    if (cut === 'bun') row(1, 6, 9, h);
    if (cut === 'spiky') { put(5, 1, h); put(8, 1, h); put(10, 1, h); }
    return;
  }
  if (cut === 'spiky') { put(5, 1, h); put(8, 1, h); put(10, 1, h); put(5, 5, h); put(6, 5, h); put(9, 5, h); for (const y of [5, 6, 7, 8]) { put(3, y, H); put(12, y, H); } }
  if (cut === 'short') { put(4, 5, H); put(5, 5, h); put(10, 5, h); put(11, 5, H); for (const y of [5, 6]) { put(3, y, H); put(12, y, H); } }
  if (cut === 'swoop') { row(5, 4, 8, h); put(4, 6, h); put(5, 6, h); put(11, 5, H); for (const y of [5, 6]) { put(3, y, H); put(12, y, H); } }
  if (cut === 'bob') { row(5, 4, 11, h); put(4, 5, H); put(11, 5, H); for (let y = 5; y <= 9; y++) { put(3, y, H); put(12, y, H); } put(4, 9, H); put(11, 9, H); }
  if (cut === 'long' || cut === 'braids') { put(4, 5, h); put(5, 5, h); put(10, 5, h); put(11, 5, h); for (let y = 5; y <= 9; y++) { put(3, y, H); put(12, y, H); } }
  if (cut === 'long') for (const y of [10, 11]) { put(3, y, H); put(12, y, H); }
  if (cut === 'braids') for (let y = 10; y <= 12; y++) { put(3, y, y % 2 ? h : H); put(12, y, y % 2 ? H : h); }
  if (cut === 'pony') { put(4, 5, H); put(11, 5, H); put(3, 5, H); put(12, 5, H); row(1, 10, 11, h); put(12, 2, h); }
  if (cut === 'bun') { row(1, 6, 9, h); put(4, 5, H); put(11, 5, H); put(3, 5, H); put(12, 5, H); }
  if (cut === 'curly') { for (let x = 4; x <= 11; x++) if (x % 2 === 0) put(x, 5, h); }
}
function hairLeft(cut, put, row) {
  const h = 'h', H = 'H';
  if (cut === 'buzz') { row(2, 5, 9, H); row(3, 4, 10, H); row(4, 4, 10, H); row(5, 8, 10, H); row(6, 9, 10, H); return; }
  row(2, 5, 9, h); row(3, 4, 10, h); row(4, 3, 11, h); for (let y = 5; y <= 8; y++) row(y, 8, 11, y > 6 ? H : h); row(9, 8, 9, H);
  if (cut === 'curly') { row(2, 4, 10, h); row(3, 3, 11, h); row(4, 2, 12, h); for (let y = 5; y <= 8; y++) { put(12, y, y % 2 ? H : h); } put(2, 5, h); }
  if (cut === 'spiky') { put(6, 1, h); put(9, 1, h); put(11, 2, h); put(12, 3, h); put(3, 5, h); put(4, 5, h); }
  if (cut === 'short' || cut === 'bun' || cut === 'pony') { put(3, 5, h); }
  if (cut === 'swoop') { row(5, 3, 6, h); put(3, 6, h); }
  if (cut === 'bob') { row(5, 3, 5, h); row(9, 7, 10, H); row(10, 8, 10, H); }
  if (cut === 'long') { put(3, 5, h); for (let y = 9; y <= 12; y++) row(y, 9, 11, H); }
  if (cut === 'braids') { put(3, 5, h); for (let y = 9; y <= 12; y++) put(9, y, y % 2 ? h : H); }
  if (cut === 'pony') { row(3, 11, 12, 'c'); for (let y = 3; y <= 8; y++) { put(12, y, h); put(13, y, y > 5 ? H : h); } }
  if (cut === 'bun') { row(1, 7, 10, h); }
}
const HEROSPR = {};
// frame: 0 fermo, 1 passo A, 2 passo B, 3 battito di ciglia, 4 corsa A, 5 corsa B
function heroSprite(lk = heroLook()) {
  const id = heroKey(lk); if (HEROSPR[id]) return HEROSPR[id];
  const pal = heroSprPal(lk), out = {};
  for (const dir of ['down', 'up', 'left', 'right']) {
    out[dir] = [0, 1, 2, 3, 4, 5].map(f => {
      const step = f === 1 || f === 4 ? 1 : f === 2 || f === 5 ? 2 : 0;
      const grid = heroGrid(lk, dir === 'right' ? 'left' : dir, step, f >= 4, f === 3);
      const c = mkCanvas(16, 16), g = c.getContext('2d');
      grid.forEach((r, y) => r.forEach((ch, x) => { if (ch !== '.') px(g, dir === 'right' ? 15 - x : x, y, pal[ch] || '#f0f'); }));
      return c;
    });
  }
  return (HEROSPR[id] = out);
}
function refreshHero() { if (world.player) world.player.spr = heroSprite(); }

// =============================================================
//  SCHERMATA DI CREAZIONE DEL PERSONAGGIO — a schede
// =============================================================
const HC_TABS = [
  { n: 'Corpo', secs: [{ l: 'Aspetto', st: 'body' }, { l: 'Carnagione', co: 'skin' }] },
  { n: 'Capelli', secs: [{ l: 'Taglio', st: 'cut', co: 'hair' }] },
  { n: 'Sopra', secs: [{ l: 'Maglia', st: 'top', co: 'topC' }, { l: 'Giacca', st: 'outer', co: 'jacket' }] },
  { n: 'Sotto', secs: [{ l: 'Pantaloni', st: 'legs', co: 'pants' }] },
  { n: 'Extra', secs: [{ l: 'Scarpe', st: 'feet', co: 'shoes' }, { l: 'Accessorio', st: 'acc' }] },
];
class HeroCreator {
  constructor() {
    this.lk = { ...DEFAULT_LOOK, ...(G.look || {}) };
    if ((this.lk.cut ?? -1) < 0) this.lk.cut = HERO_OPTS.cut.findIndex(c => c.k === heroCut(this.lk));
    this.tab = 0; this.fi = 0; this.act = 1; this.t = 0; this.turn = 0;
  }
  get L() { // geometria del pannello di destra
    const x0 = Math.round(W * 0.47), x1 = W - 6;
    return { x0, x1, pw: x1 - x0 };
  }
  focusList() { const f = [{ t: 'tabs' }]; for (const s of HC_TABS[this.tab].secs) { if (s.st) f.push({ t: 'st', s }); if (s.co) f.push({ t: 'co', s }); } f.push({ t: 'act' }); return f; }
  // posizioni di sezioni, righe di stile e campioni di colore
  layout() {
    const { x0, pw } = this.L, out = []; let y = 36;
    for (const s of HC_TABS[this.tab].secs) {
      const sec = { s, y }; y += 9;
      if (s.st) { sec.st = { x: x0, y, w: pw, h: 15 }; y += 18; }
      if (s.co) {
        const n = HERO_OPTS[s.co].length, cols = n > 8 ? 8 : n, rows = Math.ceil(n / cols), cw = pw / cols, chh = 11;
        sec.cells = []; for (let i = 0; i < n; i++) sec.cells.push({ i, x: x0 + (i % cols) * cw, y: y + Math.floor(i / cols) * chh, w: cw, h: chh });
        y += rows * chh + 2;
      }
      y += 5; out.push(sec);
    }
    return out;
  }
  tabRect(i) { const { x0, pw } = this.L, w = pw / HC_TABS.length; return { x: x0 + i * w, y: 8, w, h: 20 }; }
  actRect(i) { const { x0, pw } = this.L, w = (pw - 4) / 2; return { x: x0 + i * (w + 4), y: H - 25, w, h: 18 }; }
  setTab(i) { this.tab = (i + HC_TABS.length) % HC_TABS.length; Sound.sfx('blip'); }
  change(key, d) {
    const n = HERO_OPTS[key].length; this.lk[key] = ((this.lk[key] ?? 0) + d + n) % n; Sound.sfx('blip');
  }
  random() {
    for (const k of ['skin', 'hair', 'cut', 'top', 'topC', 'outer', 'jacket', 'legs', 'pants', 'feet', 'shoes', 'acc']) this.lk[k] = Math.floor(Math.random() * HERO_OPTS[k].length);
    if (Math.random() < 0.3) this.lk.acc = 1;
    Sound.sfx('select');
  }
  update(dt) {
    this.t += dt; this.turn += dt;
    const F = this.focusList(); if (this.fi >= F.length) this.fi = F.length - 1;
    const old = this.fi;
    if (input.pressed.up) this.fi = (this.fi + F.length - 1) % F.length;
    if (input.pressed.down) this.fi = (this.fi + 1) % F.length;
    if (old !== this.fi) Sound.sfx('blip');
    const f = F[this.fi], lr = input.pressed.left ? -1 : input.pressed.right ? 1 : 0;
    if (lr) {
      if (f.t === 'tabs') this.setTab(this.tab + lr);
      else if (f.t === 'st') this.change(f.s.st, lr);
      else if (f.t === 'co') this.change(f.s.co, lr);
      else { this.act = lr > 0 ? 1 : 0; Sound.sfx('blip'); }
    }
    if (input.pressed.a) {
      if (f.t === 'tabs') this.setTab(this.tab + 1);
      else if (f.t === 'st') this.change(f.s.st, 1);
      else if (f.t === 'co') this.change(f.s.co, 1);
      else if (this.act === 1) return this.done(); else this.random();
    }
    if (input.pressed.b && f.t !== 'tabs') { this.fi = 0; Sound.sfx('blip'); }
    if (input.tap) {
      const p = input.tap;
      for (let i = 0; i < HC_TABS.length; i++) if (inRect(p, this.tabRect(i))) { this.setTab(i); this.fi = 0; return; }
      for (let i = 0; i < 2; i++) if (inRect(p, this.actRect(i))) { this.act = i; this.fi = this.focusList().length - 1; if (i === 1) return this.done(); this.random(); return; }
      const lay = this.layout(), F2 = this.focusList();
      for (const sec of lay) {
        if (sec.st && inRect(p, sec.st)) { this.fi = F2.findIndex(f => f.t === 'st' && f.s === sec.s); this.change(sec.s.st, p.x < sec.st.x + sec.st.w / 2 ? -1 : 1); return; }
        if (sec.cells) for (const c of sec.cells) if (inRect(p, c)) { this.fi = F2.findIndex(f => f.t === 'co' && f.s === sec.s); this.lk[sec.s.co] = c.i; Sound.sfx('blip'); return; }
      }
      if (p.x < this.L.x0) { this.turn = Math.ceil(this.turn / 1.6) * 1.6; Sound.sfx('blip'); }
    }
  }
  done() { Sound.sfx('select'); G.look = { ...this.lk }; refreshHero(); closeUI(this, this.lk); }
  draw() {
    const t = this.t, { x0, pw } = this.L;
    const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#141038'); bg.addColorStop(1, '#3a2a70');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t + i)); ctx.fillStyle = '#fff'; ctx.fillRect((i * 71) % W, (i * 43) % H, 1, 1); }
    ctx.globalAlpha = 1;
    txtO('CHI SEI?', W * 0.22, 14, 9, COL.gold, 'center', 900, COL.ink, 2.2);
    // ritratto
    const cx = W * 0.2, base = H - 8;
    const glow = ctx.createRadialGradient(cx, base - 70, 4, cx, base - 70, 80); glow.addColorStop(0, 'rgba(127,240,255,0.22)'); glow.addColorStop(1, 'rgba(127,240,255,0)');
    ctx.fillStyle = glow; ctx.fillRect(cx - 80, base - 150, 160, 160);
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(cx, base, 26, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    drawHero(ctx, 'front', cx, base, 140, { look: this.lk, t });
    // omino pixel che gira su sé stesso camminando
    const dirs = ['down', 'left', 'up', 'right'], dir = dirs[Math.floor(this.turn / 1.6) % 4], fr = [1, 0, 2, 0][Math.floor(t * 6) % 4];
    const spr = heroSprite(this.lk)[dir][fr], sx = Math.min(W * 0.39, x0 - 24), sy = H - 50;
    panel(sx - 19, sy - 6, 38, 52, 'rgba(255,255,255,0.06)', 8);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(spr, sx - 16, sy - (fr ? 1 : 0), 32, 32);
    txt('tocca per girare', sx, sy + 41, 5.4, COL.dim, 'center', 600);
    // schede
    const F = this.focusList(), f = F[Math.min(this.fi, F.length - 1)];
    panel(x0 - 3, 5, pw + 6, H - 34, COL.panel, 7);
    HC_TABS.forEach((tb, i) => {
      const r = this.tabRect(i), on = i === this.tab, foc = on && f.t === 'tabs';
      if (on) { rr(r.x + 1, r.y, r.w - 2, r.h, 5); ctx.fillStyle = 'rgba(74,62,150,0.95)'; ctx.fill(); if (foc) { ctx.strokeStyle = COL.accent; ctx.lineWidth = 0.9; ctx.stroke(); } }
      tabIcon(i, r.x + r.w / 2, r.y + 7, on ? COL.gold : COL.dim);
      txt(tb.n, r.x + r.w / 2, r.y + 17, 5.8, on ? COL.text : COL.dim, 'center', 800);
    });
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x0, 30, pw, 0.6);
    // sezioni della scheda
    for (const sec of this.layout()) {
      const s = sec.s, colName = s.co ? HERO_OPTS[s.co][this.lk[s.co] ?? 0].n : '';
      txt(s.l.toUpperCase(), x0 + 2, sec.y + 6, 5.6, COL.dim, 'left', 800);
      if (s.co && s.st) txt(colName, x0 + pw - 2, sec.y + 6, 5.6, COL.accent, 'right', 700);
      if (sec.st) {
        const r = sec.st, foc = f.t === 'st' && f.s === s, n = HERO_OPTS[s.st].length, v = this.lk[s.st] ?? 0;
        rr(r.x, r.y, r.w, r.h, 5); ctx.fillStyle = foc ? 'rgba(74,62,150,0.95)' : 'rgba(255,255,255,0.06)'; ctx.fill();
        if (foc) { ctx.strokeStyle = COL.accent; ctx.lineWidth = 0.9; ctx.stroke(); }
        txt('◀', r.x + 7, r.y + 10.5, 6.5, foc ? COL.accent : COL.dim, 'center'); txt('▶', r.x + r.w - 7, r.y + 10.5, 6.5, foc ? COL.accent : COL.dim, 'center');
        txt(HERO_OPTS[s.st][v].n, r.x + r.w / 2, r.y + 10.3, 7, COL.text, 'center', 800);
        txt(`${v + 1}/${n}`, r.x + r.w - 15, r.y + 10, 5.4, COL.dim, 'right', 600);
      }
      if (sec.cells) {
        const foc = f.t === 'co' && f.s === s, cur = this.lk[s.co] ?? 0;
        if (!s.st) txt(colName, x0 + pw - 2, sec.y + 6, 5.6, COL.accent, 'right', 700);
        for (const c of sec.cells) {
          const col = heroColors({ ...this.lk, [s.co]: c.i })[COLOR_OF[s.co]], sel = c.i === cur;
          const w = Math.min(c.w - 3, 18), hh = 8, x = c.x + (c.w - w) / 2, y = c.y + 1.5;
          if (sel) { rr(x - 1.6, y - 1.6, w + 3.2, hh + 3.2, 3.5); ctx.strokeStyle = foc ? COL.accent : COL.gold; ctx.lineWidth = 1.1; ctx.stroke(); }
          rr(x, y, w, hh, 2.5); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 0.5; ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(x + 1.5, y + 1.2, w - 3, 1.4);
        }
      }
    }
    // azioni
    ['⟳ Casuale', '✓ Conferma'].forEach((l, i) => {
      const r = this.actRect(i), foc = f.t === 'act' && this.act === i;
      panel(r.x, r.y, r.w, r.h, foc ? 'rgba(74,62,150,0.95)' : COL.panel, 6);
      if (foc) { rr(r.x, r.y, r.w, r.h, 6); ctx.strokeStyle = i ? COL.gold : COL.accent; ctx.lineWidth = 1; ctx.stroke(); }
      txt(l, r.x + r.w / 2, r.y + 12, 7, i ? COL.gold : COL.text, 'center', 900);
    });
    txt(IS_TOUCH ? 'tocca per scegliere e cambiare' : '▲▼ scegli · ◀▶ cambia · A conferma', W * 0.22, 22, 5.8, COL.dim, 'center', 600);
  }
}
// icone delle schede
function tabIcon(i, x, y, c) {
  ctx.save(); ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineWidth = 0.9; ctx.lineJoin = 'round';
  ctx.beginPath();
  if (i === 0) { ctx.arc(x, y - 2.2, 2, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 3.6, y + 4); ctx.quadraticCurveTo(x, y - 1.6, x + 3.6, y + 4); ctx.fill(); }
  else if (i === 1) { ctx.moveTo(x - 4, y + 3); ctx.quadraticCurveTo(x - 4.5, y - 4.5, x, y - 4); ctx.quadraticCurveTo(x + 4.5, y - 4.5, x + 4, y + 3); ctx.lineTo(x + 2.4, y - 0.5); ctx.lineTo(x - 2.4, y - 0.5); ctx.closePath(); ctx.fill(); }
  else if (i === 2) { ctx.moveTo(x - 1.8, y - 4); ctx.lineTo(x - 5, y - 2.4); ctx.lineTo(x - 4, y + 0.4); ctx.lineTo(x - 2.6, y - 0.4); ctx.lineTo(x - 2.6, y + 4); ctx.lineTo(x + 2.6, y + 4); ctx.lineTo(x + 2.6, y - 0.4); ctx.lineTo(x + 4, y + 0.4); ctx.lineTo(x + 5, y - 2.4); ctx.lineTo(x + 1.8, y - 4); ctx.quadraticCurveTo(x, y - 2.4, x - 1.8, y - 4); ctx.fill(); }
  else if (i === 3) { ctx.moveTo(x - 3.2, y - 4); ctx.lineTo(x + 3.2, y - 4); ctx.lineTo(x + 3.8, y + 4); ctx.lineTo(x + 0.9, y + 4); ctx.lineTo(x, y - 1); ctx.lineTo(x - 0.9, y + 4); ctx.lineTo(x - 3.8, y + 4); ctx.closePath(); ctx.fill(); }
  else { ctx.moveTo(x - 4.5, y + 3.4); ctx.lineTo(x - 4.5, y - 3); ctx.lineTo(x - 1, y - 3); ctx.lineTo(x - 0.4, y); ctx.lineTo(x + 3.4, y + 1); ctx.quadraticCurveTo(x + 5, y + 1.8, x + 4.6, y + 3.4); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
