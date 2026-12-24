'use strict';
// =============================================================
//  SCHERMATA DEL TITOLO v3 — intro animata e menu principale
//  0.0s  dal buio: cielo stellato, mare, faro spento sulla scogliera
//  0.9s  un fulmine cade sulla spiaggia → lampo → nasce Kibolt
//  1.4s  il faro si accende, il logo cade lettera per lettera
//  2.4s  sottotitolo, le creature arrivano di corsa sulla spiaggia
//  3.0s  il menu sale dal basso: Continua · Nuova partita · Opzioni · Crediti
//  Toccare/premere durante l'intro la salta.
// =============================================================
const TI = { t0: null, thunder: false, menu: null, lastMode: null };
const T_INTRO = 3.0;
const T_MONS = [['muschio', 0.30], ['tizzo', 0.38], ['gocciola', 0.46], ['svolazzo', 0.20], ['zampetto', 0.12], ['ciottolo', 0.54]];
const easeOutBack = x => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
const easeOut = x => 1 - Math.pow(1 - x, 3);
const cl01 = x => Math.max(0, Math.min(1, x));
function titleTime() {
  if (TI.lastMode !== 'title') { TI.t0 = world.t; TI.thunder = false; TI.menu = null; }
  TI.lastMode = mode;
  return world.t - TI.t0;
}
function skipIntro() { if (world.t - TI.t0 < T_INTRO) TI.t0 = world.t - T_INTRO; }

// --------- elementi della scena ---------
function tSky(t) {
  const g = ctx.createLinearGradient(0, 0, 0, 130);
  g.addColorStop(0, '#070620'); g.addColorStop(0.45, '#1c1a5a'); g.addColorStop(0.8, '#4a3890'); g.addColorStop(1, '#a86aa8');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 130);
  for (let i = 0; i < 90; i++) {
    const hx = Math.sin(i * 12.9898) * 43758.5453, hy = Math.sin(i * 78.233) * 12345.678, x = (hx - Math.floor(hx)) * W, y = (hy - Math.floor(hy)) * 112, tw = 0.3 + 0.7 * Math.abs(Math.sin(t * (0.6 + (i % 5) * 0.2) + i * 1.7));
    ctx.globalAlpha = tw * (y < 80 ? 1 : 0.5); ctx.fillStyle = i % 6 ? '#ffffff' : '#ffe9a0';
    const s = i % 9 === 0 ? 1.4 : 0.8; ctx.fillRect(x, y, s, s);
  }
  ctx.globalAlpha = 1;
  // stella cadente ogni 7 secondi
  const sp = (t % 7) / 0.7;
  if (sp < 1) { const x = W * 0.15 + sp * W * 0.4, y = 14 + sp * 26; const gr = ctx.createLinearGradient(x - 22, y - 10, x, y); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,0.9)'); ctx.strokeStyle = gr; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 22, y - 10); ctx.lineTo(x, y); ctx.stroke(); }
  // luna
  const mx = W * 0.12, my = 26;
  const mg = ctx.createRadialGradient(mx, my, 2, mx, my, 30); mg.addColorStop(0, 'rgba(255,246,210,0.35)'); mg.addColorStop(1, 'rgba(255,246,210,0)');
  ctx.fillStyle = mg; ctx.fillRect(mx - 30, my - 30, 60, 60);
  ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(mx, my, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c1a5a'; ctx.beginPath(); ctx.arc(mx + 3.5, my - 2, 7, 0, Math.PI * 2); ctx.fill();
  // nuvole che scorrono
  for (let i = 0; i < 5; i++) {
    const x = ((i * 113 + t * (4 + i)) % (W + 120)) - 60, y = 30 + i * 13;
    ctx.fillStyle = `rgba(150,120,200,${0.12 + (i % 2) * 0.06})`;
    for (const [dx, dy, r] of [[0, 0, 9], [10, -3, 11], [22, 0, 8], [12, 3, 10]]) { ctx.beginPath(); ctx.ellipse(x + dx, y + dy, r * 1.6, r * 0.55, 0, 0, Math.PI * 2); ctx.fill(); }
  }
}
function tLumora(t) { // il leggendario, un'ombra di luce nel cielo
  const a = cl01((t - 1.6) / 1.2) * (0.13 + Math.sin(t * 0.8) * 0.04);
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  monIcon('lumaris', W * 0.58, 78 + Math.sin(t * 0.6) * 3, 64, { alpha: a, seed: 3 });
  ctx.restore();
}
function tLighthouse(t, on) {
  const lx = W * 0.86, ly = 98;
  // scogliera a strati
  ctx.fillStyle = '#2a2058'; ctx.beginPath(); ctx.moveTo(W * 0.64, 128); ctx.quadraticCurveTo(W * 0.72, 102, lx - 16, 100); ctx.lineTo(W + 2, 98); ctx.lineTo(W + 2, 128); ctx.fill();
  ctx.fillStyle = '#1a1440'; ctx.beginPath(); ctx.moveTo(W * 0.7, 128); ctx.quadraticCurveTo(W * 0.78, 110, W * 0.9, 108); ctx.lineTo(W + 2, 106); ctx.lineTo(W + 2, 128); ctx.fill();
  // fascio di luce che ruota
  if (on > 0) {
    const a = Math.sin(t * 0.7) * 1.1 - 2.5;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = on;
    const bg = ctx.createRadialGradient(lx, ly - 30, 2, lx, ly - 30, W); bg.addColorStop(0, 'rgba(255,240,170,0.6)'); bg.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(lx, ly - 30); ctx.arc(lx, ly - 30, W, a - 0.1, a + 0.1); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // torre a pixel
  ctx.fillStyle = '#120e2a'; ctx.fillRect(lx - 8, ly - 27, 16, 28);
  for (let y = 0; y < 26; y++) { const w = 6 - y * 0.08; ctx.fillStyle = Math.floor(y / 5) % 2 ? '#e8485a' : '#eee8f8'; ctx.fillRect(lx - w, ly - y, w * 2, 1); }
  ctx.fillStyle = 'rgba(20,10,40,0.35)'; ctx.fillRect(lx + 1.5, ly - 26, 3.5, 26);
  ctx.fillStyle = '#120e2a'; ctx.fillRect(lx - 7, ly - 28, 14, 2); ctx.fillRect(lx - 5, ly - 37, 10, 9); ctx.fillRect(lx - 3, ly - 40, 6, 3);
  ctx.fillStyle = on > 0 ? '#fff3a0' : '#3a3460'; ctx.fillRect(lx - 3.5, ly - 35.5, 7, 6);
  if (on > 0) { const lg = ctx.createRadialGradient(lx, ly - 32, 0, lx, ly - 32, 16); lg.addColorStop(0, `rgba(255,255,255,${on})`); lg.addColorStop(0.3, `rgba(255,243,160,${on * 0.8})`); lg.addColorStop(1, 'rgba(255,200,80,0)'); ctx.fillStyle = lg; ctx.fillRect(lx - 16, ly - 48, 32, 32); }
}
function tSea(t, on) {
  const sg = ctx.createLinearGradient(0, 124, 0, H); sg.addColorStop(0, '#3a3a8a'); sg.addColorStop(1, '#10123a');
  ctx.fillStyle = sg; ctx.fillRect(0, 124, W, H - 124);
  // riflesso della luna e del faro
  for (let i = 0; i < 14; i++) { const y = 127 + i * 3.2, w = 8 - i * 0.3 + Math.sin(t * 2 + i) * 2; ctx.fillStyle = `rgba(255,240,200,${0.35 - i * 0.02})`; ctx.fillRect(W * 0.12 - w / 2 + Math.sin(t + i) * 1.5, y, w, 0.8); }
  if (on > 0) for (let i = 0; i < 10; i++) { const y = 127 + i * 3.5, w = 6 - i * 0.3 + Math.sin(t * 2.4 + i) * 2; ctx.fillStyle = `rgba(255,230,150,${(0.4 - i * 0.03) * on})`; ctx.fillRect(W * 0.86 - w / 2 + Math.sin(t * 1.2 + i) * 1.5, y, w, 0.8); }
  ctx.fillStyle = 'rgba(200,190,255,0.28)';
  for (let i = 0; i < 22; i++) { const y = 128 + (i % 7) * 7; ctx.fillRect(((i * 53 + t * (5 + (i % 3) * 3)) % (W + 30)) - 15, y, 8 + (i % 4) * 4, 0.8); }
}
function tBeach(t) {
  ctx.fillStyle = '#2e2458'; ctx.beginPath(); ctx.moveTo(0, 150); ctx.quadraticCurveTo(W * 0.32, 138, W * 0.66, 156); ctx.lineTo(W * 0.66, H); ctx.lineTo(0, H); ctx.fill();
  ctx.fillStyle = '#3c2e6c'; ctx.beginPath(); ctx.moveTo(0, 156); ctx.quadraticCurveTo(W * 0.3, 146, W * 0.62, 162); ctx.lineTo(W * 0.62, H); ctx.lineTo(0, H); ctx.fill();
  // schiuma sulla battigia
  ctx.fillStyle = 'rgba(232,246,255,0.5)';
  for (let x = 0; x < W * 0.64; x += 3) { const y = 150 + Math.pow((x - W * 0.32) / (W * 0.34), 2) * 10 - 8 + Math.sin(t * 2 + x * 0.2) * 0.8; ctx.fillRect(x, y, 2, 0.8); }
  // ciuffi d'erba in controluce
  ctx.fillStyle = '#1a1438';
  for (let i = 0; i < 14; i++) { const x = (i * 23) % (W * 0.6), y = 170 + (i % 3) * 3, s = Math.sin(t * 1.5 + i) * 0.8; ctx.beginPath(); ctx.moveTo(x - 3, y + 6); ctx.lineTo(x + s, y - 5); ctx.lineTo(x + 1, y + 6); ctx.moveTo(x, y + 6); ctx.lineTo(x + 3 + s, y - 3); ctx.lineTo(x + 4, y + 6); ctx.fill(); }
}
function tBolt(t) {
  const k = t - 0.9; if (k < 0 || k > 0.45) return;
  const bx0 = W * 0.27, top = 0, bot = 150, r = rng(42);
  ctx.save(); ctx.globalAlpha = 1 - k / 0.45; ctx.strokeStyle = '#fffbe0'; ctx.lineWidth = 2; ctx.shadowColor = '#ffe066'; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.moveTo(bx0 + 10, top);
  for (let y = 12; y < bot; y += 12) ctx.lineTo(bx0 + (r() - 0.5) * 18 + (bot - y) * 0.06, y);
  ctx.lineTo(bx0, bot); ctx.stroke(); ctx.restore();
}
function tSparks(t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 18; i++) {
    const life = (t * 0.25 + i * 0.137) % 1, x = (i * 71) % W + Math.sin(t + i) * 6, y = 170 - life * 120;
    ctx.globalAlpha = Math.sin(life * Math.PI) * 0.8; ctx.fillStyle = i % 3 ? '#ffe9a0' : '#7ff0ff'; ctx.fillRect(x, y, 1.2, 1.2);
  }
  ctx.restore();
}
function tKibolt(t) {
  const k = t - 1.15; if (k < 0) return;
  const x = W * 0.27, y = 156;
  if (k < 0.8) { // anello di nascita
    const r = k * 40; ctx.strokeStyle = `rgba(255,240,140,${1 - k / 0.8})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y - 2, r, r * 0.35, 0, 0, Math.PI * 2); ctx.stroke();
  }
  const gl = ctx.createRadialGradient(x, y - 12, 1, x, y - 12, 26); gl.addColorStop(0, 'rgba(255,243,160,0.35)'); gl.addColorStop(1, 'rgba(255,243,160,0)');
  ctx.fillStyle = gl; ctx.fillRect(x - 26, y - 38, 52, 52);
  const pop = easeOutBack(cl01(k / 0.5)), hop = Math.abs(Math.sin(t * 2.2)) * 3 * cl01(k - 1);
  monIcon('scintillo', x, y - hop, 30 * pop, { mood: k > 1.2 && Math.sin(t * 0.5) > 0.6 ? 'happy' : null, seed: 1 });
}
function tMons(t) {
  T_MONS.forEach(([sp, fx], i) => {
    const start = 2.1 + i * 0.12, k = cl01((t - start) / 0.9); if (k <= 0) return;
    const tx = W * fx, x = -30 + (tx + 30) * easeOut(k), run = k < 1;
    const y = 158 - (fx < 0.27 ? 3 : 0) + (i % 2) * 4 - (run ? Math.abs(Math.sin(t * 14 + i)) * 3 : Math.abs(Math.sin(t * 2 + i)) * 1.2);
    monIcon(sp, x, y, 16 + (i % 2) * 2, { seed: i + 2, mirror: true });
  });
}
function tLogo(t) {
  const word = 'WILDBOUND', cx = W * 0.5, y = 40 + Math.sin(t * 1.3) * 1.5 * cl01(t - 2.5);
  font(31, 900); ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const total = ctx.measureText(word).width + (word.length - 1) * 1.5;
  let x = cx - total / 2;
  for (let i = 0; i < word.length; i++) {
    const ch = word[i], w = ctx.measureText(ch).width, k = cl01((t - 1.4 - i * 0.08) / 0.45);
    if (k > 0) {
      const dy = (1 - easeOutBack(k)) * -60;
      ctx.globalAlpha = cl01(k * 3);
      ctx.lineWidth = 6; ctx.strokeStyle = '#120e2a'; ctx.strokeText(ch, x, y + dy);
      const tg = ctx.createLinearGradient(0, y + dy - 24, 0, y + dy); tg.addColorStop(0, '#fff8d0'); tg.addColorStop(0.5, '#ffd166'); tg.addColorStop(1, '#ff9a2a');
      ctx.fillStyle = tg; ctx.fillText(ch, x, y + dy);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + 1, y + dy - 21, Math.max(1, w * 0.25), 3);
    }
    x += w + 1.5;
  }
  ctx.globalAlpha = 1;
  // riflesso che attraversa il logo ogni 4 secondi
  const sw = ((t - 2.6) % 4) / 0.7;
  if (t > 2.6 && sw < 1) {
    ctx.save(); font(31, 900); ctx.textAlign = 'left';
    ctx.beginPath(); let xx = cx - total / 2; for (const ch of word) { ctx.rect(xx, y - 26, ctx.measureText(ch).width, 30); xx += ctx.measureText(ch).width + 1.5; } ctx.clip();
    const sx = cx - total / 2 - 20 + sw * (total + 40); const gr = ctx.createLinearGradient(sx - 10, 0, sx + 10, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = gr; ctx.fillRect(sx - 10, y - 26, 20, 30); ctx.restore();
  }
  const sa = cl01((t - 2.3) / 0.6);
  if (sa > 0) {
    ctx.globalAlpha = sa;
    const sub = 'IL CANTO DEI FARI', sy = y + 13;
    // misura il sottotitolo con la stessa spaziatura con cui viene scritto, così le linee non lo tagliano
    font(7.5, 800); ctx.letterSpacing = '2px'; const sw2 = ctx.measureText(sub).width; ctx.letterSpacing = '0px';
    ctx.strokeStyle = 'rgba(255,209,102,0.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(cx - sw2 / 2 - 26, sy - 2.5); ctx.lineTo(cx - sw2 / 2 - 6, sy - 2.5); ctx.moveTo(cx + sw2 / 2 + 6, sy - 2.5); ctx.lineTo(cx + sw2 / 2 + 26, sy - 2.5); ctx.stroke();
    ctx.letterSpacing = '2px'; txt(sub, cx, sy, 7.5, '#e6dcff', 'center', 800); ctx.letterSpacing = '0px';
    ctx.globalAlpha = 1;
  }
}

// --------- menu principale ---------
function saveInfo() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (!s) return null;
    const tt = Math.floor((s.time || 0) / 60), fari = [0, 1, 2, 3].filter(i => s.flags && s.flags['nota' + i]).length;
    return `${s.name || '—'} · ${Math.floor(tt / 60)}h ${String(tt % 60).padStart(2, '0')}m · Fari ${fari}/4`;
  } catch (_) { return null; }
}
class TitleMenu {
  constructor() {
    const sv = hasSave() ? saveInfo() : null;
    this.items = [...(sv ? [{ id: 'cont', label: 'Continua', sub: sv }] : []), { id: 'new', label: 'Nuova partita' }, { id: 'opt', label: 'Opzioni' }, { id: 'cred', label: 'Crediti' }];
    this.sel = 0; this.t = 0; this.done = false;
  }
  rect(i) { const w = 128, h = this.items[i].sub ? 21 : 15; let y = 66; for (let j = 0; j < i; j++) y += (this.items[j].sub ? 21 : 15) + 4; return { x: W * 0.5 - w / 2, y, w, h }; }
  update(dt) {
    this.t += dt;
    const n = this.items.length, old = this.sel;
    if (input.pressed.down) this.sel = (this.sel + 1) % n;
    if (input.pressed.up) this.sel = (this.sel + n - 1) % n;
    if (old !== this.sel) Sound.sfx('blip');
    if (input.tap) {
      for (let i = 0; i < n; i++) { const r = this.rect(i); if (input.tap.x >= r.x && input.tap.x <= r.x + r.w && input.tap.y >= r.y && input.tap.y <= r.y + r.h) { this.sel = i; return this.pick(); } }
    }
    if (input.pressed.a || input.pressed.start) this.pick();
  }
  pick() { Sound.sfx('select'); closeUI(this, this.items[this.sel].id); }
  draw() {
    this.items.forEach((it, i) => {
      const r = this.rect(i), k = easeOutBack(cl01((this.t - i * 0.07) / 0.4)), oy = (1 - k) * 60, sel = i === this.sel;
      if (k <= 0) return;
      ctx.globalAlpha = cl01(k * 2);
      const x = r.x, y = r.y + oy, pulse = sel ? Math.sin(this.t * 5) * 0.5 + 0.5 : 0;
      if (sel) { ctx.save(); ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 6 + pulse * 4; rr(x, y, r.w, r.h, 6); ctx.fillStyle = 'rgba(255,209,102,0.2)'; ctx.fill(); ctx.restore(); }
      rr(x, y, r.w, r.h, 6);
      const g = ctx.createLinearGradient(0, y, 0, y + r.h);
      if (sel) { g.addColorStop(0, 'rgba(70,58,150,0.97)'); g.addColorStop(1, 'rgba(36,28,92,0.97)'); } else { g.addColorStop(0, 'rgba(30,24,70,0.86)'); g.addColorStop(1, 'rgba(16,12,44,0.86)'); }
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = sel ? '#ffd166' : 'rgba(200,170,110,0.55)'; rr(x + 0.5, y + 0.5, r.w - 1, r.h - 1, 5.5); ctx.stroke();
      ctx.strokeStyle = sel ? 'rgba(127,240,255,0.5)' : 'rgba(127,240,255,0.15)'; rr(x + 2, y + 2, r.w - 4, r.h - 4, 4); ctx.stroke();
      for (const sx of [x + 5, x + r.w - 5]) { ctx.fillStyle = sel ? '#ffd166' : '#8a7a5a'; ctx.beginPath(); ctx.arc(sx, y + r.h / 2, 1.3, 0, Math.PI * 2); ctx.fill(); }
      if (sel) { const ax = x + 12 + Math.sin(this.t * 6) * 1.2; ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(ax, y + r.h / 2 - 3); ctx.lineTo(ax + 4, y + r.h / 2); ctx.lineTo(ax - 0, y + r.h / 2 + 3); ctx.fill(); }
      txt(it.label, x + r.w / 2, y + (it.sub ? 10 : 10.5), 8, sel ? '#ffffff' : '#d8d0f4', 'center', 900);
      if (it.sub) txt(it.sub, x + r.w / 2, y + 17.5, 6, sel ? '#7ff0ff' : '#9a92c0', 'center', 700);
      ctx.globalAlpha = 1;
    });
    txt(IS_TOUCH ? 'tocca per scegliere' : '▲▼ scegli · A conferma', W * 0.5, H - 5, 6, 'rgba(255,255,255,0.6)', 'center', 700);
  }
}
function drawCreditsCard() {
  panel(W / 2 - 120, 18, 240, H - 36, 'rgba(18,14,44,0.97)', 10);
  txtO('CREDITI', W / 2, 36, 10, COL.gold, 'center', 900, COL.ink, 2.5);
  const L = ['Wildbound: Il Canto dei Fari — un gioco originale.', 'Storia, mondo, creature e codice creati per questo progetto.', 'Illustrazioni create con l\'aiuto dell\'IA, scelte e ripulite a mano.', 'Musica e suoni generati dal gioco, nota per nota.', '', 'Grazie per aver giocato!'];
  L.forEach((l, i) => txt(l, W / 2, 56 + i * 12, 6.5, i === 5 ? COL.accent : COL.text, 'center', 700));
  monIcon('scintillo', W / 2, H - 30 + Math.sin(world.t * 3) * 1.5, 22, { mood: 'happy' });
  txt('Tocca per tornare', W / 2, H - 24, 6.2, COL.dim, 'center', 600);
}
async function titleOptions() {
  for (;;) {
    const items = [{ label: 'Audio', sub: Sound.on() ? 'Sì' : 'No' }, { label: 'Lotte d\'azione', sub: G.opt.action ? 'Sì' : 'No' }, { label: 'Porta il salvataggio' }, { label: 'Cancella salvataggio', disabled: !hasSave() }, { label: 'Indietro' }];
    const i = await openUI(new Menu(items, { title: 'Opzioni', x: () => W / 2 - 75, y: () => 44, w: 150, footer: j => ['Musica ed effetti sonori.', 'Cerchio a tempo quando attacchi e parata quando attacca il nemico. Se le disattivi, le lotte sono classiche a turni.', 'Copia la partita in un codice, per un altro dispositivo o come copia di sicurezza.', 'Elimina la partita salvata su questo dispositivo.', ''][j] }));
    if (i === 0) { Sound.toggle(); Sound.init(); }
    else if (i === 1) { G.opt.action = !G.opt.action; TI.optAction = G.opt.action; }
    else if (i === 2) { if (await saveCodePanel()) { location.reload(); await new Promise(() => {}); } }
    else if (i === 3) { if (await ask('Cancellare davvero il salvataggio? Non si può annullare.', 'Sì, cancella', 'No')) { try { localStorage.removeItem(SAVE_KEY); } catch (_) {} toast('Salvataggio cancellato'); } }
    else return;
  }
}

// --------- sostituisce titolo e menu precedenti ---------
function drawTitle() {
  const t = titleTime();
  const on = cl01((t - 1.35) / 0.5);
  tSky(t); tLumora(t); tLighthouse(t, on); tSea(t, on); tBeach(t); tSparks(t);
  tMons(t); tKibolt(t); tBolt(t); tLogo(t);
  if (t > 0.9 && !TI.thunder) { TI.thunder = true; FX.flash = 0.9; tween(FX, 'flash', 0, 500); Sound.sfx('thunder'); }
  if (t < 0.8) { ctx.fillStyle = `rgba(0,0,0,${1 - t / 0.8})`; ctx.fillRect(0, 0, W, H); }
  if (t > T_INTRO && !uiStack.length && !world.busy) runScript(titleMenu, false);
  if (!uiStack.length && t > T_INTRO + 0.3 && Math.floor(t * 1.6) % 2 === 0) txtO('Tocca o premi A', W * 0.5, 100, 8, COL.text, 'center', 800, '#120e2a', 2.4);
  txt('v1.0 · © 2026 · gioco originale', W - 6, H - 5, 5.6, 'rgba(255,255,255,.5)', 'right', 600);
}
async function titleMenu() {
  if (world.t - TI.t0 < T_INTRO) { skipIntro(); return; }
  Sound.init(); Sound.play('titolo');
  for (;;) {
    const id = await openUI(new TitleMenu());
    if (id === 'cont') {
      if (loadSave()) { if (TI.optAction !== undefined) G.opt.action = TI.optAction; await fadeTo(1, 400); startWorld(G.map, G.x, G.y, G.dir); await fadeTo(0, 400); return; }
    } else if (id === 'new') { await newGame(); if (mode !== 'title') return; }
    else if (id === 'opt') await titleOptions();
    else if (id === 'cred') await openUI(new Card(drawCreditsCard));
    else return;
  }
}
