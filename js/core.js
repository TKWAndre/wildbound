'use strict';
// =============================================================
//  WILDBOUND — nucleo: schermo orizzontale, input, audio, grafica di base
// =============================================================
const H = 180, TS = 16;
let W = 320, S = 3;
// margini sicuri (notch / Dynamic Island) in pixel del gioco, a sinistra e a destra
let SL = 0, SR = 0;
const safeProbe = document.createElement('div');
safeProbe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)';
document.documentElement.appendChild(safeProbe);
const cv = document.getElementById('screen');
const ctx = cv.getContext('2d');
const buf = document.createElement('canvas'), bx = buf.getContext('2d');
const buf2 = document.createElement('canvas'), bx2 = buf2.getContext('2d');
const FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const COL = {
  panel: 'rgba(22,16,44,0.92)', panel2: 'rgba(52,42,98,0.9)', line: 'rgba(255,255,255,0.2)',
  text: '#f7f4ff', dim: '#b2abd6', accent: '#7ff0ff', gold: '#ffd166', pink: '#ff8fb1',
  hp: '#5ee08a', hpMid: '#ffd166', hpLow: '#ff6b6b', exp: '#6ea8ff', ink: '#1a1426',
};
const QS = new URLSearchParams(location.search);

function resize() {
  const vw = window.innerWidth, vh = window.innerHeight;
  if (!(vw > 0 && vh > 0)) return;
  W = Math.round(Math.max(240, Math.min(400, H * vw / vh)));
  if (vh > vw) W = 320;
  const css = Math.min(vw / W, vh / H), dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(W * css * dpr); cv.height = Math.round(H * css * dpr);
  cv.style.width = (W * css) + 'px'; cv.style.height = (H * css) + 'px';
  S = cv.height / H;
  const cs = getComputedStyle(safeProbe), off = (vw - W * css) / 2; // il canvas è centrato: le bande nere coprono già parte del margine
  SL = Math.max(0, Math.ceil((parseFloat(cs.paddingLeft) - off) / css) || 0); SR = Math.max(0, Math.ceil((parseFloat(cs.paddingRight) - off) / css) || 0);
  buf.width = W; buf.height = H; buf2.width = W; buf2.height = H;
  bx.imageSmoothingEnabled = false; bx2.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 250));

// ---------- utilità ----------
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- tween / tempo ----------
const tweens = []; let frameWaiters = [];
// curve di andamento: ogni animazione sceglie la sua (default: entra ed esce morbida)
const EASE = {
  linear: f => f,
  inOutQuad: f => f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2,
  outQuad: f => 1 - (1 - f) * (1 - f),
  inQuad: f => f * f,
  outCubic: f => 1 - Math.pow(1 - f, 3),
  inCubic: f => f * f * f,
  inOutSine: f => -(Math.cos(Math.PI * f) - 1) / 2,
  outBack: f => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(f - 1, 3) + c1 * Math.pow(f - 1, 2); },
};
function tween(obj, key, to, ms, ease = EASE.inOutQuad) {
  return new Promise(res => {
    for (let i = tweens.length - 1; i >= 0; i--) if (tweens[i].obj === obj && tweens[i].key === key) { tweens[i].res(); tweens.splice(i, 1); }
    tweens.push({ obj, key, from: obj[key], to, t: 0, d: Math.max(0.001, ms / 1000), res, ease: typeof ease === 'string' ? EASE[ease] : ease });
  });
}
function updTweens(dt) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i]; tw.t += dt; const f = Math.min(1, tw.t / tw.d);
    const e = tw.ease(f);
    tw.obj[tw.key] = tw.from + (tw.to - tw.from) * e;
    if (f >= 1) { tw.obj[tw.key] = tw.to; tweens.splice(i, 1); tw.res(); }
  }
}
// attese legate al tempo di gioco (funzionano anche col passo-passo dei test)
const timers = [];
let gameTime = 0;
const wait = ms => new Promise(r => timers.push({ at: gameTime + ms / 1000, r }));
function updTimers() { for (let i = timers.length - 1; i >= 0; i--) if (gameTime >= timers[i].at) { const t = timers[i]; timers.splice(i, 1); t.r(); } }
const nextFrame = () => new Promise(r => frameWaiters.push(r));
async function until(fn) { while (!fn()) await nextFrame(); }

// =============================================================
//  INPUT
// =============================================================
const input = { down: {}, pressed: {}, tap: null };
function press(k) { if (!input.down[k]) input.pressed[k] = true; input.down[k] = true; Sound.init(); }
function release(k) { input.down[k] = false; }
const KEYMAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right',
  KeyZ: 'a', Space: 'a', KeyK: 'a', KeyX: 'b', Escape: 'b', Backspace: 'b', KeyJ: 'b', Enter: 'start', KeyM: 'start' };
window.addEventListener('keydown', e => { const k = KEYMAP[e.code]; if (!k) return; e.preventDefault(); if (!e.repeat) press(k); else if (uiStack.length && ['up', 'down', 'left', 'right'].includes(k)) input.pressed[k] = true; }); // frecce tenute: scorrono i menu
window.addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) release(k); });
window.addEventListener('blur', () => { for (const k in input.down) input.down[k] = false; if (typeof setDir === 'function') { setDir(null); dpadPointer = null; } });

const dpad = document.getElementById('dpad');
let dpadPointer = null, dpadDir = null;
function setDir(d) {
  if (dpadDir === d) return;
  if (dpadDir) release(dpadDir);
  dpadDir = d; if (d) press(d);
  dpad.dataset.dir = d || '';
}
function dirFromEvent(e) {
  const r = dpad.getBoundingClientRect();
  const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  if (Math.hypot(dx, dy) < r.width * 0.1) return dpadDir;
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
}
dpad.addEventListener('pointerdown', e => { e.preventDefault(); try { dpad.setPointerCapture(e.pointerId); } catch (_) {} dpadPointer = e.pointerId; setDir(dirFromEvent(e)); });
dpad.addEventListener('pointermove', e => { if (e.pointerId === dpadPointer) setDir(dirFromEvent(e)); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => dpad.addEventListener(ev, e => { if (e.pointerId === dpadPointer) { dpadPointer = null; setDir(null); } }));
document.querySelectorAll('[data-k]').forEach(b => {
  const k = b.dataset.k;
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch (_) {} press(k); b.classList.add('on'); if (navigator.vibrate) navigator.vibrate(8); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => b.addEventListener(ev, () => { release(k); b.classList.remove('on'); }));
});
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); Sound.init();
  const r = cv.getBoundingClientRect();
  input.tap = { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
});
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('contextmenu', e => e.preventDefault());
const anyPress = () => input.pressed.a || input.pressed.b || input.tap;

// =============================================================
//  AUDIO (sintetizzatore chiptune originale)
// =============================================================
const Sound = (() => {
  let ac = null, master, mus, sfxG, noiseB, song = null, songName = null, step = 0, nextT = 0;
  let enabled = true;
  try { enabled = localStorage.getItem('wb-sound') !== '0'; } catch (_) {}
  const mtof = n => 440 * Math.pow(2, (n - 69) / 12);
  const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  function parseNote(s) { const m = /^([A-G]#?)(\d)$/.exec(s); return m ? 12 * (+m[2] + 1) + NOTE[m[1]] : null; }
  function parseTrack(str) {
    const toks = str.replace(/\|/g, ' ').trim().split(/\s+/); const out = [];
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i]; if (t === '-' || t === '.') { out.push(null); continue; }
      let len = 1; while (toks[i + len] === '-') len++;
      out.push({ n: t, m: parseNote(t), len });
    }
    return out;
  }
  // ---------- MUSICA: brani arrangiati in tempo reale ----------
  // ogni brano: melodia (crome) + giro di accordi per battuta; pad, basso, arpeggi,
  // seconda voce e batteria vengono costruiti dagli accordi. Riverbero ed eco su mandata.
  const SONGDEF = {
    titolo: { bpm: 84, rev: 0.6, lead: 'brass', pad: 'strings', bass: 'long', arp: 'broken', arpI: 'bell', harm: 1, drums: 'T . . . . . T . | T . . . s . . . | T . . . . . T . | T . T . s . s s',
      ch: 'Dm | Bb | F | C | Dm | Bb | Gm A | Dm',
      mel: 'D5 - - - A4 - D5 E5 | F5 - - - E5 - D5 - | C5 - - - F5 - A5 - | G5 - - - - - E5 - | F5 - - - E5 - D5 - | D5 - F5 - A5 - D6 - | D6 - Bb5 - A5 - - - | D5 - - - - - - -' },
    approdo: { bpm: 92, rev: 0.4, lead: 'flute', pad: 'pad', bass: 'walk', arp: 'up', arpI: 'pluck', harm: 1, drums: 'k . . h s . h . | k . h . s . h h',
      ch: 'D | G | D Bm | D | G | A D | A | D',
      mel: 'F#5 - A5 - D6 - A5 - | B5 - A5 F#5 E5 - - - | D5 - F#5 A5 G5 - F#5 E5 | F#5 - - - . . . . | G5 - B5 - A5 - F#5 - | E5 - F#5 G5 F#5 - D5 - | E5 - - C#5 D5 - E5 - | D5 - - - . . . .' },
    route: { bpm: 132, rev: 0.3, lead: 'lead', pad: 'stab', bass: 'pulse', arp: 'updown', arpI: 'pluck', harm: 1, drums: 'k . h h s . h k | k h h . s . h h',
      ch: 'G | Em | C | D | G | Am | C D | G',
      mel: 'G4 - B4 D5 G5 - F#5 - | E5 - D5 - B4 - D5 - | C5 - E5 G5 C6 - B5 A5 | B5 - - - . . D5 - | G5 - F#5 E5 D5 - B4 - | C5 - D5 E5 D5 - - - | E5 - C5 A4 G4 - A4 B4 | G4 - - - . . . .' },
    forest: { bpm: 100, rev: 0.55, lead: 'flute', pad: 'pad', bass: 'walk', arp: 'broken', arpI: 'bell', harm: 1, drums: 'k . . h s . . h | k . h . s . . h',
      ch: 'Em | G | C | Am | Em | C | D | Em',
      mel: 'E5 - - G5 F#5 - E5 - | D5 - B4 - - - . . | C5 - E5 - D5 - B4 - | A4 - - - . . . . | E5 - - G5 A5 - B5 - | C6 - B5 - A5 - G5 - | F#5 - G5 - A5 - F#5 - | E5 - - - . . . .' },
    palude: { bpm: 84, rev: 0.7, lead: 'flute', pad: 'strings', bass: 'long', arp: 'up', arpI: 'bell', harm: 0, drums: 'k . . h . . h . | . . h . k . h h',
      ch: 'Am | F | Dm | E | Am | F | G | E',
      mel: 'E5 - - - D5 C5 B4 - | A4 - - - - - C5 - | D5 - - - F5 - E5 D5 | E5 - - - - - . . | E5 - - - G5 - A5 - | C6 - - - B5 - A5 - | G5 - - - F5 - D5 - | E5 - - - - - - -' },
    town: { bpm: 108, rev: 0.35, lead: 'reed', pad: 'stab', bass: 'walk', arp: 'none', harm: 1, drums: 'k . h . s . h . | k . h k s . h .',
      ch: 'C | G | Am | F | F | C | G | C',
      mel: 'C5 - E5 G5 A5 - G5 - | E5 - D5 C5 D5 - - - | E5 - G5 C6 B5 - G5 - | A5 - G5 E5 G5 - - - | F5 - A5 - G5 - E5 - | D5 - E5 F5 E5 - C5 - | D5 - - B4 C5 - D5 - | C5 - - - . . . .' },
    porto: { bpm: 116, rev: 0.4, lead: 'reed', pad: 'stab', bass: 'walk', arp: 'none', harm: 1, drums: 'k . h . s . h . | k . h k s . h h',
      ch: 'F | C | Dm | Bb | F | C | Bb C | F',
      mel: 'C5 - F5 - A5 - G5 F5 | E5 - G5 - C5 - - - | D5 - F5 - A5 - C6 - | Bb5 - A5 - G5 - F5 - | A5 - C6 - A5 - F5 - | G5 - E5 - C5 - E5 - | D5 - F5 - E5 - G5 - | F5 - - - . . . .' },
    neve: { bpm: 96, rev: 0.7, lead: 'bell', pad: 'pad', bass: 'long', arp: 'updown', arpI: 'pluck', harm: 1, drums: 'k . . . h . . . | k . . h s . . .',
      ch: 'E | C#m | A | B | E | G#m | A B | E',
      mel: 'B4 - E5 - G#5 - B5 - | G#5 - - - E5 - C#5 - | A4 - C#5 - E5 - A5 - | F#5 - - - D#5 - B4 - | B4 - E5 - G#5 - B5 - | C#6 - B5 - G#5 - D#5 - | E5 - F#5 - A5 - F#5 - | E5 - - - . . . .' },
    sole: { bpm: 118, rev: 0.35, lead: 'reed', pad: 'pad', bass: 'pulse', arp: 'broken', arpI: 'pluck', harm: 0, drums: 'k . h k s . h . | k h . k s . h h',
      ch: 'A | Bb | A | Gm | A | Bb | Gm Bb | A',
      mel: 'A4 - C#5 D5 E5 - F5 - | E5 - D5 - C#5 - Bb4 - | A4 - - - E5 - F5 E5 | D5 - - - . . . . | A5 - G5 F5 E5 - F5 - | D5 - Bb4 - C#5 - D5 - | D5 - Bb4 - D5 - F5 E5 | E5 - - - . . . .' },
    faro: { bpm: 112, rev: 0.6, lead: 'brass', pad: 'strings', bass: 'pulse', arp: 'up', arpI: 'pluck', harm: 1, drums: 'k . h . k . s . | k . h . k s s .',
      ch: 'Dm | Bb F | Dm C | A | Bb F | C A | Bb A | Dm',
      mel: 'D5 - - F5 E5 - D5 - | C5 - A4 - - - . . | D5 - F5 - A5 - G5 F5 | E5 - - - . . . . | F5 - - A5 G5 - F5 - | E5 - C5 - D5 - E5 - | F5 - E5 - D5 - C#5 - | D5 - - - . . . .' },
    grotta: { bpm: 72, rev: 0.85, lead: 'bell', pad: 'strings', bass: 'long', arp: 'none', harm: 0, echo: 0.45, drums: 'k . . . . . . . | . . . . . . . .',
      ch: 'Cm | Ab | Fm | G | Cm | Ab | Bb | G',
      mel: 'G4 - - - C5 - - - | Eb5 - - - D5 - C5 - | F5 - - - - - Eb5 - | D5 - - - - - . . | G5 - - - Eb5 - - - | C5 - - - Ab4 - - - | Bb4 - D5 - F5 - - - | G5 - - - - - - -' },
    abisso: { bpm: 92, rev: 0.7, lead: 'brass', pad: 'strings', bass: 'pulse', arp: 'up', arpI: 'bell', harm: 1, drums: 'k . . . s . . . | k . k . s . . h',
      ch: 'Bm | G | Em | F# | Bm | D | Em F# | Bm',
      mel: 'F#5 - - - B5 - A5 - | G5 - - - D5 - - - | E5 - G5 - B5 - A5 G5 | F#5 - - - - - A#4 - | B4 - D5 - F#5 - - - | A5 - - - F#5 - D5 - | E5 - G5 - F#5 - A#5 - | B5 - - - - - - -' },
    notte: { bpm: 70, rev: 0.75, lead: 'flute', pad: 'strings', bass: 'long', arp: 'broken', arpI: 'bell', harm: 0, drums: 'T . . . . . . . | . . . . . . T .',
      ch: 'Am | G | F | E | F | G | Am | E',
      mel: 'A4 - - - C5 - - - | B4 - - - G4 - - - | A4 - - - E5 - - - | D5 - - - - - - - | C5 - - - A4 - - - | B4 - - - G4 - - - | A4 - - - - - - - | . . . . . . . .' },
    battle: { bpm: 168, rev: 0.25, lead: 'lead', pad: 'stab', bass: 'oct', arp: 'up', arpI: 'pluck', harm: 1, drums: 'k h s h k k s h | k h s h k s s s',
      ch: 'Am | G | F | E | Am | Dm | F | E',
      mel: 'A4 A4 C5 A4 E5 - D5 C5 | B4 B4 D5 B4 G5 - F5 E5 | A4 A4 C5 A4 E5 - A5 G5 | F5 - E5 - D5 - E5 - | C6 - B5 A5 G5 - E5 - | F5 - E5 D5 E5 - - - | A5 - G5 F5 E5 - C5 - | D5 - B4 - E5 - G#5 -' },
    boss: { bpm: 176, rev: 0.3, lead: 'brass', pad: 'strings', bass: 'oct', arp: 'up', arpI: 'pluck', harm: 1, drums: 'k h s h k k s h | k h s h k s s s',
      ch: 'Em | D | C | B | Em | D | C Am | B',
      mel: 'E5 E5 G5 E5 B5 - A5 G5 | F#5 F#5 A5 F#5 D6 - C6 B5 | E5 E5 G5 E5 B5 - E6 D6 | C6 - B5 - A5 - B5 - | G5 - F#5 E5 D5 - E5 - | F#5 - G5 A5 B5 - - - | C6 - B5 A5 G5 - F#5 - | E5 - D#5 - E5 - B4 -' },
    vittoria: { bpm: 120, rev: 0.45, lead: 'brass', pad: 'strings', bass: 'walk', arp: 'updown', arpI: 'bell', harm: 1, drums: 'k . h . s . h . | k k h . s . h h',
      ch: 'D | A | G D | A D | D | G Em | A | D',
      mel: 'D5 - F#5 - A5 - D6 - | C#6 - B5 - A5 - - - | G5 - B5 - A5 - F#5 - | E5 - F#5 - D5 - - - | D5 - F#5 - A5 - D6 - | E6 - D6 - C#6 - B5 - | A5 - B5 - C#6 - E6 - | D6 - - - - - - -' },
  };
  const QUAL = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], sus4: [0, 5, 7], dim: [0, 3, 6], add9: [0, 4, 7, 14] };
  function parseChord(s) { const m = /^([A-G])(#|b)?(.*)$/.exec(s); let r = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); r = (r + 12) % 12; return { root: r, iv: QUAL[m[3]] || QUAL[''] }; }
  const SONGS = {};
  for (const k in SONGDEF) {
    const d = SONGDEF[k], mel = parseTrack(d.mel), bars = d.ch.split('|').map(b => b.trim().split(/\s+/).map(parseChord));
    const drums = d.drums.replace(/\|/g, ' ').trim().split(/\s+/);
    SONGS[k] = { ...d, mel, bars, drums, len: mel.length };
  }
  let bus = null;
  function makeBuses() {
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.2; comp.connect(mus);
    const dry = ac.createGain(); dry.connect(comp);
    // riverbero: risposta all'impulso generata (coda stereo di ~2.4 s)
    const rv = ac.createConvolver(), len = Math.floor(ac.sampleRate * 2.4), ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    rv.buffer = ir; const rvG = ac.createGain(); rvG.gain.value = 0.5; rv.connect(rvG); rvG.connect(comp);
    // eco (croma puntata) con filtro nel ritorno
    const dl = ac.createDelay(2), fb = ac.createGain(), lp = ac.createBiquadFilter(), dlG = ac.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 2400; fb.gain.value = 0.32; dlG.gain.value = 0.35;
    dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(dlG); dlG.connect(comp); dlG.connect(rv);
    bus = { dry, rv, dl, fb, rvSend: 0.4 };
  }
  // uscita di una voce: diretto + mandata riverbero (+ eco)
  function out(node, t, pan, rev, echo) {
    let n = node;
    if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.setValueAtTime(pan, t); n.connect(p); n = p; }
    n.connect(bus.dry);
    if (rev) { const s = ac.createGain(); s.gain.value = rev; n.connect(s); s.connect(bus.rv); }
    if (echo) { const s = ac.createGain(); s.gain.value = echo; n.connect(s); s.connect(bus.dl); }
  }
  function osc(type, f, t, end, det = 0) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (det) o.detune.setValueAtTime(det, t); o.start(t); o.stop(end); return o; }
  function vib(o, t, end, rate = 5.2, depth = 5, delay = 0.18) { const l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = rate; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(depth, t + delay + 0.2); l.connect(g); g.connect(o.detune); l.start(t); l.stop(end); }
  // strumenti
  function voice(inst, m, t, dur, vol, o = {}) {
    const f = mtof(m), g = ac.createGain(), end = t + dur + 1.4, R = song ? song.rev : 0.4;
    const env = (a, d, s, r) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(Math.max(vol * s, 0.0002), t + a + d); g.gain.setValueAtTime(Math.max(vol * s, 0.0002), t + Math.max(dur, a + d)); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, a + d) + r); };
    const lpf = (fr, q = 0.7) => { const b = ac.createBiquadFilter(); b.type = 'lowpass'; b.frequency.setValueAtTime(fr, t); b.Q.value = q; b.connect(g); return b; };
    if (inst === 'pad' || inst === 'strings') {
      const b = lpf(inst === 'pad' ? 1500 : 2200); for (const dt of [-8, 8]) osc('sawtooth', f, t, end, dt).connect(b);
      if (inst === 'strings') { const o2 = osc('sawtooth', f * 2, t, end, 3); const g2 = ac.createGain(); g2.gain.value = 0.25; o2.connect(g2); g2.connect(b); }
      env(inst === 'pad' ? 0.35 : 0.22, 0.4, 0.75, 0.6); out(g, t, o.pan || 0, R * 0.9);
    } else if (inst === 'stab') {
      const b = lpf(1800); for (const dt of [-6, 6]) osc('sawtooth', f, t, end, dt).connect(b); env(0.006, 0.12, 0.25, 0.08); out(g, t, o.pan || 0, R * 0.5);
    } else if (inst === 'bass') {
      const b = lpf(700, 2); osc('triangle', f, t, end).connect(b); const s = osc('square', f, t, end); const sg = ac.createGain(); sg.gain.value = 0.35; s.connect(sg); sg.connect(b);
      b.frequency.exponentialRampToValueAtTime(260, t + 0.18); env(0.006, 0.15, 0.7, 0.06); out(g, t, 0, 0.05);
    } else if (inst === 'pluck') {
      const b = lpf(4200, 3); osc('square', f, t, end).connect(b); b.frequency.exponentialRampToValueAtTime(600, t + 0.22); env(0.003, 0.25, 0.08, 0.15); out(g, t, o.pan || 0.25, R, 0.25);
    } else if (inst === 'bell') {
      for (const [k, a, dec] of [[1, 1, 1.4], [2.76, 0.32, 0.6], [5.4, 0.12, 0.3], [2, 0.2, 0.9]]) {
        const gg = ac.createGain(); gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(vol * a, t + 0.004); gg.gain.exponentialRampToValueAtTime(0.0001, t + dec + dur * 0.4);
        osc('sine', f * k, t, end).connect(gg); gg.connect(g);
      }
      g.gain.value = 1; out(g, t, o.pan || 0, R * 1.1, (song && song.echo) || 0.2);
    } else if (inst === 'flute') {
      const b = lpf(3600); const o1 = osc('triangle', f, t, end), o2 = osc('sine', f * 2, t, end); const g2 = ac.createGain(); g2.gain.value = 0.18; o1.connect(b); o2.connect(g2); g2.connect(b);
      vib(o1, t, end, 5.4, 9); vib(o2, t, end, 5.4, 9); env(0.04, 0.2, 0.8, 0.12); out(g, t, o.pan || 0, R, 0.18);
    } else if (inst === 'reed') {
      const b = lpf(2000, 1.2); const o1 = osc('square', f, t, end), o2 = osc('sawtooth', f, t, end, 6); const g2 = ac.createGain(); g2.gain.value = 0.5; o1.connect(b); o2.connect(g2); g2.connect(b);
      vib(o1, t, end, 6, 7, 0.1); env(0.02, 0.15, 0.7, 0.08); out(g, t, o.pan || 0, R * 0.8, 0.12);
    } else if (inst === 'brass') {
      const b = lpf(500, 1.5); for (const dt of [-5, 5]) { const o1 = osc('sawtooth', f, t, end, dt); vib(o1, t, end, 5, 6, 0.25); o1.connect(b); }
      b.frequency.exponentialRampToValueAtTime(2600, t + 0.07); b.frequency.exponentialRampToValueAtTime(1500, t + 0.3); env(0.045, 0.2, 0.75, 0.12); out(g, t, o.pan || 0, R, 0.15);
    } else { // lead chip
      const b = lpf(3800); const o1 = osc('square', f, t, end); vib(o1, t, end, 6, 8, 0.15); o1.connect(b); env(0.008, 0.12, 0.6, 0.06); out(g, t, o.pan || 0, R * 0.7, 0.2);
    }
  }
  function drum(ch, t, v = 1) {
    const d = bus.dry;
    if (ch === 'k') { tone(150, t, 0.16, 'sine', 0.7 * v, d, 42); noise(t, 0.02, 0.15 * v, d, 3000); }
    else if (ch === 's') { noise(t, 0.16, 0.34 * v, d, 1800, 'bandpass'); tone(200, t, 0.09, 'triangle', 0.18 * v, d, 130); const s = ac.createGain(); s.gain.value = 0.2; }
    else if (ch === 'h') noise(t, 0.035, 0.09 * v, d, 7500);
    else if (ch === 'o') noise(t, 0.22, 0.08 * v, d, 6500);
    else if (ch === 'T') { tone(105, t, 0.5, 'sine', 0.55 * v, d, 62); noise(t, 0.05, 0.12 * v, d, 400, 'lowpass'); }
    else if (ch === 'c') noise(t, 1.1, 0.12 * v, d, 5000);
  }
  function init() {
    if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; } // iOS: anche 'interrupted' dopo una chiamata
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.gain.value = enabled ? 0.6 : 0; master.connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = 0.62; mus.connect(master);
    sfxG = ac.createGain(); sfxG.gain.value = 0.55; sfxG.connect(master);
    noiseB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    makeBuses();
    setInterval(sched, 25);
  }
  function tone(f, t, dur, type = 'square', vol = 0.3, dest = sfxG, f2 = null) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type;
    o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.03);
  }
  function noise(t, dur, vol = 0.3, dest = sfxG, freq = 2000, type = 'highpass') {
    const s = ac.createBufferSource(); s.buffer = noiseB;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t); s.stop(t + dur + 0.03);
  }
  const arp = (t, notes, gap, len, type = 'square', vol = 0.18) => notes.forEach((n, i) => tone(mtof(n), t + i * gap, len, type, vol));
  const SFX = {
    blip: t => tone(880, t, 0.04, 'square', 0.08),
    select: t => { tone(660, t, 0.05, 'square', 0.12); tone(990, t + 0.05, 0.07, 'square', 0.12); },
    bump: t => tone(120, t, 0.08, 'square', 0.16, sfxG, 70),
    hit: t => { noise(t, 0.15, 0.5, sfxG, 900, 'lowpass'); tone(170, t, 0.12, 'square', 0.22, sfxG, 60); },
    super: t => { noise(t, 0.28, 0.65, sfxG, 1400, 'lowpass'); tone(240, t, 0.22, 'sawtooth', 0.24, sfxG, 50); },
    weak: t => noise(t, 0.1, 0.3, sfxG, 500, 'lowpass'),
    faint: t => tone(620, t, 0.6, 'square', 0.16, sfxG, 80),
    heal: t => arp(t, [72, 76, 79, 84, 79, 84], 0.11, 0.16, 'triangle', 0.25),
    level: t => { arp(t, [67, 71, 74, 79], 0.08, 0.12, 'square', 0.18); tone(mtof(83), t + 0.32, 0.35, 'square', 0.18); },
    throw: t => tone(300, t, 0.3, 'triangle', 0.3, sfxG, 900),
    shake: t => { tone(200, t, 0.06, 'square', 0.18); tone(150, t + 0.07, 0.06, 'square', 0.18); },
    catch: t => arp(t, [72, 76, 79, 76, 79, 84], 0.09, 0.14, 'square', 0.18),
    encounter: t => { for (let i = 0; i < 10; i++) tone(mtof(58 + i * 3), t + i * 0.04, 0.06, 'square', 0.14); },
    item: t => arp(t, [76, 79, 84], 0.1, 0.14, 'triangle', 0.3),
    stat: t => { for (let i = 0; i < 5; i++) tone(mtof(70 + i * 2), t + i * 0.04, 0.05, 'square', 0.1); },
    statdown: t => { for (let i = 0; i < 5; i++) tone(mtof(80 - i * 2), t + i * 0.04, 0.05, 'square', 0.1); },
    door: t => noise(t, 0.12, 0.25, sfxG, 600, 'lowpass'),
    win: t => arp(t, [72, 72, 72, 76, 79, 84], 0.12, 0.18, 'square', 0.18),
    heart: t => { tone(mtof(84), t, 0.08, 'triangle', 0.3); tone(mtof(88), t + 0.09, 0.12, 'triangle', 0.3); },
    alert: t => { tone(mtof(88), t, 0.07, 'square', 0.16); tone(mtof(93), t + 0.07, 0.12, 'square', 0.16); },
    perfect: t => { arp(t, [84, 88, 91, 96], 0.04, 0.12, 'square', 0.16); noise(t, 0.2, 0.3, sfxG, 4000); },
    good: t => arp(t, [79, 84], 0.05, 0.1, 'square', 0.14),
    guard: t => { tone(1400, t, 0.12, 'triangle', 0.3, sfxG, 700); noise(t, 0.08, 0.3, sfxG, 3000); },
    tooEarly: t => tone(220, t, 0.12, 'square', 0.12, sfxG, 160),
    whoosh: t => noise(t, 0.22, 0.25, sfxG, 1200, 'bandpass'),
    purify: t => { arp(t, [72, 76, 79, 83, 84, 88, 91, 96], 0.07, 0.2, 'triangle', 0.24); noise(t, 0.5, 0.12, sfxG, 6000); },
    thunder: t => { noise(t, 1.4, 0.7, sfxG, 300, 'lowpass'); tone(60, t, 1, 'sine', 0.4, sfxG, 30); },
    crack: t => { noise(t, 0.06, 0.5, sfxG, 2500); tone(900, t, 0.05, 'square', 0.12, sfxG, 500); },
    sniff: t => { noise(t, 0.05, 0.2, sfxG, 3000); noise(t + 0.09, 0.05, 0.2, sfxG, 3000); },
    sing: t => arp(t, [69, 76, 81, 79, 76, 74, 76], 0.18, 0.5, 'sine', 0.26),
    fanfare: t => { arp(t, [67, 72, 76, 79], 0.09, 0.14, 'square', 0.14); [76, 79, 84].forEach(n => tone(mtof(n), t + 0.38, 0.55, 'triangle', 0.16)); noise(t + 0.38, 0.35, 0.1, sfxG, 6000); },
    fire: t => { noise(t, 0.7, 0.35, sfxG, 700, 'lowpass'); for (let i = 0; i < 5; i++) noise(t + 0.08 + i * 0.12, 0.05, 0.25, sfxG, 2400); },
    bramble: t => { noise(t, 0.4, 0.4, sfxG, 2000, 'bandpass'); arp(t + 0.1, [79, 83, 86, 91], 0.06, 0.2, 'triangle', 0.2); },
  };
  function sfx(name, arg) {
    if (!ac || !enabled) return; const t = ac.currentTime + 0.01;
    if (name === 'cry') { const b = 220 + ((arg * 53) % 320); tone(b, t, 0.12, 'sawtooth', 0.12, sfxG, b * 1.8); tone(b * 1.5, t + 0.1, 0.2, 'square', 0.1, sfxG, b * 0.7); return; }
    if (name === 'talk') return tone(420 * arg, t, 0.035, 'triangle', 0.09, sfxG, 470 * arg);
    if (name === 'note') { tone(mtof(arg), t, 0.6, 'triangle', 0.24); tone(mtof(arg + 12), t, 0.35, 'sine', 0.1); tone(mtof(arg + 24), t, 0.12, 'sine', 0.05); return; }
    if (name === 'chord') { [0, 4, 7, 12].forEach((k, i) => tone(mtof(arg + k), t + i * 0.05, 1.1, 'triangle', 0.13)); return; }
    if (name === 'tick') return tone(arg === 3 ? 1320 : 880, t, 0.05, 'triangle', arg === 3 ? 0.2 : 0.13);
    if (SFX[name]) SFX[name](t);
  }
  function play(name) {
    if (songName === name) return; songName = name; song = SONGS[name] || null; step = 0; voicing = null;
    if (ac) { nextT = ac.currentTime + 0.12; mus.gain.cancelScheduledValues(ac.currentTime); mus.gain.setValueAtTime(0.0001, ac.currentTime); mus.gain.exponentialRampToValueAtTime(0.62, ac.currentTime + 0.5); }
  }
  let voicing = null;
  const chordAt = (s, st) => { const bar = s.bars[Math.floor(st / 8) % s.bars.length], half = (st % 8) >= 4 && bar.length > 1 ? 1 : 0; return bar[half]; };
  const tones = (c, lo, hi) => { const out = []; for (let m = lo; m <= hi; m++) if (c.iv.some(iv => (c.root + iv) % 12 === (m % 12 + 12) % 12)) out.push(m); return out; };
  function voiceChord(c) { // accordo in posizione stretta vicino al centro (condotta delle voci)
    const pcs = c.iv.slice(0, 4).map(iv => (c.root + iv) % 12), ctr = voicing ? voicing.reduce((a, b) => a + b) / voicing.length : 62;
    voicing = pcs.map(pc => { let m = 48 + pc; while (m < ctr - 6) m += 12; return m; }); return voicing;
  }
  function sched() {
    if (!ac || !song) return;
    if (nextT < ac.currentTime) nextT = ac.currentTime + 0.03;
    const sd = 60 / song.bpm / 2;
    bus.dl.delayTime.setValueAtTime(sd * 3, ac.currentTime);
    while (nextT < ac.currentTime + 0.2) {
      const s = song, st = step % s.len, pass = Math.floor(step / s.len), bar = Math.floor(st / 8), pos = st % 8, t = nextT;
      const c = chordAt(s, st), newChord = pos === 0 || (pos === 4 && s.bars[bar % s.bars.length].length > 1);
      const lastBar = bar === Math.floor((s.len - 1) / 8);
      // melodia + seconda voce
      const ev = s.mel[st];
      if (ev && ev.m) {
        voice(s.lead, ev.m, t, ev.len * sd * 0.94, s.lead === 'bell' ? 0.2 : s.lead === 'brass' ? 0.085 : s.lead === 'reed' ? 0.07 : s.lead === 'lead' ? 0.07 : 0.16);
        if (s.harm && pass % 2 === 1) { const cand = tones(c, ev.m - 9, ev.m - 3); if (cand.length) voice(s.lead === 'brass' ? 'strings' : s.lead, cand[cand.length - 1], t, ev.len * sd * 0.94, s.lead === 'bell' ? 0.1 : 0.045, { pan: -0.3 }); }
      }
      // pad
      if (newChord) {
        const v = voiceChord(c), seg = s.bars[bar % s.bars.length].length > 1 ? 4 : 8;
        if (s.pad !== 'stab') v.forEach((m, i) => voice(s.pad, m, t, seg * sd * 0.98, 0.032, { pan: (i % 2 ? 0.35 : -0.35) }));
      }
      if (s.pad === 'stab' && pos % 2 === 1 && voicing) voicing.forEach((m, i) => voice('stab', m, t, sd * 0.5, 0.04, { pan: i % 2 ? 0.3 : -0.3 }));
      // basso
      const r = 36 + c.root + (c.root > 7 ? -12 : 0), fifth = r + 7, oct = r + 12;
      const bp = s.bass, bn = bp === 'long' ? (newChord ? r : null) : bp === 'walk' ? [r, null, fifth, null, oct, null, fifth, null][pos] : bp === 'pulse' ? [r, null, null, r, null, null, r, fifth][pos] : [r, oct, r, oct, r, oct, r, oct][pos];
      if (bn != null) voice('bass', bn, t, bp === 'long' ? (s.bars[bar % s.bars.length].length > 1 ? 4 : 8) * sd * 0.95 : sd * (bp === 'oct' ? 0.8 : 1.6), 0.22);
      // arpeggio
      if (s.arp !== 'none' && (pass > 0 || s.arp !== 'updown' || true)) {
        const ct = tones(c, 60, 84).slice(0, 6), seqU = [0, 1, 2, 3, 4, 5, 4, 3], seqB = [0, 2, 1, 3, 2, 4, 3, 1];
        const idx = s.arp === 'up' ? [0, 1, 2, 3, 0, 1, 2, 3][pos] : s.arp === 'updown' ? seqU[pos] : seqB[pos];
        if (ct.length && (s.arp !== 'broken' || pos % 2 === 0 || pass % 2 === 1)) voice(s.arpI || 'pluck', ct[idx % ct.length], t, sd * 0.9, s.arpI === 'bell' ? 0.05 : 0.045, { pan: pos % 2 ? 0.4 : -0.4 });
      }
      // batteria (con rullata sull'ultima battuta dei giri dispari)
      let dch = s.drums[st % s.drums.length];
      if (lastBar && pass % 2 === 1 && pos >= 4 && s.drums.some(x => x === 's')) dch = 's';
      if (st === 0 && pass > 0 && s.drums.some(x => x === 's')) drum('c', t);
      if (dch && dch !== '.') drum(dch, t, pos === 0 ? 1 : 0.85);
      step++; nextT += sd;
    }
  }
  function toggle() { enabled = !enabled; try { localStorage.setItem('wb-sound', enabled ? '1' : '0'); } catch (_) {} if (master) master.gain.value = enabled ? 0.6 : 0; }
  return { init, sfx, play, toggle, on: () => enabled, get song() { return songName; } };
})();

// =============================================================
//  TILE PROCEDURALI
// =============================================================
const TILE = {};
function build(key, n, fn) { TILE[key] = []; for (let i = 0; i < n; i++) { const c = mkCanvas(16, 16); fn(c.getContext('2d'), i, rng(key.charCodeAt(0) * 977 + (key.charCodeAt(1) || 0) * 31 + i * 131 + 7)); TILE[key].push(c); } }
function px(g, x, y, c, w = 1, h = 1) { g.fillStyle = c; g.fillRect(x, y, w, h); }
function disc(g, cx, cy, r, col) { g.fillStyle = col; for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if ((x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 <= r * r) g.fillRect(x, y, 1, 1); }
function grass(g, r, base = '#7ccf5a', dk = '#62b648', lt = '#a4e67e') {
  px(g, 0, 0, base, 16, 16);
  for (let k = 0; k < 5; k++) { const x = 1 + Math.floor(r() * 13), y = 2 + Math.floor(r() * 12); px(g, x, y, dk, 1, 2); px(g, x + 1, y + 1, dk); px(g, x, y - 1, lt); }
}
function floorT(g, a = '#cfc6b8', b = '#b8ae9e', c = '#c4bbab') { px(g, 0, 0, a, 16, 16); px(g, 15, 0, b, 1, 16); px(g, 0, 15, b, 16, 1); px(g, 4, 5, c); px(g, 10, 11, c); px(g, 11, 4, c); }
function rockOn(g) { disc(g, 8, 9, 6.6, '#4a463f'); disc(g, 8, 8.5, 5.8, '#9a948a'); disc(g, 9.5, 10.5, 3.6, '#7a756c'); disc(g, 6, 6, 2, '#c6c0b4'); }
function roof(ch, base, dark, light) {
  build(ch, 1, g => {
    px(g, 0, 0, base, 16, 16);
    for (let y = 3; y < 16; y += 4) px(g, 0, y, dark, 16, 1);
    for (let y = 0; y < 16; y += 4) for (let x = ((y / 4) % 2) * 4; x < 16; x += 8) px(g, x, y, dark, 1, 3);
    px(g, 0, 0, light, 16, 1);
  });
}
const CLUMP = ['l..l..l.', 'd..d..d.', 'dl.dl.dl', 'dd.dd.dd', '.dddddd.', '..dddd..'];
function treeT(g, dark) {
  grass(g, rng(3), dark ? '#4f9a52' : '#7ccf5a', dark ? '#3f8445' : '#62b648', dark ? '#6ab86a' : '#a4e67e');
  px(g, 6, 11, '#6b4224', 4, 5); px(g, 6, 11, '#4f2f18', 1, 5);
  const c = dark ? ['#13331f', '#1f5530', '#2a6e3a', '#3f8a4a'] : ['#1f4f2a', '#2f7d3a', '#3f9a45', '#62c25a'];
  disc(g, 8, 7, 7.6, c[0]); disc(g, 8, 6.6, 6.6, c[1]); disc(g, 6.6, 5.2, 4.3, c[2]); disc(g, 5.4, 4.2, 2.2, c[3]);
}
function buildTiles() {
  build('.', 4, (g, i, r) => grass(g, r));
  build(',', 2, (g, i, r) => {
    grass(g, r); const cols = ['#ffffff', '#ff8fb1', '#ffd84a', '#b18cff'];
    for (let k = 0; k < 2; k++) {
      const x = 3 + Math.floor(r() * 10), y = 3 + Math.floor(r() * 10), c = cols[Math.floor(r() * 4)];
      px(g, x - 1, y, c); px(g, x + 1, y, c); px(g, x, y - 1, c); px(g, x, y + 1, c); px(g, x, y, '#ffb02e');
    }
  });
  build('g', 2, (g, f) => {
    px(g, 0, 0, '#57b444', 16, 16);
    for (const [ox, oy] of [[0, 1], [8, 1], [4, 9], [12, 9], [-4, 9]]) CLUMP.forEach((row, y) => {
      for (let x = 0; x < 8; x++) {
        const ch = row[x]; if (ch === '.') continue;
        const sx = ox + x + (f && y < 2 ? 1 : 0); if (sx < 0 || sx > 15) continue;
        px(g, sx, oy + y, ch === 'l' ? '#a8ee7a' : '#2f8a2a');
      }
    });
  });
  build('~', 4, (g, f) => {
    px(g, 0, 0, '#3f8fe0', 16, 16); const o = f * 2;
    for (const [x, y] of [[2, 3], [10, 7], [4, 11], [12, 14]]) px(g, (x + o) % 16, y, '#a6d8ff', 3, 1);
    for (const [x, y] of [[6, 5], [13, 10], [1, 13]]) px(g, (x + 16 - o) % 16, y, '#2f78c8', 4, 1);
  });
  build('=', 3, (g, i, r) => { px(g, 0, 0, '#dcbc84', 16, 16); for (let k = 0; k < 6; k++) px(g, Math.floor(r() * 16), Math.floor(r() * 16), k % 2 ? '#c9a46a' : '#ecd3a0'); });
  build(':', 3, (g, i, r) => {
    px(g, 0, 0, '#f1dfa6', 16, 16); for (let k = 0; k < 5; k++) px(g, Math.floor(r() * 16), Math.floor(r() * 16), '#ddc68a');
    if (i === 2) { px(g, 5, 9, '#ff9ab0', 2, 1); px(g, 6, 8, '#ff9ab0'); px(g, 11, 4, '#ffffff'); }
  });
  build('T', 1, g => treeT(g, false));
  build('Td', 1, g => treeT(g, true));
  build('#', 1, g => {
    grass(g, rng(9)); px(g, 0, 5, '#c08a4a', 16, 2); px(g, 0, 10, '#c08a4a', 16, 2); px(g, 0, 7, '#7a5230', 16, 1); px(g, 0, 12, '#7a5230', 16, 1);
    for (const x of [2, 11]) { px(g, x, 3, '#7a5230', 3, 11); px(g, x + 1, 3, '#d9a060', 1, 10); }
  });
  roof('R', '#d9534f', '#b03a3a', '#ff8a7a');
  roof('L', '#5b7fc7', '#3f5f9f', '#8fb0ef');
  roof('C', '#ff7fa8', '#d95f88', '#ffb0c8');
  roof('H', '#c99a5a', '#a07438', '#e8c08a');
  const wall = g => { px(g, 0, 0, '#efe3c8', 16, 16); px(g, 0, 14, '#cdbb98', 16, 2); px(g, 0, 0, '#d9c9a8', 16, 1); };
  build('W', 1, g => { wall(g); px(g, 4, 3, '#7a5230', 8, 7); px(g, 5, 4, '#ffe08a', 6, 5); px(g, 7, 4, '#7a5230', 1, 5); px(g, 5, 6, '#7a5230', 6, 1); px(g, 5, 4, '#fff4c8', 2, 1); });
  build('D', 1, g => { wall(g); px(g, 3, 1, '#5a3a20', 10, 15); px(g, 4, 2, '#8a5a32', 8, 14); px(g, 5, 3, '#6f4426', 6, 5); px(g, 5, 9, '#6f4426', 6, 5); px(g, 10, 9, '#ffd84a'); });
  build('S', 1, g => { grass(g, rng(4)); px(g, 7, 9, '#7a4a2a', 2, 6); px(g, 2, 3, '#7a4a2a', 12, 7); px(g, 3, 4, '#d29a5a', 10, 5); px(g, 4, 5, '#7a4a2a', 8, 1); px(g, 4, 7, '#7a4a2a', 6, 1); });
  build('r', 1, g => { grass(g, rng(5)); rockOn(g); });
  build('rs', 1, g => { px(g, 0, 0, '#f1dfa6', 16, 16); rockOn(g); });
  build('ri', 1, g => { floorT(g, '#8a8aa8', '#6e6e8a', '#7c7c9a'); rockOn(g); });
  build('F', 1, g => floorT(g, '#8a8aa8', '#6e6e8a', '#7c7c9a'));
  build('X', 1, g => { px(g, 0, 0, '#3e3a5c', 16, 16); for (let y = 3; y < 16; y += 4) px(g, 0, y, '#2e2a48', 16, 1); for (let y = 0; y < 16; y += 4) px(g, ((y / 4) % 2) * 8 + 3, y, '#2e2a48', 1, 3); px(g, 0, 0, '#5a5480', 16, 1); });
  build('M', 1, g => { floorT(g, '#8a8aa8', '#6e6e8a', '#7c7c9a'); px(g, 2, 4, '#5a2a4a', 12, 8); px(g, 3, 5, '#a84a6a', 10, 6); px(g, 4, 7, '#d86a8a', 8, 1); });
  build('E', 1, g => { px(g, 0, 0, '#5a5878', 16, 16); for (let y = 0; y < 16; y += 4) { px(g, 0, y, '#8a88a8', 16, 2); px(g, 0, y + 2, '#3e3c58', 16, 1); } });
  build('P', 2, (g, i) => { px(g, 0, 0, '#a8743a', 16, 16); for (let y = 0; y < 16; y += 4) { px(g, 0, y + 3, '#6e4a22', 16, 1); px(g, i ? 5 : 11, y, '#6e4a22', 1, 3); } px(g, 0, 0, '#c8945a', 16, 1); });
  build('Y', 1, g => { px(g, 0, 0, '#3e3a5c', 16, 16); px(g, 0, 0, '#5a5480', 16, 2); });
  build('b', 2, (g, i, r) => {
    grass(g, r, '#8a9a8a', '#6a7a6a', '#a0aaa0');
    const th = ['#5a5068', '#3e3650', '#8a80a0'];
    for (let k = 0; k < 6; k++) {
      let x = Math.floor(r() * 16), y = Math.floor(r() * 16);
      for (let s = 0; s < 7; s++) { px(g, x, y, th[s % 2]); x = (x + (r() < .5 ? 1 : -1) + 16) % 16; y = (y + (r() < .6 ? 1 : 0)) % 16; if (s % 3 === 0) px(g, x, y - 1, th[2]); }
    }
  });
}

// --- sprite personaggi 16x16 ---
const CHAR_BASE = {
  down: ['................', '.....kkkkkk.....', '....khhhhhhk....', '...khhhwwhhhk...', '...kHHHHHHHHk...', '..kkkkkkkkkkkk..',
    '...krssssssrk...', '...ksessssesk...', '...kSssssssSk...', '....kSSSSSSk....', '...kjjjwwjjjk...', '..kjjJjwwjJjjk..',
    '..ksjjjjjjjjsk..', '...kppppppppk...', '...kpppkkpppk...', '...kbbbk.kbbbk..'],
  up: ['................', '.....kkkkkk.....', '....khhhhhhk....', '...khhhhhhhhk...', '...khhhhhhhhk...', '...kHHHHHHHHk...',
    '...krrrrrrrrk...', '...krrrrrrrrk...', '...krrrrrrrrk...', '....kSrrrrSk....', '...kjjjjjjjjk...', '..kjjJjjjjJjjk..',
    '..ksjjjjjjjjsk..', '...kppppppppk...', '...kpppkkpppk...', '...kbbbk.kbbbk..'],
  left: ['................', '......kkkkkk....', '.....khhhhhhk...', '....khhhhhhhhk..', '....kHHHHHHHHk..', '..kkkkkkkkkkk...',
    '....kssssrrrrk..', '....kesssrrrrk..', '....ksssssrrrk..', '.....kSSSSkkk...', '.....kjjjjjjk...', '.....kjjJJjjk...',
    '.....kjsjjjjk...', '.....kppppppk...', '.....kppkkppk...', '.....kbbk.kbbk..'],
};
const BASE_PAL = { k: '#1a1426', h: '#e8573c', H: '#a83a2a', w: '#f4f4f4', s: '#f6c8a0', S: '#d89a78', e: '#1a1426', r: '#4a2e1e', j: '#3a7bd5', J: '#2a55a0', p: '#3b3355', b: '#5a3a2a' };
const CHARCACHE = {};
function charSprite(lookKey) {
  if (CHARCACHE[lookKey]) return CHARCACHE[lookKey];
  const pal = { ...BASE_PAL, ...(LOOKS[lookKey] || {}) };
  const out = {};
  for (const dir of ['down', 'up', 'left', 'right']) {
    const base = CHAR_BASE[dir === 'right' ? 'left' : dir].map(r => r.padEnd(16, '.').slice(0, 16));
    out[dir] = [0, 1, 2].map(f => {
      const rows = base.slice();
      if (f === 1) rows[15] = rows[15].split('').map((c, i) => i < 9 ? c : '.').join('');
      if (f === 2) rows[15] = rows[15].split('').map((c, i) => i >= 9 ? c : '.').join('');
      const c = mkCanvas(16, 16), g = c.getContext('2d');
      rows.forEach((row, y) => { for (let x = 0; x < 16; x++) { const ch = row[x]; if (ch === '.') continue; px(g, dir === 'right' ? 15 - x : x, y, pal[ch] || '#f0f'); } });
      return c;
    });
  }
  return (CHARCACHE[lookKey] = out);
}
// Sfera Legame
const ORB = (() => {
  const c = mkCanvas(16, 16), g = c.getContext('2d');
  disc(g, 8, 9, 5.2, '#1a1426'); disc(g, 8, 9, 4.4, '#3fd0d8'); disc(g, 9, 10.5, 2.6, '#22a3b8'); px(g, 5, 6, '#e8ffff', 2, 2);
  for (let x = 1; x < 15; x++) { const y = Math.round(10 - (x - 8) * 0.35); px(g, x, y, '#ffd166'); }
  px(g, 1, 12, '#1a1426'); px(g, 14, 7, '#1a1426');
  return c;
})();

// =============================================================
//  CREATURE (modello)
// =============================================================
let UID = 1;
const nm = m => m.nick || SPECIES[m.sp].n;
const spn = k => SPECIES[k].n;
function expFor(L) { return L <= 1 ? 0 : Math.floor(L * L * L * 0.8); }
function calcStats(m) {
  const b = SPECIES[m.sp].b, L = m.lv, boss = (SPECIES[m.sp].boss || m.boss) ? 1.6 : 1;
  m.maxhp = Math.floor((Math.floor(b[0] * 2 * L / 100) + L + 10) * boss);
  m.atk = Math.floor(b[1] * 2 * L / 100) + 5;
  m.def = Math.floor(b[2] * 2 * L / 100) + 5;
  m.spd = Math.floor(b[3] * 2 * L / 100) + 5;
}
function makeMon(sp, lv, grey) {
  const m = { uid: UID++, sp, lv, exp: expFor(lv), moves: [], ami: 70 };
  if (grey) m.grey = true;
  for (const [l, id] of SPECIES[sp].learn) if (l <= lv && !m.moves.includes(id)) { m.moves.push(id); if (m.moves.length > 4) m.moves.shift(); }
  calcStats(m); m.hp = m.maxhp; return m;
}
function fmtMon(s, m) { return String(s).replace(/\{N\}/g, m ? nm(m) : '').replace(/\{P\}/g, G.name); }

// =============================================================
//  STATO E SALVATAGGI
// =============================================================
const SAVE_KEY = 'wildbound-save-v2';
// difficoltà (G.opt.diff): danni subiti, esperienza, tetto di livello dei boss rispetto alla squadra
const DIFF = {
  facile: { label: 'Facile', foeDmg: 0.7, exp: 1.5, boss: 0, info: 'Per goderti storia ed esplorazione: nemici più deboli, creature che crescono più in fretta, boss al tuo livello.' },
  normale: { label: 'Normale', foeDmg: 1, exp: 1, boss: 2, info: 'L\'avventura come è pensata: qualche lotta impegnativa, boss al massimo 2 livelli sopra la tua squadra.' },
  difficile: { label: 'Difficile', foeDmg: 1.15, exp: 1, boss: 99, info: 'Per chi ama la sfida: i nemici colpiscono più forte e i boss hanno sempre il livello pieno.' },
};
const diff = () => DIFF[(G && G.opt && G.opt.diff) || 'normale'] || DIFF.normale;
function newState() {
  return { name: 'Ari', map: 'approdo', x: 5, y: 5, dir: 'down', party: [], box: [], bag: {}, money: 300, flags: {}, seen: {}, caught: {},
    time: 0, steps: 0, lastHeal: { map: 'approdo', x: 5, y: 5 }, goal: '', opt: { action: true }, purified: 0, look: { body: 0, skin: 0, hair: 0, jacket: 0 }, clues: {}, note: 0, quests: {} };
}
let G = newState();
let mode = 'title';
const FX = { fade: 0, wipe: 0, flash: 0, flashCol: '#ffffff' };
const uiStack = [];
const toastQ = { msg: null, t: 0 };
function toast(msg) { toastQ.msg = msg; toastQ.t = 2.2; }

function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (_) { return false; } }
function save(silent) {
  try {
    const p = world.player; G.x = p.x; G.y = p.y; G.dir = p.dir; G.map = world.mapId;
    localStorage.setItem(SAVE_KEY, JSON.stringify(G));
    if (!silent) { toast('Partita salvata ✓'); Sound.sfx('select'); }
    save.failed = false;
  } catch (_) { if (!silent || !save.failed) toast('Impossibile salvare: spazio pieno o navigazione privata'); save.failed = true; }
}
function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (!s) return false;
    delete s.__proto__; const g = Object.assign(newState(), s); g.opt = Object.assign({ action: true }, s.opt || {});
    // creature o mappe che non esistono più (salvataggi vecchi): si scartano invece di rompere il caricamento
    const RENAMED = { torchimp: 'cindrimp', purrloaf: 'mufflop' }; // specie rinominate: i salvataggi vecchi le ritrovano
    for (const m of [...(g.party || []), ...(g.box || [])]) if (m && RENAMED[m.sp]) m.sp = RENAMED[m.sp];
    for (const book of [g.seen, g.caught]) for (const [o, n] of Object.entries(RENAMED)) if (book && book[o]) { book[n] = true; delete book[o]; }
    // campi del tipo sbagliato (salvataggio rovinato o manomesso): si torna al valore di partenza
    const base = newState(), kind = v => v === null ? 'null' : Array.isArray(v) ? 'list' : typeof v;
    for (const k in base) if (kind(g[k]) !== kind(base[k])) g[k] = base[k];
    for (const k of ['x', 'y', 'money', 'time', 'steps', 'note', 'purified']) if (!(g[k] >= 0 && g[k] < 1e9)) g[k] = base[k];
    for (const k in g.bag) if (!(g.bag[k] >= 0 && g.bag[k] < 1e6)) delete g.bag[k];
    for (const k in base.look) if (!Number.isInteger(g.look[k])) g.look[k] = 0;
    g.name = g.name.slice(0, 16) || base.name; if (!['up', 'down', 'left', 'right'].includes(g.dir)) g.dir = 'down';
    const has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
    const okMon = m => m && has(SPECIES, m.sp);
    g.party = (g.party || []).filter(okMon); g.box = (g.box || []).filter(okMon);
    if (!has(MAPS, g.lastHeal.map) || !(g.lastHeal.x >= 0) || !(g.lastHeal.y >= 0)) g.lastHeal = base.lastHeal;
    if (!has(MAPS, g.map)) { const h = g.lastHeal; g.map = h.map; g.x = h.x; g.y = h.y; }
    for (const m of [...g.party, ...g.box]) { m.moves = (m.moves || []).filter(id => has(MOVES, id)).slice(0, 4); m.lv = clamp(m.lv | 0 || 5, 1, 50); if (!m.moves.length) m.moves = makeMon(m.sp, m.lv).moves; if (!Number.isInteger(m.uid)) m.uid = UID++; if (m.nick != null && typeof m.nick !== 'string') delete m.nick; if (!(m.exp >= 0)) m.exp = expFor(m.lv); calcStats(m); m.hp = clamp(+m.hp || 0, 0, m.maxhp); UID = Math.max(UID, (m.uid || 0) + 1); }
    if (!g.party.length && g.box.length) g.party.push(g.box.shift());
    G = g;
    return true;
  } catch (_) { return false; }
}
function healAll() { for (const m of G.party) m.hp = m.maxhp; }
function fmt(s) { return String(s).replace(/\{P\}/g, G.name).replace(/\{N\}/g, G.party[0] ? nm(G.party[0]) : 'La tua creatura'); }
function dayPhase() {
  const f = QS.get('ora'); if (['day', 'dusk', 'night'].includes(f)) return f;
  if (G.flags && G.flags.intro && !G.flags.notte) return 'night';
  const h = new Date().getHours(); if (h >= 20 || h < 5) return 'night'; if (h >= 18 || h < 7) return 'dusk'; return 'day';
}
const isNight = () => dayPhase() === 'night';
function addItem(k, n = 1) { G.bag[k] = (G.bag[k] || 0) + n; }
// prompt() non è disponibile ovunque (alcune webview): in quel caso si tiene il nome proposto
function safePrompt(msg, def) { try { return window.prompt(msg, def); } catch (_) { return null; } }

// iOS sospende l'audio quando l'app va in secondo piano: lo riattiviamo al ritorno e al primo tocco
document.addEventListener('visibilitychange', () => { if (!document.hidden) Sound.init(); });
['touchend', 'click'].forEach(ev => window.addEventListener(ev, () => Sound.init(), { passive: true }));
