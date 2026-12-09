// Autopilota per il collaudo: si carica nella pagina del gioco (vedi tools/playtest.js).
// Muove l'eroe con gli stessi tasti del giocatore, fa avanzare dialoghi e lotte premendo A
// e sceglie le voci dei menu indicate in BOT.choose.
'use strict';
window.BOT = (() => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const B = { choose: [], autoA: true, log: [], stuck: 0 };
  const busy = () => uiStack.length > 0 || mode !== 'world' || world.busy > 0;
  let tick = 0;
  setInterval(() => {
    if (!B.autoA || !busy()) { if (input.down.a && !B.manualA) release('a'); return; }
    const top = uiStack[uiStack.length - 1];
    if (top && top.constructor.name === 'HeroCreator') { top.done(); return; }
    if (top instanceof Menu && top.title) {
      for (const c of B.choose) if (c.re.test(top.title)) { const i = typeof c.i === 'function' ? c.i(top) : c.i; if (i >= 0) top.sel = i; break; }
    }
    tick++;
    if (tick % 2) press('a'); else release('a');
  }, 45);

  async function idle(maxMs = 120000) {
    const t0 = Date.now();
    while (busy() || (world.player && world.player.moving)) { if (Date.now() - t0 > maxMs) throw new Error('bloccato in uno script/lotta da ' + maxMs / 1000 + 's (mode=' + mode + ', ui=' + uiStack.map(u => u.constructor.name + (u.title ? ':' + u.title : '')).join('>') + ')'); await sleep(30); }
    await sleep(60);
  }
  // una creatura selvatica sul sentiero non blocca: andandoci contro parte la lotta (come per un giocatore)
  const walkable = (x, y) => (wildAt(x, y) ? !blocked(x, y, wildAt(x, y)) : !blocked(x, y, world.player)) && tileAt(x, y) !== 'D';
  // simula lo scivolamento sul ghiaccio
  function landing(x, y, d) {
    const [dx, dy] = DIRS[d];
    let nx = x + dx, ny = y + dy;
    if (!walkable(nx, ny)) return null;
    while (tileAt(nx, ny) === 'I') { const ax = nx + dx, ay = ny + dy; if (!walkable(ax, ay)) break; nx = ax; ny = ay; }
    return [nx, ny];
  }
  function path(goal) {
    const p = world.player, k = (x, y) => x + ',' + y;
    const prev = new Map([[k(p.x, p.y), null]]), q = [[p.x, p.y]];
    while (q.length) {
      const [x, y] = q.shift();
      if (goal(x, y)) { const out = []; let c = k(x, y); while (prev.get(c)) { out.unshift(prev.get(c).d); c = prev.get(c).from; } return out; }
      for (const d of ['up', 'down', 'left', 'right']) {
        const l = landing(x, y, d); if (!l) continue; const kk = k(l[0], l[1]);
        if (!prev.has(kk)) { prev.set(kk, { from: k(x, y), d }); q.push(l); }
      }
    }
    return null;
  }
  async function step(d) {
    const p = world.player, x0 = p.x, y0 = p.y, m0 = world.mapId;
    press(d);
    for (let i = 0; i < 20 && !p.moving && !busy() && p.x === x0 && p.y === y0; i++) await sleep(16);
    release(d);
    while (p.moving || p.sliding) await sleep(16);
    await sleep(20);
    if (busy()) await idle();
    return world.mapId !== m0;
  }
  async function face(d) { const p = world.player; if (p.dir === d) return; press(d); await sleep(40); release(d); await sleep(40); }
  // cammina finché goal(x,y) è vero; si ferma se cambia mappa o parte uno script
  async function walk(goal, label, opts = {}) {
    const m0 = world.mapId;
    for (let n = 0; n < 600; n++) {
      await idle();
      if (world.mapId !== m0) return 'map';
      const p = world.player;
      if (goal(p.x, p.y)) return 'ok';
      const ps = path(goal);
      if (!ps) { await sleep(300); if (n % 10 === 9) throw new Error(`nessun percorso verso ${label} in ${world.mapId} da ${p.x},${p.y}`); continue; }
      const changed = await step(ps[0]);
      if (changed) return 'map';
      const pk = p.x + ',' + p.y; if (pk === B._last) { if (++B.stuck > 40) { B.stuck = 0; throw new Error(`fermo in ${world.mapId} ${pk} verso ${label} (holdLock=${world.holdLock})`); } } else { B.stuck = 0; B._last = pk; }
      if (opts.stopOnScript && B._scriptSeen) return 'script';
    }
    throw new Error('troppi passi verso ' + label);
  }
  const at = (tx, ty) => (x, y) => x === tx && y === ty;
  const near = (tx, ty) => (x, y) => Math.abs(x - tx) + Math.abs(y - ty) === 1;
  async function goTo(x, y) { return walk(at(x, y), `${x},${y}`); }
  async function use(tx, ty) { // affianca e preme A verso la casella
    const r = await walk(near(tx, ty), `vicino a ${tx},${ty}`); if (r === 'map') return r;
    const p = world.player; await face(tx > p.x ? 'right' : tx < p.x ? 'left' : ty > p.y ? 'down' : 'up');
    if (tileAt(tx, ty) === 'D') { await step(p.dir); await idle(); return 'ok'; }
    press('a'); await sleep(50); release('a'); await sleep(120); await idle(); return 'ok';
  }
  async function talk(id) {
    const n = world.npcs.find(n => n.id === id); if (!n) throw new Error(`NPC ${id} non presente in ${world.mapId}`);
    return use(n.x, n.y);
  }
  // viaggio tra mappe tramite i warp (BFS sul grafo delle mappe)
  async function travel(dest) {
    for (let hop = 0; hop < 20 && world.mapId !== dest; hop++) {
      await idle();
      const prev = { [world.mapId]: null }, q = [world.mapId];
      while (q.length) { const m = q.shift(); for (const w of MAPS[m].warps || []) if (!(w.to in prev) && !(w.showIf && !G.flags[w.showIf])) { prev[w.to] = { m, w }; q.push(w.to); } }
      if (!(dest in prev)) throw new Error(`nessun warp verso ${dest} da ${world.mapId}`);
      let c = dest; while (prev[c].m !== world.mapId) c = prev[c].m;
      const next = c, ws = (MAPS[world.mapId].warps || []).filter(w => w.to === next);
      const r = await walk((x, y) => ws.some(w => w.x === x && w.y === y), 'warp verso ' + next);
      await idle();
      if (r !== 'map' && world.mapId === dest) break;
    }
    if (world.mapId !== dest) throw new Error('non arrivo a ' + dest + ' (sono in ' + world.mapId + ')');
  }
  Object.assign(B, { idle, walk, goTo, use, talk, travel, step, face, path, at, near, sleep, busy });
  return B;
})();
