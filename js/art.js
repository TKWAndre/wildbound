'use strict';
// =============================================================
//  CREATURE — illustrazioni originali (Canva AI e poi FLUX in locale, in assets/mons)
//  animate in tempo reale: respiro, saltelli, affondo, scossa, Quiete
// =============================================================
const OUTL = '#1a1426';
// verso cui guarda l'illustrazione originale (il gioco assume "sinistra")
const FACES_RIGHT = new Set(['scintillo', 'fulgore', 'tempestra', 'ventaglio', 'zampone', 'silvano', 'penombra', 'conchord', 'fungloom', 'hauntelle', 'leviabrand', 'drizzlot', 'emperice', 'glacipen', 'permafrog', 'puddlop', 'ursaglace', 'cryotoad', 'ammonix', 'anglim', 'ashfang', 'basaltusk', 'fulgurex', 'galvacaw', 'glimmox', 'hertzel', 'lunaria', 'plugpup', 'sparrot', 'thundrake', 'wattle', 'masquie', 'solfurnax', 'breezle', 'fluffinch', 'galewisp', 'hoolark', 'owlbit', 'puffpetal', 'splotter', 'tempowl', 'torrentter', 'tsunotter', 'arborpax', 'auroriole', 'bamboshi', 'cyclornis', 'floezeal', 'gobbleroar', 'grimcrow', 'gustwing', 'lazodon', 'mephitar', 'plumetail', 'ravenoir', 'shadecat', 'snoozzard']);
const FLOATERS = new Set(['ombrino', 'penombra', 'lumaris', 'gocciola', 'finnip', 'glowbug', 'glimmerwing', 'solaphyre', 'nightmoth', 'umbramoth', 'eclipsera', 'wispette', 'hauntelle', 'nocthaunt', 'crystamoth', 'flurrfly', 'lunaria', 'smeltmoth', 'kilnbug', 'noxmask', 'lunelle', 'anglim', 'abyssangle', 'stingrae', 'toxirae', 'buzzwing', 'hertzel', 'voltacula', 'fizzlet', 'staticloud', 'pulsquid', 'thornet', 'kitefly', 'zephyrfly', 'sailsquirr', 'skysail', 'briarvesp', 'gustwing', 'wasplet', 'vespire', 'vespressa', 'blizzaria']);
// leggendari senza illustrazione propria: [creatura da cui prendere il disegno, rotazione del colore]
const ART_STANDIN = {
  solvarion: ['tempestra', 195, 0.2, 1.9], umbrathys: ['penombra', 335, -0.06, 1],
};
const MONIMG = {};
// pose (illustrazioni dedicate, se presenti): attack, back, sleep, poison, weak, fainted
const POSES = ['attack', 'back', 'sleep', 'poison', 'weak', 'fainted'];
// quali file esistono davvero (evita centinaia di richieste a vuoto); generato da tools/cutout_raw.py
const ART_FILES = (typeof ART_MANIFEST !== 'undefined') ? new Set(ART_MANIFEST) : null;
// le varianti provvisorie guardano e fluttuano come la creatura da cui prendono il disegno
const artBase = k => (MONIMG[k] && MONIMG[k].standin && ART_STANDIN[k]) ? ART_STANDIN[k][0] : k;
const facesRight = k => FACES_RIGHT.has(artBase(k));
const hasArt = k => !ART_FILES || ART_FILES.has(k) || (k in ART_STANDIN && ART_FILES.has(ART_STANDIN[k][0]));
function loadMonImages(keys) {
  keys = keys.filter(k => !ART_FILES || ART_FILES.has(k));
  return Promise.all(keys.map(k => new Promise(res => {
    const im = new Image();
    im.onload = () => { MONIMG[k] = { img: im, w: im.naturalWidth, h: im.naturalHeight, v: {} }; res(); };
    im.onerror = () => res();
    im.src = `assets/mons/${k}.png`;
  })));
}
// varianti pre-calcolate: grigio (Quiete) e sagome a tinta unita (lampo, silhouette)
function monVariant(k, kind, col) {
  const M = MONIMG[k]; if (!M) return null; const id = kind + (col || '');
  if (M.v[id]) return M.v[id];
  const c = document.createElement('canvas'); c.width = M.w; c.height = M.h;
  const g = c.getContext('2d'); g.drawImage(M.img, 0, 0);
  if (kind === 'grey') {
    const d = g.getImageData(0, 0, M.w, M.h), p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const v = 40 + (p[i] * 0.3 + p[i + 1] * 0.55 + p[i + 2] * 0.15) * 0.62;
      p[i] = v * 0.95; p[i + 1] = v * 0.92; p[i + 2] = v * 1.08;
    }
    g.putImageData(d, 0, 0);
  } else { g.globalCompositeOperation = 'source-in'; g.fillStyle = col || '#ffffff'; g.fillRect(0, 0, M.w, M.h); }
  return (M.v[id] = c);
}

function drawMon(g, key, x, y, sc, o = {}) {
  const D = SPECIES[key]; if (!D) return;
  // o.pose = stato da mostrare; se manca l'illustrazione dedicata si usa o.fallback (es. di spalle) + effetti disegnati
  const pk = o.pose && MONIMG[key + '_' + o.pose] ? o.pose : o.fallback && MONIMG[key + '_' + o.fallback] ? o.fallback : null;
  const ik = pk ? key + '_' + pk : key, M = MONIMG[ik], posed = pk === o.pose && !!pk;
  const t = o.t ?? (performance.now() / 1000), seed = o.seed || 0;
  const H0 = D.h * sc * 1.18; if (H0 < 1) return;
  const alpha = o.alpha ?? 1;
  const W0 = M ? H0 * M.w / M.h : H0 * 0.8;
  const floats = FLOATERS.has(artBase(key));
  if (o.shadow !== false) {
    const shr = floats ? 0.8 : 1; // chi fluttua lascia un'ombra più piccola
    g.save(); g.globalAlpha *= alpha; g.fillStyle = 'rgba(20,10,40,0.25)';
    g.beginPath(); g.ellipse(x, y, Math.min(W0 * 0.42, H0 * 0.55) * shr, H0 * 0.08 * shr, 0, 0, Math.PI * 2); g.fill(); g.restore();
  }
  if (!M) { // immagine non ancora caricata
    g.save(); g.globalAlpha *= alpha * 0.4; g.fillStyle = TYPE_COLORS[D.t] || '#888'; g.beginPath(); g.ellipse(x, y - H0 / 2, W0 / 3, H0 / 2.4, 0, 0, Math.PI * 2); g.fill(); g.restore();
    return;
  }
  const mood = o.mood, ph = t * 2.2 + seed * 1.7, lazy = mood === 'sleep' || o.pose === 'sleep', weak = o.pose === 'weak' || o.pose === 'fainted';
  let sx = 1, sy = 1, dx = 0, dy = 0, rot = 0;
  const br = Math.sin(lazy ? ph * 0.45 : ph) * (lazy ? 0.035 : 0.022);
  sy += br; sx -= br * 0.6;
  if (floats) { const L = Math.min(H0, 70); dy -= L * 0.05 + (Math.sin(t * 1.6 + seed) * 0.5 + 0.5) * L * 0.06; } // sempre staccato da terra (i giganti meno, o finiscono sotto il pannello)
  if (mood === 'happy') { const h = Math.abs(Math.sin(t * 7 + seed)); dy -= h * H0 * 0.07; sy += (1 - h) * 0.03; sx -= (1 - h) * 0.03; }
  if (mood === 'attack') { rot = -0.07; dx -= H0 * 0.05; sy -= 0.02; }
  if (mood === 'hurt') { dx += Math.sin(t * 60) * H0 * 0.03; rot = 0.06; }
  if (lazy && !posed) { rot = 0.05; sy -= 0.04; }
  if (weak && !posed) { rot = o.pose === 'fainted' ? 0.5 : 0.09; sy -= 0.07; dy += H0 * 0.03; }
  if (weak) { sy -= Math.sin(t * 1.4 + seed) * 0.015; }
  const sq = o.squash || 0; sx += sq; sy -= sq;
  // le pose disegnate guardano a sinistra; quella di spalle guarda in alto a destra
  const flip = (o.mirror ? -1 : 1) * (pk ? (pk === 'back' ? -1 : 1) : facesRight(key) ? -1 : 1);
  g.save();
  g.globalAlpha *= alpha;
  g.translate(x + dx * (o.mirror ? -1 : 1), y + dy);
  g.rotate(rot * (o.mirror ? -1 : 1));
  g.scale(sx * flip, sy);
  g.imageSmoothingEnabled = true; if ('imageSmoothingQuality' in g) g.imageSmoothingQuality = 'high';
  g.drawImage(o.grey ? monVariant(ik, 'grey') : M.img, -W0 / 2, -H0, W0, H0);
  const over = (col, a) => { g.globalAlpha = alpha * a; g.drawImage(monVariant(ik, 'tint', col), -W0 / 2, -H0, W0, H0); g.globalAlpha = alpha; };
  if (o.pose === 'poison' && !posed) over('#9a3ad0', 0.22 + Math.sin(t * 4) * 0.08);
  if (o.pose === 'fainted') over('#2a2040', 0.35);
  if (o.tint && o.tint[1] > 0) over(o.tint[0], o.tint[1]);
  if (o.flash) over('#ffffff', o.flash);
  else if (mood === 'hurt') over('#ff4a5a', 0.35);
  g.restore();
  if (o.grey) { // Quiete: nebbia scura che sale
    g.save(); g.globalAlpha *= alpha;
    for (let i = 0; i < 6; i++) {
      const k = (t * 0.45 + i / 6 + seed) % 1, gx = x + Math.sin(i * 2.3 + t) * W0 * 0.35, gy = y - H0 * (0.1 + k * 0.95), r = H0 * (0.08 + k * 0.12);
      const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r); gr.addColorStop(0, `rgba(60,50,85,${0.5 * (1 - k)})`); gr.addColorStop(1, 'rgba(60,50,85,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(gx, gy, r, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }
  if (o.pose === 'poison') { // veleno: bollicine viola
    g.save(); g.globalAlpha *= alpha;
    for (let i = 0; i < 5; i++) {
      const k = (t * 0.7 + i / 5 + seed) % 1, bx = x + Math.sin(i * 3.1 + t * 2) * W0 * 0.3, by = y - H0 * (0.3 + k * 0.8), r = Math.max(0.8, H0 * 0.035 * (1 - k * 0.5));
      g.fillStyle = `rgba(190,90,230,${0.8 * (1 - k)})`; g.beginPath(); g.arc(bx, by, r, 0, Math.PI * 2); g.fill();
      g.fillStyle = `rgba(255,255,255,${0.6 * (1 - k)})`; g.beginPath(); g.arc(bx - r * 0.3, by - r * 0.3, r * 0.3, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }
  if (o.pose === 'weak') { // goccia di sudore
    const k = (t * 0.8 + seed) % 1;
    g.save(); g.globalAlpha *= alpha * (1 - k); g.fillStyle = '#9ad8ff'; g.strokeStyle = OUTL; g.lineWidth = Math.max(0.5, H0 * 0.012);
    const sx2 = x - W0 * 0.25 * (o.mirror ? -1 : 1), sy2 = y - H0 * 0.85 + k * H0 * 0.2, r = Math.max(1.2, H0 * 0.04);
    g.beginPath(); g.moveTo(sx2, sy2 - r * 1.8); g.quadraticCurveTo(sx2 + r, sy2, sx2, sy2 + r); g.quadraticCurveTo(sx2 - r, sy2, sx2, sy2 - r * 1.8); g.fill(); g.stroke(); g.restore();
  }
  if (lazy && o.shadow !== false) { // sonno: piccole z
    const k = (t * 0.6 + seed) % 1;
    g.save(); g.globalAlpha *= alpha * (1 - k); g.fillStyle = '#ffffff'; g.strokeStyle = OUTL; g.lineWidth = Math.max(0.6, H0 * 0.02);
    g.font = `900 ${Math.max(4, H0 * 0.2)}px sans-serif`; g.textAlign = 'center';
    const zx = x + W0 * 0.3 + k * H0 * 0.15, zy = y - H0 * (0.85 + k * 0.4);
    g.strokeText('z', zx, zy); g.fillText('z', zx, zy); g.restore();
  }
}
// =============================================================
//  SPRITE PIXEL per il mondo di gioco (ricavati dalle illustrazioni)
//  4 fotogrammi, animati a 4 fps
// =============================================================
const PIXCACHE = {};
function pixelBase(key, grey, pose) {
  const id = key + (grey ? ':g' : '') + (pose ? ':' + pose : '');
  if (PIXCACHE[id] !== undefined) return PIXCACHE[id];
  const M = (pose && MONIMG[key + '_' + pose]) || MONIMG[key]; if (!M) return null;
  const D = SPECIES[key], ph = (D.boss || D.legend) ? 30 : D.stage >= 3 ? 25 : D.stage === 2 ? 22 : 17;
  const pw = Math.max(6, Math.round(ph * M.w / M.h));
  const c = document.createElement('canvas'); c.width = pw + 2; c.height = ph + 2;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(M.img, 1, 1, pw, ph);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data, w = c.width, h = c.height;
  const solid = new Uint8Array(w * h);
  for (let i = 0, j = 0; i < p.length; i += 4, j++) {
    if (p[i + 3] < 110) { p[i + 3] = 0; continue; }
    solid[j] = 1; p[i + 3] = 255;
    let r = p[i], gg = p[i + 1], b = p[i + 2];
    if (grey) { const v = 40 + (r * 0.3 + gg * 0.55 + b * 0.15) * 0.62; r = v * 0.95; gg = v * 0.92; b = v * 1.08; }
    // palette ridotta, aspetto pixel art
    p[i] = Math.round(r / 34) * 34; p[i + 1] = Math.round(gg / 34) * 34; p[i + 2] = Math.round(b / 34) * 34;
  }
  // contorno scuro di 1 pixel
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const j = y * w + x; if (solid[j]) continue;
    if ((x > 0 && solid[j - 1]) || (x < w - 1 && solid[j + 1]) || (y > 0 && solid[j - w]) || (y < h - 1 && solid[j + w])) { const i = j * 4; p[i] = 26; p[i + 1] = 20; p[i + 2] = 38; p[i + 3] = 255; }
  }
  g.putImageData(d, 0, 0);
  return (PIXCACHE[id] = c);
}
// fotogramma n (0..3): respiro da fermo, passo saltellato in movimento
function drawPixelMon(g, key, x, y, o = {}) {
  const base = pixelBase(key, o.grey, o.pose); if (!base) return;
  const n = Math.floor((o.t ?? performance.now() / 1000) * 4 + (o.seed || 0)) % 4;
  const w = base.width, h = base.height;
  let sw = w, sh = h, dy = 0;
  if (o.moving) { dy = n % 2 ? -2 : 0; if (n % 2 === 0) { sw = w + 1; sh = h - 1; } }
  else if (o.mood === 'sleep') { if (n >= 2) { sw = w + 1; sh = h - 1; } }
  else if (o.mood === 'happy') { dy = n % 2 ? -3 : 0; }
  else if (n === 3) { sw = w + 1; sh = h - 1; }
  if (FLOATERS.has(artBase(key))) dy -= 2 + (n % 2);
  const flip = (o.mirror ? -1 : 1) * (facesRight(key) && !o.pose ? -1 : 1);
  g.save(); g.globalAlpha *= o.alpha ?? 1; g.imageSmoothingEnabled = false;
  g.fillStyle = 'rgba(20,10,40,0.25)'; g.beginPath(); g.ellipse(x, y, Math.max(3, w * 0.34), 1.6, 0, 0, Math.PI * 2); g.fill();
  const z = o.zoom || 1; g.translate(Math.round(x), Math.round(y + dy * z)); g.scale(flip * z, z);
  g.drawImage(base, -Math.round(sw / 2), -sh + 1, sw, sh);
  g.restore();
}
// Leggendari ancora senza illustrazione: si usa il disegno di una creatura affine, ricolorato
// (così il boss si vede davvero e mantiene il suo nome e le sue statistiche).
function hueShifted(src, deg, lit = 0, sat = 1) {
  const c = document.createElement('canvas'); c.width = src.naturalWidth || src.width; c.height = src.naturalHeight || src.height;
  const g = c.getContext('2d'); g.drawImage(src, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data, h0 = deg / 360;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const r = p[i] / 255, gg = p[i + 1] / 255, b = p[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), l0 = (mx + mn) / 2;
    if (mx === mn) continue;
    const l = Math.min(1, Math.max(0, l0 + lit * (1 - Math.abs(2 * l0 - 1))));
    const dd = mx - mn, s = Math.min(1, sat * (l0 > .5 ? dd / (2 - mx - mn) : dd / (mx + mn)));
    let h = mx === r ? (gg - b) / dd + (gg < b ? 6 : 0) : mx === gg ? (b - r) / dd + 2 : (r - gg) / dd + 4; h = (h / 6 + h0) % 1;
    const q = l < .5 ? l * (1 + s) : l + s - l * s, pp = 2 * l - q;
    const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? pp + (q - pp) * 6 * t : t < .5 ? q : t < 2 / 3 ? pp + (q - pp) * (2 / 3 - t) * 6 : pp; };
    p[i] = f(h + 1 / 3) * 255; p[i + 1] = f(h) * 255; p[i + 2] = f(h - 1 / 3) * 255;
  }
  g.putImageData(d, 0, 0); return c;
}
const ART_READY = loadMonImages(Object.keys(SPECIES).flatMap(k => [k, ...POSES.map(p => k + '_' + p)])).then(() => {
  for (const [k, [src, deg, lit, sat]] of Object.entries(ART_STANDIN)) {
    if (MONIMG[k]) continue;
    for (const suf of ['', ...POSES.map(p => '_' + p)]) {
      const M = MONIMG[src + suf]; if (!M) continue;
      MONIMG[k + suf] = { img: hueShifted(M.img, deg, lit, sat), w: M.w, h: M.h, v: {}, standin: true };
    }
  }
});
