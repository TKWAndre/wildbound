'use strict';
// =============================================================
//  GRAFICA DEL MONDO v3 — pixel art più ricca
//  · terreni con più toni e texture  · transizioni automatiche tra terreni
//  · rive con schiuma e argini  · ombre di edifici e alberi
//  · tetti/muri che riconoscono i vicini (colmo, gronda, spigoli)
//  · chiome degli alberi grandi, disegnate davanti ai personaggi
// =============================================================

// ---------- tavolozze per tema ----------
const PAL3 = {
  base: {
    g: ['#2f6a3a', '#3f8a40', '#58ad48', '#77c958', '#a6e27a'], // erba: contorno, scuro, medio, chiaro, luce
    p: ['#7a5a34', '#a8824e', '#c9a46a', '#dcbc84', '#ecd5a4'], // sentiero
    s: ['#c4a86e', '#dcc283', '#ecd69e', '#f6e6b8', '#fff6d8'], // sabbia
    w: ['#1f4f9a', '#2c6cc0', '#3f8fe0', '#73b6f2', '#e8f6ff'], // acqua
    bank: ['#4a3a22', '#6b5434'],
    tall: ['#1f5a2c', '#2f7d34', '#4aa040', '#7ccf58', '#b8f08a'],
    flowers: ['#ffffff', '#ff8fb1', '#ffd84a', '#b18cff', '#ff7a5a'],
    tree: ['#173b22', '#245c2e', '#33803a', '#4fa246', '#7cc862', '#b4e888'], trunk: ['#3a2414', '#6b4224', '#8a5a32'],
    rock: ['#2e2a26', '#5e584e', '#8a8478', '#b4ae9e', '#dcd6c6'],
  },
  forest: {
    g: ['#224e2e', '#2f6e36', '#468e40', '#5eaa4e', '#8cd06a'],
    tree: ['#0f2a18', '#1a4424', '#265f2e', '#357a38', '#56a048', '#8ccc6a'],
  },
  snow: {
    g: ['#7f98b6', '#b8cce2', '#d8e6f4', '#eef5fc', '#ffffff'],
    p: ['#6e8098', '#9aaec4', '#b6c8da', '#c8d8e8', '#e0ecf8'],
    w: ['#123e58', '#1c5576', '#2a6a8a', '#5a9ec0', '#d8f2ff'],
    bank: ['#5a6a80', '#8a9ab0'],
    tall: ['#2a4a5a', '#3e6a80', '#5a8aa0', '#9ac0d4', '#ffffff'],
    flowers: ['#7fc8ff', '#bfe6ff', '#ffffff', '#a8b8ff', '#7fc8ff'],
    tree: ['#0e2a2a', '#173f3a', '#1f5a4a', '#2c7058', '#e8f4ff', '#ffffff'],
    rock: ['#2e3440', '#5a6474', '#8a94a4', '#b8c2d0', '#ffffff'],
  },
  marsh: {
    g: ['#2c4a28', '#3e6232', '#4f7a3e', '#63904c', '#86ac62'],
    p: ['#4a3220', '#6e4a2c', '#8a6038', '#a87a48', '#c49660'],
    w: ['#1e3428', '#2a4636', '#3e5a46', '#5e8a66', '#a8d0a0'],
    bank: ['#2e2418', '#4a3a26'],
    tall: ['#2e4a20', '#4a6a2a', '#7a9a3e', '#a8b85a', '#d8d88a'],
    flowers: ['#ff7a9a', '#f0e0c0', '#d94a6a', '#ffb0c8', '#f0e0c0'],
    tree: ['#142414', '#1f3a22', '#2e5232', '#3e6a3e', '#5a8a50', '#86b070'],
    rock: ['#262a22', '#4e5446', '#727a66', '#98a088', '#c0c8ac'],
  },
  desert: {
    g: ['#9a6a34', '#c99a5a', '#e0b874', '#ecc884', '#f8e0aa'],
    p: ['#7a4e26', '#a8743e', '#c48e52', '#d8a868', '#ecc488'],
    w: ['#126a8a', '#1e88a8', '#3aa8c8', '#7ad4ea', '#e8ffff'],
    bank: ['#7a4e26', '#a0703a'],
    tall: ['#6a5420', '#8a7028', '#b89a40', '#d8c060', '#f8e8a0'],
    flowers: ['#ff7a4a', '#ffb03a', '#ffffff', '#ff9ab0', '#ffd84a'],
    rock: ['#4a2416', '#7a3a20', '#b0582e', '#d8804a', '#f0b078'],
  },
};
const ROOF3 = {
  R: ['#5a1a1e', '#9a2f30', '#c84540', '#e5655a', '#ff9a86'],
  L: ['#1e2a5a', '#34508f', '#4c6fba', '#6e92dc', '#a8c4f6'],
  C: ['#6a2848', '#b84a78', '#e46a98', '#ff8fb6', '#ffc4d8'],
  H: ['#4a3014', '#8a5e2c', '#b0803e', '#cfa05a', '#ecc88a'],
  U: ['#123e3c', '#22807a', '#36aaa2', '#5ccec4', '#a0f0e6'],
};
const ROOFS = new Set(Object.keys(ROOF3));
const WALLS = new Set(['W', 'D']);
const themeName = () => (world.map && world.map.theme) || (world.map && world.map.dark ? 'forest' : 'base');
function pal3(th) { const P = PAL3[th] || {}; return { ...PAL3.base, ...P }; }

// ---------- classi di terreno per le transizioni ----------
// G prato/terra con erba · P sentiero · N sabbia · A acqua · K pontile · B edificio
function cls3(t) {
  if (t === '~') return 'A';
  if (t === '=') return 'P';
  if (t === ':') return 'N';
  if (t === 'P') return 'K';
  if (ROOFS.has(t) || WALLS.has(t)) return 'B';
  if (t === 'I') return 'I';
  if ('.,gTbu'.includes(t)) return 'G';
  if ('rS#'.includes(t)) return 'O';
  return 'X';
}

// ---------- generatori di base ----------
function ground3(g, r, c, dense = 1) {
  px(g, 0, 0, c[2], 16, 16);
  for (let k = 0; k < Math.round(7 * dense); k++) { const x = Math.floor(r() * 16), y = Math.floor(r() * 16); px(g, x, y, c[1], 2, 1); }
  for (let k = 0; k < Math.round(5 * dense); k++) { const x = Math.floor(r() * 16), y = Math.floor(r() * 16); px(g, x, y, c[3]); }
  for (let k = 0; k < 2; k++) { // ciuffetti
    const x = 1 + Math.floor(r() * 13), y = 3 + Math.floor(r() * 11);
    px(g, x, y, c[1]); px(g, x + 2, y, c[1]); px(g, x + 1, y - 1, c[1]); px(g, x, y - 1, c[3]); px(g, x + 2, y - 1, c[4]);
  }
}
function flowers3(g, r, c, cols) {
  ground3(g, r, c, 0.8);
  for (let k = 0; k < 3; k++) {
    const x = 2 + Math.floor(r() * 11), y = 3 + Math.floor(r() * 10), col = cols[Math.floor(r() * cols.length)];
    px(g, x, y + 2, c[1], 1, 2); px(g, x + 1, y + 3, c[3]);
    px(g, x - 1, y, col); px(g, x + 1, y, col); px(g, x, y - 1, col); px(g, x, y + 1, col);
    px(g, x - 1, y + 1, 'rgba(0,0,0,0.18)'); px(g, x, y, '#ffcf3a'); px(g, x - 1, y - 1, 'rgba(255,255,255,0.5)');
  }
}
function tall3(g, f, c, base) {
  px(g, 0, 0, base[1], 16, 16);
  for (let y = 0; y < 16; y += 2) for (let x = (y / 2) % 2; x < 16; x += 2) px(g, x, y, base[0]);
  for (const by of [6, 11, 16]) {
    for (let x = (by % 2); x < 16; x += 2) {
      const h = 4 + ((x * 7 + by * 3) % 3), sw = f && (x + by) % 4 === 0 ? 1 : 0;
      px(g, x, by - h, c[2], 1, h);
      px(g, x + sw, by - h - 1, c[3]); px(g, x + sw, by - h - 2, c[4]);
      if (x > 0) px(g, x - 1, by - h + 1, c[0], 1, h - 1);
      px(g, x, by - 1, c[1]);
    }
  }
}
function water3(g, f, c) {
  px(g, 0, 0, c[2], 16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if ((x * 3 + y * 5 + f) % 11 === 0) px(g, x, y, c[1]);
  const o = f * 2;
  for (const [x, y, w] of [[1, 3, 4], [9, 7, 3], [3, 11, 5], [11, 14, 3]]) { px(g, (x + o) % 16, y, c[3], w, 1); px(g, (x + o + 1) % 16, y + 1, c[1], w - 1, 1); }
  if (f % 2 === 0) px(g, (6 + f * 3) % 16, (5 + f * 4) % 16, c[4]);
}
function path3(g, r, c) {
  px(g, 0, 0, c[2], 16, 16);
  for (let k = 0; k < 9; k++) { const x = Math.floor(r() * 16), y = Math.floor(r() * 16); px(g, x, y, c[1], 1 + (k % 2), 1); }
  for (let k = 0; k < 6; k++) px(g, Math.floor(r() * 16), Math.floor(r() * 16), c[3]);
  for (let k = 0; k < 3; k++) { // sassolini
    const x = 1 + Math.floor(r() * 13), y = 1 + Math.floor(r() * 13);
    px(g, x, y + 1, c[0], 2, 1); px(g, x, y, c[3], 2, 1); px(g, x, y, c[4]);
  }
}
function sand3(g, r, c, deco) {
  px(g, 0, 0, c[2], 16, 16);
  for (let k = 0; k < 6; k++) px(g, Math.floor(r() * 16), Math.floor(r() * 16), c[1]);
  for (let k = 0; k < 5; k++) px(g, Math.floor(r() * 16), Math.floor(r() * 16), c[3]);
  for (const y of [4, 11]) for (let x = 0; x < 16; x++) if (Math.sin((x + y) * 0.9) > 0.55) px(g, x, y + Math.round(Math.sin(x * 0.7)), c[1]);
  if (deco === 1) { px(g, 4, 9, '#ff9ab0', 3, 1); px(g, 5, 8, '#ff9ab0'); px(g, 5, 10, '#ff9ab0'); px(g, 5, 9, '#ffd0dc'); }
  if (deco === 2) { px(g, 10, 5, '#ffffff', 2, 1); px(g, 10, 6, '#e8d8c0', 3, 1); px(g, 9, 6, '#ffffff'); }
}
function rock3(g, c) {
  ctxShadow(g, 8, 13, 6, 2);
  disc(g, 8, 9, 6.8, c[0]); disc(g, 8, 8.6, 6, c[1]); disc(g, 7.4, 8, 5, c[2]); disc(g, 6.2, 6.6, 3, c[3]); px(g, 4, 5, c[4], 2, 1); px(g, 5, 4, c[4]);
  px(g, 9, 9, c[1], 3, 1); px(g, 11, 8, c[1]); // crepa
}
function ctxShadow(g, cx, cy, rx, ry) { g.fillStyle = 'rgba(16,24,40,0.28)'; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill(); }

// chioma grande (24x26) che si disegna sopra il tile dell'albero
function canopy3(kind, c, v) {
  const cv = mkCanvas(24, 26), g = cv.getContext('2d'), r = rng(91 + v * 37 + kind.length * 11);
  if (kind === 'pine') {
    const tier = (y0, hw, hh) => { for (let y = 0; y < hh; y++) { const w = Math.round(1 + (hw - 1) * (y + 1) / hh); px(g, 12 - w - 1, y0 + y, c[0], w * 2 + 2, 1); px(g, 12 - w, y0 + y, c[2], w * 2, 1); px(g, 12 - w, y0 + y, c[3], Math.max(1, w - 1), 1); } };
    tier(1, 5, 7); tier(6, 8, 8); tier(12, 11, 9);
    for (const [y, w] of [[2, 2], [7, 4], [13, 6]]) { px(g, 12 - w, y, c[5], w, 1); px(g, 12 - w + 1, y + 1, c[4], Math.max(1, w - 2), 1); }
    px(g, 12, 0, c[0]);
    return cv;
  }
  if (kind === 'willow') {
    disc(g, 12, 9, 9.5, c[0]); disc(g, 12, 8.6, 8.6, c[1]); disc(g, 10, 7, 6, c[2]); disc(g, 8.5, 5.5, 3, c[3]);
    for (let x = 4; x < 21; x += 2) { const h = 6 + ((x * 5) % 7); px(g, x, 12, c[0], 1, h); px(g, x, 12, c[2], 1, h - 1); px(g, x, 11 + h - 1, c[3]); }
    return cv;
  }
  // latifoglia: grappoli di foglie con contorno, luce in alto a sinistra
  const blobs = v ? [[12, 13, 10.6], [7, 11, 6], [17, 11, 6], [12, 7, 6.5]] : [[12, 13, 10.6], [6.5, 13, 5.5], [17.5, 12, 6], [11, 6.5, 6.8]];
  for (const [x, y, rr] of blobs) disc(g, x, y, rr + 0.9, c[0]);
  for (const [x, y, rr] of blobs) disc(g, x, y, rr, c[1]);
  for (const [x, y, rr] of blobs) disc(g, x - 1, y - 1.4, rr * 0.78, c[2]);
  for (const [x, y, rr] of blobs) disc(g, x - 2, y - 2.6, rr * 0.45, c[3]);
  disc(g, 8.5, 5.5, 2.2, c[4]); disc(g, 14, 4.6, 1.4, c[4]); px(g, 7, 4, c[5], 2, 1); px(g, 13, 3, c[5]);
  for (let k = 0; k < 26; k++) { const x = 3 + Math.floor(r() * 18), y = 4 + Math.floor(r() * 18); const d = g.getImageData(x, y, 1, 1).data; if (d[3] > 200) px(g, x, y, k % 3 ? c[1] : c[3]); }
  // ombra sotto la chioma
  for (let x = 3; x < 21; x++) { const y = 21 + Math.round(Math.sin(x * 0.4) * 0.6); const d = g.getImageData(x, y, 1, 1).data; if (d[3] > 200) px(g, x, y, c[0]); }
  return cv;
}
function treeBase3(g, r, gc, tc) {
  ground3(g, r, gc, 0.6);
  ctxShadow(g, 8, 13.5, 7, 2.6);
  px(g, 6, 8, tc[0], 5, 7); px(g, 7, 8, tc[1], 3, 7); px(g, 7, 8, tc[2], 1, 6);
  px(g, 5, 14, tc[0], 7, 1); px(g, 6, 13, tc[1], 1, 1); px(g, 10, 13, tc[1], 1, 1);
}

// ---------- tetti e muri che riconoscono i vicini ----------
const RCACHE = new Map();
function roofTile3(ch, m, snowy) {
  const key = ch + m + (snowy ? 's' : ''); if (RCACHE.has(key)) return RCACHE.get(key);
  const c = ROOF3[ch] || ROOF3.R, cv = mkCanvas(16, 16), g = cv.getContext('2d');
  const up = m & 1, dn = m & 2, lf = m & 4, rt = m & 8;
  px(g, 0, 0, c[2], 16, 16);
  for (let y = 0; y < 16; y += 4) {
    px(g, 0, y + 3, c[1], 16, 1);
    for (let x = ((y / 4) % 2) * 4; x < 16; x += 8) { px(g, x, y, c[1], 1, 3); px(g, x + 1, y, c[3], 3, 1); }
  }
  px(g, 0, 0, c[3], 16, 1);
  if (!up) { px(g, 0, 0, c[0], 16, 1); px(g, 0, 1, c[4], 16, 1); px(g, 0, 2, c[3], 16, 1); px(g, 0, 3, c[1], 16, 1); }
  if (!dn) { px(g, 0, 12, c[1], 16, 1); px(g, 0, 13, c[0], 16, 2); px(g, 0, 15, '#1a1020', 16, 1); for (let x = 1; x < 16; x += 3) px(g, x, 13, c[2], 1, 1); }
  if (!lf) { px(g, 0, 0, c[0], 1, 16); px(g, 1, 0, c[4], 1, dn ? 16 : 13); }
  if (!rt) { px(g, 15, 0, c[0], 1, 16); px(g, 14, 0, c[1], 1, dn ? 16 : 13); }
  if (snowy) {
    if (!up) { px(g, 0, 0, '#ffffff', 16, 3); px(g, 0, 3, '#d8e8f6', 16, 1); for (let x = 1; x < 16; x += 4) px(g, x, 4, '#ffffff', 2, 1); }
    else for (let x = 2; x < 16; x += 6) px(g, x, 5, '#ffffff', 3, 1);
    if (!dn) for (let x = 2; x < 16; x += 4) { px(g, x, 15, '#e8f6ff', 1, 1); }
  }
  RCACHE.set(key, cv); return cv;
}
function wallTile3(ch, m, alt, snowy) {
  const key = 'w' + ch + m + alt + (snowy ? 's' : ''); if (RCACHE.has(key)) return RCACHE.get(key);
  const cv = mkCanvas(16, 16), g = cv.getContext('2d'), lf = m & 4, rt = m & 8;
  px(g, 0, 0, '#f1e4c6', 16, 16);
  for (let y = 3; y < 12; y += 3) for (let x = (y % 2) * 3; x < 16; x += 7) px(g, x, y, '#e4d4b0', 2, 1);
  px(g, 0, 0, '#a8916a', 16, 1); px(g, 0, 1, '#cdb894', 16, 1); // ombra della gronda
  px(g, 0, 12, '#8a8274', 16, 4); px(g, 0, 12, '#b0a896', 16, 1); // zoccolo in pietra
  for (let x = alt ? 0 : 3; x < 16; x += 6) px(g, x, 13, '#6e6658', 1, 3);
  px(g, 0, 15, '#5a5246', 16, 1);
  if (!lf) { px(g, 0, 0, '#4a2e18', 2, 12); px(g, 1, 0, '#7a5230', 1, 12); }
  if (!rt) { px(g, 14, 0, '#4a2e18', 2, 12); px(g, 14, 0, '#7a5230', 1, 12); }
  if (ch === 'W') {
    const round = alt;
    px(g, 4, 3, '#4a2e18', 8, 8); px(g, 5, 4, '#5aa0d0', 6, 6);
    if (round) { px(g, 4, 3, '#f1e4c6', 1, 1); px(g, 11, 3, '#f1e4c6', 1, 1); }
    px(g, 5, 4, '#8fd0f4', 6, 2); px(g, 6, 5, '#e8f8ff', 2, 1); px(g, 9, 7, '#e8f8ff', 1, 1);
    px(g, 7, 4, '#4a2e18', 1, 6); px(g, 5, 7, '#4a2e18', 6, 1);
    px(g, 3, 11, '#7a5230', 10, 1); px(g, 3, 11, '#a8743e', 10, 1);
    if (!snowy) { px(g, 4, 10, '#3f8a40', 8, 1); for (const x of [4, 7, 10]) { px(g, x, 9, ['#ff5a6a', '#ffd84a', '#ff8fb1'][x % 3], 2, 1); } }
    else { px(g, 4, 3, '#ffffff', 8, 1); px(g, 3, 11, '#ffffff', 10, 1); }
  } else { // porta
    px(g, 3, 1, '#3a2414', 10, 12); px(g, 4, 2, '#9a6436', 8, 11); px(g, 4, 2, '#3a2414', 1, 1); px(g, 11, 2, '#3a2414', 1, 1);
    for (const x of [6, 8, 10]) px(g, x, 3, '#7a4a26', 1, 10);
    px(g, 4, 2, '#b87a46', 8, 1); px(g, 10, 8, '#ffd84a', 1, 1); px(g, 10, 9, '#a0802a', 1, 1);
    px(g, 2, 13, '#a8a090', 12, 2); px(g, 2, 13, '#d0c8b6', 12, 1); px(g, 2, 15, '#5a5246', 12, 1);
  }
  RCACHE.set(key, cv); return cv;
}

// ---------- costruzione dei tile ----------
const CANOPY = {};
function buildTiles3() {
  for (const th of ['base', 'forest', 'snow', 'marsh', 'desert']) {
    const P = pal3(th), sfx = th === 'base' ? '' : '_' + th;
    const seed = (k) => (th.charCodeAt(0) * 131 + k * 17);
    // tema "forest" = bosco scuro: si applica solo a prato, erba, alberi
    TILE['.' + sfx] = [0, 1, 2, 3].map(i => { const c = mkCanvas(16, 16); ground3(c.getContext('2d'), rng(seed(i)), P.g); return c; });
    TILE[',' + sfx] = [0, 1].map(i => { const c = mkCanvas(16, 16); flowers3(c.getContext('2d'), rng(seed(10 + i)), P.g, P.flowers); return c; });
    TILE['g' + sfx] = [0, 1].map(f => { const c = mkCanvas(16, 16); tall3(c.getContext('2d'), f, P.tall, P.g); return c; });
    TILE['r' + sfx] = [0].map(() => { const c = mkCanvas(16, 16), g = c.getContext('2d'); ground3(g, rng(seed(30)), P.g, 0.6); rock3(g, P.rock); return c; });
    if (th !== 'forest') {
      TILE['~' + sfx] = [0, 1, 2, 3].map(f => { const c = mkCanvas(16, 16); water3(c.getContext('2d'), f, P.w); return c; });
      if (th !== 'marsh') TILE['=' + sfx] = [0, 1, 2].map(i => { const c = mkCanvas(16, 16); path3(c.getContext('2d'), rng(seed(20 + i)), P.p); return c; });
    }
    if (th === 'desert') TILE.T_desert = [0, 1].map(v => {
      const c = mkCanvas(16, 16), g = c.getContext('2d'); ground3(g, rng(seed(50 + v)), P.g, 0.6); ctxShadow(g, 8, 14.5, 6, 1.8);
      const K = ['#1a3a22', '#2f7a3e', '#4aa05a', '#7ccf7a'];
      const arm = (x, y, w, h) => { px(g, x - 1, y - 1, K[0], w + 2, h + 2); px(g, x, y, K[2], w, h); px(g, x, y, K[3], 1, h); px(g, x + w - 1, y, K[1], 1, h); };
      arm(6, 2, 4, 13); arm(v ? 2 : 11, v ? 6 : 5, 3, 4); arm(v ? 2 : 11, v ? 5 : 4, 3, 2); px(g, v ? 5 : 10, v ? 9 : 8, K[2], 1, 2);
      arm(v ? 11 : 2, v ? 4 : 7, 3, 3); px(g, v ? 10 : 5, v ? 6 : 9, K[2], 1, 2);
      for (let y = 4; y < 14; y += 3) px(g, 8, y, '#e8f0c8');
      if (v) { px(g, 7, 1, '#ff7aa0', 2, 1); px(g, 7, 0, '#ffb0c8', 2, 1); }
      return c;
    });
    if (th !== 'desert') {
      TILE['T' + sfx] = [0].map(() => { const c = mkCanvas(16, 16); treeBase3(c.getContext('2d'), rng(seed(40)), P.g, P.trunk); return c; });
      const kind = th === 'snow' ? 'pine' : th === 'marsh' ? 'willow' : 'leaf';
      CANOPY[th] = [canopy3(kind, P.tree, 0), canopy3(kind, P.tree, 1)];
    }
  }
  TILE.Td = TILE.T_forest; // compatibilità
  TILE[':'] = [0, 1, 2].map(i => { const c = mkCanvas(16, 16); sand3(c.getContext('2d'), rng(500 + i), PAL3.base.s, i); return c; });
  TILE.rs = [(() => { const c = mkCanvas(16, 16), g = c.getContext('2d'); sand3(g, rng(77), PAL3.base.s, 0); rock3(g, PAL3.base.rock); return c; })()];
  // pontile: assi con chiodi e ombre
  TILE.P = [0, 1].map(i => {
    const c = mkCanvas(16, 16), g = c.getContext('2d');
    px(g, 0, 0, '#a8743a', 16, 16);
    for (let y = 0; y < 16; y += 4) { px(g, 0, y, '#c8945a', 16, 1); px(g, 0, y + 3, '#5e3e1c', 16, 1); px(g, i ? 5 : 11, y, '#5e3e1c', 1, 3); px(g, 2, y + 1, '#3a2414'); px(g, 13, y + 1, '#3a2414'); }
    for (let k = 0; k < 5; k++) px(g, (k * 7 + i * 3) % 16, (k * 5) % 16 | 1, '#8a5a2a', 2, 1);
    return c;
  });
  // cartello e staccionata, sul terreno di ogni tema
  for (const th of ['base', 'forest', 'snow', 'marsh', 'desert']) { const sfx = th === 'base' ? '' : '_' + th, gc = pal3(th).g;
  TILE['S' + sfx] = [(() => { const c = mkCanvas(16, 16), g = c.getContext('2d'); ground3(g, rng(4), gc, 0.6); ctxShadow(g, 8, 14, 5, 1.6);
    px(g, 7, 9, '#3a2414', 2, 6); px(g, 7, 9, '#7a4a2a', 1, 6);
    px(g, 1, 2, '#3a2414', 14, 8); px(g, 2, 3, '#c88a4e', 12, 6); px(g, 2, 3, '#e0a868', 12, 1); px(g, 2, 8, '#9a6436', 12, 1);
    px(g, 4, 5, '#5a3a20', 8, 1); px(g, 4, 7, '#5a3a20', 5, 1); return c; })()];
  // staccionata
  TILE['#' + sfx] = [(() => { const c = mkCanvas(16, 16), g = c.getContext('2d'); ground3(g, rng(9), gc, 0.6);
    for (const y of [6, 10]) { px(g, 0, y, '#3a2414', 16, 3); px(g, 0, y, '#d9a060', 16, 1); px(g, 0, y + 1, '#a8743e', 16, 1); }
    for (const x of [2, 11]) { px(g, x, 3, '#3a2414', 4, 12); px(g, x + 1, 4, '#c08a4a', 2, 10); px(g, x + 1, 4, '#e8b878', 1, 9); px(g, x, 3, '#3a2414', 4, 1); }
    return c; })()];
  }
  // interni: parquet e carta da parati
  TILE.F = [(() => { const c = mkCanvas(16, 16), g = c.getContext('2d'); px(g, 0, 0, '#b08458', 16, 16);
    for (let y = 0; y < 16; y += 4) { px(g, 0, y + 3, '#7a5432', 16, 1); px(g, ((y / 4) % 2) * 8 + 2, y, '#7a5432', 1, 3); px(g, 0, y, '#c89a6a', 16, 1); }
    px(g, 5, 1, '#9a7048', 3, 1); px(g, 11, 9, '#9a7048', 3, 1); return c; })()];
  TILE.X = [(() => { const c = mkCanvas(16, 16), g = c.getContext('2d'); px(g, 0, 0, '#4a4070', 16, 16);
    for (let x = 1; x < 16; x += 4) px(g, x, 0, '#56497e', 2, 10); px(g, 0, 10, '#6e4a2c', 16, 6); px(g, 0, 10, '#9a6a40', 16, 1); px(g, 0, 15, '#3a2414', 16, 1);
    for (let x = 3; x < 16; x += 8) px(g, x, 11, '#5a3a20', 1, 4); return c; })()];
  TILE.ri = [(() => { const c = mkCanvas(16, 16), g = c.getContext('2d'); g.drawImage(TILE.F[0], 0, 0); rock3(g, PAL3.base.rock); return c; })()];
}
{
  const _bt2 = buildTiles2;
  buildTiles2 = function () { _bt2(); buildTiles3(); };
}

// ---------- tile con tema (sostituisce la scelta precedente) ----------
function tileImg(t, tx, ty) {
  const th = world.map && world.map.theme, dk = world.map && world.map.dark && !th;
  const h = ((tx * 73856093) ^ (ty * 19349663)) >>> 0;
  const set = (th && TILE[t + '_' + th]) || (dk && TILE[t + '_forest']) || TILE[t];
  if (!set) return TILE['.'][0];
  if (t === 'g') return set[Math.floor(world.t * 1.6 + (tx + ty) * 0.35) % set.length];
  if (t === '~') return set[Math.floor(world.t * 2.5 + tx * 0.5) % set.length];
  if (t === 'r' && world.map.interior && !th) return TILE.ri[0];
  if (t === 'r' && world.map.bg === 'beach' && (world.mapId === 'approdo' || ((world.mapId === 'isola' || world.mapId === 'dune') && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => tileAt(tx + dx, ty + dy) === ':')))) return TILE.rs[0];
  if (t === ':') return set[h % 7 === 0 ? 1 + (h >> 3) % 2 : 0];
  return set[h % set.length];
}

// ---------- transizioni: bordi d'erba, rive, ombre ----------
const ECACHE = new Map();
const LIPD = [[2, 2, 3, 2, 1, 2, 2, 3, 3, 2, 1, 1, 2, 3, 2, 2], [1, 2, 2, 3, 2, 2, 1, 2, 3, 3, 2, 2, 1, 2, 2, 3]];
const at4 = (d, i, k) => d === 0 ? [i, k] : d === 1 ? [i, 15 - k] : d === 2 ? [k, i] : [15 - k, i]; // N S W E
// erba che sborda sul tile (sentiero/sabbia): d = lato da cui arriva l'erba
function lip3(th, d, v, under) {
  const key = 'lip' + th + d + v + under; if (ECACHE.has(key)) return ECACHE.get(key);
  const P = pal3(th), cv = mkCanvas(16, 16), g = cv.getContext('2d'), sh = under === 'N' ? P.s[0] : P.p[0];
  for (let i = 0; i < 16; i++) {
    const dep = LIPD[v][i];
    for (let k = 0; k < dep; k++) { const [x, y] = at4(d, i, k); px(g, x, y, k === dep - 1 ? P.g[3] : P.g[2]); if (k === 0 && (i + v) % 5 === 0) px(g, x, y, P.g[4]); }
    const [x, y] = at4(d, i, dep); px(g, x, y, P.g[0]);
    const [x2, y2] = at4(d, i, dep + 1); g.globalAlpha = 0.45; px(g, x2, y2, sh); g.globalAlpha = 1;
  }
  ECACHE.set(key, cv); return cv;
}
// riva sul tile d'acqua: d = lato della terra. bank: argine d'erba; altrimenti schiuma su sabbia/pontile
function shore3(th, d, f, bank) {
  const key = 'sh' + th + d + f + bank; if (ECACHE.has(key)) return ECACHE.get(key);
  const P = pal3(th), cv = mkCanvas(16, 16), g = cv.getContext('2d');
  for (let i = 0; i < 16; i++) {
    let k = 0;
    if (bank) {
      const dep = 1 + ((i * 5 + 3) % 4 === 0 ? 1 : 0);
      for (; k < dep; k++) { const [x, y] = at4(d, i, k); px(g, x, y, P.g[2]); }
      { const [x, y] = at4(d, i, k++); px(g, x, y, P.g[0]); }
      { const [x, y] = at4(d, i, k++); px(g, x, y, P.bank[1]); }
      { const [x, y] = at4(d, i, k++); px(g, x, y, P.bank[0]); }
    }
    const wob = ((i + f) % 4 === 0 ? 1 : 0);
    { const [x, y] = at4(d, i, k + wob); px(g, x, y, P.w[4]); }
    if ((i + f * 2) % 3 === 0) { const [x, y] = at4(d, i, k + wob + 1); px(g, x, y, P.w[4]); }
    for (let j = k + wob + 1; j < k + 4; j++) { const [x, y] = at4(d, i, j); g.globalAlpha = 0.45 - (j - k) * 0.08; px(g, x, y, P.w[3]); }
    g.globalAlpha = 1;
  }
  ECACHE.set(key, cv); return cv;
}
const N4 = [[0, -1], [0, 1], [-1, 0], [1, 0]];
function overlays3(t, tx, ty, X, Y) {
  if (world.map.interior) return;
  const th = (world.map.theme) || (world.map.dark ? 'forest' : 'base');
  const c = cls3(t);
  const nb = N4.map(([dx, dy]) => tileAt(tx + dx, ty + dy));
  const nc = nb.map(cls3);
  if (c === 'P' || c === 'N') {
    for (let d = 0; d < 4; d++) if (nc[d] === 'G' || (c === 'N' && nc[d] === 'P' && false)) bx.drawImage(lip3(th, d, (tx * 3 + ty * 7 + d) % 2, c), X, Y);
    // angoli interni
    const P = pal3(th);
    for (const [dx, dy, ox, oy] of [[-1, -1, 0, 0], [1, -1, 14, 0], [-1, 1, 0, 14], [1, 1, 14, 14]]) {
      if (cls3(tileAt(tx + dx, ty + dy)) === 'G' && nc[dx < 0 ? 2 : 3] !== 'G' && nc[dy < 0 ? 0 : 1] !== 'G') { bx.fillStyle = P.g[2]; bx.fillRect(X + ox, Y + oy, 2, 2); bx.fillStyle = P.g[0]; bx.fillRect(X + ox + (dx < 0 ? 2 : -1), Y + oy + (dy < 0 ? 0 : 1), 1, 1); bx.fillRect(X + ox + (dx < 0 ? 0 : 1), Y + oy + (dy < 0 ? 2 : -1), 1, 1); }
    }
  }
  if (c === 'N') for (let d = 0; d < 4; d++) if (nc[d] === 'A') { // sabbia bagnata
    const P = pal3(th); bx.globalAlpha = 0.5; bx.fillStyle = P.s[0];
    if (d === 0) bx.fillRect(X, Y, 16, 3); else if (d === 1) bx.fillRect(X, Y + 13, 16, 3); else if (d === 2) bx.fillRect(X, Y, 3, 16); else bx.fillRect(X + 13, Y, 3, 16);
    bx.globalAlpha = 0.25; if (d === 1) bx.fillRect(X, Y + 10, 16, 3); bx.globalAlpha = 1;
  }
  if (c === 'A') {
    const f = Math.floor(world.t * 3 + tx) % 4;
    for (let d = 0; d < 4; d++) { const k = nc[d]; if (k !== 'A' && k !== 'X') bx.drawImage(shore3(th, d, f, k === 'G' ? 1 : 0), X, Y); }
    if (nb[0] === 'P') { bx.fillStyle = 'rgba(10,20,50,0.35)'; bx.fillRect(X, Y, 16, 4); bx.fillStyle = '#5e3e1c'; bx.fillRect(X + 3, Y, 2, 6); bx.fillRect(X + 11, Y, 2, 6); }
  }
  // ombre (luce da in alto a sinistra)
  if (c !== 'B' && c !== 'A') {
    if (cls3(nb[0]) === 'B') { const gr = bx.createLinearGradient(0, Y, 0, Y + 5); gr.addColorStop(0, 'rgba(16,20,48,0.36)'); gr.addColorStop(1, 'rgba(16,20,48,0)'); bx.fillStyle = gr; bx.fillRect(X, Y, 16, 5); }
    if (cls3(nb[2]) === 'B') { const gr = bx.createLinearGradient(X, 0, X + 4, 0); gr.addColorStop(0, 'rgba(16,20,48,0.3)'); gr.addColorStop(1, 'rgba(16,20,48,0)'); bx.fillStyle = gr; bx.fillRect(X, Y, 4, 16); }
    if (nb[0] === 'T' && t !== 'T') { bx.fillStyle = 'rgba(16,30,30,0.18)'; bx.fillRect(X + 1, Y, 14, 2); }
  }
}

// ---------- disegno del mondo (strato basso + chiome) ----------
function drawWorldLow() {
  const cam = world.cam, ox = -cam.x, oy = -cam.y;
  const tx0 = Math.floor(cam.x / TS), ty0 = Math.floor(cam.y / TS), tx1 = tx0 + Math.ceil(W / TS) + 1, ty1 = ty0 + Math.ceil(H / TS) + 1;
  const snowy = world.map.theme === 'snow';
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const t = tileAt(tx, ty), X = tx * TS + ox, Y = ty * TS + oy;
    let img;
    if (ROOFS.has(t)) { const m = (tileAt(tx, ty - 1) === t) | ((tileAt(tx, ty + 1) === t) << 1) | ((tileAt(tx - 1, ty) === t) << 2) | ((tileAt(tx + 1, ty) === t) << 3); img = roofTile3(t, m, snowy); }
    else if (WALLS.has(t) && !world.map.interior) { const m = (WALLS.has(tileAt(tx - 1, ty)) << 2) | (WALLS.has(tileAt(tx + 1, ty)) << 3); img = wallTile3(t, m, tx % 2, snowy); }
    else img = tileImg(t, tx, ty);
    bx.drawImage(img, X, Y);
    overlays3(t, tx, ty, X, Y);
  }
  for (const it of world.items) bx.drawImage(ORB, it.x * TS + ox, it.y * TS + oy - 2 + (Math.floor(world.t * 2 + it.x) % 2));
  // strato sopra le entità: erba alta + chiome degli alberi
  bx2.clearRect(0, 0, W, H);
  const ents = [world.player, world.follower, ...world.npcs, ...world.wilds];
  for (const e of ents) {
    if (e === world.follower && !followerOn()) continue;
    const gx = Math.round(e.px / TS), gy = Math.round(e.py / TS);
    if (tileAt(gx, gy) === 'g') bx2.drawImage(tileImg('g', gx, gy), 0, 9, 16, 7, gx * TS + ox, gy * TS + oy + 9, 16, 7);
  }
  const th = world.map.interior ? null : (world.map.theme || (world.map.dark ? 'forest' : 'base'));
  const cs = th && CANOPY[th];
  if (cs) for (let ty = ty0 - 1; ty <= ty1 + 1; ty++) for (let tx = tx0 - 1; tx <= tx1; tx++) {
    if (tileAt(tx, ty) !== 'T') continue;
    const h = ((tx * 73856093) ^ (ty * 19349663)) >>> 0;
    const sway = Math.round(Math.sin(world.t * 1.3 + tx * 0.7 + ty) * 0.6);
    bx2.drawImage(cs[h % 2], tx * TS + ox - 4 + sway, ty * TS + oy - 15);
  }
}

// =============================================================
//  CREATURE NEL MONDO: camminata e corsa
//  Un balzo per ogni casella, schiacciamento all'appoggio, ondeggiamento,
//  "zampe" che si alternano; di corsa più slancio, inclinazione e polvere.
// =============================================================
{
  const _dpm = drawPixelMon;
  drawPixelMon = function (g, key, x, y, o = {}) {
    if (!o.moving || o.prog === undefined) return _dpm(g, key, x, y, o);
    const base = pixelBase(key, o.grey, o.pose); if (!base) return;
    const w = base.width, h = base.height, p = o.prog, run = !!o.run, side = (o.step || 0) % 2 ? 1 : -1, z = o.zoom || 1;
    const arc = Math.sin(p * Math.PI), hop = arc * (run ? 3.2 : 2.2);
    const sq = Math.cos(p * Math.PI * 2); // +1 all'appoggio, -1 a metà salto
    const sw = w + Math.round(sq * (run ? 1.2 : 0.8)), sh = h - Math.round(sq * (run ? 1.2 : 0.8));
    const flip = (o.mirror ? -1 : 1) * (facesRight(key) && !o.pose ? -1 : 1);
    g.save(); g.globalAlpha *= o.alpha ?? 1; g.imageSmoothingEnabled = false;
    g.fillStyle = `rgba(20,10,40,${0.25 - arc * 0.08})`; g.beginPath(); g.ellipse(x, y, Math.max(3, w * 0.34) * (1 - arc * 0.18), 1.6, 0, 0, Math.PI * 2); g.fill();
    g.translate(Math.round(x), Math.round(y - hop * z));
    g.rotate(side * arc * (run ? 0.05 : 0.09));
    if (run && o.dirX) g.transform(1, 0, -o.dirX * 2.2 / h, 1, 0, 0); // il busto si sporge in avanti
    g.scale(flip * z, z);
    const fh = Math.max(2, Math.round(h * 0.2)), th = h - fh, k = sh / h;
    const leg = Math.round(Math.sin(p * Math.PI * 2) * side * (run ? 1.5 : 1));
    g.drawImage(base, 0, 0, w, th, -Math.round(sw / 2), -sh + 1, sw, Math.round(th * k));
    g.drawImage(base, 0, th, w, fh, -Math.round(sw / 2) + leg, -sh + 1 + Math.round(th * k), sw, sh - Math.round(th * k));
    g.restore();
  };
}
function drawCreatureEnt(e, sp, ox, oy, o = {}) {
  const x = e.px + ox + 8, y = e.py + oy + 15;
  const hop = e.hop ? Math.round(Math.sin(e.hop * Math.PI) * 3) : 0;
  const pose = e.dir === 'up' && MONIMG[sp + '_back'] ? 'back' : null;
  const moving = e.moving && !e.sliding, prog = moving ? Math.min(1, e.mt / e.dur) : undefined, run = moving && e.dur < 0.12;
  drawPixelMon(ctx, sp, x, y - hop, { mirror: e.face === 'right', grey: o.grey, mood: o.mood, seed: e.seed || 0, alpha: o.alpha, moving, prog, step: e.step, run, dirX: DIRS[e.dir][0], pose, zoom: Math.max(1, Math.round(o.scale || 1) - 1) });
  if (run && prog > 0.85 && !e._dust && !world.map.interior) {
    e._dust = true;
    for (let i = 0; i < 2; i++) world.particles.push({ x: e.px + 8 - DIRS[e.dir][0] * 5 + (Math.random() - .5) * 4, y: e.py + 15, vx: -DIRS[e.dir][0] * 12 + (Math.random() - .5) * 8, vy: -5 - Math.random() * 4, g: 14, life: 0.35, col: 'rgba(230,220,200,0.85)', s: 1.5 });
  }
  if (prog !== undefined && prog < 0.5) e._dust = false;
}

// =============================================================
//  INTERNI v3 — pareti con bordo e facciata, pavimenti a tema,
//  ombre dei muri, torce animate, finestre, tappeti, scale, ostacoli a tema
// =============================================================
const IPAL = {
  tower: { wall: ['#241a18', '#54423a', '#725a4c', '#937664', '#b89c84'], cap: ['#120c0e', '#241a1e', '#36282c'], fl: 'wood', f: ['#4a2e1a', '#7a5232', '#9a6c44', '#b88656'], face: 'brick', deco: 'torch' },
  lab: { wall: ['#163030', '#2e6262', '#3e7c7a', '#5c9c98', '#94ccc4'], cap: ['#0c1c1c', '#183232', '#244646'], fl: 'check', f: ['#6e6250', '#e6dcc2', '#c8ba9a', '#a89a7c'], face: 'plaster', deco: 'paint' },
  tsea: { wall: ['#101e28', '#2a4456', '#3a5a6e', '#527488', '#7a9cb0'], cap: ['#08121a', '#12222e', '#1c3240'], fl: 'flag', f: ['#24343c', '#445a64', '#587078', '#72909a'], face: 'brick', deco: 'torch', moss: '#3e7a5a' },
  tice: { wall: ['#26365a', '#5674a0', '#7696c0', '#9abee2', '#e0f4ff'], cap: ['#141e36', '#26365a', '#34466c'], fl: 'flag', f: ['#7890ac', '#aac2d8', '#c4d8ea', '#e6f2ff'], face: 'brick', deco: 'crystal', frost: true },
  tsun: { wall: ['#3e1e10', '#94562e', '#b4703e', '#d48e56', '#f4ba80'], cap: ['#22100a', '#3e1e10', '#58301c'], fl: 'flag', f: ['#82522a', '#c0925a', '#d2a46a', '#e8c48a'], face: 'brick', deco: 'torch', sun: true },
  cave: { wall: ['#141110', '#3a322c', '#544a42', '#72665a', '#968a7c'], cap: ['#0a0808', '#1a1614', '#2a2420'], fl: 'dirt', f: ['#2e2824', '#4e4640', '#605650', '#7a6e64'], face: 'rock', deco: null },
  abyss: { wall: ['#080a1c', '#18203e', '#222c56', '#303e74', '#6a5ad0'], cap: ['#04050e', '#0c1028', '#141a38'], fl: 'flag', f: ['#10162e', '#222e5a', '#2c3a6c', '#40508c'], face: 'crystal', deco: 'crystal', glow: '#5ae0d0' },
};
const iTheme = () => (world.map.theme && IPAL[world.map.theme]) ? world.map.theme : 'tower';

function floorI(g, th, v) {
  const P = IPAL[th], f = P.f, r = rng(700 + v * 31 + th.length * 7);
  if (P.fl === 'wood') {
    px(g, 0, 0, f[2], 16, 16);
    for (let y = 0; y < 16; y += 4) {
      const tone = (y / 4 + v) % 3 === 0 ? f[3] : f[2]; px(g, 0, y, tone, 16, 3);
      px(g, 0, y + 3, f[1], 16, 1);
      const j = ((y / 4) * 5 + v * 7 + 2) % 16; px(g, j, y, f[1], 1, 3);
    }
    g.globalAlpha = 0.35; for (let k = 0; k < 3; k++) px(g, Math.floor(r() * 10), Math.floor(r() * 4) * 4 + 1, f[0], 6, 1); g.globalAlpha = 1;
  } else if (P.fl === 'check') {
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const c = (x + y) % 2 ? f[1] : f[2]; px(g, x * 8, y * 8, c, 8, 8); px(g, x * 8, y * 8, '#ffffff22', 8, 1); px(g, x * 8, y * 8 + 7, f[3], 8, 1); }
    px(g, 0, 0, f[0], 1, 16); px(g, 0, 0, f[0], 16, 1);
  } else if (P.fl === 'dirt') {
    px(g, 0, 0, f[1], 16, 16);
    for (let k = 0; k < 10; k++) px(g, Math.floor(r() * 16), Math.floor(r() * 16), k % 2 ? f[0] : f[2], 1 + (k % 2), 1);
    for (let k = 0; k < 3; k++) { const x = Math.floor(r() * 13), y = Math.floor(r() * 13); px(g, x, y + 1, f[0], 3, 1); px(g, x, y, f[3], 2, 1); }
  } else { // lastricato
    px(g, 0, 0, f[2], 16, 16);
    const rows = v % 2 ? [[0, 6], [6, 10]] : [[0, 8], [8, 8]];
    for (const [y0, hh] of rows) {
      let x = (y0 ? (v * 5) % 7 : 0) - 7;
      while (x < 16) {
        const w = 6 + Math.floor(r() * 5);
        px(g, x, y0, f[0], 1, hh); px(g, x, y0 + hh - 1, f[0], w, 1);
        px(g, x + 1, y0, f[3], w - 1, 1); px(g, x + 1, y0, f[3], 1, hh - 1);
        if (r() < 0.5) px(g, x + 2 + Math.floor(r() * (w - 3)), y0 + 2 + Math.floor(r() * (hh - 4)), f[1], 2, 1);
        x += w;
      }
    }
    if (P.moss && v === 2) { px(g, 3, 7, P.moss, 3, 1); px(g, 4, 6, P.moss); px(g, 10, 15, P.moss, 2, 1); }
    if (P.frost) for (let k = 0; k < 3; k++) px(g, Math.floor(r() * 15), Math.floor(r() * 15), '#ffffff', 2, 1);
    if (P.sun && v === 2) { disc(g, 8, 8, 3, f[0]); disc(g, 8, 8, 2.2, '#f4c060'); for (const [dx, dy] of [[0, -5], [5, 0], [0, 4], [-5, 0]]) px(g, 8 + dx, 8 + dy, '#f4c060'); }
    if (P.glow && v === 2) { px(g, 2, 8, P.glow, 5, 1); px(g, 6, 7, P.glow); px(g, 11, 3, P.glow, 1, 3); }
  }
}
// facciata del muro (il muro ha pavimento sotto): bordo in alto, blocchi, zoccolo
function wallFaceI(g, th, v) {
  const P = IPAL[th], c = P.wall, r = rng(900 + v * 13 + th.length);
  px(g, 0, 0, c[2], 16, 16);
  if (P.face === 'plaster') {
    for (let k = 0; k < 8; k++) px(g, Math.floor(r() * 16), 2 + Math.floor(r() * 7), c[3]);
    px(g, 0, 9, c[0], 16, 1); px(g, 0, 10, '#7a5232', 16, 5); px(g, 0, 10, '#a8743e', 16, 1); for (let x = v * 2; x < 16; x += 5) px(g, x, 11, '#5a3a20', 1, 4);
  } else if (P.face === 'rock') {
    for (let k = 0; k < 5; k++) { const x = Math.floor(r() * 12), y = 2 + Math.floor(r() * 9); disc(g, x + 2, y + 2, 2.6, c[1]); disc(g, x + 1.5, y + 1.5, 1.8, c[3]); px(g, x + 1, y + 1, c[4]); }
  } else {
    for (const [y0, off] of [[2, 0], [7, 4], [12, 0]]) {
      const hh = y0 === 12 ? 2 : 5;
      px(g, 0, y0 + hh - 1, c[0], 16, 1);
      for (let x = (off + v * 2) % 8; x < 16; x += 8) px(g, x, y0, c[0], 1, hh);
      for (let x = (off + v * 2) % 8 + 1; x < 16; x += 8) { px(g, x, y0, c[3], 6, 1); px(g, x, y0, c[3], 1, hh - 1); }
      if (r() < 0.6) px(g, 2 + Math.floor(r() * 11), y0 + 2, c[1], 2, 1);
    }
    if (P.face === 'crystal') { px(g, 4 + v * 5, 3, P.glow, 1, 4); px(g, 5 + v * 5, 5, P.glow, 1, 3); px(g, 3 + v * 5, 6, '#a0fff0'); }
    if (P.frost) { px(g, 0, 2, c[4], 16, 1); for (let x = 1; x < 16; x += 3) px(g, x, 3, c[4], 1, 1 + (x % 2)); }
    if (P.moss) { px(g, 2 + v * 6, 11, P.moss, 4, 1); px(g, 3 + v * 6, 10, P.moss, 2, 1); }
  }
  px(g, 0, 0, P.cap[0], 16, 1); px(g, 0, 1, c[4], 16, 1); // spigolo in alto
  px(g, 0, 14, c[1], 16, 1); px(g, 0, 15, c[0], 16, 1); // zoccolo
}
function wallCapI(g, th) {
  const P = IPAL[th], c = P.cap;
  px(g, 0, 0, c[1], 16, 16);
  for (let y = 1; y < 16; y += 4) for (let x = (y % 8 === 1 ? 2 : 6); x < 16; x += 8) px(g, x, y, c[2], 2, 1);
}
function stairsI(g, th) {
  const P = IPAL[th], c = P.wall;
  px(g, 0, 0, c[0], 16, 16);
  for (let i = 0; i < 4; i++) { const y = i * 4; px(g, 1, y, c[3 - (i > 1 ? 1 : 0)], 14, 3); px(g, 1, y, c[4], 14, 1); px(g, 1, y + 3, c[0], 14, 1); }
  px(g, 0, 0, c[1], 1, 16); px(g, 15, 0, c[1], 1, 16);
}
function rugI(g, th, v) {
  floorI(g, th, v);
  const R = th === 'lab' ? ['#2a4a6a', '#3e6a9a', '#ffd166'] : th === 'tice' ? ['#3a4a8a', '#6a7ad0', '#e8f4ff'] : th === 'abyss' ? ['#2a1040', '#5a2a8a', '#5ae0d0'] : ['#5a1a2a', '#a8344a', '#ffd166'];
  px(g, 1, 2, R[0], 14, 12); px(g, 2, 3, R[1], 12, 10); px(g, 3, 4, R[2], 10, 1); px(g, 3, 11, R[2], 10, 1);
  disc(g, 8, 7.5, 2.2, R[2]); disc(g, 8, 7.5, 1.2, R[0]);
  for (let x = 2; x < 15; x += 2) { px(g, x, 1, R[2]); px(g, x, 14, R[2]); }
}
function obstacleI(g, th) {
  floorI(g, th, 0); ctxShadow(g, 8, 13.5, 6.5, 2);
  if (th === 'tice') { // blocco di ghiaccio
    px(g, 2, 3, '#4a6a9a', 12, 11); px(g, 3, 4, '#bfe6ff', 10, 9); px(g, 3, 4, '#ffffff', 10, 1); px(g, 3, 4, '#ffffff', 1, 6); px(g, 9, 6, '#e8f8ff', 2, 3); px(g, 12, 9, '#8ac4ea', 1, 4); return;
  }
  if (th === 'tower' || th === 'lab') { // cassa di legno
    px(g, 2, 3, '#3a2414', 12, 11); px(g, 3, 4, '#a8743e', 10, 9); px(g, 3, 4, '#c8945a', 10, 1);
    px(g, 3, 8, '#6e4a26', 10, 1); px(g, 7, 4, '#6e4a26', 2, 9); for (const [x, y] of [[4, 5], [11, 5], [4, 11], [11, 11]]) px(g, x, y, '#3a2414'); return;
  }
  const rc = th === 'tsun' ? PAL3.desert.rock : th === 'tsea' ? ['#1e2a2e', '#3e5054', '#5a6e70', '#7a9090', '#e8e0d0'] : PAL3.base.rock;
  rock3(g, rc); if (th === 'tsea') { px(g, 5, 7, '#e8e0d0'); px(g, 9, 5, '#e8e0d0'); px(g, 11, 10, '#3e7a5a', 2, 1); }
}
const ICACHE = new Map();
function iTile(kind, th, v = 0) {
  const k = kind + th + v; if (ICACHE.has(k)) return ICACHE.get(k);
  const c = mkCanvas(16, 16), g = c.getContext('2d');
  ({ floor: floorI, face: wallFaceI, cap: wallCapI, stairs: stairsI, rug: rugI, obst: obstacleI })[kind](g, th, v);
  ICACHE.set(k, c); return c;
}
// decorazioni sulle facciate: torce, cristalli, quadri, finestre
function decoI(th, tx, ty, X, Y) {
  const P = IPAL[th], h = ((tx * 7349 + ty * 911) >>> 0) % 7;
  if (h === 3 && th !== 'cave' && th !== 'abyss') { // finestra ad arco
    bx.fillStyle = P.wall[0]; bx.fillRect(X + 4, Y + 3, 8, 10); bx.fillRect(X + 5, Y + 2, 6, 1);
    const sky = th === 'tice' ? '#bfe0ff' : th === 'tsun' ? '#ffd890' : th === 'lab' ? '#9ad8f0' : '#5a7ac8';
    bx.fillStyle = sky; bx.fillRect(X + 5, Y + 4, 6, 8); bx.fillRect(X + 6, Y + 3, 4, 1);
    bx.fillStyle = 'rgba(255,255,255,0.6)'; bx.fillRect(X + 6, Y + 4, 1, 3);
    bx.fillStyle = P.wall[0]; bx.fillRect(X + 7, Y + 3, 1, 9); bx.fillRect(X + 5, Y + 8, 6, 1);
    bx.fillStyle = P.wall[4]; bx.fillRect(X + 4, Y + 13, 8, 1);
    return null;
  }
  if (h !== 0) return null;
  if (P.deco === 'torch') {
    const f = Math.floor(world.t * 8 + tx) % 3;
    bx.fillStyle = '#2a1a10'; bx.fillRect(X + 7, Y + 7, 2, 5); bx.fillRect(X + 6, Y + 6, 4, 2);
    bx.fillStyle = '#ff8a2a'; bx.fillRect(X + 6 + (f === 1 ? 1 : 0), Y + 2, 3, 4);
    bx.fillStyle = '#ffd84a'; bx.fillRect(X + 7, Y + 3 + (f === 2 ? 1 : 0), 2, 3);
    bx.fillStyle = '#fff6c8'; bx.fillRect(X + 7, Y + 4, 1, 1);
    return ['rgba(255,170,70,', X + 8, Y + 5];
  }
  if (P.deco === 'crystal') {
    const col = P.glow || '#a8e8ff';
    bx.fillStyle = P.wall[0]; bx.fillRect(X + 5, Y + 4, 6, 8);
    bx.fillStyle = col; bx.fillRect(X + 6, Y + 5, 2, 6); bx.fillRect(X + 8, Y + 4, 2, 7);
    bx.fillStyle = '#ffffff'; bx.fillRect(X + 8, Y + 5, 1, 2);
    return [th === 'abyss' ? 'rgba(90,224,208,' : 'rgba(170,225,255,', X + 8, Y + 8];
  }
  if (P.deco === 'paint') {
    bx.fillStyle = '#5a3a20'; bx.fillRect(X + 3, Y + 2, 10, 7); bx.fillStyle = '#7ac0e8'; bx.fillRect(X + 4, Y + 3, 8, 5);
    bx.fillStyle = '#3e8a4a'; bx.fillRect(X + 4, Y + 6, 8, 2); bx.fillStyle = '#f4f4f4'; bx.fillRect(X + 9, Y + 3, 2, 2); bx.fillStyle = '#ffd166'; bx.fillRect(X + 5, Y + 4, 1, 1);
  }
  return null;
}
function drawInteriorLow(ox, oy, tx0, ty0, tx1, ty1) {
  const th = iTheme(), lights = [];
  const isW = t => t === 'X' || t === undefined;
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const t = tileAt(tx, ty), X = tx * TS + ox, Y = ty * TS + oy, h = ((tx * 73856093) ^ (ty * 19349663)) >>> 0;
    if (t === 'X') {
      const below = tileAt(tx, ty + 1);
      if (below && below !== 'X') { bx.drawImage(iTile('face', th, h % 2), X, Y); const L = decoI(th, tx, ty, X, Y); if (L) lights.push(L); }
      else {
        bx.drawImage(iTile('cap', th), X, Y);
        const c = IPAL[th].wall[3]; bx.fillStyle = c;
        if (!isW(tileAt(tx - 1, ty))) bx.fillRect(X, Y, 1, 16);
        if (!isW(tileAt(tx + 1, ty))) bx.fillRect(X + 15, Y, 1, 16);
        if (!isW(tileAt(tx, ty - 1))) bx.fillRect(X, Y, 16, 1);
      }
      continue;
    }
    let img;
    if (t === 'F') img = iTile('floor', th, h % 7 === 0 ? 2 : h % 2);
    else if (t === 'E') img = iTile('stairs', th);
    else if (t === 'M') img = iTile('rug', th);
    else if (t === 'r' && th !== 'cave' && th !== 'abyss') img = iTile('obst', th);
    else img = tileImg(t, tx, ty);
    bx.drawImage(img, X, Y);
    // ombre dei muri sul pavimento
    if (tileAt(tx, ty - 1) === 'X') { const gr = bx.createLinearGradient(0, Y, 0, Y + 6); gr.addColorStop(0, 'rgba(8,6,20,0.45)'); gr.addColorStop(1, 'rgba(8,6,20,0)'); bx.fillStyle = gr; bx.fillRect(X, Y, 16, 6); }
    if (tileAt(tx - 1, ty) === 'X') { const gr = bx.createLinearGradient(X, 0, X + 4, 0); gr.addColorStop(0, 'rgba(8,6,20,0.35)'); gr.addColorStop(1, 'rgba(8,6,20,0)'); bx.fillStyle = gr; bx.fillRect(X, Y, 4, 16); }
    if (tileAt(tx + 1, ty) === 'X') { bx.fillStyle = 'rgba(8,6,20,0.18)'; bx.fillRect(X + 14, Y, 2, 16); }
  }
  // aloni di luce delle torce
  if (!world.map.darkness) for (const [c, x, y] of lights) {
    const r = 26 + Math.sin(world.t * 6 + x) * 1.5, g = bx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, c + '0.35)'); g.addColorStop(1, c + '0)');
    bx.save(); bx.globalCompositeOperation = 'lighter'; bx.fillStyle = g; bx.fillRect(x - r, y - r, r * 2, r * 2); bx.restore();
  }
}
{
  const _dwl = drawWorldLow;
  drawWorldLow = function () {
    if (!world.map.interior) return _dwl();
    const cam = world.cam, ox = -cam.x, oy = -cam.y;
    const tx0 = Math.floor(cam.x / TS), ty0 = Math.floor(cam.y / TS), tx1 = tx0 + Math.ceil(W / TS) + 1, ty1 = ty0 + Math.ceil(H / TS) + 1;
    bx.fillStyle = IPAL[iTheme()].cap[0]; bx.fillRect(0, 0, W, H);
    drawInteriorLow(ox, oy, tx0, ty0, tx1, ty1);
    for (const it of world.items) bx.drawImage(ORB, it.x * TS + ox, it.y * TS + oy - 2 + (Math.floor(world.t * 2 + it.x) % 2));
    bx2.clearRect(0, 0, W, H);
    for (const e of [world.player, world.follower, ...world.npcs, ...world.wilds]) {
      if (e === world.follower && !followerOn()) continue;
      const gx = Math.round(e.px / TS), gy = Math.round(e.py / TS);
      if (tileAt(gx, gy) === 'g') bx2.drawImage(tileImg('g', gx, gy), 0, 9, 16, 7, gx * TS + ox, gy * TS + oy + 9, 16, 7);
    }
  };
}
