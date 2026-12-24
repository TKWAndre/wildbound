'use strict';
// =============================================================
//  MONDO
// =============================================================
const WALK = new Set(['.', ',', 'g', '=', ':', 'F', 'M', 'P', 'E']);
const WILDWALK = new Set(['g', '.', ',', ':']);
function makeEnt(o) { return { dir: 'down', moving: false, mt: 0, dur: 0.16, fx: 0, fy: 0, step: 0, face: 'left', ...o, px: o.x * TS, py: o.y * TS }; }
const world = { map: null, mapId: null, grid: [], w: 0, h: 0, npcs: [], items: [], hidden: [], extra: [], wilds: [], gcells: [], player: null, follower: null,
  busy: 0, holdLock: false, particles: [], t: 0, cam: { x: 0, y: 0 }, banner: null, lastBump: 0, idle: 0, spawnT: 0, weather: null, boltT: 3, egg: null, sniffed: {} };
world.player = makeEnt({ x: 0, y: 0, spr: null });
world.follower = makeEnt({ x: 0, y: 0, isFollower: true });

function tileAt(x, y) { if (x < 0 || y < 0 || x >= world.w || y >= world.h) return world.map && world.map.interior ? 'X' : (world.map && world.map.edge) || 'T'; return world.grid[y][x]; }
function wildAt(x, y) { return world.wilds.find(w => w.x === x && w.y === y); }
function blocked(x, y, self) {
  if (!WALK.has(tileAt(x, y))) return true;
  for (const n of world.npcs) if (n !== self && n.x === x && n.y === y) return true;
  for (const it of world.items) if (it.x === x && it.y === y) return true;
  if (world.egg && world.egg.x === x && world.egg.y === y) return true;
  for (const w of world.wilds) if (w !== self && w.x === x && w.y === y) return true;
  if (self !== world.player && world.player.x === x && world.player.y === y) return true;
  return false;
}
function followerOn() { return mode !== 'title' && G.party.length > 0 && G.party[0].hp > 0; }
function trKey(npc) { return `tr_${world.mapId}_${npc.id}`; }
const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
function quietLevel() {
  const M = world.map; if (!M) return 0;
  const fl = M.quietFlag || 'faro1'; if (G.flags[fl]) return 0;
  return M.quiet ?? ({ approdo: 0.45, dune: 0.6, bosco: 0.85, borgo: 0.9, faro: 1, cima: 1 })[world.mapId] ?? 0.6;
}
const nightScene = () => G.flags.intro && !G.flags.notte;

// brano adatto al luogo (e al tempo atmosferico)
function musicFor(M = world.map) {
  if (!M) return null;
  if (world.weather === 'storm') return 'notte';
  const th = M.theme || M.bg;
  if (/Porto/.test(M.name || '')) return 'porto';
  return { marsh: 'palude', snow: 'neve', desert: 'sole', cave: 'grotta', abyss: 'abisso' }[th] || M.music;
}
function loadMap(id, x, y, dir) {
  const M = MAPS[id]; world.mapId = id; world.map = M; G.map = id;
  world.w = Math.max(...M.tiles.map(r => r.length)); world.h = M.tiles.length;
  world.grid = M.tiles.map((r, yy) => r.padEnd(world.w, M.interior ? 'X' : 'T').split('').map((c, xx) => (c === 'b' && G.flags[`br_${id}_${xx}_${yy}`]) ? '=' : c).join(''));
  world.npcs = (M.npcs || []).filter(n => !(n.hideIf && G.flags[n.hideIf]) && !(n.showIf && !G.flags[n.showIf])).map(n => makeEnt({ ...n, home: { x: n.x, y: n.y }, spr: n.look ? charSprite(n.look, n.name) : null, face: n.dir === 'right' ? 'right' : 'left' }));
  world.items = (M.items || []).filter(it => !G.flags[`it_${id}_${it.id}`] && !(it.showIf && !G.flags[it.showIf]) && !(it.hideIf && G.flags[it.hideIf])).map(it => ({ ...it }));
  world.hidden = (M.hidden || []).filter(h => !G.flags[`hd_${id}_${h.id}`]).map(h => ({ ...h }));
  world.egg = (M.egg && G.flags.rito && !G.flags.uovo1) ? { ...M.egg } : null;
  world.extra = []; world.particles = []; world.wilds = []; world.sniffed = {};
  applyMods();
  const p = world.player; p.x = x; p.y = y; p.px = x * TS; p.py = y * TS; p.moving = false; p.dir = dir || 'down';
  p.spr = heroSprite(); p.sliding = false;
  world.weather = (id === 'approdo' && nightScene()) ? 'storm' : (M.weather || null);
  placeFollower();
  if (M.wild) for (let i = 0; i < M.wild.max - 1; i++) spawnWild(6);
  Sound.play(musicFor(M));
  updateCamera();
}
function placeFollower() {
  const p = world.player, f = world.follower; const [dx, dy] = DIRS[p.dir];
  const tx = p.x - dx, ty = p.y - dy;
  if (!blocked(tx, ty, f)) { f.x = tx; f.y = ty; } else { f.x = p.x; f.y = p.y; }
  f.px = f.x * TS; f.py = f.y * TS; f.moving = false; f.dir = p.dir; f.face = p.face;
}
function startWorld(map, x, y, dir) { mode = 'world'; loadMap(map, x, y, dir); world.banner = { text: MAPS[map].name, t: 2.6 }; }

function beginMove(e, dir, dur) {
  const [dx, dy] = DIRS[dir]; e.dir = dir; if (dir === 'left' || dir === 'right') e.face = dir;
  e.fx = e.x; e.fy = e.y; e.x += dx; e.y += dy; e.moving = true; e.mt = 0; e.dur = dur; e.step++;
}
function stepEnt(e, dt) {
  if (!e.moving) return false;
  e.mt += dt; const f = Math.min(1, e.mt / e.dur);
  e.px = (e.fx + (e.x - e.fx) * f) * TS; e.py = (e.fy + (e.y - e.fy) * f) * TS;
  if (f >= 1) { e.moving = false; e.px = e.x * TS; e.py = e.y * TS; return true; }
  return false;
}
async function walkTo(e, tx, ty, dur = 0.18, vertFirst = false) {
  const stepAxis = async axis => {
    while (axis === 'x' ? e.x !== tx : e.y !== ty) {
      const d = axis === 'x' ? (tx > e.x ? 'right' : 'left') : (ty > e.y ? 'down' : 'up');
      beginMove(e, d, dur); await until(() => !e.moving);
    }
  };
  if (vertFirst) { await stepAxis('y'); await stepAxis('x'); } else { await stepAxis('x'); await stepAxis('y'); }
}
function dirToward(a, b) { const dx = b.x - a.x, dy = b.y - a.y; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }
function faceTo(e, d) { e.dir = d; if (d === 'left' || d === 'right') e.face = d; }

async function runScript(fn, lock = true) {
  world.busy++;
  try { await fn(); } catch (e) {
    // uno script rotto non deve lasciare il gioco al buio o bloccato in lotta
    console.error(e);
    FX.fade = 0; FX.wipe = 0; FX.flash = 0; uiStack.length = 0;
    if (mode === 'battle' || mode === 'evo') { B = null; EVO = null; mode = 'world'; Sound.play(musicFor()); }
    toast('Ops! Qualcosa si è inceppato. La partita continua.');
  }
  finally { world.busy--; if (lock) world.holdLock = true; if (world.player) world.player.still = 0; }
}
async function fadeTo(v, ms) { await tween(FX, 'fade', v, ms); }
async function warp(to, x, y, dir) {
  await fadeTo(1, 170);
  const old = world.map && world.map.name;
  loadMap(to, x, y, dir || world.player.dir);
  if (world.map.name !== old) world.banner = { text: world.map.name, t: 2.6 };
  save(true);
  await fadeTo(0, 170);
  if (world.map.enter && EVENTS[world.map.enter]) await EVENTS[world.map.enter]();
}

// ---------- creature selvatiche visibili ----------
function wildTable() { const M = world.map; if (!M.wild) return []; const night = isNight(); return M.wild.table.concat(EXTRA_WILD[world.mapId] || []).filter(e => (!e[4] || (e[4] === 'n' && night)) && MONIMG[e[0]]); }
function spawnWild(far = 5) {
  const M = world.map; if (!M.wild || !G.party.length || !world.gcells.length) return;
  const table = wildTable(); if (!table.length) return;
  const p = world.player;
  for (let tries = 0; tries < 25; tries++) {
    const [x, y] = pick(world.gcells);
    if (Math.max(Math.abs(x - p.x), Math.abs(y - p.y)) < far || blocked(x, y, null)) continue;
    let r = Math.random() * table.reduce((s, e) => s + e[3], 0), e = table[0];
    for (const t of table) { r -= t[3]; if (r <= 0) { e = t; break; } }
    const grey = quietLevel() > 0 && Math.random() < (M.wild.grey || 0);
    const lv = rnd(e[1], e[2]) + (grey ? 1 : 0);
    world.wilds.push(makeEnt({ x, y, wild: { sp: e[0], lv, grey }, behave: grey ? 'chase' : SPECIES[e[0]].behave, home: { x, y }, think: Math.random() * 2, appear: 0, seed: Math.random() * 10, face: Math.random() < 0.5 ? 'left' : 'right' }));
    return;
  }
}
function wildMove(w, d, dur) {
  const [dx, dy] = DIRS[d], nx = w.x + dx, ny = w.y + dy, p = world.player;
  if (nx === p.x && ny === p.y) {
    if (w.behave === 'chase' || w.behave === 'bold') { faceTo(w, d); runScript(() => wildBump(w)); }
    return;
  }
  if (!WILDWALK.has(tileAt(nx, ny)) || Math.abs(nx - w.home.x) > 5 || Math.abs(ny - w.home.y) > 4 || blocked(nx, ny, w)) return;
  const f = world.follower; if (followerOn() && f.x === nx && f.y === ny) return;
  beginMove(w, d, dur);
}
function updateWilds(dt, free) {
  const p = world.player;
  for (const w of world.wilds) {
    stepEnt(w, dt); w.appear = Math.min(1, w.appear + dt * 2);
    if (!free || w.moving) continue;
    w.think -= dt; if (w.think > 0) continue;
    const d = dist(w, p), toward = dirToward(w, p), away = OPP[toward];
    w.sleep = false;
    switch (w.behave) {
      case 'lazy':
        if (d > 2) { w.sleep = true; w.think = 1.2; if (Math.random() < 0.12) wildMove(w, pick(Object.keys(DIRS)), 0.5); }
        else { w.think = 0.8; faceTo(w, toward); w.bubble = w.bubble || null; }
        break;
      case 'shy':
        if (d <= 4) { w.think = 0.12; wildMove(w, away, 0.2); if (!w.moving) wildMove(w, pick(Object.keys(DIRS)), 0.2); }
        else { w.think = 1 + Math.random() * 1.5; if (Math.random() < 0.6) wildMove(w, pick(Object.keys(DIRS)), 0.3); }
        break;
      case 'bold':
        if (d <= 5) { w.think = 0.55; wildMove(w, toward, 0.3); }
        else { w.think = 1 + Math.random() * 1.5; if (Math.random() < 0.6) wildMove(w, pick(Object.keys(DIRS)), 0.3); }
        break;
      case 'chase':
        if (d <= 6) { w.think = 0.22; wildMove(w, toward, 0.24); }
        else { w.think = 0.8 + Math.random(); if (Math.random() < 0.7) wildMove(w, pick(Object.keys(DIRS)), 0.28); }
        break;
      default:
        w.think = 0.8 + Math.random() * 1.8; if (Math.random() < 0.65) wildMove(w, pick(Object.keys(DIRS)), 0.32);
    }
  }
  if (free && world.map.wild && G.party.length) {
    world.spawnT -= dt;
    if (world.spawnT <= 0) { world.spawnT = 2 + Math.random() * 3; if (world.wilds.length < world.map.wild.max) spawnWild(6); }
    // ricambio: ogni tanto una creatura fuori dallo schermo se ne va, così compaiono anche le più rare
    world.leaveT = (world.leaveT || 20) - dt;
    if (world.leaveT <= 0) {
      world.leaveT = 16 + Math.random() * 10; const p = world.player;
      const off = world.wilds.filter(w => Math.abs(w.x - p.x) * TS > W / 2 + TS * 2 || Math.abs(w.y - p.y) * TS > H / 2 + TS * 2);
      if (off.length && world.wilds.length >= world.map.wild.max) world.wilds.splice(world.wilds.indexOf(pick(off)), 1);
    }
  }
}
async function wildBump(w) {
  if (!world.wilds.includes(w) || !G.party.some(m => m.hp > 0)) return;
  const p = world.player; faceTo(w, dirToward(w, p)); faceTo(p, dirToward(p, w));
  w.sleep = false; w.bubble = '!'; Sound.sfx('alert'); await wait(520); w.bubble = null;
  const mon = makeMon(w.wild.sp, w.wild.lv, w.wild.grey);
  await battle({ wild: mon, grey: w.wild.grey });
  const i = world.wilds.indexOf(w); if (i >= 0) world.wilds.splice(i, 1);
  world.spawnT = 3;
}

// ---------- compagno ----------
const EMOTE = { roam: '♪', lazy: 'zZ', bold: '♥', shy: '…', chase: '?' };
function followerTick(dt) {
  const f = world.follower, p = world.player; if (!followerOn()) return;
  f.hop = Math.max(0, (f.hop || 0) - dt * 3);
  if (f.bubbleT > 0) { f.bubbleT -= dt; if (f.bubbleT <= 0) f.bubble = null; }
  if (!p.moving && !world.busy && !uiStack.length) {
    world.idle += dt;
    if (world.idle > 5 && !f.bubble) { const b = SPECIES[G.party[0].sp].behave; f.bubble = EMOTE[b] || '♪'; f.bubbleT = 1.4; f.hop = 1; world.idle = 0; f.idleMood = b === 'lazy' ? 'sleep' : 'happy'; }
  } else { world.idle = 0; f.idleMood = null; }
  if (f.bubble === null || !f.bubble) f.idleMood = f.idleMood === 'sleep' ? 'sleep' : null;
}
function sniffCheck() {
  const p = world.player, f = world.follower; if (!followerOn() || !world.hidden.length) return;
  let best = null, bd = 99;
  for (const h of world.hidden) { const d = dist(h, p); if (d < bd) { bd = d; best = h; } }
  if (!best) return;
  if (bd <= 1) return runScript(() => findHidden(best));
  if (bd <= 3 && !world.sniffed[best.id]) { world.sniffed[best.id] = true; f.bubble = '!'; f.bubbleT = 1.2; f.hop = 1; Sound.sfx('sniff'); }
}
async function findHidden(h) {
  const f = world.follower, m = G.party[0];
  world.hidden.splice(world.hidden.indexOf(h), 1); G.flags[`hd_${world.mapId}_${h.id}`] = true;
  f.bubble = '!'; f.bubbleT = 1; f.hop = 1; Sound.sfx('sniff');
  if (Math.abs(f.x - h.x) + Math.abs(f.y - h.y) === 1 && !blocked(h.x, h.y, f)) { const ox = f.x, oy = f.y; beginMove(f, dirToward(f, h), 0.15); await until(() => !f.moving); await wait(200); beginMove(f, dirToward(f, { x: ox, y: oy }), 0.15); await until(() => !f.moving); }
  else await wait(350);
  addItem(h.item, h.qty); Sound.sfx('item'); m.ami = Math.min(255, (m.ami || 0) + 3);
  await say([`${nm(m)} ha fiutato qualcosa e scava felice...`, `Hai trovato ${h.qty > 1 ? h.qty + ' × ' : ''}${ITEMS[h.item].n}!`], { face: { mon: m.sp, mood: 'happy' } });
}
async function talkFollower() {
  const m = G.party[0], f = world.follower, p = world.player, D = SPECIES[m.sp]; const a = m.ami || 0;
  faceTo(f, OPP[p.dir]);
  let pool = D.talk.slice();
  if (m.hp < m.maxhp / 3) pool = [`${nm(m)} ha il fiatone. Forse è meglio riposare un po'.`];
  else {
    if (a >= 180) pool.push(`${nm(m)} ti salta in braccio! Si fida di te ciecamente.`, `${nm(m)} ti guarda come se fossi la cosa più bella del mondo.`);
    else if (a < 90) pool.push(`${nm(m)} ti studia con attenzione. Vi state ancora conoscendo.`);
    const loc = { approdo: `${nm(m)} annusa il vento salato del porto.`, bosco: `${nm(m)} si stringe a te: il bosco fa un po' paura.`, faro: `${nm(m)} trema per la Quiete... ma resta al tuo fianco.`, cima: `${nm(m)} fissa la grande lanterna. I suoi occhi brillano.`, borgo: `${nm(m)} guarda le pale del mulino girare, ipnotizzato.`, dune: `${nm(m)} si rotola nella sabbia calda.`,
      porto: `${nm(m)} insegue i gabbiani lungo il molo.`, palude: `${nm(m)} arriccia il naso: qui puzza di fango e di veleno.`, passo: `${nm(m)} scivola sul ghiaccio e ride da solo.`, brina: `${nm(m)} soffia sulle finestre ghiacciate e ci disegna sopra.`,
      grotta: `${nm(m)} si fa più vicino. Nel buio, il tuo respiro e il suo sono l'unico rumore.`, gola: `${nm(m)} cerca l'ombra di ogni roccia. Fa caldissimo.`, abisso: `${nm(m)} non trema. Ti guarda come per dire: «fino in fondo, insieme».` }[world.mapId];
    if (loc && quietLevel() > 0) pool.push(loc); else if (loc && !['faro', 'cima'].includes(world.mapId)) pool.push(loc);
    if (G.flags.faro1) pool.push(`${nm(m)} canticchia la melodia di Lumora.`);
    if (G.note >= 2) pool.push(`${nm(m)} ascolta il vento: da qualche parte, un altro Faro sta cantando.`);
  }
  f.bubble = a >= 110 ? '♥' : '…'; f.bubbleT = 1.6; f.hop = 1; f.idleMood = 'happy';
  Sound.sfx('cry', DEX_ORDER.indexOf(m.sp)); await wait(150); if (a >= 110) Sound.sfx('heart');
  m.ami = Math.min(255, a + 1);
  await wait(350); await say([fmtMon(pick(pool), m)], { face: { mon: m.sp, mood: m.hp < m.maxhp / 3 ? 'hurt' : 'happy' } });
}

// ---------- movimento giocatore ----------
function heldDir() { for (const k of ['up', 'down', 'left', 'right']) if (input.down[k]) return k; return null; }
function tryMove(d) {
  const p = world.player; const [dx, dy] = DIRS[d]; const nx = p.x + dx, ny = p.y + dy;
  faceTo(p, d);
  if (tileAt(nx, ny) === 'D') return doorAt(nx, ny);
  const w = wildAt(nx, ny);
  if (w && !w.moving) return runScript(() => wildBump(w));
  if (blocked(nx, ny, p)) { if (world.t - world.lastBump > 0.3) { Sound.sfx('bump'); world.lastBump = world.t; } return; }
  const dur = input.down.b ? 0.09 : 0.15;
  const ox = p.x, oy = p.y, f = world.follower;
  beginMove(p, d, dur);
  if (followerOn() && !(f.x === ox && f.y === oy)) {
    if (Math.abs(f.x - ox) + Math.abs(f.y - oy) === 1) beginMove(f, dirToward(f, { x: ox, y: oy }), dur);
    else { f.x = ox; f.y = oy; f.px = ox * TS; f.py = oy * TS; }
  }
}
function doorAt(x, y) {
  const d = (world.map.doors || []).find(d => d.x === x && d.y === y); if (!d) return;
  if (d.to) return runScript(async () => { Sound.sfx('door'); await warp(d.to, d.tx, d.ty, d.dir); }, false);
  if (d.event) return runScript(() => EVENTS[d.event]());
}
function onArrive() {
  const p = world.player, M = world.map;
  if (trySlide()) return;
  const w = (M.warps || []).find(w => w.x === p.x && w.y === p.y && !(w.showIf && !G.flags[w.showIf]));
  if (w) return runScript(() => warp(w.to, w.tx, w.ty, w.dir), false);
  const tr = (M.triggers || []).find(t => t.x === p.x && t.y === p.y && !(t.unless && G.flags[t.unless]));
  if (tr) return runScript(() => EVENTS[tr.event](tr));
  G.steps++;
  if (G.steps % 40 === 0 && G.party[0]) G.party[0].ami = Math.min(255, (G.party[0].ami || 0) + 1);
  if (tileAt(p.x, p.y) === 'g') for (let i = 0; i < 4; i++) world.particles.push({ x: p.x * TS + 4 + Math.random() * 8, y: p.y * TS + 12, vx: (Math.random() - .5) * 30, vy: -20 - Math.random() * 25, g: 90, life: 0.35, col: '#9be86e', s: 1 });
  const spotter = checkSight();
  if (spotter) return runScript(() => trainerBattle(spotter, true));
  sniffCheck();
}
function checkSight() {
  const p = world.player;
  for (const n of world.npcs) {
    if (!n.trainer || !n.sight || G.flags[trKey(n)]) continue;
    const [dx, dy] = DIRS[n.dir];
    for (let k = 1; k <= n.sight; k++) {
      const tx = n.x + dx * k, ty = n.y + dy * k;
      if (p.x === tx && p.y === ty) return n;
      if (!WALK.has(tileAt(tx, ty)) || world.npcs.some(o => o !== n && o.x === tx && o.y === ty)) break;
    }
  }
  return null;
}
function interact() {
  const p = world.player; const [dx, dy] = DIRS[p.dir]; const tx = p.x + dx, ty = p.y + dy;
  const npc = world.npcs.find(n => n.x === tx && n.y === ty);
  if (npc) return runScript(() => talkNpc(npc));
  const it = world.items.find(i => i.x === tx && i.y === ty);
  if (it) return runScript(() => pickItem(it));
  if (world.egg && world.egg.x === tx && world.egg.y === ty) return runScript(() => EVENTS.uovo());
  const w = wildAt(tx, ty);
  if (w) return runScript(() => wildBump(w));
  const f = world.follower;
  if (followerOn() && f.x === tx && f.y === ty) return runScript(talkFollower);
  const sign = world.map.signs && world.map.signs[tx + ',' + ty];
  if (sign) return runScript(() => say([sign]));
  const t = tileAt(tx, ty);
  const te = world.map.tileEvents && world.map.tileEvents[t];
  if (te && EVENTS[te]) return runScript(() => EVENTS[te](tx, ty));
  if (t === 'K') return runScript(() => say([world.map.interior ? 'Scaffali pieni di libri sulle maree, sulle stelle e sulle creature.' : 'Una vecchia bacheca.']));
  if (t === 'b') return runScript(() => EVENTS.rovi(tx, ty));
  if (t === 'D') return doorAt(tx, ty);
  if (t === 'Y') return runScript(() => EVENTS.lanterna());
  if (t === '~') return runScript(() => say([quietLevel() === 0 ? "Sotto la superficie, piccole luci danzano. L'acqua canta di nuovo." : "L'acqua è scura e immobile. Non si sente nemmeno lo sciabordio delle onde."]));
}
function npcFace(npc) { return npc.mon ? { mon: npc.mon, grey: npc.greyUntil && !G.flags[npc.greyUntil] } : (npc.look ? { look: npc.look } : null); }
async function talkNpc(npc) {
  faceTo(npc, OPP[world.player.dir]); npc.wanderT = 3;
  if (npc.trainer && !G.flags[trKey(npc)]) return trainerBattle(npc, false);
  if (npc.event) return EVENTS[npc.event](npc);
  const lines = npc.trainer ? npc.trainer.after : (npc.flag && G.flags[npc.flag] ? npc.text2 : npc.text);
  if (npc.mon) Sound.sfx('cry', DEX_ORDER.indexOf(npc.mon));
  await say(lines, { who: npc.name, face: npcFace(npc) });
  if (npc.gift && G.flags[npc.flag] && !G.flags['gift_' + npc.id]) { G.flags['gift_' + npc.id] = true; addItem(npc.gift[0], npc.gift[1]); Sound.sfx('item'); await say([`Ricevi ${npc.gift[1]} × ${ITEMS[npc.gift[0]].n}!`]); }
}
async function pickItem(it) {
  G.flags[`it_${world.mapId}_${it.id}`] = true; world.items.splice(world.items.indexOf(it), 1);
  addItem(it.item, it.qty); Sound.sfx('item');
  await say([`Hai trovato ${it.qty > 1 ? it.qty + ' × ' : ''}${ITEMS[it.item].n}!`]);
}
async function trainerBattle(npc, spotted) {
  const p = world.player, origin = { x: npc.x, y: npc.y, dir: npc.dir };
  if (spotted) {
    Sound.sfx('alert'); npc.bubble = '!'; await wait(700); npc.bubble = null;
    while (Math.abs(npc.x - p.x) + Math.abs(npc.y - p.y) > 1) { beginMove(npc, npc.dir, 0.17); await until(() => !npc.moving); }
  }
  faceTo(npc, dirToward(npc, p)); faceTo(p, OPP[npc.dir]);
  const T = npc.trainer;
  await say(T.intro, { who: T.name, face: npcFace(npc) });
  const res = await battle({ trainer: { ...T, look: npc.look, face: npc.face2, team: T.team.map(e => teamMon(e)) } });
  if (res === 'win') {
    G.flags[trKey(npc)] = true;
    if (T.onWin) await EVENTS[T.onWin](npc);
    save(true);
  }
  // l'allenatore torna al suo posto: non deve restare a bloccare corridoi o puzzle
  if (spotted && res !== 'lose' && (npc.x !== origin.x || npc.y !== origin.y)) {
    npc.x = origin.x; npc.y = origin.y; npc.px = origin.x * TS; npc.py = origin.y * TS; npc.moving = false; faceTo(npc, origin.dir);
  }
  return res;
}

function updateCamera() {
  const p = world.player, mw = world.w * TS, mh = world.h * TS;
  world.cam.x = mw <= W ? Math.round((mw - W) / 2) : Math.round(clamp(p.px + 8 - W / 2, 0, mw - W));
  world.cam.y = mh <= H ? Math.round((mh - H) / 2) : Math.round(clamp(p.py + 8 - H / 2, 0, mh - H));
}
function updateWorld(dt) {
  const free = !world.busy && !uiStack.length;
  for (const n of world.npcs) {
    stepEnt(n, dt);
    if (free && n.wander && !n.moving) {
      n.wanderT = (n.wanderT ?? 1 + Math.random() * 2) - dt;
      if (n.wanderT <= 0) {
        n.wanderT = 1.5 + Math.random() * 2.5;
        const d = pick(['up', 'down', 'left', 'right']); const [dx, dy] = DIRS[d]; const nx = n.x + dx, ny = n.y + dy;
        faceTo(n, d);
        const f = world.follower;
        if (Math.abs(nx - n.home.x) <= 2 && Math.abs(ny - n.home.y) <= 2 && !blocked(nx, ny, n) && !(followerOn() && f.x === nx && f.y === ny)) beginMove(n, d, 0.28);
      }
    }
  }
  updateWilds(dt, free);
  for (const e of world.extra) stepEnt(e, dt);
  stepEnt(world.follower, dt);
  followerTick(dt);
  updatePlayer(dt);
  // atmosfera
  const out = !world.map.interior, ph = dayPhase();
  if (out && ph === 'night' && !world.weather && Math.random() < dt * 2.5) world.particles.push({ x: world.cam.x + Math.random() * W, y: world.cam.y + Math.random() * H, vx: (Math.random() - .5) * 8, vy: (Math.random() - .5) * 8, g: 0, life: 3, max: 3, col: '#e8ff8a', s: 1, glow: true });
  if (out && world.map.bg === 'forest' && ph !== 'night' && Math.random() < dt * 1.2) world.particles.push({ x: world.cam.x + Math.random() * W, y: world.cam.y - 4, vx: 6 + Math.random() * 6, vy: 14, g: 0, life: 9, col: pick(G.flags.faro1 ? ['#e8a03a', '#a8d84a', '#ff8fb1'] : ['#a8a0a0', '#8a9a8a', '#b0a090']), s: 2, leaf: true });
  if (quietLevel() > 0 && Math.random() < dt * 0.8) world.particles.push({ x: world.cam.x + W + 20, y: world.cam.y + Math.random() * H, vx: -10 - Math.random() * 8, vy: 0, g: 0, life: 30, max: 30, fog: true, r: 30 + Math.random() * 40 });
  if (world.weather === 'snow' && Math.random() < dt * 30) world.particles.push({ x: world.cam.x + Math.random() * (W + 40), y: world.cam.y - 4, vx: -8 - Math.random() * 10, vy: 18 + Math.random() * 14, g: 0, life: 8, col: Math.random() < 0.5 ? '#ffffff' : '#dbe8ff', s: Math.random() < 0.3 ? 2 : 1, leaf: true });
  if (world.weather === 'storm') {
    for (let i = 0; i < 6; i++) world.particles.push({ x: world.cam.x + Math.random() * (W + 60), y: world.cam.y - 10, vx: -70, vy: 260, g: 0, life: 0.8, rain: true });
    world.boltT -= dt;
    if (world.boltT <= 0) { world.boltT = 4 + Math.random() * 5; FX.flash = 0.7; tween(FX, 'flash', 0, 500); Sound.sfx('thunder'); }
  }
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const q = world.particles[i]; q.life -= dt; if (q.life <= 0 || (q.rain && q.y > world.cam.y + H)) { world.particles.splice(i, 1); continue; }
    q.vy += (q.g || 0) * dt; q.x += q.vx * dt + (q.leaf ? Math.sin(world.t * 2 + q.y * 0.1) * 0.3 : 0); q.y += q.vy * dt;
  }
  if (world.banner) { world.banner.t -= dt; if (world.banner.t <= 0) world.banner = null; }
  updateCamera();
}
function updatePlayer(dt) {
  const p = world.player;
  if (p.moving) { if (!stepEnt(p, dt)) return; onArrive(); }
  if (world.busy || uiStack.length || p.moving) return;
  const d = heldDir();
  // dopo un dialogo si riparte subito con la direzione tenuta; si aspetta solo il rilascio di A
  if (world.holdLock) {
    if (input.down.a) return;
    if (d) { // verso una porta o un evento (che magari ti ha appena respinto) serve rilasciare la direzione
      const [dx, dy] = DIRS[d], nx = world.player.x + dx, ny = world.player.y + dy;
      if (tileAt(nx, ny) === 'D' || (world.map.triggers || []).some(t => t.x === nx && t.y === ny && !(t.unless && G.flags[t.unless]))) return;
    }
    world.holdLock = false;
  }
  if (input.pressed.start) return void runScript(startMenu);
  if (input.pressed.a) return void interact();
  if (input.tap && input.tap.x > W - 50 && input.tap.y < 22) return void runScript(startMenu);
  // da fermi, un tocco breve in un'altra direzione gira soltanto; tenendo premuto si parte
  if (!d) { p.turnT = 0; p.still = Math.min(1, (p.still || 0) + dt); return; }
  if (p.still > 0.05 && d !== p.dir) { faceTo(p, d); p.turnT = 0.11; }
  p.still = 0;
  if (p.turnT > 0) { p.turnT -= dt; if (p.turnT > 0) return; }
  tryMove(d);
}

// ---------- disegno mondo ----------
function tileImg(t, tx, ty) {
  const th = themeTile(t, tx, ty); if (th) return th;
  const h = ((tx * 73856093) ^ (ty * 19349663)) >>> 0;
  switch (t) {
    case '.': return TILE['.'][h % 4];
    case ',': return TILE[','][h % 2];
    case 'g': return TILE.g[Math.floor(world.t * 1.6 + (tx + ty) * 0.35) % 2];
    case '~': return TILE['~'][Math.floor(world.t * 2.5 + tx * 0.5) % 4];
    case '=': return TILE['='][h % 3];
    case ':': return TILE[':'][h % 7 === 0 ? 2 : h % 2];
    case 'r': return world.map.interior ? TILE.ri[0] : (world.map.bg === 'beach' && world.mapId === 'approdo' ? TILE.rs[0] : TILE.r[0]);
    case 'T': return world.map.dark ? TILE.Td[0] : TILE.T[0];
    case 'P': return TILE.P[h % 2];
    case 'b': return TILE.b[h % 2];
    default: return (TILE[t] || TILE['.'])[0];
  }
}
function drawWorldLow() {
  const cam = world.cam, ox = -cam.x, oy = -cam.y;
  const tx0 = Math.floor(cam.x / TS), ty0 = Math.floor(cam.y / TS);
  for (let ty = ty0; ty <= ty0 + Math.ceil(H / TS); ty++) for (let tx = tx0; tx <= tx0 + Math.ceil(W / TS) + 1; tx++) {
    const t = tileAt(tx, ty); bx.drawImage(tileImg(t, tx, ty), tx * TS + ox, ty * TS + oy);
    if (t === '~') { const up = tileAt(tx, ty - 1); if (up === ':' || up === 'P' || up === '.') { const f = Math.floor(world.t * 3 + tx) % 3; bx.fillStyle = '#e8f6ff'; bx.fillRect(tx * TS + ox, ty * TS + oy + f, 16, 1); bx.fillStyle = 'rgba(232,246,255,0.5)'; bx.fillRect(tx * TS + ox + ((tx * 5) % 9), ty * TS + oy + 2 + f, 5, 1); } }
  }
  for (const it of world.items) bx.drawImage(ORB, it.x * TS + ox, it.y * TS + oy - 2 + (Math.floor(world.t * 2 + it.x) % 2));
  // erba alta davanti alle entità (strato sopra)
  bx2.clearRect(0, 0, W, H);
  const ents = [world.player, world.follower, ...world.npcs, ...world.wilds];
  for (const e of ents) {
    if (e === world.follower && !followerOn()) continue;
    const gx = Math.round(e.px / TS), gy = Math.round(e.py / TS);
    if (tileAt(gx, gy) === 'g') bx2.drawImage(tileImg('g', gx, gy), 0, 9, 16, 7, gx * TS + ox, gy * TS + oy + 9, 16, 7);
  }
}
function drawChar(e, ox, oy) {
  const x = e.px + ox, y = e.py + oy;
  ctx.fillStyle = 'rgba(20,10,40,0.22)'; ctx.beginPath(); ctx.ellipse(x + 8, y + 14.5, 5, 2, 0, 0, Math.PI * 2); ctx.fill();
  const f = e.moving ? e.mt / e.dur : 0;
  // ciclo continuo: passo (sinistro/destro) nella prima metà del movimento, appoggio nella seconda
  let frame = e.moving && !e.sliding && f < 0.5 ? (e.step % 2 ? 1 : 2) : 0, bob = frame ? 1 : 0;
  const frames = e.spr[e.dir];
  if (frames.length > 3) {
    if (frame && e.dur < 0.12) frame += 3; // corsa
    if (!e.moving) { const ph = (world.t + (e.blinkSeed || 0)) % 3.4; if (ph > 3.25) frame = 3; if (e === world.player && Math.floor(world.t * 1.25) % 2) bob = 0.5; }
  }
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(frames[frame] || frames[0], Math.round((x) * S) / S, Math.round((y - 4 - bob) * S) / S, 16, 16);
  if (e === world.player && e.moving && e.dur < 0.12 && !e.sliding && f > 0.5 && f < 0.6 && !world.map.interior) world.particles.push({ x: e.px + 8 - DIRS[e.dir][0] * 6, y: e.py + 15, vx: -DIRS[e.dir][0] * 10, vy: -6, g: 20, life: 0.3, col: 'rgba(230,220,200,0.8)', s: 1.5 });
}
function drawCreatureEnt(e, sp, ox, oy, o = {}) {
  // nel mondo: sprite pixel a 4 fps (le illustrazioni HD restano per le lotte)
  const x = e.px + ox + 8, y = e.py + oy + 15;
  const hop = e.hop ? Math.round(Math.sin(e.hop * Math.PI) * 3) : 0;
  const pose = e.dir === 'up' && MONIMG[sp + '_back'] ? 'back' : null;
  drawPixelMon(ctx, sp, x, y - hop, { mirror: e.face === 'right', grey: o.grey, mood: o.mood, seed: e.seed || 0, alpha: o.alpha, moving: e.moving, pose, zoom: Math.max(1, Math.round(o.scale || 1) - 1) });
}
function drawEgg(ox, oy) {
  const e = world.egg, x = e.x * TS + ox + 8, y = e.y * TS + oy + 14, wob = Math.sin(world.t * 6) * (e.shake || 0.08);
  const g = ctx.createRadialGradient(x, y - 7, 1, x, y - 7, 26); g.addColorStop(0, 'rgba(255,243,160,0.7)'); g.addColorStop(1, 'rgba(255,243,160,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 26, y - 33, 52, 52);
  ctx.save(); ctx.translate(x, y); ctx.rotate(wob);
  ctx.beginPath(); ctx.moveTo(0, -15); ctx.bezierCurveTo(7, -15, 8, -2, 6, 0); ctx.bezierCurveTo(4, 1.5, -4, 1.5, -6, 0); ctx.bezierCurveTo(-8, -2, -7, -15, 0, -15);
  const eg = ctx.createLinearGradient(-6, -15, 6, 0); eg.addColorStop(0, '#ffffff'); eg.addColorStop(0.5, '#cdeeff'); eg.addColorStop(1, '#8fc8f0');
  ctx.fillStyle = eg; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OUTL; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(-3, -8); ctx.lineTo(0, -5); ctx.lineTo(3, -8); ctx.lineTo(6, -6); ctx.lineWidth = 1.2; ctx.strokeStyle = '#ffe45a'; ctx.stroke();
  if (e.cracks) { ctx.beginPath(); ctx.moveTo(-2, -14); ctx.lineTo(0, -10); ctx.lineTo(-1, -8); ctx.lineTo(2, -5); ctx.lineWidth = 0.8; ctx.strokeStyle = OUTL; ctx.stroke(); }
  ctx.restore();
}
function drawLamp(ox, oy) {
  const L = world.map.lamp, lit = !!G.flags[L.flag] || world.lampOn;
  const x = L.x * TS + ox, y = L.y * TS + oy + 14;
  if (lit) {
    const r = 70 + Math.sin(world.t * 2) * 6;
    const g = ctx.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, 'rgba(255,243,160,0.85)'); g.addColorStop(1, 'rgba(255,243,160,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(-26, 14); ctx.lineTo(-20, -16); ctx.lineTo(20, -16); ctx.lineTo(26, 14); ctx.closePath();
  ctx.fillStyle = '#3a3450'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OUTL; ctx.stroke();
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-20 + i * 10, -16); ctx.lineTo(-26 + i * 13, 14); ctx.strokeStyle = '#5a5480'; ctx.lineWidth = 0.8; ctx.stroke(); }
  const lg = ctx.createRadialGradient(0, 0, 1, 0, 0, 14); lg.addColorStop(0, lit ? '#ffffff' : '#9a96a8'); lg.addColorStop(0.5, lit ? '#fff3a0' : '#6e6a80'); lg.addColorStop(1, lit ? '#ffb030' : '#4a4660');
  ctx.beginPath(); ctx.ellipse(0, -1, 13, 11, 0, 0, Math.PI * 2); ctx.fillStyle = lg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
}
function drawWorld() {
  const cam = world.cam, ox = -cam.x, oy = -cam.y;
  drawWorldLow();
  ctx.imageSmoothingEnabled = false; ctx.drawImage(buf, 0, 0, W, H);
  if (world.map.lamp) drawLamp(ox, oy);
  if (world.map.beforeEnts) world.map.beforeEnts(ox, oy);
  const list = [...world.npcs.map(e => ({ e, k: 'npc' })), ...world.wilds.map(e => ({ e, k: 'wild' })), ...world.extra.map(e => ({ e, k: 'extra' })), { e: world.player, k: 'pl' }];
  const f = world.follower;
  if (followerOn() && !(f.x === world.player.x && f.y === world.player.y && !f.moving)) list.push({ e: f, k: 'fol' });
  // la creatura che segue, se è appena sotto l'eroe, va disegnata dietro: le creature grandi lo coprirebbero
  const pY = world.player.py, sortY = it => it.k === 'fol' && it.e.py > pY && it.e.py - pY <= TS && Math.abs(it.e.px - world.player.px) < TS ? pY - 0.5 : it.e.py;
  list.sort((a, b) => sortY(a) - sortY(b) || (a.k === 'pl' ? 1 : -1));
  if (world.egg) drawEgg(ox, oy);
  for (const { e, k } of list) {
    if (e.px + ox < -40 || e.px + ox > W + 40 || e.py + oy < -50 || e.py + oy > H + 30) continue;
    if (k === 'fol') drawCreatureEnt(e, G.party[0].sp, ox, oy, { mood: e.idleMood });
    else if (k === 'wild') drawCreatureEnt(e, e.wild.sp, ox, oy, { grey: e.wild.grey, mood: e.sleep ? 'sleep' : null, alpha: e.appear });
    else if (e.mon) drawCreatureEnt(e, e.mon, ox, oy, { grey: e.grey || (e.greyUntil && !G.flags[e.greyUntil]), mood: e.mood, scale: e.scale, alpha: e.alpha });
    else if (e.spr) drawChar(e, ox, oy);
  }
  ctx.imageSmoothingEnabled = false; ctx.drawImage(buf2, 0, 0, W, H);
  for (const q of world.particles) if (!q.glow && !q.fog && !q.rain) { ctx.fillStyle = q.col; ctx.fillRect(q.x + ox, q.y + oy, q.s, q.s); }
  // Quiete: il mondo perde colore
  const ql = quietLevel();
  if (ql > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = ql * 0.55; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); ctx.restore();
    for (const q of world.particles) if (q.fog) {
      const a = Math.min(1, q.life / 3, (q.max - q.life) / 3) * 0.13 * ql;
      const g = ctx.createRadialGradient(q.x + ox, q.y + oy, 0, q.x + ox, q.y + oy, q.r); g.addColorStop(0, `rgba(190,184,210,${a})`); g.addColorStop(1, 'rgba(190,184,210,0)');
      ctx.fillStyle = g; ctx.fillRect(q.x + ox - q.r, q.y + oy - q.r, q.r * 2, q.r * 2);
    }
  }
  if (!world.map.interior) {
    const ph = dayPhase();
    const tint = world.weather === 'storm' ? '#3a4078' : ph === 'night' ? '#5a5ec0' : world.weather === 'snow' ? '#dde6fa' : ph === 'night' ? '#5a5ec0' : ph === 'dusk' ? '#ffc0a0' : (world.map.dark ? '#c8d8c8' : null);
    if (tint) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  } else if (quietLevel() > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#9a96b8'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (world.map.afterTint) world.map.afterTint(ox, oy); // luci che non si spengono di notte
  if (world.weather === 'storm') {
    ctx.strokeStyle = 'rgba(190,210,255,0.55)'; ctx.lineWidth = 0.7; ctx.beginPath();
    for (const q of world.particles) if (q.rain) { ctx.moveTo(q.x + ox, q.y + oy); ctx.lineTo(q.x + ox - 2.5, q.y + oy + 9); }
    ctx.stroke();
  }
  if (world.egg) { const e = world.egg, x = e.x * TS + ox + 8, y = e.y * TS + oy + 6; const g = ctx.createRadialGradient(x, y, 1, x, y, 30); g.addColorStop(0, 'rgba(255,243,160,0.5)'); g.addColorStop(1, 'rgba(255,243,160,0)'); ctx.fillStyle = g; ctx.fillRect(x - 30, y - 30, 60, 60); }
  drawDarkness();
  for (const q of world.particles) if (q.glow) {
    const a = Math.sin(q.life / q.max * Math.PI);
    ctx.globalAlpha = a * 0.35; ctx.fillStyle = q.col; ctx.beginPath(); ctx.arc(q.x + ox, q.y + oy, 2, 0, 7); ctx.fill();
    ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(q.x + ox, q.y + oy, 0.7, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  }
}
function drawBubble(e) {
  if (!e.bubble) return;
  const x = e.px - world.cam.x + 8, y = e.py - world.cam.y - (e.isFollower || e.wild || e.mon ? 12 : 14) - (e.hop ? Math.sin(e.hop * Math.PI) * 4 : 0);
  font(7, 900); const w = Math.max(10, ctx.measureText(e.bubble).width + 5);
  rr(x - w / 2, y - 6, w, 9, 3.5); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 2, y + 3); ctx.lineTo(x, y + 5.5); ctx.lineTo(x + 2, y + 3); ctx.fillStyle = '#fff'; ctx.fill();
  const c = e.bubble === '♥' ? '#ff4f8a' : e.bubble === '!' ? '#ff5a3a' : e.bubble === '♪' ? '#3a8ad8' : COL.ink;
  txt(e.bubble, x, y + 1.6, 6.5, c, 'center', 900);
}
function drawWorldHud() {
  for (const e of [...world.npcs, ...world.wilds, ...world.extra, world.follower, world.player]) drawBubble(e);
  if (world.banner && !uiStack.length) {
    const a = clamp(Math.min(world.banner.t, 2.6 - world.banner.t) * 4, 0, 1);
    ctx.globalAlpha = a; font(8, 800); const w = ctx.measureText(world.banner.text).width + 22;
    panel(6 + SL, 6 - (1 - a) * 8, w, 16, COL.panel, 8); txt(world.banner.text, 17 + SL, 17 - (1 - a) * 8, 8, COL.text, 'left', 800); ctx.globalAlpha = 1;
  } else if (!uiStack.length && !world.busy) {
    if (G.goal) drawGoalBanner();
    if (!world.map.interior) {
      const d = new Date(), ph = dayPhase();
      const s = `${ph === 'night' ? '☾' : ph === 'dusk' ? '◐' : '☀'} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      font(6, 700); const w = ctx.measureText(s).width + 10;
      panel(W - w - 5, 5, w, 12, 'rgba(22,16,44,0.6)', 6); txt(s, W - 5 - w / 2, 13.2, 6, COL.text, 'center');
    }
  }
}

// [specie, livello, 'grey'?, ripiego se l'illustrazione non c'è ancora]
function artSp(sp, fb) { return hasArt(sp) ? sp : (fb && hasArt(fb) ? fb : sp); }
function teamMon([s, l, gr, fb]) { return makeMon(artSp(s, fb), l, gr === 'grey'); }

// obiettivo in alto a sinistra: va a capo (max 2 righe) e rimpicciolisce se serve, mai troncato
function drawGoalBanner() {
  const s = '◆ ' + G.goal, maxW = W - 76;
  let sz = 6, lines = wrap(s, maxW - 12, sz, 700);
  while (lines.length > 2 && sz > 4.6) { sz -= 0.4; lines = wrap(s, maxW - 12, sz, 700); }
  font(sz, 700); const w = Math.min(maxW, Math.max(...lines.map(l => ctx.measureText(l).width)) + 13), lh = sz + 1.6, h = lines.length * lh + 4.6;
  panel(5 + SL, 5, w, h, 'rgba(22,16,44,0.7)', 6);
  lines.forEach((l, i) => txt(l, 11 + SL, 5 + 2.3 + sz * 0.9 + i * lh + 0.4, sz, COL.gold, 'left', 700));
}
