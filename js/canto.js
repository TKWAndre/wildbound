'use strict';
// =============================================================
//  IL CANTO — la voce delle creature entra in lotta
//  Ogni colpo ben riuscito lascia una nota sul rigo. Con tre note
//  si può cantare: chi le ha cantate decide che melodia nasce.
//   · Duetto   due creature diverse hanno dato le note
//   · Assolo   tre note dello stesso elemento
//   · Armonia  elementi diversi, una sola voce
//  Le creature grigie rubano una nota se il loro colpo non viene parato.
// =============================================================
const CANTO_MAX = 3;
const CANTO_PITCH = { Normale: 69, Fiamma: 74, Onda: 67, Foglia: 72, Tuono: 79, Roccia: 62, Vento: 76, Ombra: 65, Ghiaccio: 81, Veleno: 63, Luce: 84 };
const CANTO_KIND = {
  duetto: { n: 'Duetto', p: 85, col: '#ffb3d1', d: 'Due voci insieme: colpo forte e un po\' di PS a entrambe.' },
  assolo: { n: 'Assolo', p: 100, col: '#ffd166', d: 'Tre note uguali, una voce piena: colpo potentissimo.' },
  armonia: { n: 'Armonia', p: 62, col: '#7ff0ff', d: 'Colpisce, cura chi canta e alza la sua Difesa.' },
};
// la seconda voce: un'altra creatura in forze che ha dato almeno una nota
const cantoPartner = notes => G.party.find((m, i) => i !== B.ai && m.hp > 0 && notes.some(n => n.uid === m.uid)) || null;
function cantoKind(notes) {
  if (cantoPartner(notes)) return 'duetto';
  return new Set(notes.map(n => n.t)).size === 1 ? 'assolo' : 'armonia';
}
// le note restano sul rigo da una lotta all'altra (finché non si perde) e nel salvataggio: si può arrivare preparati a un boss
const loadStaff = () => (Array.isArray(G.staff) ? G.staff : []).filter(n => n && Object.prototype.hasOwnProperty.call(CANTO_PITCH, n.t) && G.party.some(m => m.uid === n.uid)).slice(0, CANTO_MAX).map(n => ({ t: n.t, uid: n.uid, gold: !!n.gold, born: -9 }));
const cantoFull = () => !!B && B.notes.length >= CANTO_MAX;
// una creatura della squadra aggiunge la sua nota (il rigo tiene le ultime tre)
function addNote(t, uid, gold) {
  if (B.notes.length >= CANTO_MAX) { if (new Set(B.notes.map(n => n.uid)).size > 1) return; B.notes.shift(); }
  B.notes.push({ t, uid, gold: !!gold, born: world.t });
  Sound.sfx('note', CANTO_PITCH[t] || 69);
}
async function gainNote(t, m, gold) {
  const was = B.notes.length; addNote(t, m.uid, gold);
  if (B.notes.length === CANTO_MAX && was < CANTO_MAX) {
    Sound.sfx('chord', 69);
    if (!G.flags.tutCanto) {
      G.flags.tutCanto = true;
      await say(['Tre note sul rigo! Ora la tua squadra può cantare: scegli la voce con la nota ♪ nel menu.', 'Se le note vengono da due creature nasce un Duetto. Tre note uguali fanno un Assolo, note diverse un\'Armonia.', 'Attenzione alle creature grigie: se non pari il loro colpo, la Quiete inghiotte una nota.']);
    }
  }
}
function stealNote() {
  if (B.notes.length < 2) return false; // l'ultima nota resta sempre
  const n = B.notes.pop(), p = staffPos(B.notes.length);
  burst(p.x, p.y, '#8a86a0', 8, 40, 'smoke'); B.staffShake = 0.35;
  return n;
}
// ---------- il rigo sotto il riquadro della propria creatura ----------
const staffPos = i => ({ x: 8 + SL + 18 + i * 17, y: 52 - (i % 2) * 2.5 });
function drawNote(x, y, col, s = 1, gold = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 2.6; ctx.strokeStyle = COL.ink; ctx.lineCap = 'round';
  const body = () => { ctx.beginPath(); ctx.ellipse(0, 0, 3.4, 2.5, -0.35, 0, 7); };
  const stem = () => { ctx.beginPath(); ctx.moveTo(2.9, -0.8); ctx.lineTo(2.9, -9); ctx.quadraticCurveTo(4.2, -6.6, 6, -5.6); };
  body(); ctx.stroke(); stem(); ctx.stroke();
  ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 1.1; body(); ctx.fill(); stem(); ctx.stroke();
  if (gold) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-0.9, -0.8, 0.9, 0, 7); ctx.fill(); }
  ctx.restore();
}
function drawStaff() {
  if (!B || !B.allyVis) return;
  const full = B.notes.length >= CANTO_MAX, sh = B.staffShake > 0 ? Math.sin(B.staffShake * 70) * 1.5 : 0;
  const x = 8 + SL + (B.hudA || 0) + sh, y = 44, w = 66;
  ctx.save(); rr(x, y, w, 15, 5); ctx.fillStyle = 'rgba(16,12,36,0.72)'; ctx.fill();
  if (full) { const k = Math.sin(world.t * 5) * 0.5 + 0.5; ctx.strokeStyle = `rgba(255,209,102,${0.55 + k * 0.45})`; ctx.lineWidth = 1.1; ctx.stroke(); }
  ctx.strokeStyle = 'rgba(224,184,102,0.45)'; ctx.lineWidth = 0.45;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + 5, y + 4 + i * 2.6); ctx.lineTo(x + w - 5, y + 4 + i * 2.6); ctx.stroke(); }
  ctx.restore();
  for (let i = 0; i < CANTO_MAX; i++) {
    const p = staffPos(i), n = B.notes[i], px = p.x + (B.hudA || 0) + sh;
    if (!n) { ctx.beginPath(); ctx.arc(px, p.y, 1.3, 0, 7); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill(); continue; }
    const a = Math.min(1, (world.t - n.born) / 0.25), s = 0.95 + (1 - a) * 1.1;
    drawNote(px, p.y - (full ? Math.sin(world.t * 6 + i * 1.1) * 1.2 : 0), TYPE_COLORS[n.t], s, n.gold);
  }
}
// ---------- cantare: tre note arrivano sulla linea, A a tempo ----------
class CantoPrompt {
  constructor(notes, o = {}) { this.notes = notes; this.t = 0; this.gap = 0.55; this.lead = 0.95; this.res = notes.map(() => null); this.hint = o.hint; }
  at(i) { return this.lead + i * this.gap; }
  hit(i, r) {
    this.res[i] = r; Sound.sfx(r ? 'note' : 'tooEarly', CANTO_PITCH[this.notes[i].t] || 69);
    if (r) { const p = allyPos(); B.rings.push({ x: p.x, y: p.y - 26, t: 0, col: TYPE_COLORS[this.notes[i].t] }); burst(p.x + 14, p.y - 40, TYPE_COLORS[this.notes[i].t], r === 2 ? 12 : 5, 60, 'star'); }
  }
  update(dt) {
    for (const b of [this.lead - this.gap, this.lead - this.gap / 2]) if (this.t < b && this.t + dt >= b) Sound.sfx('tick', 0); // l'attacco: «e... uno»
    this.t += dt;
    if (this.t > 0.15 && anyPress()) {
      const i = this.res.findIndex(r => r === null);
      if (i >= 0) { const d = Math.abs(this.t - this.at(i)); if (d < 0.26) this.hit(i, d <= 0.1 ? 2 : d <= 0.2 ? 1 : 0); }
    }
    this.res.forEach((r, i) => { if (r === null && this.t > this.at(i) + 0.21) this.res[i] = 0; });
    if (this.t > this.at(this.notes.length - 1) + 0.4) closeUI(this, this.res.reduce((a, b) => a + (b || 0), 0));
  }
  draw() {
    const cx = W / 2, y = H - 21, w = Math.min(260, W - 20); // in basso, al posto dei testi: le creature restano in vista
    panel(cx - w / 2, y - 27, w, 44, COL.panel, 8);
    ctx.strokeStyle = 'rgba(224,184,102,0.4)'; ctx.lineWidth = 0.6;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(cx - w / 2 + 8, y + i * 4); ctx.lineTo(cx + w / 2 - 8, y + i * 4); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(cx, y, 9, 0, 7); ctx.strokeStyle = COL.gold; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.save(); rr(cx - w / 2 + 3, y - 17, w - 6, 32, 6); ctx.clip();
    this.notes.forEach((n, i) => {
      const dx = (this.at(i) - this.t) * 130, r = this.res[i];
      if (r === null) drawNote(cx + dx, y + 2, TYPE_COLORS[n.t], 1.5, n.gold);
      else { const k = clamp((this.t - this.at(i)) / 0.35, 0, 1); ctx.globalAlpha = 1 - k; drawNote(cx, y + 2 - k * 12, r ? TYPE_COLORS[n.t] : '#77738c', 1.5 + k, n.gold); ctx.globalAlpha = 1; }
    });
    ctx.restore();
    txt(this.hint || 'A quando la nota entra nel cerchio!', cx, y - 18, 6.2, COL.dim, 'center', 700);
  }
}
// anelli di luce che partono da chi canta
function cantoWaves(p, col) { for (let i = 0; i < 3; i++) B.rings.push({ x: p.x, y: p.y, t: -i * 0.18, col }); }
function drawCantoRings() {
  if (!B) return;
  for (const r of B.rings) {
    if (r.t < 0) continue; const k = r.t / 0.8; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(r.x, r.y, 8 + k * 70, 0, 7);
    ctx.lineWidth = 2.4 * (1 - k) + 0.4; ctx.strokeStyle = r.col; ctx.stroke(); ctx.globalAlpha = 1;
  }
  if (B.partner) { // la seconda voce del duetto appare accanto a chi è in campo
    const q = B.partner, ap = allyPos(), sc = monH(q.sp, true) / SPECIES[q.sp].h * 0.85;
    drawMon(ctx, q.sp, ap.x - 40 + (1 - q.a) * -20, ap.y - 6, sc, { mirror: true, seed: 9, mood: 'happy', alpha: q.a * 0.92 });
  }
}
function updateCanto(dt) {
  B.staffShake = Math.max(0, (B.staffShake || 0) - dt);
  for (let i = B.rings.length - 1; i >= 0; i--) { B.rings[i].t += dt; if (B.rings[i].t > 0.8) B.rings.splice(i, 1); }
}
async function sing() {
  const user = G.party[B.ai], foe = B.foeTeam[B.fi], notes = B.notes.slice(), kind = cantoKind(notes), K = CANTO_KIND[kind];
  const ap = allyPos(), fp = foePos(), fh = monH(foe.sp, false), ty = fp.y - fh * 0.45;
  B.notes = [];
  const other = kind === 'duetto' ? cantoPartner(notes) : null;
  B.mood.ally = 'happy';
  if (other) { B.partner = { sp: other.sp, a: 0 }; tween(B.partner, 'a', 1, 260); await bsay(`${nm(user)} e ${nm(other)} cantano insieme!`, { auto: 450 }); }
  else await bsay(`${nm(user)} intona ${kind === 'assolo' ? 'un Assolo' : 'un\'Armonia'}!`, { auto: 450 });
  let score = 4; // senza lotte d'azione il Canto riesce sempre bene
  if (G.opt.action) { const first = !G.flags.tutCantoA; G.flags.tutCantoA = true; score = await openUI(new CantoPrompt(notes, { hint: first ? 'Premi A quando ogni nota entra nel cerchio dorato!' : null })); }
  else notes.forEach((n, i) => setTimeout(() => Sound.sfx('note', CANTO_PITCH[n.t] || 69), i * 160));
  cantoWaves({ x: ap.x, y: ap.y - 26 }, K.col); Sound.sfx('chord', CANTO_PITCH[notes[0].t] || 69); await wait(380);
  if (score >= 6) { pop(fp.x, ty - 26, 'CANTO PERFETTO!', COL.gold, 10); Sound.sfx('perfect'); }
  else if (score >= 3) pop(fp.x, ty - 26, 'Bel Canto!', '#7affb0', 9);
  // l'elemento del Canto è quello, fra le tre note, che funziona meglio sul nemico
  const t = notes.map(n => n.t).sort((a, b) => typeMult(b, SPECIES[foe.sp].t) - typeMult(a, SPECIES[foe.sp].t))[0], eff = Math.max(1, typeMult(t, SPECIES[foe.sp].t)); // il Canto non si lascia fermare dalle resistenze
  const mul = (0.75 + score * 0.075) * (1 + notes.filter(n => n.gold).length * 0.05) * (foe.grey ? 1.25 : 1);
  const A = user.atk * stageMul(Math.max(0, B.st.ally.atk)), D = foe.def * stageMul(B.st.foe.def);
  const dmg = Math.max(1, Math.floor(Math.floor(((2 * user.lv / 5 + 2) * K.p * (1 + user.lv / 60) * A / D) / 50 + 2) * 1.2 * eff * mul));
  typeFx(t, fp.x, ty, true); B.flash.foe = 0.3; B.mood.foe = 'hurt'; Sound.sfx('super');
  foe.hp = Math.max(0, foe.hp - dmg); pop(fp.x, ty - 6, String(dmg), eff > 1 ? '#ffd166' : '#ffffff', 13);
  await hitStop(120, 4);
  const heal = async (m, k) => { if (!m || m.hp <= 0) return; m.hp = Math.min(m.maxhp, m.hp + Math.floor(m.maxhp * k)); };
  if (kind === 'armonia') { await heal(user, 0.3); if (user.status) delete user.status; B.st.ally.def = Math.min(6, B.st.ally.def + 1); }
  if (kind === 'duetto') { await heal(user, 0.15); await heal(other, 0.15); if (score >= 3 && !B.sungAmi) { B.sungAmi = true; for (const m of [user, other]) m.ami = Math.min(255, (m.ami || 0) + 2); } }
  await hpSettle(); B.mood.ally = null; B.mood.foe = null;
  if (B.partner) { await tween(B.partner, 'a', 0, 220); B.partner = null; }
  if (eff > 1) await bsay('È superefficace!');
  if (kind === 'armonia') await bsay(`${nm(user)} si sente in armonia: PS e Difesa salgono!`, { auto: 700 });
  if (B.wild && foe.hp > 0 && !foe.grey && !B.opts.noCatch) { B.charmed = true; await bsay(`${nm(foe)} ascolta incantato: ora è più facile stringere un legame.`, { auto: 900 }); }
}
