'use strict';
// =============================================================
//  PERSONAGGI — una sola scheda per ogni personaggio genera:
//   · lo sprite pixel 16x16 (4 direzioni, camminata, corsa, battito di ciglia)
//   · la figura HD per le lotte e il ritratto nei dialoghi
//  così omino, ritratto e illustrazione hanno sempre gli stessi colori.
// =============================================================
// Due famiglie:
//  kind 'hero' → stesso corpo del/della protagonista, ricolorato (sprite + HD coincidono)
//  kind 'pix'  → adulti con acconciature e abiti propri (long, bun, short, hood, nurse /
//                jacket, coat, robe, dress); la figura HD arriva da assets/npc/<look>_full.png
//                oppure da un'illustrazione base ricolorata (hd: { from, xf }).
const FEMALE = new Set(['Greta', 'Livia', 'Agnese', 'Bice', 'Lina', 'Ada', 'Iris', 'Nora', 'Ines', 'Opale', 'Mira', 'Coralla', 'Bruma']);
const hashName = s => { let h = 7; for (const c of String(s || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const firstName = n => String(n || '').split(' ').filter(w => /^[A-Z]/.test(w)).pop() || '';

const PEOPLE = {
  // ---- ragazzi e ragazze: corpo del protagonista ----
  mira: { kind: 'hero', body: 0, look: { skin: 1, hair: 7, jacket: 5 } },
  elio: { kind: 'hero', body: 1, look: { skin: 0, hair: { h: 96, s: 0.55, l: 1.25 }, jacket: { h: 42, s: 0.25, l: 1.75 } } },
  ettore: { kind: 'hero', body: 1, look: { skin: 1, hair: { h: 20, s: 1, l: 1.2 }, jacket: 6 } },
  boy: { kind: 'hero', body: 1, vary: true },
  girl: { kind: 'hero', body: 0, vary: true },
  hiker: { kind: 'hero', body: 1, vary: true, jacket: 1 },
  sailor: { kind: 'hero', body: 1, vary: true, jacket: 2 },
  fisher: { kind: 'hero', body: 1, vary: true, jacket: 3 },
  monk: { kind: 'hero', body: 1, vary: true, jacket: 5 },
  // ---- adulti ----
  coralla: { kind: 'pix', hair: 'long', body: 'coat', pal: { h: '#cfe9e4', H: '#86bdb6', c: '#ff7a6a', s: '#f6d6bc', S: '#d9ae92', e: '#2a3a4a', j: '#1f5f60', J: '#143f42', t: '#f1ead8', a: '#e8c87a', p: '#24303c', q: '#6a4228' } },
  nonna: { kind: 'pix', hair: 'bun', body: 'dress', pal: { h: '#eeeaf2', H: '#bdb6cc', s: '#f0cdb0', S: '#cf9f84', j: '#9a6ab8', J: '#6e4690', t: '#f4ecf8', p: '#4a3a5a', P: '#3a2c48', q: '#5a3a3a' } },
  orlo: { kind: 'pix', hair: 'short', beard: true, body: 'coat', pal: { h: '#f2f2f2', H: '#c4c4cc', b: '#e8e8ee', s: '#e8bc98', S: '#c48e70', j: '#2a4a8a', J: '#1a3060', t: '#e8c870', a: '#e8c870', p: '#3a3a4a', q: '#4a3020' } },
  miller: { kind: 'pix', hair: 'short', body: 'jacket', pal: { h: '#f4f4f4', H: '#c8c8c8', s: '#f0c49c', S: '#cf9a78', j: '#6a9a4a', J: '#4a7a3a', t: '#f4f0e0', a: '#c8a070', p: '#6a5a3a', q: '#4a3020' } },
  nurse: { kind: 'pix', hair: 'nurse', body: 'dress', pal: { h: '#ff9ac0', H: '#d96a9a', c: '#ffffff', x: '#ff5a7a', s: '#f6cfac', S: '#dba586', j: '#ffffff', J: '#e0d4e0', t: '#ff9ac0', p: '#ffffff', P: '#e0d4e0', q: '#ff9ac0' } },
  old: { kind: 'pix', vary: true }, // anziani: uomo (barba) o donna (crocchia) secondo il nome
  silente: { kind: 'pix', hair: 'hood', body: 'robe', pal: { h: '#6e6880', H: '#4e4860', d: '#1e1a2a', w: '#cfe0ff', j: '#5e5872', J: '#45405a', t: '#a8a2c0', q: '#2a2636', s: '#5e5872', S: '#45405a' } },
  vesper: { kind: 'pix', hair: 'hood', body: 'robe', hd: { from: 'silente', xf: { h: 222, s: 0.7, l: 0.62 } }, pal: { h: '#3a4058', H: '#262a3c', d: '#121420', w: '#9ae0ff', j: '#30364a', J: '#1e2232', t: '#cfe8ff', q: '#121420', s: '#30364a', S: '#1e2232' } },
  bruma: { kind: 'pix', hair: 'hood', body: 'robe', hd: { from: 'silente', xf: { h: 262, s: 0.55, l: 1.55 } }, pal: { h: '#c8c2de', H: '#9a94b8', d: '#2a2640', w: '#ffe6a8', j: '#b0aacb', J: '#8a84a8', t: '#f0ecff', q: '#4a4660', s: '#b0aacb', S: '#8a84a8' } },
};

// scheda completa di un personaggio (look + nome per le varianti dei generici)
function personSpec(look, name) {
  const P = PEOPLE[look]; if (!P) return { kind: 'pix', hair: 'short', body: 'jacket', pal: { ...(LOOKS[look] || {}) }, key: look };
  const fn = firstName(name), hsh = hashName(fn || name || look), fem = FEMALE.has(fn);
  if (P.kind === 'hero') {
    const lk = P.look ? { body: P.body, ...P.look } : {
      body: fn ? (fem ? 0 : 1) : P.body, skin: hsh % 5, hair: 1 + (hsh >>> 3) % 7, jacket: P.jacket ?? (hsh >>> 6) % 8,
      cut: (hsh >>> 9) % 10, top: (hsh >>> 13) % 7, topC: (hsh >>> 16) % 16, outer: P.jacket !== undefined ? [1, 2, 3, 6][(hsh >>> 19) % 4] : [1, 2, 3, 6, 0, 5, 4, 7][(hsh >>> 19) % 8],
      legs: (hsh >>> 22) % 8, pants: (hsh >>> 25) % 10, feet: (hsh >>> 28) % 2, acc: 1,
    };
    return { kind: 'hero', lk, key: look + '|' + heroKey(lk) };
  }
  if (look === 'old') { // anziani: colori fissi, uguali alle illustrazioni old_f / old_m
    const base = { h: '#c8c6d0', H: '#9a96a8', b: '#d8d6de', s: '#ecc29e', S: '#c8967a', t: '#f0e8d8', a: '#c8a070', q: '#5a3a24' };
    return fem ? { kind: 'pix', hair: 'bun', body: 'dress', full: 'old_f', pal: { ...base, j: '#8fa886', J: '#6e8868', t: '#f4f0e6', p: '#2e3448', P: '#22263a' }, key: 'old|f' }
      : { kind: 'pix', hair: 'short', beard: true, body: 'coat', full: 'old_m', pal: { ...base, j: '#2e4468', J: '#1e2e4a', t: '#e8c870', a: '#e8c870', p: '#3a3a4a' }, key: 'old|m' };
  }
  return { ...P, key: look };
}

// ---------- modelli pixel ----------
// k contorno · h/H capelli (o cappuccio) · s/S pelle · e occhi · w bianco/luce degli occhi · d ombra del cappuccio
// c fermaglio/cuffia · x croce · b barba · j/J abito · t rifiniture · a bottoni/borsa · p/P pantaloni/gonna · q scarpe
const PIX_HEAD = {
  long: {
    down: ['......kkkk......', '....kkhhhhkk....', '...khhhhhhhhk...', '..khhhhhhhhhck..', '..khhhHhhHhhhk..', '..khHHssssHHhk..',
      '.khHssssssssHhk.', '.khHsewsswesHhk.', '.khhSssssssShhk.', '.khhkSSSSSSkhhk.'],
    up: ['......kkkk......', '....kkhhhhkk....', '...khhhhhhhhk...', '..khhhhhhhhhck..', '..khhhhhhhhhhk..', '..khhhhhhhhhhk..',
      '.khhhhhhhhhhhhk.', '.khhhhHhhHhhhhk.', '.khhhhHhhHhhhhk.', '.khhhHhhhhHhhhk.'],
    left: ['.....kkkkk......', '....khhhhhk.....', '...khhhhhhhk....', '..khhhhhhhhhk...', '..khhhhhhhhhhk..', '..kHHsshhhhhhk..',
      '..kssssshhhhhk..', '..kewsssshhhhhk.', '..ksssssShhhhhk.', '...kSSSSkhhhhhk.'],
  },
  bun: {
    down: ['......kkkk......', '.....khHHhk.....', '....kkhhhhkk....', '...khhhhhhhhk...', '..khhhhhhhhhhk..', '..khHssssssHhk..',
      '..kHssssssssHk..', '..kHsewsswesHk..', '..kSssssssssSk..', '...kSSssssSSk...'],
    up: ['......kkkk......', '.....khHHhk.....', '....kkhhhhkk....', '...khhhhhhhhk...', '..khhhhhhhhhhk..', '..khhhhhhhhhhk..',
      '..kHhhhhhhhhHk..', '..kHHhhhhhhHHk..', '...kSHHHHHHSk...', '....kSSSSSSk....'],
    left: ['..........kkk...', '.....kkkkkhhhk..', '....khhhhhkhhk..', '...khhhhhhhkkk..', '..khhhhhhhhhk...', '..kHHsshhhhhk...',
      '..kssssshhhhk...', '..kewssssHhk....', '..kssssssShk....', '...kSSSSSkk.....'],
  },
  short: {
    down: ['................', '.....kkkkkk.....', '....khhhhhhk....', '...khhhhhhhhk...', '..khhhhhhhhhhk..', '..khHssssssHhk..',
      '..kHssssssssHk..', '..kSsewsswesSk..', '..kSssssssssSk..', '...kSSssssSSk...'],
    up: ['................', '.....kkkkkk.....', '....khhhhhhk....', '...khhhhhhhhk...', '..khhhhhhhhhhk..', '..khhhhhhhhhhk..',
      '..kHhhhhhhhhHk..', '..kSHhhhhhhHSk..', '..kSSHHHHHHSSk..', '...kSSSSSSSSk...'],
    left: ['................', '.....kkkkkk.....', '....khhhhhhk....', '...khhhhhhhhk...', '..khhhhhhhhhk...', '..kHHsshhhhhk...',
      '..kssssshhhhk...', '..kewssssShk....', '..kssssssShk....', '...kSSSSSkk.....'],
  },
  hood: {
    down: ['......kkkk......', '....kkhhhhkk....', '...khhhhhhhhk...', '..khhhhhhhhhhk..', '..khhHHHHHHhhk..', '..khHddddddHhk..',
      '..khHddddddHhk..', '..khHdwddwdHhk..', '..khHddddddHhk..', '..khhHddddHhhk..'],
    up: ['......kkkk......', '....kkhhhhkk....', '...khhhhhhhhk...', '..khhhhhhhhhhk..', '..khhhhhhhhhhk..', '..khhhhHhhhhhk..',
      '..khhhhHhhhhhk..', '..khhhhhHhhhhk..', '..khhhhhHhhhhk..', '..khhhhhhhhhhk..'],
    left: ['.....kkkkk......', '....khhhhhk.....', '...khhhhhhhk....', '..khhhhhhhhhk...', '..kHHHhhhhhhk...', '..kdddHhhhhhk...',
      '..kwdddHhhhhk...', '..kdddHhhhhhk...', '..kHHHhhhhhhk...', '...khhhhhhhk....'],
  },
  nurse: {
    down: ['.....kkkkkk.....', '....kcccxcck....', '...khkkkkkkhk...', '..khhhhhhhhhhk..', '..khhhhhhhhhhk..', '..khHssssssHhk..',
      '.khHssssssssHhk.', '.khHsewsswesHhk.', '.khhSssssssShhk.', '..kkkSSSSSSkkk..'],
    up: ['.....kkkkkk.....', '....kcccccck....', '...khkkkkkkhk...', '..khhhhhhhhhhk..', '..khhhhhhhhhhk..', '..khhhhhhhhhhk..',
      '.khhhhhhhhhhhhk.', '.khhhhhhhhhhhhk.', '.khhhhhhhhhhhhk.', '..kkkSSSSSSkkk..'],
    left: ['.....kkkkkk.....', '....kccccxck....', '...kkkkkkkhk....', '..khhhhhhhhhk...', '..khhhhhhhhhk...', '..kHHsshhhhhk...',
      '..kssssshhhhhk..', '..kewsssshhhhk..', '..ksssssShhhhk..', '...kSSSSkkkkk...'],
  },
};
const PIX_BODY = {
  jacket: {
    down: ['..kjjjtsstjjjk..', '.kjjJjjjjjjJjjk.', '.ksJjjjajjjjJsk.', '...kppppppppk...', '...kpppkkpppk...', '...kqqk..kqqk...'],
    up: ['..kjtjjjjjjtjk..', '.kjjJjjjjjjJjjk.', '.ksJjjjjjjajJsk.', '...kppppppppk...', '...kpppkkpppk...', '...kqqk..kqqk...'],
    left: ['....kjjjjtk.....', '...kjjJjjjjk....', '...kjsjjajjk....', '....kppppk......', '....kpppppk.....', '....kqqkqqk.....'],
  },
  coat: {
    down: ['..kjjjtsstjjjk..', '.kjjJjjtjjjJjjk.', '.ksJjjjtjjjjJsk.', '...kjjjtjjjjk...', '...kjjjkkjjjk...', '...kqqk..kqqk...'],
    up: ['..kjjjjjjjjjjk..', '.kjjJjjjjjjJjjk.', '.ksJjjjjjjjjJsk.', '...kjjjjjjjjk...', '...kjjjkkjjjk...', '...kqqk..kqqk...'],
    left: ['....kjjjjtk.....', '...kjjJjjjjk....', '...kjsjjjjjk....', '...kjjjjjjjk....', '....kjjjjjk.....', '....kqqkqqk.....'],
  },
  robe: {
    down: ['..kjjjjttjjjjk..', '.kjjJjjttjjJjjk.', '.ksjjjjttjjjjsk.', '..kjjjjttjjjjk..', '..kjJjjttjjJjk..', '...kkqqkkqqkk...'],
    up: ['..kjjjjjjjjjjk..', '.kjjJjjjjjjJjjk.', '.ksjjjjjjjjjjsk.', '..kjjjjjjjjjjk..', '..kjJjjjjjjJjk..', '...kkqqkkqqkk...'],
    left: ['....kjjjjjk.....', '...kjjJjjjjk....', '...kjsjjjjjk....', '...kjjjjjjjjk...', '...kjjJjjjjjk...', '....kkqqqqkk....'],
  },
  dress: {
    down: ['..kjjjtsstjjjk..', '.kjjJjjjjjjJjjk.', '.ksJjjjjjjjjJsk.', '..kppppppppppk..', '..kpPppppppPpk..', '....kqqk.kqqk...'],
    up: ['..kjjjjjjjjjjk..', '.kjjJjjjjjjJjjk.', '.ksJjjjjjjjjJsk.', '..kppppppppppk..', '..kpPppppppPpk..', '....kqqk.kqqk...'],
    left: ['....kjjjjtk.....', '...kjjJjjjjk....', '...kjsjjjjjk....', '...kpppppppk....', '...kpPppppPk....', '....kqqkqqk.....'],
  },
};
// ritocchi sopra il corpo: capelli lunghi sulle spalle, barba
const PIX_OVER = {
  long: { down: [[1, 10, 'k'], [2, 10, 'h'], [13, 10, 'h'], [14, 10, 'k'], [2, 11, 'h'], [13, 11, 'h']],
    up: [...[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(x => [x, 10, 'h']), ...[4, 5, 6, 7, 8, 9, 10, 11].map(x => [x, 11, 'h']), ...[5, 6, 7, 8, 9, 10].map(x => [x, 12, 'H'])],
    left: [[10, 10, 'h'], [11, 10, 'h'], [12, 10, 'h'], [13, 10, 'k'], [11, 11, 'h'], [12, 11, 'k']] },
  beard: { down: [[4, 8, 'b'], [5, 8, 'b'], [10, 8, 'b'], [11, 8, 'b'], ...[5, 6, 7, 8, 9, 10].map(x => [x, 9, 'b']), [6, 10, 'b'], [7, 10, 'b'], [8, 10, 'b'], [9, 10, 'b']],
    up: [], left: [[3, 8, 'b'], [4, 8, 'b'], [5, 8, 'b'], [4, 9, 'b'], [5, 9, 'b'], [6, 9, 'b'], [5, 10, 'b']] },
};
const PIX_BASE = { k: '#1a1426', e: '#1a1426', w: '#ffffff', d: '#1e1a2a', c: '#ffffff', x: '#ff5a7a', b: '#e8e8ee', a: '#c8a070', t: '#f4f4f4', P: '#2a2a3a' };

function pixFrames(sp) {
  const pal = { ...PIX_BASE, ...sp.pal }; if (!pal.H) pal.H = pal.h; if (!pal.J) pal.J = pal.j; if (!pal.S) pal.S = pal.s; if (!pal.P) pal.P = pal.p;
  const legs = sp.body === 'jacket' || sp.body === 'coat', out = {};
  for (const dir of ['down', 'up', 'left', 'right']) {
    const d = dir === 'right' ? 'left' : dir, side = d === 'left';
    const base = PIX_HEAD[sp.hair][d].concat(PIX_BODY[sp.body][d]).map(r => r.padEnd(16, '.').slice(0, 16).split(''));
    for (const o of [].concat(sp.hair === 'long' ? PIX_OVER.long[d] : [], sp.beard ? PIX_OVER.beard[d] : [])) base[o[1]][o[0]] = o[2];
    const rowsB = base.map(r => r.join(''));
    out[dir] = [0, 1, 2, 3, 4, 5].map(f => {
      let rows = rowsB.slice();
      const step = f === 1 || f === 4 ? 1 : f === 2 || f === 5 ? 2 : 0;
      if (side && step && legs) { const L = SIDE_LEGS[step - 1]; rows[14] = L[1]; rows[15] = L[2]; }
      else if (step === 1) rows[15] = rows[15].split('').map((c, i) => i < 8 ? c : (c === 'q' ? (legs ? 'p' : 'j') : c === 'k' && i < 12 ? 'k' : '.')).join('');
      else if (step === 2) rows[15] = rows[15].split('').map((c, i) => i >= 8 ? c : (c === 'q' ? (legs ? 'p' : 'j') : c === 'k' && i > 3 ? 'k' : '.')).join('');
      if (f === 3) rows = rows.map(r => sp.hair === 'hood' ? r : r.replace(/[ew]/g, 's'));
      const c = mkCanvas(16, 16), g = c.getContext('2d');
      rows.forEach((row, y) => { for (let x = 0; x < 16; x++) { const ch = row[x]; if (ch === '.' || ch === ' ') continue; px(g, dir === 'right' ? 15 - x : x, y, pal[ch] || '#f0f'); } });
      return c;
    });
  }
  return out;
}

// sostituisce il vecchio omino con il cappello: ogni personaggio ha il suo sprite
const PEOPLESPR = {};
function charSprite(lookKey, name) {
  if (lookKey === 'player') return heroSprite();
  const sp = personSpec(lookKey, name);
  if (PEOPLESPR[sp.key]) return PEOPLESPR[sp.key];
  return (PEOPLESPR[sp.key] = sp.kind === 'hero' ? heroSprite(sp.lk) : pixFrames(sp));
}

// ---------- figure HD ----------
const NPCFULLIMG = {};
for (const k of (typeof NPC_FULL !== 'undefined' ? NPC_FULL : [])) { const im = new Image(); im.onload = () => { NPCFULLIMG[k] = im; }; im.src = `assets/npc/${k}_full.png`; }
const NPCVAR = {};
function recolorFull(from, xf) {
  const im = NPCFULLIMG[from]; if (!im) return null;
  const id = from + JSON.stringify(xf); if (NPCVAR[id]) return NPCVAR[id];
  const c = mkCanvas(im.naturalWidth, im.naturalHeight), g = c.getContext('2d'); g.drawImage(im, 0, 0);
  try {
    const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      if (p[i + 3] < 20) continue;
      const [h, s, l] = rgb2hsl(p[i], p[i + 1], p[i + 2]);
      if (l < 0.1 || l > 0.93 && s < 0.2) continue; // contorni e luci restano
      const [r, gg, bb] = hsl2rgb(...xfHsl(h, Math.max(s, 0.12), l, xf)); p[i] = r; p[i + 1] = gg; p[i + 2] = bb;
    }
    g.putImageData(d, 0, 0);
  } catch (_) { /* file:// */ }
  return (NPCVAR[id] = c);
}
// illustrazione intera del personaggio (o null): { c, bust, headK }
function personArt(look, name) {
  if (!look) return null;
  if (look === 'player') { const c = heroVariant('front'); return c && { c, headK: 3.15 }; }
  if (NPCFULLIMG[look]) return { c: NPCFULLIMG[look], headK: 3.5 };
  const sp = personSpec(look, name);
  if (sp.full && NPCFULLIMG[sp.full]) return { c: NPCFULLIMG[sp.full], headK: 3.5 };
  if (sp.kind === 'hero') { const c = heroVariant('front', sp.lk); return c && { c, headK: 3.15 }; }
  if (sp.hd) { const c = recolorFull(sp.hd.from, sp.hd.xf); if (c) return { c, headK: 3.5 }; }
  if (NPCIMG[look]) return { c: NPCIMG[look], bust: true };
  return null;
}
// allenatore avversario in lotta: piedi sulla pedana
function drawTrainerArt(g, look, name, x, yFoot, hgt) {
  const a = personArt(look, name);
  if (!a) { g.imageSmoothingEnabled = false; g.drawImage(charSprite(look, name).down[0], x - 30, yFoot - 60, 60, 60); return; }
  const t = world.t, br = Math.sin(t * 2.2) * 0.012;
  if (a.bust) { const hh = hgt * 0.78 * (1 + br), ww = hh * a.c.width / a.c.height; g.imageSmoothingEnabled = true; g.drawImage(a.c, x - ww / 2, yFoot - hh + 2, ww, hh); return; }
  const hh = hgt * (1 + br), ww = hh * a.c.width / a.c.height;
  g.imageSmoothingEnabled = true; g.drawImage(a.c, x - ww / 2, yFoot - hh, ww, hh);
}
