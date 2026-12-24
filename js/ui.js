'use strict';
// =============================================================
//  UI — disegnata in alta risoluzione sopra la grafica pixel
// =============================================================
function openUI(el) { return new Promise(res => { el._res = res; uiStack.push(el); }); }
function closeUI(el, v) { const i = uiStack.indexOf(el); if (i >= 0) uiStack.splice(i, 1); if (el._res) el._res(v); }
function font(sz, wt = 700) { ctx.font = `${wt} ${sz}px ${FONT}`; }
function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
// ---------- cornici a tema: ottone dei Fari, vetro marino, onde ----------
const FRAME = { brass: '#e0b866', brassHi: '#fff0b8', brassLo: '#8a6428', ink: '#0b0818', teal: 'rgba(127,240,255,', sel: 'rgba(74,62,150,0.95)' };
function stud(x, y, s) { // borchia a rombo con una gemma di vetro marino
  ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y); ctx.closePath();
  ctx.fillStyle = FRAME.ink; ctx.fill(); ctx.lineWidth = 0.7; ctx.strokeStyle = FRAME.brass; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, s * 0.38, 0, 7); ctx.fillStyle = '#7ff0ff'; ctx.fill();
}
function crest(cx, y, span) { // piccolo faro stilizzato al centro del bordo superiore
  ctx.lineWidth = 2.2; ctx.strokeStyle = FRAME.ink; ctx.beginPath(); ctx.moveTo(cx - span, y); ctx.lineTo(cx + span, y); ctx.stroke();
  ctx.lineWidth = 0.7; ctx.strokeStyle = FRAME.brass;
  ctx.beginPath(); ctx.moveTo(cx - span, y); ctx.lineTo(cx - 4, y); ctx.moveTo(cx + 4, y); ctx.lineTo(cx + span, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 2.2, y + 2.4); ctx.lineTo(cx - 1.4, y - 2); ctx.lineTo(cx + 1.4, y - 2); ctx.lineTo(cx + 2.2, y + 2.4); ctx.closePath();
  ctx.fillStyle = FRAME.ink; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, y - 2.6, 1.1, 0, 7); ctx.fillStyle = '#ffe27a'; ctx.fill();
  const g = ctx.createRadialGradient(cx, y - 2.6, 0, cx, y - 2.6, 5); g.addColorStop(0, 'rgba(255,226,122,0.45)'); g.addColorStop(1, 'rgba(255,226,122,0)');
  ctx.fillStyle = g; ctx.fillRect(cx - 5, y - 7.6, 10, 10);
}
function waves(x0, x1, y, a) { ctx.beginPath(); for (let x = x0; x <= x1; x += 1) ctx.lineTo(x, y + Math.sin(x * 0.55) * 0.7); ctx.lineWidth = 0.5; ctx.strokeStyle = FRAME.teal + a + ')'; ctx.stroke(); }
function panel(x, y, w, h, fill = COL.panel, r = 6) {
  const full = w >= W - 1 && h >= H - 1, sel = fill === FRAME.sel, slim = h < 19;
  if (full) { // schermate intere: fondo + grande cornice interna
    ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
    const m = 3; rr(x + m, y + m, w - m * 2, h - m * 2, 6); ctx.lineWidth = 0.9; ctx.strokeStyle = FRAME.brassLo; ctx.stroke();
    rr(x + m + 1.6, y + m + 1.6, w - m * 2 - 3.2, h - m * 2 - 3.2, 5); ctx.lineWidth = 0.4; ctx.strokeStyle = FRAME.teal + '0.18)'; ctx.stroke();
    for (const [cx, cy] of [[x + m + 1, y + m + 1], [x + w - m - 1, y + m + 1], [x + m + 1, y + h - m - 1], [x + w - m - 1, y + h - m - 1]]) stud(cx, cy, 2.6);
    waves(x + 14, x + w - 14, y + h - m - 3.2, 0.14); return;
  }
  // fondo: vetro scuro con riflesso in alto
  rr(x, y, w, h, r);
  if (fill === COL.panel || fill === COL.panel2) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    if (fill === COL.panel) { g.addColorStop(0, 'rgba(38,30,78,0.95)'); g.addColorStop(1, 'rgba(16,12,36,0.95)'); }
    else { g.addColorStop(0, 'rgba(66,54,124,0.93)'); g.addColorStop(1, 'rgba(36,28,78,0.93)'); }
    ctx.fillStyle = g;
  } else if (sel) { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(70,150,170,0.95)'); g.addColorStop(1, 'rgba(48,52,130,0.95)'); ctx.fillStyle = g; }
  else ctx.fillStyle = fill;
  ctx.fill();
  ctx.save(); rr(x, y, w, h, r); ctx.clip(); const hl = ctx.createLinearGradient(0, y, 0, y + Math.min(h, 14)); hl.addColorStop(0, 'rgba(255,255,255,0.09)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = hl; ctx.fillRect(x, y, w, Math.min(h, 14)); ctx.restore();
  // bordo: contorno scuro + ottone (+ filo di vetro marino all'interno)
  rr(x, y, w, h, r); ctx.lineWidth = 1.8; ctx.strokeStyle = FRAME.ink; ctx.stroke();
  rr(x, y, w, h, r); ctx.lineWidth = sel ? 1.1 : 0.8; ctx.strokeStyle = sel ? FRAME.brassHi : FRAME.brass; ctx.stroke();
  if (sel) { ctx.save(); ctx.shadowColor = 'rgba(255,226,122,0.7)'; ctx.shadowBlur = 4 * S; rr(x, y, w, h, r); ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(255,240,184,0.6)'; ctx.stroke(); ctx.restore(); }
  if (slim) { if (w > 30) { stud(x + 0.5, y + h / 2, 2); stud(x + w - 0.5, y + h / 2, 2); } return; }
  rr(x + 2, y + 2, w - 4, h - 4, Math.max(1, r - 2)); ctx.lineWidth = 0.4; ctx.strokeStyle = FRAME.teal + (sel ? '0.5)' : '0.26)'); ctx.stroke();
  if (w > 40 && h > 24) for (const [cx, cy] of [[x + 1.5, y + 1.5], [x + w - 1.5, y + 1.5], [x + 1.5, y + h - 1.5], [x + w - 1.5, y + h - 1.5]]) stud(cx, cy, 2.2);
  if (w > 90 && h > 28 && !sel) crest(x + w / 2, y, Math.min(22, w / 6));
  if (h > 30 && w > 60) waves(x + 8, x + w - 8, y + h - 3.4, 0.16);
}
function txt(s, x, y, sz = 8, col = COL.text, align = 'left', wt = 700) { font(sz, wt); ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y); }
// testo che si restringe (mai sotto 5.6) e poi si accorcia con … per stare in maxW
function txtFit(s, x, y, maxW, sz, col, align = 'left', wt = 700) {
  font(sz, wt); const w = ctx.measureText(s).width;
  if (w > maxW) { sz = Math.max(5.6, sz * maxW / w); font(sz, wt); while (s.length > 2 && ctx.measureText(s).width > maxW) s = s.replace(/.…?$/, '…'); }
  txt(s, x, y, sz, col, align, wt);
}
function txtO(s, x, y, sz, col, align = 'center', wt = 900, oc = COL.ink, ow = 2.2) {
  font(sz, wt); ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  ctx.lineWidth = ow; ctx.strokeStyle = oc; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function hpBar(x, y, w, h, frac) {
  rr(x, y, w, h, h / 2); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fill();
  frac = clamp(frac, 0, 1);
  if (frac > 0) {
    rr(x, y, Math.max(h, w * frac), h, h / 2); ctx.fillStyle = frac > 0.5 ? COL.hp : frac > 0.2 ? COL.hpMid : COL.hpLow; ctx.fill();
    rr(x + 1, y + 0.6, Math.max(0, w * frac - 2), h * 0.35, h / 4); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
  }
}
function chip(t, x, y, sz = 5.8) {
  font(sz, 800); const label = t.toUpperCase(); const w = ctx.measureText(label).width + 6;
  rr(x, y - sz - 0.5, w, sz + 2.5, 3); ctx.fillStyle = TYPE_COLORS[t]; ctx.fill();
  ctx.fillStyle = COL.ink; ctx.textAlign = 'left'; ctx.fillText(label, x + 3, y); return w;
}
function wrap(s, maxW, sz = 8, wt = 700) {
  font(sz, wt); const out = [];
  for (const para of String(s).split('\n')) {
    let line = '';
    for (const w of para.split(' ')) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
    out.push(line);
  }
  return out;
}
function inRect(p, r) { return p && p.x >= r.x && p.y >= r.y && p.x <= r.x + r.w && p.y <= r.y + r.h; }
function hearts(a, x, y, sz = 6.5, align = 'left') { const h = Math.round(clamp(a || 0, 0, 255) / 51); txt('♥'.repeat(h) + '♡'.repeat(5 - h), x, y, sz, COL.pink, align); }
// creatura animata in un riquadro UI
function monIcon(sp, x, y, hgt, o = {}) {
  const D = SPECIES[sp]; drawMon(ctx, sp, x, y, hgt / Math.max(28, D.h) * (D.stage > 1 ? 1.12 : 1), { shadow: false, seed: o.seed || 0, grey: o.grey, mood: o.mood, alpha: o.alpha, mirror: o.mirror });
}
function silhouette(sp, x, y, hgt) { const D = SPECIES[sp]; drawMon(ctx, sp, x, y, hgt / Math.max(28, D.h) * (D.stage > 1 ? 1.12 : 1), { shadow: false, tint: ['#3a3366', 1] }); }

// ---------- ritratti nei dialoghi ----------
function drawFace(face, x, y, s, who) {
  rr(x, y, s, s, 6); ctx.fillStyle = 'rgba(110,231,255,0.1)'; ctx.fill();
  ctx.save(); rr(x, y, s, s, 6); ctx.clip();
  const art = !face.hero && face.look && !NPCIMG[face.look] && typeof personArt === 'function' ? personArt(face.look, face.name || who) : null;
  if (face.hero || (face.look && NPCIMG[face.look]) || art) {
    const g = ctx.createLinearGradient(0, y, 0, y + s); g.addColorStop(0, 'rgba(255,209,102,0.22)'); g.addColorStop(1, 'rgba(110,231,255,0.08)');
    ctx.fillStyle = g; ctx.fillRect(x, y, s, s);
    if (face.hero) { const c = heroVariant(face.pose || 'front'); if (c) { const hh = s * 3.15, ww = hh * c.width / c.height; ctx.imageSmoothingEnabled = true; ctx.drawImage(c, x + s / 2 - ww / 2, y + s * 0.1, ww, hh); } }
    else if (art) { const c = art.c, hh = s * art.headK, ww = hh * c.width / c.height; ctx.imageSmoothingEnabled = true; ctx.drawImage(c, x + s / 2 - ww / 2, y + s * 0.06, ww, hh); }
    else { const im = NPCIMG[face.look], hh = s * 1.18, ww = hh * im.width / im.height; ctx.imageSmoothingEnabled = true; ctx.drawImage(im, x + s / 2 - ww / 2, y + s * 0.04, ww, hh); }
  } else if (face.look) {
    const g = ctx.createLinearGradient(0, y, 0, y + s); g.addColorStop(0, 'rgba(255,209,102,0.18)'); g.addColorStop(1, 'rgba(110,231,255,0.05)');
    ctx.fillStyle = g; ctx.fillRect(x, y, s, s);
    ctx.imageSmoothingEnabled = false;
    const bob = Math.floor(world.t * 2) % 2 ? 0 : 0.5;
    ctx.drawImage(charSprite(face.look, face.name || who).down[0], 0, 0, 16, 12, x + s * 0.06, y + s * 0.1 + bob, s * 0.88, s * 0.66 * 1.0);
  } else if (face.mon) {
    const D = SPECIES[face.mon];
    drawMon(ctx, face.mon, x + s / 2, y + s * 0.92, s * 0.8 / D.h * (D.h > 45 ? 1.15 : 1), { shadow: false, grey: face.grey, mood: face.mood, seed: 2 });
  }
  ctx.restore();
  // cornice del ritratto: ottone con filo di vetro marino
  rr(x, y, s, s, 6); ctx.lineWidth = 1.6; ctx.strokeStyle = FRAME.ink; ctx.stroke();
  rr(x, y, s, s, 6); ctx.lineWidth = 0.8; ctx.strokeStyle = FRAME.brass; ctx.stroke();
  rr(x + 1.6, y + 1.6, s - 3.2, s - 3.2, 4.6); ctx.lineWidth = 0.4; ctx.strokeStyle = FRAME.teal + '0.35)'; ctx.stroke();
}

const IS_TOUCH = window.matchMedia && matchMedia('(pointer: coarse)').matches;
class Dialog {
  constructor(lines, o = {}) {
    this.who = o.who || null; this.face = o.face || null; this.auto = o.auto || 0; this.pages = [];
    this.top = !!o.top; this.beep = 0;
    this.pitch = this.who || (this.face && this.face.look) ? 0.8 + ([...String(this.who || this.face.look)].reduce((a, c) => a + c.charCodeAt(0), 0) % 9) * 0.07 : 0; // ogni personaggio ha la sua voce
    const tw = this.boxW() - 20 - (this.face ? 44 : 0) - (IS_TOUCH ? 26 : 0); // su iPhone il testo non finisce sotto il tasto B
    for (const l of [].concat(lines)) { const wl = wrap(fmt(l), tw); for (let i = 0; i < wl.length; i += 3) this.pages.push(wl.slice(i, i + 3)); }
    if (!this.pages.length) this.pages.push(['']);
    this.pi = 0; this.ch = 0; this.hold = 0;
  }
  boxW() { return Math.min(W - 12, 330); }
  total() { return this.pages[this.pi].join('').length; }
  update(dt) {
    const adv = anyPress();
    if (this.ch < this.total()) {
      if (adv) { this.ch = this.total(); this.pause = 0; return; }
      // scrittura a 55 lettere al secondo, con piccole pause sulla punteggiatura
      if (this.pause > 0) { this.pause -= dt; return; }
      const before = Math.floor(this.ch); this.ch = Math.min(this.total(), this.ch + dt * 55);
      const c = this.pages[this.pi].join('')[Math.floor(this.ch) - 1];
      if (this.pitch && Math.floor(this.ch) > before && /[\p{L}\d]/u.test(c || '') && this.ch - this.beep > 3) { this.beep = this.ch; Sound.sfx('talk', this.pitch * (0.96 + Math.random() * 0.08)); }
      if (Math.floor(this.ch) > before && this.ch < this.total()) this.pause = '.!?…'.includes(c) ? 0.16 : ',:;'.includes(c) ? 0.08 : 0;
      return;
    }
    this.hold += dt;
    if (adv || (this.auto && this.hold > this.auto / 1000)) {
      if (adv) Sound.sfx('blip');
      this.pi++; this.ch = 0; this.hold = 0; this.beep = -3;
      if (this.pi >= this.pages.length) closeUI(this);
    }
  }
  draw() {
    const bw = this.boxW(), x = (W - bw) / 2, y = this.top ? 6 : H - 46;
    if (this.who) { font(6.5, 800); const w = ctx.measureText(this.who).width + 12; panel(x + 6, y - 10, w, 12, COL.panel2, 5); txt(this.who, x + 12, y - 1.5, 6.5, COL.gold, 'left', 800); }
    panel(x, y, bw, 42);
    let tx = x + 10;
    if (this.face) { drawFace(this.face, x + 4, y + 3, 36, this.who); tx += 42; }
    let n = Math.floor(this.ch);
    this.pages[this.pi].forEach((line, i) => { txt(line.slice(0, Math.max(0, n)), tx, y + 13 + i * 11, 8); n -= line.length; });
    if (this.ch >= this.total() && !this.auto && Math.floor(world.t * 3) % 2 === 0) txt('▼', x + bw - 9, y + 38, 6, COL.accent, 'center');
  }
}
function say(lines, o) { return openUI(new Dialog(lines, o)); }

class Menu {
  constructor(items, o = {}) {
    this.items = items; this.cols = o.cols || 1; this.rowH = o.rowH || 14; this.cancel = o.cancel !== false;
    this.title = o.title || null; this.sel = clamp(o.sel || 0, 0, items.length - 1); this.footer = o.footer || null;
    this.w = o.w || 92; this.xo = o.x; this.yo = o.y; this.anchor = o.anchor || null;
    this.rows = Math.ceil(items.length / this.cols);
    this.h = (this.title ? 14 : 0) + this.rows * this.rowH + 8 + (this.footer ? 26 : 0);
  }
  get x() { const v = typeof this.xo === 'function' ? this.xo() : this.xo; return v ?? (W - 6 - this.w); }
  get y() { let v = typeof this.yo === 'function' ? this.yo() : this.yo; v = v ?? 6; if (v + this.h > H - 2) v = Math.max(2, H - 2 - this.h); return v; }
  cell(i) { const cw = (this.w - 8) / this.cols; const c = i % this.cols, r = Math.floor(i / this.cols); return { x: this.x + 4 + c * cw, y: this.y + 4 + (this.title ? 14 : 0) + r * this.rowH, w: cw, h: this.rowH }; }
  update() {
    const n = this.items.length, c = this.cols, old = this.sel;
    if (input.pressed.up) this.sel = this.sel - c >= 0 ? this.sel - c : (c === 1 ? n - 1 : this.sel);
    if (input.pressed.down) this.sel = this.sel + c < n ? this.sel + c : (c === 1 ? 0 : this.sel);
    if (c > 1 && input.pressed.left && this.sel % c > 0) this.sel--;
    if (c > 1 && input.pressed.right && this.sel % c < c - 1 && this.sel + 1 < n) this.sel++;
    if (this.sel !== old) Sound.sfx('blip');
    if (input.pressed.a) return this.choose(this.sel);
    if ((input.pressed.b || input.pressed.start) && this.cancel) { Sound.sfx('blip'); return closeUI(this, -1); }
    if (input.tap) {
      for (let i = 0; i < n; i++) if (inRect(input.tap, this.cell(i))) { this.sel = i; return this.choose(i); }
      if (this.cancel && !inRect(input.tap, { x: this.x, y: this.y, w: this.w, h: this.h })) { Sound.sfx('blip'); return closeUI(this, -1); }
    }
  }
  choose(i) { if (this.items[i].disabled) { Sound.sfx('bump'); return; } Sound.sfx('select'); closeUI(this, i); }
  draw() {
    const X = this.x, Y = this.y;
    panel(X, Y, this.w, this.h);
    if (this.title) txt(this.title, X + 8, Y + 12, 7, COL.gold, 'left', 800);
    this.items.forEach((it, i) => {
      const c = this.cell(i);
      if (i === this.sel) { rr(c.x, c.y + 1, c.w - 2, c.h - 2, 4); ctx.fillStyle = 'rgba(127,240,255,0.16)'; ctx.fill(); rr(c.x, c.y + 3, 2, c.h - 6, 1); ctx.fillStyle = COL.accent; ctx.fill(); }
      txt(it.label, c.x + 7, c.y + c.h / 2 + 3, 8, it.disabled ? 'rgba(255,255,255,.35)' : (it.color || COL.text));
      if (it.sub) txt(it.sub, c.x + c.w - 6, c.y + c.h / 2 + 2.5, 6, it.subCol || COL.dim, 'right');
    });
    if (this.footer) {
      const lines = wrap(this.footer(this.sel) || '', this.w - 16, 6.5, 600);
      lines.slice(0, 3).forEach((l, i) => txt(l, X + 8, Y + this.h - 19 + i * 7.5, 6.5, COL.dim, 'left', 600));
    }
  }
}
const ask = async (q, yes = 'Sì', no = 'No', sel = 0) => {
  font(7, 800); const w = Math.max(90, ctx.measureText(q).width + 20);
  return (await openUI(new Menu([{ label: yes }, { label: no }], { title: q, w, sel, x: () => (W - w) / 2, y: () => H / 2 - 30 }))) === 0;
};

class PartyScreen {
  constructor(md, title) {
    this.mode = md; this.sel = 0; this.shake = 0;
    this.title = title || ({ forced: 'Chi mandi in campo?', item: 'Su chi vuoi usarlo?', battle: 'Cambia creatura' }[md] || 'Squadra');
    if (md === 'battle' || md === 'forced') this.sel = Math.max(0, G.party.findIndex((_, i) => !this.why(i)));
  }
  // in lotta: chi non può entrare, e perché
  why(i) { return this.mode !== 'battle' && this.mode !== 'forced' ? '' : G.party[i].hp <= 0 ? 'KO' : B && i === B.ai ? 'in campo' : ''; }
  pick(i) {
    this.sel = i;
    if (this.why(i)) { this.shake = 0.25; Sound.sfx('bump'); return; }
    Sound.sfx('select'); closeUI(this, i);
  }
  rect(i) { const cw = (W - 20) / 3, c = i % 3, r = Math.floor(i / 3); return { x: 6 + c * (cw + 4), y: 22 + r * 78, w: cw, h: 74 }; }
  update(dt) {
    this.shake = Math.max(0, this.shake - dt);
    const n = G.party.length, old = this.sel;
    if (input.pressed.left) this.sel = (this.sel + n - 1) % n;
    if (input.pressed.right) this.sel = (this.sel + 1) % n;
    if (input.pressed.up && this.sel >= 3) this.sel -= 3;
    if (input.pressed.down && this.sel + 3 < n) this.sel += 3;
    if (old !== this.sel) Sound.sfx('blip');
    if (input.pressed.a) return this.pick(this.sel);
    if ((input.pressed.b || input.pressed.start) && this.mode !== 'forced') { Sound.sfx('blip'); return closeUI(this, -1); }
    if (input.tap) for (let i = 0; i < n; i++) if (inRect(input.tap, this.rect(i))) return this.pick(i);
  }
  draw() {
    panel(0, 0, W, H, 'rgba(14,10,32,0.97)', 0);
    txt(this.title, 10, 14, 8.5, COL.gold, 'left', 800);
    if (this.mode !== 'forced') txt('B indietro', W - 8, 14, 6, COL.dim, 'right');
    G.party.forEach((m, i) => {
      const r = this.rect(i), D = SPECIES[m.sp], fainted = m.hp <= 0, on = i === this.sel, off = !!this.why(i);
      if (on && this.shake > 0) r.x += Math.sin(this.shake * 60) * 1.6;
      panel(r.x, r.y, r.w, r.h, on ? 'rgba(74,62,150,0.95)' : COL.panel2, 7);
      if (on) { rr(r.x, r.y, r.w, r.h, 7); ctx.strokeStyle = COL.accent; ctx.lineWidth = 1.2; ctx.stroke(); }
      const g = ctx.createRadialGradient(r.x + 24, r.y + 50, 2, r.x + 24, r.y + 50, 26); g.addColorStop(0, TYPE_COLORS[D.t] + '55'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(r.x, r.y, 50, r.h);
      monIcon(m.sp, r.x + 24, r.y + 62, on ? 40 : 36, { seed: i, alpha: fainted ? 0.45 : 1, mood: fainted ? 'sleep' : (on ? 'happy' : null) });
      const tx = r.x + 48;
      txtFit(nm(m), tx, r.y + 13, r.w - 74, 7.5, COL.text, 'left', 800);
      txt('Lv ' + m.lv, r.x + r.w - 6, r.y + 13, 6.5, COL.gold, 'right', 800);
      chip(D.t, tx, r.y + 24.5, 5.8);
      hpBar(tx, r.y + 32, r.w - 54, 4, m.hp / m.maxhp);
      txt(`${m.hp}/${m.maxhp}`, r.x + r.w - 6, r.y + 45, 6, COL.dim, 'right');
      if (fainted) txt('KO', tx, r.y + 45, 6.5, COL.hpLow, 'left', 900);
      else if (mode === 'battle' && B && i === B.ai) txt('in campo', tx, r.y + 45, 6, COL.accent, 'left', 800);
      else if (i === 0 && mode !== 'battle') txt('★ ti segue', tx, r.y + 45, 6, COL.accent, 'left', 800);
      hearts(m.ami, tx, r.y + 58, 6);
      txtFit(D.pers, tx, r.y + 68, r.w - 53, 6, COL.dim, 'left', 600);
      if (off) { rr(r.x, r.y, r.w, r.h, 7); ctx.fillStyle = 'rgba(12,8,28,0.5)'; ctx.fill(); }
    });
  }
}

class Card {
  constructor(drawFn) { this.drawFn = drawFn; }
  update() { if (anyPress() || input.pressed.start) { Sound.sfx('blip'); closeUI(this); } }
  draw() { this.drawFn(); }
}

class Summary extends Card {
  constructor(m) { super(null); this.m = m; }
  draw() {
    const m = this.m, D = SPECIES[m.sp];
    panel(0, 0, W, H, 'rgba(14,10,32,0.98)', 0);
    const lw = Math.min(150, W * 0.42);
    const g = ctx.createRadialGradient(lw / 2, 110, 4, lw / 2, 110, 80); g.addColorStop(0, TYPE_COLORS[D.t] + '66'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, lw + 20, H);
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.ellipse(lw / 2, 138, 44, 9, 0, 0, Math.PI * 2); ctx.fill();
    drawMon(ctx, m.sp, lw / 2, 138, 86 / D.h * (D.h > 50 ? 1.1 : 1) * 0.9, { seed: 1, mood: m.hp <= 0 ? 'sleep' : null });
    txt(nm(m), 10, 16, 10, COL.text, 'left', 900);
    if (m.nick) txt(D.n, 10, 25, 6, COL.dim, 'left', 700);
    chip(D.t, 10, m.nick ? 35 : 28);
    txt('Lv ' + m.lv, lw - 6, 16, 8.5, COL.gold, 'right', 800);
    txt('Carattere: ' + D.pers, 10, H - 22, 6.2, COL.dim, 'left', 600);
    hearts(m.ami, 10, H - 10, 7);
    const x = lw + 8, w = W - x - 8;
    panel(x, 8, w, 52, COL.panel2);
    txt(`PS ${m.hp}/${m.maxhp}`, x + 8, 19, 7, COL.text, 'left', 800); hpBar(x + 60, 14, w - 68, 5, m.hp / m.maxhp);
    const st = [['Attacco', m.atk], ['Difesa', m.def], ['Velocità', m.spd]];
    st.forEach(([k, v], i) => { txt(k, x + 8, 31 + i * 9, 6.5, COL.dim); txt(String(v), x + 70, 31 + i * 9, 6.5, COL.text, 'right', 800); });
    const e0 = expFor(m.lv), e1 = expFor(m.lv + 1);
    txt('Esp.', x + 82, 31, 6.5, COL.dim); txt(`${Math.max(0, e1 - m.exp)} al prossimo`, x + w - 8, 31, 6, COL.text, 'right');
    rr(x + 82, 35, w - 90, 3, 1.5); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fill();
    rr(x + 82, 35, Math.max(1, (w - 90) * clamp((m.exp - e0) / (e1 - e0), 0, 1)), 3, 1.5); ctx.fillStyle = COL.exp; ctx.fill();
    if (D.evo && hasArt(D.evo[1])) txt(`Si evolve al Lv ${D.evo[0]}`, x + 82, 50, 6, COL.accent, 'left', 700);
    txt('Mosse', x, 72, 7.5, COL.gold, 'left', 800);
    m.moves.forEach((id, i) => {
      const mv = MOVES[id], y = 76 + i * 24;
      panel(x, y, w, 21, COL.panel2, 5);
      rr(x, y, 3, 21, 1.5); ctx.fillStyle = TYPE_COLORS[mv.t]; ctx.fill();
      txt(mv.n, x + 8, y + 9, 7.2, COL.text, 'left', 800); const nw = ctx.measureText(mv.n).width; chip(mv.t, x + 12 + nw, y + 8.8);
      txt(mv.p ? 'Pot. ' + mv.p : (mv.heal ? 'Cura' : 'Stato'), x + w - 6, y + 9, 6, COL.dim, 'right');
      txtFit(mv.d || `Precisione ${mv.a}%`, x + 8, y + 17.6, w - 14, 6.2, COL.dim, 'left', 600);
    });
  }
}

class DexScreen {
  constructor() { this.sel = 0; this.top = 0; }
  get cols() { return Math.max(6, Math.floor((W - 156) / 28)); }
  get cs() { return Math.min(26, (W - 158) / this.cols - 2); }
  get rows() { return Math.max(1, Math.floor((H - 34) / (this.cs + 8))); }
  cell(i) { const cs = this.cs, c = i % this.cols, r = Math.floor(i / this.cols) - this.top; return { x: 6 + c * (cs + 2), y: 22 + r * (cs + 8), w: cs, h: cs + 6, vis: r >= 0 && r < this.rows }; }
  update() {
    const n = DEX_ORDER.length, old = this.sel, k = this.cols;
    // ai bordi della griglia, ◀ e ▶ sfogliano una pagina intera
    const pg = this.rows * k;
    if (input.pressed.left) { if (this.sel % k) this.sel--; else if (this.top > 0) { this.top = Math.max(0, this.top - this.rows); this.sel = Math.max(0, this.sel - pg); } }
    if (input.pressed.right) { if (this.sel % k < k - 1 && this.sel < n - 1) this.sel++; else { this.top = Math.min(Math.max(0, Math.ceil(n / k) - this.rows), this.top + this.rows); this.sel = Math.min(n - 1, this.sel + pg); } }
    if (input.pressed.up && this.sel - k >= 0) this.sel -= k;
    if (input.pressed.down) this.sel = Math.min(n - 1, this.sel + k);
    const row = Math.floor(this.sel / k);
    if (row < this.top) this.top = row; if (row >= this.top + this.rows) this.top = row - this.rows + 1;
    if (old !== this.sel) Sound.sfx('blip');
    if (input.pressed.a && G.seen[DEX_ORDER[this.sel]]) Sound.sfx('cry', this.sel);
    if (input.pressed.b || input.pressed.start) { Sound.sfx('blip'); return closeUI(this); }
    if (input.tap) {
      const cs = this.cs, x1 = 6 + k * (cs + 2);
      if (input.tap.x < x1 && input.tap.y < 40 && this.top > 0) { this.top = Math.max(0, this.top - this.rows); this.sel = this.top * k; return; }
      if (input.tap.x < x1 && input.tap.y > H - 16) { const mx = Math.ceil(n / k) - this.rows; this.top = Math.min(Math.max(0, mx), this.top + this.rows); this.sel = this.top * k; return; }
      for (let i = 0; i < n; i++) { const c = this.cell(i); if (c.vis && inRect(input.tap, c)) { this.sel = i; if (G.seen[DEX_ORDER[i]]) Sound.sfx('cry', i); } }
    }
  }
  draw() {
    panel(0, 0, W, H, 'rgba(14,10,32,0.98)', 0);
    const seen = DEX_ORDER.filter(k => G.seen[k]).length, caught = DEX_ORDER.filter(k => G.caught[k]).length;
    txt('Archivio dei Wildling', 8, 14, 8.5, COL.gold, 'left', 800);
    txt(`Visti ${seen} · Presi ${caught}/${DEX_ORDER.length}`, 8, H - 5.5, 6.2, COL.dim, 'left');
    txt('◀▶ pagina', 6 + this.cols * (this.cs + 2), H - 5.5, 6, COL.dim, 'right');
    const nr = Math.ceil(DEX_ORDER.length / this.cols);
    if (this.top > 0) txt('▲', 6 + this.cols / 2 * (this.cs + 2), 20, 6, COL.dim, 'center');
    if (this.top + this.rows < nr) txt('▼', 6 + this.cols / 2 * (this.cs + 2), H - 11, 6, COL.dim, 'center');
    DEX_ORDER.forEach((k, i) => {
      const c = this.cell(i); if (!c.vis) return;
      const on = i === this.sel, D = SPECIES[k], el = TYPE_COLORS[D.t];
      panel(c.x, c.y, c.w, c.h, on ? 'rgba(74,62,150,0.95)' : COL.panel2, 4);
      rr(c.x, c.y, c.w, 2, 1); ctx.fillStyle = el; ctx.globalAlpha = G.seen[k] ? 0.9 : 0.25; ctx.fill(); ctx.globalAlpha = 1;
      if (on) { rr(c.x, c.y, c.w, c.h, 4); ctx.strokeStyle = COL.accent; ctx.lineWidth = 1; ctx.stroke(); }
      if (G.seen[k] && !MONIMG[k]) txt(D.n[0], c.x + c.w / 2, c.y + c.h / 2 + 5, 12, el, 'center', 900);
      else if (G.caught[k]) monIcon(k, c.x + c.w / 2, c.y + c.h - 3, c.w * 0.78, { seed: i });
      else if (G.seen[k]) silhouette(k, c.x + c.w / 2, c.y + c.h - 3, c.w * 0.78);
      else txt('?', c.x + c.w / 2, c.y + c.h / 2 + 4, 11, 'rgba(255,255,255,.18)', 'center', 800);
      txtO(String(i + 1).padStart(3, '0'), c.x + 2.5, c.y + 8, 5, on ? COL.text : COL.dim, 'left', 800, 'rgba(16,12,36,0.85)', 1.6);
    });
    const k = DEX_ORDER[this.sel], D = SPECIES[k], px0 = W - 146;
    panel(px0, 8, 140, H - 16, COL.panel2);
    txt('N° ' + String(this.sel + 1).padStart(3, '0'), px0 + 132, 18, 6, COL.dim, 'right', 700);
    if (G.seen[k]) {
      const g = ctx.createRadialGradient(px0 + 70, 58, 2, px0 + 70, 58, 50); g.addColorStop(0, TYPE_COLORS[D.t] + '55'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(px0, 10, 140, 76);
      if (!MONIMG[k] || MONIMG[k].standin) txt(MONIMG[k] ? 'illustrazione provvisoria' : 'illustrazione in arrivo', px0 + 70, 56, 6, COL.dim, 'center', 700);
      else if (G.caught[k]) drawMon(ctx, k, px0 + 70, 80, 56 / D.h * (D.h > 50 ? 1.1 : 1), { seed: 3 }); else silhouette(k, px0 + 70, 80, 56);
      txt(D.n, px0 + 8, 96, 9, COL.text, 'left', 900);
      const cw0 = chip(D.t, px0 + 8, 106);
      if (D.cls) { font(5.8, 800); const w = ctx.measureText(D.cls.toUpperCase()).width + 6, x = px0 + 11 + cw0; rr(x, 99.7, w, 8.3, 3); ctx.fillStyle = CLASS_COLORS[D.cls] || '#999'; ctx.fill(); txt(D.cls.toUpperCase(), x + w / 2, 106, 5.8, COL.ink, 'center', 800); }
      if (D.legend) txt('LEGGENDARIO', px0 + 132, 96, 5.8, COL.gold, 'right', 900);
      txt(G.caught[k] ? D.pers : '', px0 + 8, 116.5, 6.2, COL.accent, 'left', 700);
      const d = G.caught[k] ? D.desc : 'Dati incompleti: stringi un legame con questa creatura per saperne di più.';
      wrap(d, 124, 6, 600).slice(0, 5).forEach((l, i) => txt(l, px0 + 8, 126 + i * 7.6, 6, COL.dim, 'left', 600));
    } else txt('Creatura non ancora avvistata.', px0 + 70, 90, 6.5, COL.dim, 'center');
  }
}

// ---------- comandi a tempo (azione in lotta) ----------
class TimingRing {
  constructor(x, y, o = {}) { this.x = x; this.y = y; this.t = 0; this.dur = o.dur || 0.95; this.r0 = 38; this.target = 10; this.hint = o.hint || null; this.col = o.col || '#ffffff'; }
  get r() { return this.r0 * (1 - this.t / this.dur); }
  update(dt) {
    // due battiti e poi l'accento, proprio quando il cerchio tocca il bersaglio: si può andare a orecchio
    const hit = this.dur * (1 - this.target / this.r0), beat = Math.floor((this.t + dt) / hit * 3), prev = Math.floor(this.t / hit * 3);
    if (beat !== prev && beat <= 3) Sound.sfx('tick', beat);
    this.t += dt;
    if (this.t >= 0.12 && anyPress()) {
      const d = Math.abs(this.r - this.target);
      const res = d <= 3.6 ? 'perfect' : d <= 8.5 ? 'good' : 'miss';
      return closeUI(this, res);
    }
    if (this.t >= this.dur) closeUI(this, 'miss');
  }
  draw() {
    const { x, y } = this, r = Math.max(0, this.r), near = Math.abs(r - this.target) <= 3.6;
    ctx.save();
    ctx.lineWidth = 1.6; ctx.setLineDash([2.5, 2]); ctx.strokeStyle = COL.gold;
    ctx.beginPath(); ctx.arc(x, y, this.target, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.lineWidth = near ? 3 : 2.2; ctx.strokeStyle = near ? COL.gold : this.col; ctx.globalAlpha = 0.95;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    txtO('A!', x, y + 3, 8, '#ffffff', 'center', 900, COL.ink, 2.4);
    if (this.hint) { panel(W / 2 - 92, 6, 184, 15, COL.panel, 7); txt(this.hint, W / 2, 16.5, 6.5, COL.text, 'center', 700); }
  }
}
class GuardPrompt {
  constructor(x, y, o = {}) { this.x = x; this.y = y; this.t = 0; this.delay = 0.28 + Math.random() * 0.5; this.win = 0.4; this.hint = o.hint || null; }
  update(dt) {
    this.t += dt; const open = this.t >= this.delay;
    if (this.t >= 0.12 && anyPress()) { Sound.sfx(open ? 'guard' : 'tooEarly'); return closeUI(this, open ? 'guard' : 'early'); }
    if (this.t >= this.delay + this.win) closeUI(this, 'none');
  }
  draw() {
    if (this.hint) { panel(W / 2 - 92, 6, 184, 15, COL.panel, 7); txt(this.hint, W / 2, 16.5, 6.5, COL.text, 'center', 700); }
    if (this.t < this.delay) return;
    const k = 1 - (this.t - this.delay) / this.win, s = 1 + (1 - k) * 0.25;
    rr(this.x - 10 * s, this.y - 12 * s, 20 * s, 20 * s, 6); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = COL.ink; ctx.stroke();
    txtO('!', this.x, this.y + 4 * s, 15 * s, '#ff4f6a', 'center', 900, COL.ink, 0.01);
    rr(this.x - 12, this.y + 11, 24 * k, 2.5, 1); ctx.fillStyle = COL.gold; ctx.fill();
  }
}
