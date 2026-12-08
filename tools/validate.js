// node tools/validate.js — controlla mappe e collegamenti
const fs = require('fs'); const vm = require('vm');
const ctx = {}; vm.createContext(ctx); const rd = f => fs.readFileSync(__dirname + '/../js/' + f, 'utf8');
vm.runInContext(rd('data.js') + rd('roster.js') + ';const rowCells = (y, x0, x1) => Array.from({ length: x1 - x0 + 1 }, (_, i) => [x0 + i, y]);' + rd('maps2.js') + ';const FEMALE=new Set();const EVENTS={};let battle=()=>{};let loadMap=()=>{};class Notebook{};const PEOPLE={};var tileImg=()=>{};' + rd('quests.js') + rd('isola.js') + ';this.MAPS=MAPS;this.SPECIES=SPECIES;this.MOVES=MOVES;this.ITEMS=ITEMS;', ctx);
const { MAPS, SPECIES, MOVES, ITEMS } = ctx; let err = 0; const E = m => { err++; console.log('✗ ' + m); };
const WALK = new Set(['.', ',', 'g', '=', ':', 'F', 'M', 'P', 'E', 'I', 'u']);
for (const [id, M] of Object.entries(MAPS)) {
  const w = M.tiles[0].length;
  M.tiles.forEach((r, y) => { if (r.length !== w) E(`${id} riga ${y} larga ${r.length} invece di ${w}`); });
  const t = (x, y) => (M.tiles[y] || '')[x];
  const walk = (x, y) => WALK.has(t(x, y));
  for (const wp of M.warps || []) { if (!walk(wp.x, wp.y)) E(`${id} warp ${wp.x},${wp.y} su '${t(wp.x, wp.y)}'`); const T = MAPS[wp.to]; if (!T) E(`${id} warp verso ${wp.to} inesistente`); else if (!WALK.has((T.tiles[wp.ty] || '')[wp.tx])) E(`${id}→${wp.to} arrivo ${wp.tx},${wp.ty} su '${(T.tiles[wp.ty] || '')[wp.tx]}'`); }
  for (const d of M.doors || []) if (t(d.x, d.y) !== 'D') E(`${id} porta ${d.x},${d.y} non è D`);
  for (const tr of M.triggers || []) if (!walk(tr.x, tr.y)) E(`${id} trigger ${tr.x},${tr.y} su '${t(tr.x, tr.y)}'`);
  for (const n of M.npcs || []) if (!walk(n.x, n.y)) E(`${id} npc ${n.id} su '${t(n.x, n.y)}'`);
  for (const it of [...(M.items || []), ...(M.hidden || [])]) { if (!walk(it.x, it.y)) E(`${id} oggetto ${it.id} su '${t(it.x, it.y)}'`); if (!ITEMS[it.item]) E(`${id} oggetto ${it.item} ignoto`); }
  for (const k of Object.keys(M.signs || {})) { const [x, y] = k.split(',').map(Number); if (t(x, y) !== 'S') E(`${id} cartello ${k} su '${t(x, y)}'`); }
  for (const n of M.npcs || []) if (n.trainer) for (const [s, , , fb] of n.trainer.team) if (fb && !SPECIES[fb]) E(`${id} ${n.id} ripiego ${fb}`); else if (!SPECIES[s]) E(`${id} ${n.id} specie ${s}`);
  if (M.wild) for (const [s] of M.wild.table) if (!SPECIES[s]) E(`${id} selvatico ${s}`);
  // raggiungibilità dal primo warp (senza attraversare i rovi)
  const start = (M.warps || [])[0] || M.landing; if (!start || M.puzzle) continue;
  const seen = new Set(), q = [[start.x, start.y]];
  const npcAt = (x, y) => (M.npcs || []).some(n => n.x === x && n.y === y && !n.wander);
  while (q.length) { const [x, y] = q.pop(), k = x + ',' + y; if (seen.has(k) || !walk(x, y) || npcAt(x, y)) continue; seen.add(k); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  const reach = (x, y) => seen.has(x + ',' + y);
  const hasB = M.tiles.some(r => r.includes('b'));
  for (const wp of M.warps || []) { const ok = reach(wp.x, wp.y); if (hasB && wp.to === 'borgo') { if (ok) E(`${id}: uscita verso borgo raggiungibile SENZA sciogliere i rovi`); } else if (!ok) E(`${id}: warp ${wp.x},${wp.y} irraggiungibile`); }
  for (const d of M.doors || []) if (![[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => reach(d.x + dx, d.y + dy))) E(`${id}: porta ${d.x},${d.y} irraggiungibile`);
  for (const it of [...(M.items || []), ...(M.hidden || [])]) if (!reach(it.x, it.y) && !hasB) E(`${id}: oggetto ${it.id} irraggiungibile`);
}
for (const [k, s] of Object.entries(SPECIES)) { for (const [, m] of s.learn) if (!MOVES[m]) E(`mossa ${m} di ${k}`); if (s.evo && !SPECIES[s.evo[1]]) E(`evo ${k}`); }
console.log(err ? `${err} problemi` : '✓ mappe ok');
