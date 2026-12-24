'use strict';
// =============================================================
//  LOTTA (a turni, con comandi a tempo)
// =============================================================
let B = null;
const bsay = (t, o = {}) => say([t], { auto: 550, ...o });
const ENTER_SEEN = new Set(); // la frase d'ingresso di una specie si sente una volta per sessione
const stageMul = s => s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
// scena laterale: le due creature una di fronte all'altra, a metà schermo
const foePos = () => ({ x: Math.round(W * 0.73), y: 122 });
const allyPos = () => ({ x: Math.round(W * 0.27), y: 122 });
function monH(sp, ally) { const D = SPECIES[sp]; const h = (D.boss || (!ally && (D.legend || (B && B.opts && B.opts.boss)))) ? (ally ? 70 : 86) : D.stage === 3 ? 66 : D.stage === 2 ? 58 : 44; return h; }
const foeName = m => B && B.wild ? `${nm(m)} selvatico` : `${nm(m)} avversario`;

async function battleTransition() {
  // un solo lampo morbido (niente doppio flash bianco), poi la tendina e un attimo di nero
  FX.flash = 0.7; tween(FX, 'flash', 0, 140, EASE.outQuad);
  await tween(FX, 'wipe', 1, 380, EASE.inCubic);
  await wait(100);
}
async function battle(opts) {
  if (!G.party.some(m => m.hp > 0)) return 'lose'; // nessuno in grado di lottare: niente lotta
  Sound.play(opts.boss ? 'boss' : 'battle'); Sound.sfx('encounter');
  await battleTransition();
  const foeTeam = opts.wild ? [opts.wild] : opts.trainer.team;
  B = {
    wild: !!opts.wild, tr: opts.trainer || null, foeTeam, fi: 0, ai: G.party.findIndex(m => m.hp > 0), opts,
    st: { ally: { atk: 0, def: 0 }, foe: { atk: 0, def: 0 } },
    foeX: 0, allyX: 0, foeVis: false, allyVis: false, foeScale: 1, allyScale: 1, foeDrop: 0, allyDrop: 0,
    flash: { ally: 0, foe: 0 }, mood: { ally: null, foe: null }, shake: 0, trX: 140, trVis: !!opts.trainer, plX: -110, plVis: true,
    ball: null, parts: [], pops: [], bolts: [], allyHp: 0, foeHp: 0, lunge: { ally: 0, foe: 0 }, wind: { ally: 0, foe: 0 }, prompt: null,
    participants: new Set(), result: null, runs: 0, purify: 0,
    notes: loadStaff(), rings: [], partner: null, charmed: false, staffShake: 0, // il Canto (vedi canto.js)
  };
  mode = 'battle'; tween(FX, 'wipe', 0, 320, EASE.outCubic);
  const foe0 = foeTeam[0];
  if (B.wild) {
    G.seen[foe0.sp] = true; B.foeVis = true; B.foeHp = foe0.hp; B.foeX = 160;
    tween(B, 'plX', 0, 500, EASE.outCubic); await tween(B, 'foeX', 0, 420, EASE.outCubic); B.wind.foe = 0.1; tween(B.wind, 'foe', 0, 160, EASE.outQuad);
    Sound.sfx('cry', DEX_ORDER.indexOf(foe0.sp));
    if (opts.boss) await bsay(`${nm(foe0)}, avvolto dalla Quiete, si erge davanti a te!`, { auto: 1100 });
    else if (foe0.grey) await bsay(`Un ${nm(foe0)} grigio e silenzioso ti sbarra la strada! La Quiete lo controlla.`, { auto: 1100 });
    else await bsay(`Un ${nm(foe0)} selvatico ti sfida!`);
  } else {
    tween(B, 'plX', 0, 500); await tween(B, 'trX', 0, 520);
    await bsay(`${B.tr.name} ti sfida!`);
    await tween(B, 'trX', 170, 320); B.trVis = false;
    await sendFoe(0);
  }
  await tween(B, 'plX', -130, 300); B.plVis = false;
  await sendAlly(B.ai);
  if (G.opt.action && !G.flags.tutAzione) {
    G.flags.tutAzione = true;
    await say(['Lotte d\'azione! Quando attacchi, premi A mentre il cerchio tocca l\'anello dorato: Colpo Perfetto!', 'Quando attacca il nemico, premi un tasto appena compare il "!" per parare il colpo.']);
  }
  let result = await battleLoop();
  // doppio KO vinto all'ultimo nemico: la vittoria resta, chi è caduto resiste con 1 PS
  if (result !== 'lose' && !G.party.some(m => m.hp > 0)) G.party[B.ai].hp = 1;
  await fadeTo(1, 280);
  mode = 'world'; const wasBoss = !!opts.boss; G.staff = result === 'lose' ? [] : B.notes.map(({ t, uid, gold }) => ({ t, uid, gold })); B = null; FX.wipe = 0;
  for (const m of G.party) { delete m.status; delete m.slp; }
  if (result === 'lose' && opts.noLose) {
    healAll(); Sound.play(musicFor()); await fadeTo(0, 280); save(true); return 'lose';
  }
  if (result === 'lose') {
    healAll(); const L = G.lastHeal; loadMap(L.map, L.x, L.y, 'down'); world.banner = { text: world.map.name, t: 2.6 };
    await fadeTo(0, 400);
    await say(['Corri via stringendo la tua squadra...', 'Al sicuro, le tue creature si riprendono completamente.']);
    save(true); return 'lose';
  }
  Sound.play(musicFor());
  await fadeTo(0, 280);
  if (!wasBoss) await checkEvolutions();
  save(true);
  return result;
}
async function sendFoe(i) {
  B.fi = i; const foe = B.foeTeam[i]; G.seen[foe.sp] = true;
  B.st.foe = { atk: 0, def: 0 }; B.foeHp = foe.hp; B.foeDrop = 0; B.foeX = 0; B.purify = 0;
  await bsay(`${B.tr.name} manda in campo ${nm(foe)}!`);
  const p = foePos(); B.foeScale = 0; B.foeVis = true; burst(p.x, p.y - 20, '#ffffff', 12);
  Sound.sfx('cry', DEX_ORDER.indexOf(foe.sp)); await tween(B, 'foeScale', 1, 260);
  if (foe.grey) await bsay(`${nm(foe)} è grigio e silenzioso: la Quiete lo controlla!`);
}
async function sendAlly(i) {
  B.ai = i; const m = G.party[i]; B.participants.add(m.uid);
  B.st.ally = { atk: 0, def: 0 }; B.allyHp = m.hp; B.allyDrop = 0;
  await bsay(`Vai, ${nm(m)}!`);
  // prima la creatura (con un piccolo rimbalzo), poi il riquadro dei PS che scivola dentro
  const p = allyPos(); B.allyScale = 0; B.hudA = -150; B.allyVis = true; burst(p.x, p.y - 20, '#ffffff', 24, 110); B.flash.ally = 0.25;
  Sound.sfx('cry', DEX_ORDER.indexOf(m.sp)); await tween(B, 'allyScale', 1, 320, EASE.outBack);
  B.wind.ally = 0.12; tween(B.wind, 'ally', 0, 180, EASE.outQuad); tween(B, 'hudA', 0, 280, EASE.outBack);
  if (SPECIES[m.sp].enter && !ENTER_SEEN.has(m.sp)) { ENTER_SEEN.add(m.sp); B.mood.ally = 'happy'; await bsay(fmtMon(SPECIES[m.sp].enter, m), { auto: 700 }); B.mood.ally = null; }
}
async function withdrawAlly() {
  await bsay(`${nm(G.party[B.ai])}, rientra!`);
  await tween(B, 'allyScale', 0, 200); B.allyVis = false;
}
function burst(x, y, col, n = 12, spd = 60, kind = 'dot') {
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = spd * (0.4 + Math.random() * 0.8); B.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5, max: 0.5, col, s: 1 + Math.random() * 1.5, kind, g: 0 }); }
}
function pop(x, y, text, col = '#ffffff', sz = 9) { B.pops.push({ x, y, text, col, sz, t: 0 }); }
function typeFx(type, x, y, big) {
  const n = big ? 26 : 16;
  const P = (o) => B.parts.push({ life: 0.6, max: 0.6, s: 1.5, g: 0, ...o });
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 70;
    switch (type) {
      case 'Tuono': P({ x, y, vx: Math.cos(a) * v * 1.4, vy: Math.sin(a) * v * 1.4, col: pick(['#fff6a0', '#ffd84a', '#ffffff']), kind: 'spark', life: 0.35, max: 0.35 }); break;
      case 'Fiamma': P({ x: x + (Math.random() - .5) * 26, y: y + Math.random() * 12, vx: (Math.random() - .5) * 30, vy: -40 - Math.random() * 60, col: pick(['#ffae2e', '#ff6a2e', '#fff07a']), kind: 'ember', s: 2 + Math.random() * 2 }); break;
      case 'Onda': P({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, g: 160, col: pick(['#8fd0ff', '#d0f0ff', '#5aa8ff']), kind: 'drop', s: 1.6 + Math.random() }); break;
      case 'Foglia': P({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col: pick(['#6fd06a', '#a6e65a', '#3f9a45']), kind: 'leaf', s: 2.4, rot: Math.random() * 6, life: 0.8, max: 0.8 }); break;
      case 'Roccia': P({ x: x + (Math.random() - .5) * 30, y: y - 30 - Math.random() * 20, vx: (Math.random() - .5) * 20, vy: 60 + Math.random() * 40, g: 300, col: pick(['#c9a06a', '#9a8a70', '#e0c090']), kind: 'rock', s: 2 + Math.random() * 2 }); break;
      case 'Vento': P({ x: x + Math.cos(a) * 14, y: y + Math.sin(a) * 10, vx: -Math.sin(a) * 90, vy: Math.cos(a) * 60, col: pick(['#d0fff4', '#8fe6dc', '#ffffff']), kind: 'wind', s: 3 }); break;
      case 'Ombra': P({ x: x + (Math.random() - .5) * 20, y: y + (Math.random() - .5) * 20, vx: (Math.random() - .5) * 30, vy: -10 - Math.random() * 30, col: pick(['#6a4ab8', '#3a2a6a', '#a88ae8']), kind: 'smoke', s: 4 + Math.random() * 4, life: 0.8, max: 0.8 }); break;
      default: P({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col: pick(['#ffffff', '#fff6d0']), kind: 'star', s: 2 });
    }
  }
  if (type === 'Tuono') B.bolts.push({ x, y, t: 0.25, seed: Math.random() * 100 });
}
async function hpSettle() { await until(() => !B || (B.allyHp === G.party[B.ai].hp && B.foeHp === B.foeTeam[B.fi].hp)); }

async function chooseAction() {
  const ally = G.party[B.ai];
  for (;;) {
    B.prompt = `Cosa farà ${nm(ally)}?`;
    const items = [{ label: 'Lotta', color: '#ff9a7a' }, { label: 'Squadra', color: '#7affb0' }, { label: 'Borsa', color: '#ffd166' }, { label: 'Fuga', color: '#8ac8ff', disabled: !B.wild || B.opts.noRun }];
    const ready = cantoFull(), asleep = ally.status === 'slp', kind = ready ? cantoKind(B.notes) : null;
    if (ready) items.push({ label: '♪ ' + CANTO_KIND[kind].n, color: CANTO_KIND[kind].col, disabled: asleep });
    if (ready) B.prompt = asleep ? `${nm(ally)} dorme: adesso non può cantare.` : CANTO_KIND[kind].d;
    const i = await openUI(new Menu(items, { x: () => W - 132, y: () => H - 44, w: 126, cols: 2, rowH: ready ? 15 : 18, cancel: false, sel: ready && !asleep ? 4 : B.lastMain || 0 }));
    B.prompt = null; B.lastMain = i > 3 ? 0 : i;
    if (i > 3) return { type: 'canto' };
    if (i === 0) {
      const foe = B.foeTeam[B.fi];
      const mi = await openUI(new Menu(ally.moves.map(id => {
        const mv = MOVES[id], ef = mv.p ? typeMult(mv.t, SPECIES[foe.sp].t) : 1;
        return { label: mv.n, sub: mv.p ? (ef > 1 ? 'Super!' : ef < 1 ? 'Debole' : `${mv.t} ${mv.p}`) : (mv.heal ? 'Cura' : 'Stato'), subCol: ef > 1 ? '#7affb0' : ef < 1 ? '#ff9a9a' : null, color: TYPE_COLORS[mv.t] };
      }), { x: () => 6, y: () => H - 44, w: W - 12, cols: 2, rowH: 18, sel: B.lastMove || 0 }));
      if (mi >= 0) { B.lastMove = mi; return { type: 'move', id: ally.moves[mi] }; }
    } else if (i === 1) {
      const idx = await openUI(new PartyScreen('battle'));
      if (idx < 0) continue;
      if (idx === B.ai) await bsay(`${nm(ally)} è già in campo!`);
      else if (G.party[idx].hp <= 0) await bsay(`${nm(G.party[idx])} non ha più energie per lottare!`);
      else return { type: 'switch', idx };
    } else if (i === 2) {
      const keys = Object.keys(ITEMS).filter(k => G.bag[k] > 0 && !ITEMS[k].key);
      if (!keys.length) { await bsay('La borsa è vuota!'); continue; }
      const ki = await openUI(new Menu(keys.map(k => ({ label: ITEMS[k].n, sub: '×' + G.bag[k] })), { title: 'Borsa', x: () => W / 2 - 90, y: () => 14, w: 180, footer: j => ITEMS[keys[j]].desc }));
      if (ki < 0) continue;
      const k = keys[ki];
      if (k === 'sfera') return { type: 'item', item: k };
      const t = await openUI(new PartyScreen('item'));
      if (t < 0) continue;
      const m = G.party[t];
      if (m.hp <= 0 || (m.hp >= m.maxhp && !(ITEMS[k].cure && m.status === ITEMS[k].cure))) { await bsay('Non avrebbe alcun effetto.'); continue; }
      return { type: 'item', item: k, target: t };
    } else return { type: 'run' };
  }
}
function pickFoeMove(foe, ally) {
  const heal = foe.moves.find(id => MOVES[id].heal);
  if (heal && foe.hp < foe.maxhp * 0.4 && Math.random() < 0.6) return heal;
  const scored = foe.moves.filter(id => !MOVES[id].heal).map(id => {
    const mv = MOVES[id];
    const s = mv.p ? mv.p * typeMult(mv.t, SPECIES[ally.sp].t) * (mv.t === SPECIES[foe.sp].t ? 1.5 : 1) * mv.a / 100 : mv.status ? (ally.status ? 0 : 40) : 24;
    return { id, s };
  });
  if (!scored.length) return foe.moves[0];
  if (Math.random() < 0.28) return pick(scored).id;
  return scored.sort((a, b) => b.s - a.s)[0].id;
}
async function battleLoop() {
  for (;;) {
    const act = await chooseAction();
    let allyMove = null;
    const foe = B.foeTeam[B.fi];
    if (act.type === 'run') {
      B.runs++;
      const ally = G.party[B.ai];
      if (ally.spd >= foe.spd || Math.random() < 0.4 + 0.25 * B.runs) { Sound.sfx('whoosh'); await bsay('Fuga riuscita!'); return 'run'; }
      await bsay('Non riesci a fuggire!');
    } else if (act.type === 'switch') {
      await withdrawAlly(); await sendAlly(act.idx);
    } else if (act.type === 'item') {
      if (act.item === 'sfera') {
        if (!B.wild) { await bsay('Non puoi catturare la creatura di un altro allenatore!'); continue; }
        if (B.opts.noCatch || foe.grey) { await bsay(foe.grey ? `La Quiete avvolge ${nm(foe)}: non sente il legame! Prima devi liberarlo lottando.` : 'Non è il momento!'); continue; }
        G.bag.sfera--;
        if (await throwBall()) return 'caught';
      } else {
        const it = ITEMS[act.item], m = G.party[act.target];
        G.bag[act.item]--; const before = m.hp; m.hp = Math.min(m.maxhp, m.hp + it.heal); if (it.ami) m.ami = Math.min(255, (m.ami || 0) + it.ami); Sound.sfx('heal');
        const cured = it.cure && m.status === it.cure; if (cured) delete m.status;
        await hpSettle(); await bsay(`${nm(m)} recupera ${m.hp - before} PS.${it.ami ? ' Che buono!' : ''}${cured ? ' Il veleno è sparito!' : ''}`);
      }
    } else if (act.type === 'canto') {
      await sing();
      if (foe.hp <= 0) { if (await handleFoeFaint() === 'end') return B.result; continue; }
      const r = await poisonTick('ally'); if (r === 'end') return B.result; if (r) continue;
    } else allyMove = act.id;

    const ally = G.party[B.ai];
    const foeMove = pickFoeMove(foe, ally);
    const pa = allyMove ? (MOVES[allyMove].pri || 0) : 0, pf = MOVES[foeMove].pri || 0;
    const allyFirst = pa !== pf ? pa > pf : (ally.spd * stageMul(0) > foe.spd || (ally.spd === foe.spd && Math.random() < .5));
    const order = !allyMove ? ['foe'] : allyFirst ? ['ally', 'foe'] : ['foe', 'ally'];
    for (const side of order) {
      const r = await doTurn(side, side === 'ally' ? allyMove : foeMove);
      if (r === 'end') return B.result;
      if (r) break;
    }
  }
}
async function doTurn(side, id) {
  const me = side === 'ally' ? G.party[B.ai] : B.foeTeam[B.fi], who = side === 'ally' ? nm(me) : foeName(me);
  if (me.status === 'slp') {
    if (--me.slp <= 0) { delete me.status; B.mood[side] = 'happy'; await bsay(`${who} si sveglia!`); B.mood[side] = null; }
    else { await bsay(`${who} dorme profondamente...`, { auto: 800 }); return null; }
  }
  if (!me.status || me.status !== 'slp') await useMove(side, id);
  return poisonTick(side);
}
// fine del turno di una creatura: il veleno, poi chi è caduto
async function poisonTick(side) {
  const me = side === 'ally' ? G.party[B.ai] : B.foeTeam[B.fi], who = side === 'ally' ? nm(me) : foeName(me);
  if (me.status === 'psn' && me.hp > 0) {
    const d = Math.max(1, Math.floor(me.maxhp / 8)); me.hp = Math.max(0, me.hp - d);
    B.flash[side] = 0.3; Sound.sfx('weak'); const p = side === 'ally' ? allyPos() : foePos();
    pop(p.x, p.y - 50, String(d), '#d58aff', 9); await hpSettle(); await bsay(`Il veleno logora ${who}!`, { auto: 700 });
  }
  const ally = G.party[B.ai], foe = B.foeTeam[B.fi];
  if (foe.hp <= 0) {
    // doppio KO (es. il veleno finisce chi ha appena vinto): prima il nemico, poi la tua creatura
    const r = await handleFoeFaint();
    if (r === 'end' || G.party[B.ai].hp > 0) return r;
    return handleAllyFaint();
  }
  if (ally.hp <= 0) return handleAllyFaint();
  return null;
}
// attacco in tre tempi: carica all'indietro, scatto in avanti (il colpo arriva al contatto), ritorno
async function lunge(side) {
  B.wind[side] = 0.08; tween(B.wind, side, 0, 160, EASE.outQuad);
  await tween(B.lunge, side, -0.25, 90, EASE.outQuad);
  Sound.sfx('whoosh');
  await tween(B.lunge, side, 1, 70, EASE.inCubic);
}
function lungeBack(side) { wait(40).then(() => { if (B) tween(B.lunge, side, 0, 200, EASE.inOutSine); }); }
// pausa d'impatto: tutto si ferma per un istante e lo schermo vibra
async function hitStop(ms, amp) { B.stop = ms / 1000; B.shake = 0.22; B.shakeA = amp; await wait(ms); }
async function useMove(side, id) {
  const isAlly = side === 'ally', tSide = isAlly ? 'foe' : 'ally';
  const user = isAlly ? G.party[B.ai] : B.foeTeam[B.fi];
  const tgt = isAlly ? B.foeTeam[B.fi] : G.party[B.ai];
  const mv = MOVES[id];
  const tp = isAlly ? foePos() : allyPos(), th = monH(tgt.sp, !isAlly);
  const tx = tp.x + (isAlly ? B.foeX : 0), ty = tp.y - th * 0.45;
  B.mood[side] = 'attack';
  await bsay(`${isAlly ? nm(user) : foeName(user)} usa ${mv.n}!`, { auto: 300 });
  if (mv.p > 0) {
    let mul = 1, ring = 'good', guarded = false;
    if (G.opt.action) {
      if (isAlly) {
        const first = !G.flags.tutRing; G.flags.tutRing = true;
        const r = await openUI(new TimingRing(tx, ty, { hint: first ? 'Premi A quando il cerchio tocca l\'anello!' : null, col: TYPE_COLORS[mv.t] }));
        ring = r;
        if (r === 'perfect') { mul = 1.4; Sound.sfx('perfect'); pop(tx, ty - 24, 'PERFETTO!', COL.gold, 10); user.ami = Math.min(255, (user.ami || 0) + 1); }
        else if (r === 'good') { mul = 1.15; Sound.sfx('good'); pop(tx, ty - 24, 'Bene!', '#7affb0', 8.5); }
        await lunge(side);
      } else {
        B.wind.foe = 1; tween(B.wind, 'foe', 0, 400);
        const ap = allyPos(), ah = monH(G.party[B.ai].sp, true);
        const r = await openUI(new GuardPrompt(ap.x, ap.y - ah - 12, { hint: !G.flags.tutGuard ? 'Premi un tasto appena vedi il "!" per parare!' : null }));
        G.flags.tutGuard = true;
        await lunge(side);
        guarded = r === 'guard';
        if (r === 'guard') { mul = 0.5; pop(ap.x, ap.y - ah - 20, 'PARATA!', '#7ff0ff', 10); burst(ap.x - 8, ap.y - ah * 0.5, '#bff8ff', 14, 70); }
        else if (r === 'early') pop(ap.x, ap.y - ah - 20, 'Troppo presto!', '#ff9a9a', 7.5);
      }
    } else { await lunge(side); mul = isAlly ? 1.1 : 0.85; }
    if (Math.random() * 100 >= mv.a) { lungeBack(side); B.mood[side] = null; Sound.sfx('whoosh'); pop(tx, ty - 10, 'Mancato', '#d0d0e0', 8); await bsay('Ma il colpo va a vuoto!'); return; }
    const stU = B.st[side], stT = B.st[tSide];
    const A = user.atk * stageMul(stU.atk), D = tgt.def * stageMul(stT.def);
    const eff = typeMult(mv.t, SPECIES[tgt.sp].t);
    const crit = Math.random() < 1 / 16;
    const stab = mv.t === SPECIES[user.sp].t ? 1.5 : 1;
    let dmg = Math.floor(((2 * user.lv / 5 + 2) * mv.p * A / D) / 50 + 2);
    dmg = Math.max(1, Math.floor(dmg * stab * eff * mul * (crit ? 1.5 : 1) * (0.85 + Math.random() * 0.15) * (isAlly ? 1 : diff().foeDmg)));
    Sound.sfx(eff > 1 || crit ? 'super' : eff < 1 ? 'weak' : 'hit');
    typeFx(mv.t, tx, ty, eff > 1 || mul > 1.3);
    B.flash[tSide] = 0.3; B.mood[tSide] = 'hurt';
    const big = eff > 1 || crit || mul > 1.3;
    let endure = false;
    if (!isAlly && tgt.hp - dmg <= 0 && tgt.hp > 1 && (tgt.ami || 0) >= 180 && Math.random() < 0.2) { endure = true; dmg = tgt.hp - 1; }
    tgt.hp = Math.max(0, tgt.hp - dmg);
    pop(tx + (Math.random() - 0.5) * 10, ty - 6, String(dmg), eff > 1 ? '#ffd166' : eff < 1 ? '#c8c8d8' : '#ffffff', eff > 1 ? 12 : 10);
    await hitStop(big ? 110 : 70, mul > 1.3 ? 4 : big ? 3 : 1.5);
    lungeBack(side);
    if (mv.drain && dmg > 0) { const h = Math.max(1, Math.floor(dmg * mv.drain)); user.hp = Math.min(user.maxhp, user.hp + h); }
    await hpSettle();
    B.mood[side] = null; setTimeout(() => { if (B) B.mood[tSide] = null; }, 250);
    if (!isAlly && user.grey && !guarded && tgt.hp > 0 && G.opt.action && stealNote()) await bsay('La Quiete inghiotte una nota!', { auto: 450 });
    if (crit) await bsay('Colpo critico!');
    if (eff > 1) await bsay('È superefficace!'); else if (eff < 1) await bsay('Non è molto efficace...');
    if (mv.drain) await bsay(`${isAlly ? nm(user) : foeName(user)} assorbe energia!`);
    if (mv.status && tgt.hp > 0 && Math.random() * 100 < (mv.chance || 0)) await inflict(tgt, tSide, mv.status);
    if (endure) { B.mood.ally = 'fierce'; await bsay(`${nm(tgt)} stringe i denti e resiste... per non deluderti!`, { auto: 1200 }); B.mood.ally = null; }
    if (isAlly && ring !== 'miss') await gainNote(mv.t, user, ring === 'perfect');
    return;
  }
  B.mood[side] = null;
  if (mv.heal) {
    if (user.hp >= user.maxhp) { await bsay('Ma non ha bisogno di cure!'); return; }
    const h = Math.floor(user.maxhp * mv.heal); user.hp = Math.min(user.maxhp, user.hp + h); Sound.sfx('heal');
    const up = isAlly ? allyPos() : foePos(); for (let i = 0; i < 14; i++) B.parts.push({ x: up.x + (Math.random() - 0.5) * 30, y: up.y - Math.random() * 30, vx: 0, vy: -30, life: 0.8, max: 0.8, col: '#a8ffc8', s: 2, kind: 'star', g: 0 });
    await hpSettle(); await bsay(`${isAlly ? nm(user) : foeName(user)} recupera energie!`); return;
  }
  if (mv.status) {
    if (Math.random() * 100 >= mv.a) { await bsay('Ma non ha effetto!'); return; }
    await inflict(tgt, tSide, mv.status); return;
  }
  const e = mv.eff;
  const sSide = e.target === 'self' ? side : tSide;
  const st = B.st[sSide], mon = sSide === 'ally' ? G.party[B.ai] : B.foeTeam[B.fi];
  const who = sSide === 'ally' ? nm(mon) : foeName(mon);
  const statName = e.stat === 'atk' ? "L'Attacco" : 'La Difesa';
  if ((e.d > 0 && st[e.stat] >= 6) || (e.d < 0 && st[e.stat] <= -6)) { await bsay(`${statName} di ${who} non può ${e.d > 0 ? 'salire' : 'scendere'} oltre!`); return; }
  st[e.stat] = clamp(st[e.stat] + e.d, -6, 6);
  Sound.sfx(e.d > 0 ? 'stat' : 'statdown');
  const p = sSide === 'foe' ? foePos() : allyPos();
  for (let i = 0; i < 12; i++) B.parts.push({ x: p.x - 18 + Math.random() * 36, y: p.y - (e.d > 0 ? 0 : 50), vx: 0, vy: e.d > 0 ? -50 : 50, life: 0.7, max: 0.7, col: e.d > 0 ? '#7ff0ff' : '#ff8a8a', s: 2, kind: 'arrow', up: e.d > 0, g: 0 });
  await bsay(`${statName} di ${who} ${e.d > 0 ? 'aumenta' : 'diminuisce'}!`);
}
async function inflict(m, side, st) {
  const who = side === 'ally' ? nm(m) : foeName(m);
  if (m.status) { await bsay(`${who} ${m.status === 'slp' ? 'sta già dormendo' : 'è già avvelenato'}!`); return; }
  if ((st === 'psn' && SPECIES[m.sp].t === 'Veleno') || SPECIES[m.sp].boss) { await bsay(`${who} non ne risente!`); return; }
  m.status = st; if (st === 'slp') m.slp = 1 + Math.floor(Math.random() * 3);
  const p = side === 'ally' ? allyPos() : foePos();
  for (let i = 0; i < 12; i++) B.parts.push({ x: p.x - 16 + Math.random() * 32, y: p.y - Math.random() * 40, vx: 0, vy: -24, life: 0.9, max: 0.9, col: st === 'psn' ? '#c77ae0' : '#bfd8ff', s: 2, kind: st === 'psn' ? 'dot' : 'star', g: 0 });
  Sound.sfx('statdown');
  await bsay(st === 'psn' ? `${who} è stato avvelenato!` : `${who} si è addormentato!`);
}
// posa da mostrare per una creatura in lotta
function battlePose(m, side) {
  if (!m) return null;
  if (m.hp <= 0) return 'fainted';
  const md = B.mood[side];
  if (md === 'attack' || md === 'fierce') return 'attack';
  if (m.status === 'slp') return 'sleep';
  if (m.status === 'psn') return 'poison';
  if (m.hp < m.maxhp * 0.25) return 'weak';
  return null;
}
async function purifyFoe(foe) {
  const p = foePos();
  await bsay(`${nm(foe)} vacilla... la Quiete si incrina!`, { auto: 900 });
  Sound.sfx('purify'); B.purify = 0; tween(B, 'purify', 1, 1400);
  for (let i = 0; i < 4; i++) { burst(p.x, p.y - 25, pick(['#fff3a0', '#7ff0ff', '#ffb3d1']), 10, 50, 'star'); await wait(300); }
  foe.grey = false; G.purified++; G.seen[foe.sp] = true;
  Sound.sfx('cry', DEX_ORDER.indexOf(foe.sp)); B.mood.foe = 'happy';
  await bsay(`La Quiete svanisce! ${nm(foe)} ritrova i suoi colori e il suo Canto.`, { auto: 1200 });
}
async function handleFoeFaint() {
  const foe = B.foeTeam[B.fi];
  const wasGrey = !!foe.grey;
  if (wasGrey) await purifyFoe(foe);
  else { Sound.sfx('faint'); await tween(B, 'foeDrop', 1, 420); B.foeVis = false; await bsay(`${foeName(foe)} è esausto!`, { auto: 450 }); }
  await distributeExp(foe, wasGrey ? 1.3 : 1);
  const next = B.foeTeam.findIndex((m, i) => i > B.fi && m.hp > 0);
  if (next >= 0) { if (wasGrey) { await tween(B, 'foeDrop', 1, 300); B.foeVis = false; } await sendFoe(next); return 'fainted'; }
  Sound.play(null); Sound.sfx('win');
  if (B.tr) {
    if (wasGrey) { await tween(B, 'foeDrop', 1, 300); B.foeVis = false; }
    B.trVis = true; B.trX = 150; tween(B, 'trX', 0, 350);
    if (heroHas('win')) { B.allyVis = false; B.winVis = true; B.winX = -140; await tween(B, 'winX', 0, 350); } else await wait(350);
    await bsay(`Hai sconfitto ${B.tr.name}!`);
    for (const l of B.tr.lose) await say([l], { who: B.tr.name, face: { look: B.tr.look } });
    G.money += B.tr.money;
    await bsay(`Ricevi ${B.tr.money} ✦ come premio.`);
  } else if (wasGrey && !B.opts.noJoin && G.party.length + G.box.length < 60) {
    B.mood.foe = 'happy'; Sound.sfx('heart');
    await say([`${nm(foe)} ti guarda con occhi pieni di gratitudine...`]);
    if (await ask(`Vuoi che ${nm(foe)} venga con te?`)) {
      foe.hp = Math.max(1, Math.floor(foe.maxhp / 2)); foe.ami = 120; delete foe.status; delete foe.slp;
      const isNew = !G.caught[foe.sp]; G.caught[foe.sp] = true;
      if (G.party.length < 6) G.party.push(foe); else G.box.push(foe);
      Sound.sfx('catch'); await say([`${nm(foe)} si unisce a te!${G.party.includes(foe) ? '' : ' (inviato al Deposito)'}`]);
      if (isNew) await say([`I dati di ${nm(foe)} sono stati aggiunti all'Archivio.`]);
    } else await say([`${nm(foe)} saltella via felice, verso casa.`]);
  }
  B.result = 'win'; return 'end';
}
async function handleAllyFaint() {
  const m = G.party[B.ai];
  Sound.sfx('faint'); await tween(B, 'allyDrop', 1, 420); B.allyVis = false;
  m.ami = Math.max(0, (m.ami || 0) - 2);
  await bsay(`${nm(m)} è esausto!`);
  if (!G.party.some(x => x.hp > 0)) { await bsay('Non hai più creature in grado di lottare!'); B.result = 'lose'; return 'end'; }
  const idx = await openUI(new PartyScreen('forced'));
  if (G.party[idx].hp <= 0) await sendAlly(G.party.findIndex(x => x.hp > 0)); else await sendAlly(idx);
  return 'fainted';
}
async function distributeExp(foe, bonus = 1) {
  if (B.opts.noExp) return; // rivincite con i leggendari: niente esperienza ripetibile
  const amt = Math.max(1, Math.floor(SPECIES[foe.sp].xp * foe.lv / 6 * (B.tr ? 1.5 : 1) * bonus * diff().exp));
  const alive = G.party.filter(m => m.hp > 0);
  const part = alive.filter(m => B.participants.has(m.uid)), rest = alive.filter(m => !B.participants.has(m.uid));
  for (const m of part) { await bsay(`${nm(m)} guadagna ${amt} Punti Esp.!`); m.ami = Math.min(255, (m.ami || 0) + 2); await addExp(m, amt); }
  if (rest.length) {
    await bsay(`Il resto della squadra riceve ${Math.floor(amt / 2)} Esp.`, { auto: 400 });
    for (const m of rest) await addExp(m, Math.floor(amt / 2));
  }
}
async function addExp(m, gain) {
  m.exp += gain;
  while (m.lv < 50 && m.exp >= expFor(m.lv + 1)) {
    const oldMax = m.maxhp; m.lv++; calcStats(m); m.hp = Math.min(m.maxhp, m.hp + (m.maxhp - oldMax));
    if (B && G.party[B.ai] === m) { B.allyHp = m.hp; B.mood.ally = 'happy'; }
    Sound.sfx('level'); await bsay(`${nm(m)} sale al livello ${m.lv}!`);
    if (B) B.mood.ally = null;
    for (const [l, id] of SPECIES[m.sp].learn) if (l === m.lv) await learnMove(m, id);
  }
}
async function learnMove(m, id) {
  if (m.moves.includes(id)) return;
  const mv = MOVES[id];
  if (m.moves.length < 4) { m.moves.push(id); Sound.sfx('item'); await say([`${nm(m)} impara ${mv.n}!`]); return; }
  await say([`${nm(m)} vuole imparare ${mv.n}, ma conosce già quattro mosse.`]);
  const items = m.moves.map(k => ({ label: MOVES[k].n, sub: MOVES[k].t, color: TYPE_COLORS[MOVES[k].t] })).concat([{ label: `Non imparare ${mv.n}` }]);
  const i = await openUI(new Menu(items, { title: 'Quale mossa dimenticare?', x: () => W / 2 - 80, y: () => 20, w: 160 }));
  if (i < 0 || i === 4) { await say([`${nm(m)} non ha imparato ${mv.n}.`]); return; }
  const old = MOVES[m.moves[i]].n; m.moves[i] = id;
  Sound.sfx('item'); await say([`1, 2 e... puf! ${nm(m)} dimentica ${old} e impara ${mv.n}!`]);
}
async function throwBall() {
  const foe = B.foeTeam[B.fi], p = foePos(), fh = monH(foe.sp, false);
  await bsay(`${G.name} prepara una Sfera Legame...`, { auto: 500 });
  let bonus = 1;
  if (G.opt.action) {
    const first = !G.flags.tutBall; G.flags.tutBall = true;
    const r = await openUI(new TimingRing(p.x, p.y - fh * 0.45, { hint: first ? 'Lancia quando il cerchio tocca l\'anello!' : null, col: '#7ff0ff', dur: 0.85 }));
    if (r === 'perfect') { bonus = 1.7; Sound.sfx('perfect'); pop(p.x, p.y - fh - 6, 'LANCIO PERFETTO!', COL.gold, 9); }
    else if (r === 'good') { bonus = 1.3; Sound.sfx('good'); pop(p.x, p.y - fh - 6, 'Bel lancio!', '#7affb0', 8); }
  }
  Sound.sfx('throw');
  B.ball = { t: 0, phase: 'fly', wob: 0 }; await tween(B.ball, 't', 1, 450);
  B.ball.phase = 'sit'; Sound.sfx('door'); burst(p.x, p.y - 22, '#ffffff', 12);
  await tween(B, 'foeScale', 0, 240); B.foeVis = false;
  const sp = SPECIES[foe.sp];
  const pr = Math.min(1, ((3 * foe.maxhp - 2 * foe.hp) * sp.rate / (3 * foe.maxhp)) / 255 * 1.3 * bonus * (B.charmed ? 1.5 : 1));
  const success = Math.random() < pr;
  const shakes = success ? 3 : pr > 0.55 ? 2 : pr > 0.25 ? rnd(1, 2) : rnd(0, 1);
  for (let i = 0; i < shakes; i++) {
    await wait(220); Sound.sfx('shake');
    await tween(B.ball, 'wob', 1, 90); await tween(B.ball, 'wob', -1, 120); await tween(B.ball, 'wob', 0, 90);
  }
  await wait(180);
  if (success) {
    Sound.play(null); Sound.sfx('catch'); B.ball.star = true;
    for (let i = 0; i < 3; i++) burst(p.x, p.y - 10, '#ffd166', 10, 40, 'star');
    await bsay(`Legame stretto! ${nm(foe)} è con te!`);
    const isNew = !G.caught[foe.sp]; G.caught[foe.sp] = true; G.seen[foe.sp] = true;
    if (isNew) await bsay(`I dati di ${nm(foe)} sono stati aggiunti all'Archivio.`);
    await distributeExp(foe);
    foe.ami = 70; delete foe.status; delete foe.slp;
    if (await ask(`Vuoi dare un soprannome a ${nm(foe)}?`, 'Sì', 'No', 1)) { const r = safePrompt('Soprannome', nm(foe)); const n = (r || '').trim().slice(0, 12); if (n) foe.nick = n; }
    if (G.party.length < 6) { G.party.push(foe); await bsay(`${nm(foe)} si unisce alla tua squadra!`); }
    else { G.box.push(foe); await bsay(`La squadra è piena: ${nm(foe)} è stato inviato al Deposito.`); }
    B.result = 'caught'; return true;
  }
  B.ball = null; B.foeVis = true; Sound.sfx('door'); burst(p.x, p.y - 22, '#ffffff', 12);
  await tween(B, 'foeScale', 1, 200);
  await bsay(pick(['Oh no! Si è liberato!', 'Ci eri quasi!', 'Accidenti! Quasi preso!']));
  return false;
}
function updateBattle(dt) {
  if (!B) return;
  B.shake = Math.max(0, B.shake - dt); B.shakeT = (B.shakeT || 0) + dt;
  if (B.stop > 0) { B.stop -= dt; return; } // pausa d'impatto
  updateCanto(dt);
  B.flash.foe = Math.max(0, B.flash.foe - dt); B.flash.ally = Math.max(0, B.flash.ally - dt);
  // la barra scende veloce e poi rallenta (si legge bene sia un graffio sia un colpo pesante)
  const approach = (cur, target, max) => { const d = target - cur, sp = Math.max(Math.abs(d) * Math.min(1, dt * 6), max * 0.12 * dt); return Math.abs(d) <= sp ? target : cur + Math.sign(d) * sp; };
  const a = G.party[B.ai], f = B.foeTeam[B.fi];
  if (a) B.allyHp = approach(B.allyHp, a.hp, a.maxhp);
  if (f) B.foeHp = approach(B.foeHp, f.hp, f.maxhp);
  for (let i = B.parts.length - 1; i >= 0; i--) { const q = B.parts[i]; q.life -= dt; if (q.life <= 0) { B.parts.splice(i, 1); continue; } q.vy += (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (!q.g) { q.vx *= 0.95; q.vy *= 0.95; } if (q.rot !== undefined) q.rot += dt * 8; }
  for (let i = B.pops.length - 1; i >= 0; i--) { const q = B.pops[i]; q.t += dt; if (q.t > 0.85) B.pops.splice(i, 1); }
  for (let i = B.bolts.length - 1; i >= 0; i--) { B.bolts[i].t -= dt; if (B.bolts[i].t <= 0) B.bolts.splice(i, 1); }
}
function drawBattleBg() {
  const night = isNight() && !world.map.interior, bg = world.map.bg, t = world.t;
  const hz = 70;
  const TH = BG_THEMES[bg];
  if (TH) return drawThemeBg(TH, night, hz);
  const sky = night ? ['#141a44', '#3a4890'] : bg === 'forest' ? ['#6fb88a', '#cdeed0'] : bg === 'tower' ? ['#2a2640', '#4a4468'] : bg === 'top' ? ['#0e1030', '#2a2a68'] : bg === 'beach' ? ['#7fc4ff', '#e2f6ff'] : ['#8fd0ff', '#e6f7ff'];
  const g = bx.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]);
  bx.fillStyle = g; bx.fillRect(0, 0, W, hz);
  if (night || bg === 'top') for (let i = 0; i < 34; i++) { bx.fillStyle = (Math.floor(t * 2 + i) % 5) ? '#ffffff' : '#9aa8ff'; bx.fillRect((i * 53) % W, (i * 29) % (hz - 10), 1, 1); }
  if (bg === 'beach') {
    bx.fillStyle = night ? '#24306a' : '#4a9ae8'; bx.fillRect(0, hz - 16, W, 16);
    bx.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 12; i++) bx.fillRect(((i * 47 + t * 8) % (W + 20)) - 10, hz - 13 + (i % 4) * 3, 8, 1);
    bx.fillStyle = night ? '#4a4a6a' : '#f1dfa6'; bx.fillRect(0, hz, W, H - hz);
    bx.fillStyle = 'rgba(0,0,0,0.05)'; for (let y = hz + 6; y < H; y += 9) bx.fillRect(0, y, W, 1);
  } else if (bg === 'tower' || bg === 'top') {
    if (bg === 'tower') { bx.fillStyle = '#3e3a5c'; bx.fillRect(0, 0, W, hz); bx.fillStyle = '#2e2a48'; for (let y = 6; y < hz; y += 10) { bx.fillRect(0, y, W, 1); for (let x = (y / 10 % 2) * 12; x < W; x += 24) bx.fillRect(x, y - 9, 1, 9); } }
    else { bx.fillStyle = G.flags.faro1 ? 'rgba(255,243,160,0.25)' : 'rgba(120,110,150,0.15)'; bx.beginPath(); bx.arc(W / 2, 10, 60, 0, Math.PI * 2); bx.fill(); }
    bx.fillStyle = '#6e6e8a'; bx.fillRect(0, hz, W, H - hz);
    bx.fillStyle = '#5e5e78'; for (let y = hz; y < H; y += 12) for (let x = ((y - hz) / 12 % 2) * 16; x < W; x += 32) bx.fillRect(x, y, 16, 11);
  } else {
    bx.fillStyle = night ? '#2a3a40' : bg === 'forest' ? '#2f7d3a' : '#8fc88a';
    for (let x = 0; x < W; x += 2) { const h = (bg === 'forest' ? 22 : 8) + Math.sin(x * 0.05) * 5 + Math.sin(x * 0.17) * 3; bx.fillRect(x, hz - h, 2, h); }
    if (bg === 'field') { bx.fillStyle = night ? '#1e2a30' : '#7a6a5a'; bx.fillRect(W * 0.12, hz - 26, 6, 26); bx.save(); bx.translate(W * 0.12 + 3, hz - 26); bx.rotate(t * 0.6); bx.fillStyle = night ? '#2a3a40' : '#efe3c8'; for (let i = 0; i < 4; i++) { bx.rotate(Math.PI / 2); bx.fillRect(-1, 0, 2, 14); } bx.restore(); }
    bx.fillStyle = night ? '#3c5546' : bg === 'forest' ? '#5fa852' : '#9ad877'; bx.fillRect(0, hz, W, H - hz);
    bx.fillStyle = 'rgba(255,255,255,0.07)'; for (let y = hz + 8; y < H; y += 12) bx.fillRect(0, y, W, 1);
  }
  const fp = foePos(), ap = allyPos();
  const plat = bg === 'beach' ? (night ? '#3a3a58' : '#e0c888') : bg === 'tower' || bg === 'top' ? '#56566e' : (night ? '#2f4a3c' : '#5fae4c');
  const ell = (x, y, rx, ry, c) => { bx.fillStyle = c; bx.beginPath(); bx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); bx.fill(); };
  ell(fp.x, fp.y + 1, 48, 10, 'rgba(0,0,0,0.15)'); ell(fp.x, fp.y, 46, 9, plat);
  ell(ap.x, ap.y + 1, 48, 10, 'rgba(0,0,0,0.15)'); ell(ap.x, ap.y, 46, 9, plat);
  const ql = quietLevel();
  if (ql > 0) { bx.save(); bx.globalCompositeOperation = 'saturation'; bx.globalAlpha = ql * 0.5; bx.fillStyle = '#808080'; bx.fillRect(0, 0, W, H); bx.restore(); }
}
function drawBattle() {
  drawBattleBg();
  // vibrazione smorzata (sinusoide che si spegne), non rumore casuale
  let sx = 0, sy = 0; if (B.shake > 0) { const k = 0.22 - B.shake, A = (B.shakeA || 2.5) * Math.exp(-k / 0.08); sx = Math.round(A * Math.sin(k * Math.PI * 2 * 28)); sy = Math.round(A * 0.5 * Math.cos(k * Math.PI * 2 * 22)); }
  ctx.save(); ctx.translate(sx, sy);
  ctx.imageSmoothingEnabled = false; ctx.drawImage(buf, 0, 0, W, H);
  const fp = foePos(), ap = allyPos();
  if (B.trVis) drawTrainerArt(ctx, B.tr.look, B.tr.name, fp.x + B.trX, fp.y + 6, 92);
  // scena laterale: il/la protagonista sta sulla propria pedana, di fronte all'allenatore avversario
  if (B.plVis && !drawHero(ctx, heroHas('side') ? 'side' : 'front', ap.x + B.plX, ap.y + 6, 92)) { ctx.imageSmoothingEnabled = false; ctx.drawImage(world.player.spr.right[0], ap.x - 30 + B.plX, ap.y - 54, 60, 60); }
  if (B.winVis) drawHero(ctx, 'win', ap.x + B.winX, ap.y + 8 - Math.abs(Math.sin(world.t * 5)) * 4, 96);
  const foe = B.foeTeam[B.fi], ally = G.party[B.ai];
  if (B.foeVis && foe && B.foeScale > 0.02) {
    const sc = monH(foe.sp, false) / SPECIES[foe.sp].h * B.foeScale, x = fp.x + B.foeX - B.lunge.foe * 22, y = fp.y + B.foeDrop * 40;
    const flashOn = B.flash.foe > 0 && Math.floor(B.flash.foe * 16) % 2 === 0;
    const o = { seed: 2, mood: B.mood.foe, pose: battlePose(foe, 'foe'), alpha: 1 - B.foeDrop, flash: flashOn ? 0.8 : 0, squash: B.wind.foe * 0.08 };
    if (foe.grey || B.purify > 0 && B.purify < 1) {
      drawMon(ctx, foe.sp, x, y, sc, { ...o, grey: true, alpha: (1 - B.purify) * o.alpha });
      if (B.purify > 0) drawMon(ctx, foe.sp, x, y, sc, { ...o, alpha: B.purify * o.alpha, shadow: false });
    } else drawMon(ctx, foe.sp, x, y, sc, o);
  }
  if (B.allyVis && ally && B.allyScale > 0.02) {
    const sc = monH(ally.sp, true) / SPECIES[ally.sp].h * B.allyScale, x = ap.x + B.lunge.ally * 26, y = ap.y + B.allyDrop * 40;
    const flashOn = B.flash.ally > 0 && Math.floor(B.flash.ally * 16) % 2 === 0;
    drawMon(ctx, ally.sp, x, y, sc, { mirror: true, seed: 5, mood: B.mood.ally === 'fierce' ? 'attack' : B.mood.ally, pose: battlePose(ally, 'ally'), alpha: 1 - B.allyDrop, flash: flashOn ? 0.8 : 0 });
  }
  if (B.ball) {
    let x, y;
    if (B.ball.phase === 'fly') { const t = B.ball.t; x = ap.x + (fp.x - ap.x) * t; y = ap.y - 40 + (fp.y - 20 - (ap.y - 40)) * t - Math.sin(t * Math.PI) * 50; }
    else { x = fp.x + B.ball.wob * 3; y = fp.y - 8; }
    ctx.save(); ctx.translate(x, y); ctx.rotate(B.ball.phase === 'fly' ? B.ball.t * 12 : B.ball.wob * 0.4); ctx.drawImage(ORB, -8, -8, 16, 16); ctx.restore();
  }
  for (const b of B.bolts) {
    const r = rng(Math.floor(b.seed)); ctx.beginPath(); let x = b.x + (r() - 0.5) * 20, y = 0; ctx.moveTo(x, y);
    while (y < b.y) { y += 8 + r() * 8; x += (r() - 0.5) * 14; ctx.lineTo(x, Math.min(y, b.y)); }
    ctx.lineWidth = 3.4; ctx.strokeStyle = 'rgba(255,230,90,0.6)'; ctx.stroke(); ctx.lineWidth = 1.4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  }
  for (const q of B.parts) {
    const a = Math.min(1, q.life / q.max * 2); ctx.globalAlpha = a; ctx.fillStyle = q.col;
    switch (q.kind) {
      case 'spark': ctx.fillRect(q.x - q.s, q.y - 0.4, q.s * 2, 0.8); ctx.fillRect(q.x - 0.4, q.y - q.s, 0.8, q.s * 2); break;
      case 'leaf': ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.beginPath(); ctx.ellipse(0, 0, q.s, q.s * 0.45, 0, 0, 7); ctx.fill(); ctx.restore(); break;
      case 'smoke': ctx.globalAlpha = a * 0.5; ctx.beginPath(); ctx.arc(q.x, q.y, q.s * (1.6 - q.life / q.max), 0, 7); ctx.fill(); break;
      case 'wind': ctx.strokeStyle = q.col; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * 0.06, q.y - q.vy * 0.06); ctx.stroke(); break;
      case 'star': { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.life * 6); ctx.beginPath(); for (let i = 0; i < 5; i++) { const an = i * 1.2566 - 1.57; ctx.lineTo(Math.cos(an) * q.s * 1.4, Math.sin(an) * q.s * 1.4); ctx.lineTo(Math.cos(an + 0.628) * q.s * 0.55, Math.sin(an + 0.628) * q.s * 0.55); } ctx.fill(); ctx.restore(); break; }
      case 'arrow': ctx.beginPath(); ctx.moveTo(q.x, q.y + (q.up ? -3 : 3)); ctx.lineTo(q.x - 2.5, q.y); ctx.lineTo(q.x + 2.5, q.y); ctx.fill(); break;
      default: ctx.beginPath(); ctx.arc(q.x, q.y, q.s, 0, 7); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  for (const q of B.pops) {
    const k = q.t / 0.85, s = q.t < 0.12 ? 0.6 + q.t / 0.12 * 0.6 : 1.2 - Math.min(0.2, (q.t - 0.12));
    ctx.globalAlpha = 1 - Math.max(0, (k - 0.45) / 0.55);
    txtO(q.text, q.x, q.y - q.t * 14, q.sz * s, q.col, 'center', 900, COL.ink, 2.6);
    ctx.globalAlpha = 1;
  }
  drawCantoRings();
  drawBattleHud(); drawStaff();
}
function statusChip(st, x, y) {
  rr(x, y - 0.6, 22, 8.2, 3); ctx.fillStyle = st === 'psn' ? '#8a3ab0' : '#5a6ab0'; ctx.fill();
  txt(st === 'psn' ? 'VEL' : 'SON', x + 11, y + 5.6, 5.8, '#ffffff', 'center', 900);
}
function drawBattleHud() {
  const foe = B.foeTeam[B.fi], ally = G.party[B.ai];
  const pw = Math.min(128, Math.floor((W - 22 - SL - SR) / 2)); // due riquadri affiancati in alto, mai sovrapposti
  if (foe && (B.foeVis || B.foeScale > 0.05) && !B.trVis) {
    const fx = W - 8 - SR - pw, bw = Math.min(64, pw - 58);
    panel(fx, 6, pw, 31, COL.panel, 7);
    txt(nm(foe), fx + 7, 17, 8, COL.text, 'left', 800); txt('Lv ' + foe.lv, fx + pw - 6, 17, 7, COL.gold, 'right', 800);
    if (foe.grey) { rr(fx + 7, 22.4, 32, 8.8, 3); ctx.fillStyle = '#5a5070'; ctx.fill(); txt('QUIETE', fx + 23, 29, 5.8, '#e0d8f0', 'center', 900); }
    else { const cw = chip(SPECIES[foe.sp].t, fx + 7, 29.5); if (B.wild && G.caught[foe.sp]) txt('◉', fx + 9 + cw, 29.8, 6.5, COL.accent); }
    hpBar(fx + pw - 6 - bw, 25, bw, 5, B.foeHp / foe.maxhp);
    if (foe.status) { font(8, 800); statusChip(foe.status, fx + 11 + ctx.measureText(nm(foe)).width, 11); }
  }
  if (ally && B.allyVis) {
    const x = 8 + SL + (B.hudA || 0), y = 6, ew = Math.min(70, pw - 56);
    panel(x, y, pw, 36, COL.panel, 7);
    txt(nm(ally), x + 7, y + 11, 8, COL.text, 'left', 800); txt('Lv ' + ally.lv, x + pw - 7, y + 11, 7, COL.gold, 'right', 800);
    txt('PS', x + 7, y + 21.8, 6, COL.dim, 'left', 800); hpBar(x + 19, y + 17, pw - 26, 5, B.allyHp / ally.maxhp);
    txt(`${Math.ceil(B.allyHp)}/${ally.maxhp}`, x + pw - 7, y + 31, 6.5, COL.dim, 'right');
    if (ally.status) { font(8, 800); statusChip(ally.status, x + 11 + ctx.measureText(nm(ally)).width, y + 5); }
    const e0 = expFor(ally.lv), e1 = expFor(ally.lv + 1);
    rr(x + 7, y + 28, ew, 3, 1.2); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fill();
    const ef = ew * clamp((ally.exp - e0) / (e1 - e0), 0, 1); if (ef >= 1.5) { rr(x + 7, y + 28, ef, 3, 1.2); ctx.fillStyle = COL.exp; ctx.fill(); }
  }
  if (B.prompt) { panel(6, H - 44, W - 144, 38, COL.panel, 7); wrap(B.prompt, W - 160, 8).forEach((l, i) => txt(l, 14, H - 29 + i * 11, 8)); }
}

// =============================================================
//  EVOLUZIONE
// =============================================================
let EVO = null;
async function checkEvolutions() {
  for (const m of G.party) { const sp = SPECIES[m.sp]; // senza illustrazione della forma evoluta l'evoluzione aspetta (arriverà con il disegno)
    if (sp.evo && m.lv >= sp.evo[0] && m.hp > 0 && hasArt(sp.evo[1])
      && (sp.evo[1] !== 'leviabrand' || G.flags.coralla9win)) await evolveScene(m, sp.evo[1]); } // il campione di Coralla solo dopo averla battuta
}
async function evolveScene(m, to, o = {}) {
  const prevMode = mode; Sound.play(null);
  EVO = { show: m.sp, white: 0, flash: 0, rings: 0, done: false }; mode = 'evo';
  EVO.pulse = 1;
  await say([o.intro || `Cosa? ${nm(m)} sta cambiando!`]);
  tween(EVO, 'white', 1, 800); await wait(800);
  // alternanza che accelera (curva cubica), poi sagoma bianca trattenuta e lampo
  for (let i = 0; i < 10 && !input.down.b; i++) { EVO.show = i % 2 ? to : m.sp; Sound.sfx('blip'); const k = i / 9; await wait(340 - 280 * k * k * k); }
  EVO.show = to; await wait(250);
  await tween(EVO, 'flash', 1, 80, EASE.linear); tween(EVO, 'flash', 0, 700, EASE.outQuad); EVO.white = 0; EVO.done = true; Sound.sfx('purify');
  const oldName = nm(m), oldMax = m.maxhp, hadNick = !!m.nick;
  m.sp = to; calcStats(m); m.hp = Math.min(m.maxhp, m.hp + (m.maxhp - oldMax)); G.seen[to] = G.caught[to] = true;
  await wait(500); Sound.sfx('level');
  await say([`${oldName} si è evoluto in ${SPECIES[to].n}!`, hadNick ? '' : fmtMon(SPECIES[to].enter, m)].filter(Boolean));
  for (const [l, id] of SPECIES[to].learn) if (l === m.lv) await learnMove(m, id);
  if (o.learn) await learnMove(m, o.learn);
  mode = prevMode; EVO = null; Sound.play(musicFor());
}
function drawEvo() {
  const t = world.t;
  const g = ctx.createRadialGradient(W / 2, 90, 10, W / 2, 90, W * 0.6); g.addColorStop(0, EVO.done ? '#6a5fd0' : '#4a3fa0'); g.addColorStop(1, '#0e0a22');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2 + t * (EVO.done ? 0.3 : 1.2); const r = 70 + Math.sin(t * 3 + i) * 12; ctx.fillStyle = i % 2 ? '#ffd166' : '#7ff0ff'; ctx.globalAlpha = 0.8; ctx.fillRect(W / 2 + Math.cos(a) * r, 100 + Math.sin(a) * r * 0.5, 1.5, 1.5); }
  ctx.globalAlpha = 1;
  const D = SPECIES[EVO.show];
  { const gl = ctx.createRadialGradient(W / 2, 92, 4, W / 2, 92, 70), ga = EVO.done ? 0.2 : 0.35 + 0.25 * Math.sin(world.t * 5);
    gl.addColorStop(0, `rgba(255,240,170,${ga})`); gl.addColorStop(1, 'rgba(255,240,170,0)'); ctx.fillStyle = gl; ctx.fillRect(W / 2 - 70, 22, 140, 140); }
  drawMon(ctx, EVO.show, W / 2, 122, 96 / D.h * [0.8, 0.92, 1.02][D.stage - 1] /* ogni stadio un po' più grande */, { tint: EVO.white > 0 ? ['#ffffff', EVO.white] : null, mood: EVO.done ? 'happy' : null, seed: 1 });
  if (EVO.flash > 0) { ctx.globalAlpha = EVO.flash; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
}

// --- sfondi delle nuove zone ---
const BG_THEMES = {
  marsh: { sky: ['#5a7a6a', '#b8d0b0'], hill: '#3e5a3a', hillH: 16, ground: '#5f8a4a', plat: '#4a7038', fog: 'rgba(200,230,200,0.12)' },
  snow: { sky: ['#9ac8f0', '#eef6ff'], hill: '#c8dcf0', hillH: 26, ground: '#eef6ff', plat: '#c8dcec', flakes: true },
  desert: { sky: ['#ff9a5a', '#ffe0a0'], hill: '#c8703a', hillH: 22, ground: '#ecc884', plat: '#d8a868', sun: true },
  cave: { sky: ['#1a1614', '#3a322c'], hill: '#2a2420', hillH: 30, ground: '#5a5048', plat: '#4a4038', glow: '#4ad0a0', inside: true },
  abyss: { sky: ['#060a24', '#1a2a5a'], hill: '#1a2040', hillH: 24, ground: '#2a3a6a', plat: '#22305a', glow: '#7a9aff', bubbles: true, inside: true },
  tsea: { sky: ['#203848', '#4a7088'], hill: '#2e4a5c', hillH: 70, ground: '#6a8a9a', plat: '#56748a', bricks: true, inside: true },
  tice: { sky: ['#46627e', '#9ac0e0'], hill: '#5a7a9a', hillH: 70, ground: '#c8dcec', plat: '#a8c0d8', bricks: true, inside: true },
  tsun: { sky: ['#804a2a', '#e09060'], hill: '#a0603a', hillH: 70, ground: '#e0b880', plat: '#c89a60', bricks: true, inside: true },
  lab: { sky: ['#3a7070', '#7ac0b8'], hill: '#4a8a8a', hillH: 70, ground: '#d8c8a8', plat: '#bca888', bricks: true, inside: true },
};
function drawThemeBg(T, night, hz) {
  const t = world.t, dark = night && !T.inside;
  const g = bx.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, dark ? '#141a44' : T.sky[0]); g.addColorStop(1, dark ? '#3a4890' : T.sky[1]);
  bx.fillStyle = g; bx.fillRect(0, 0, W, hz);
  if (dark || T.glow) for (let i = 0; i < 30; i++) { bx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i)); bx.fillStyle = T.glow || '#ffffff'; bx.fillRect((i * 53) % W, (i * 29) % (hz - 6), 1, 1); }
  bx.globalAlpha = 1;
  if (T.sun && !dark) { bx.fillStyle = 'rgba(255,240,180,0.8)'; bx.beginPath(); bx.arc(W * 0.8, 22, 12, 0, 7); bx.fill(); }
  if (T.bricks) { bx.fillStyle = T.hill; bx.fillRect(0, 0, W, hz); bx.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = 6; y < hz; y += 10) { bx.fillRect(0, y, W, 1); for (let x = (y / 10 % 2) * 12; x < W; x += 24) bx.fillRect(x, y - 9, 1, 9); } }
  else { bx.fillStyle = dark ? '#2a3a40' : T.hill; for (let x = 0; x < W; x += 2) { const h = T.hillH + Math.sin(x * 0.04) * 6 + Math.sin(x * 0.13) * 3; bx.fillRect(x, hz - h, 2, h); } }
  bx.fillStyle = dark ? '#3c4a56' : T.ground; bx.fillRect(0, hz, W, H - hz);
  bx.fillStyle = 'rgba(255,255,255,0.07)'; for (let y = hz + 8; y < H; y += 12) bx.fillRect(0, y, W, 1);
  if (T.flakes) { bx.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) bx.fillRect((i * 37 + t * (8 + i % 5 * 3)) % W, (i * 23 + t * (20 + i % 4 * 6)) % H, 1, 1); }
  if (T.bubbles) { bx.fillStyle = 'rgba(160,200,255,0.5)'; for (let i = 0; i < 16; i++) { const y = H - ((t * (12 + i % 4 * 5) + i * 31) % (H + 10)); bx.fillRect((i * 47) % W + Math.sin(t * 2 + i) * 2, y, 2, 2); } }
  if (T.fog) { bx.fillStyle = T.fog; for (let i = 0; i < 4; i++) bx.fillRect(((t * 6 + i * 90) % (W + 120)) - 120, hz - 10 + i * 20, 120, 10); }
  const fp = foePos(), ap = allyPos();
  const ell = (x, y, rx, ry, c) => { bx.fillStyle = c; bx.beginPath(); bx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); bx.fill(); };
  ell(fp.x, fp.y + 1, 48, 10, 'rgba(0,0,0,0.15)'); ell(fp.x, fp.y, 46, 9, T.plat);
  ell(ap.x, ap.y + 1, 48, 10, 'rgba(0,0,0,0.15)'); ell(ap.x, ap.y, 46, 9, T.plat);
  const ql = quietLevel();
  if (ql > 0) { bx.save(); bx.globalCompositeOperation = 'saturation'; bx.globalAlpha = ql * 0.5; bx.fillStyle = '#808080'; bx.fillRect(0, 0, W, H); bx.restore(); }
}
