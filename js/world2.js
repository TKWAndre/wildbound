'use strict';
// =============================================================
//  MONDO ESTESO — temi delle zone, ghiaccio, buio, modifiche alle mappe
// =============================================================
// Nuovi tile: I ghiaccio (scivola) · u pozza di palude (si cammina, erba selvatica)
//             V valvola · A piedistallo · K scaffale/lavagna · Q sigillo · U tetto turchese
for (const t of ['I', 'u']) WALK.add(t);
WILDWALK.add('u');

function buildTiles2() {
  // --- tetto turchese (Casa delle Maree) ---
  roof('U', '#3fb8b0', '#2a8a86', '#7fe0d8');
  // --- ghiaccio ---
  build('I', 2, (g, i, r) => {
    px(g, 0, 0, '#bfe6f6', 16, 16); px(g, 0, 15, '#9ccfe6', 16, 1); px(g, 15, 0, '#9ccfe6', 1, 16);
    for (let k = 0; k < 3; k++) { const x = Math.floor(r() * 12), y = Math.floor(r() * 12); px(g, x, y + 2, '#ffffff', 3, 1); px(g, x + 1, y + 1, '#ffffff'); }
    if (i) { px(g, 3, 11, '#e6f8ff', 6, 1); px(g, 9, 12, '#e6f8ff', 3, 1); }
  });
  // --- palude ---
  build('u', 2, (g, i, r) => {
    grass(g, r, '#5a7a4a', '#4a6a3e', '#6e8e58');
    disc(g, 8, 9, 5.5, '#3e5a3a'); disc(g, 8, 9, 4.6, '#4f7a5a'); px(g, 5 + i * 2, 7, '#9ad0a0', 3, 1);
  });
  // --- oggetti interattivi ---
  build('V', 1, g => {
    floorT(g, '#6a8a9a', '#56748a', '#62808e');
    px(g, 7, 6, '#4a4a5a', 2, 9); disc(g, 8, 6, 5, '#1a1426'); disc(g, 8, 6, 4.2, '#d9534f'); disc(g, 8, 6, 1.6, '#ffd166');
    px(g, 3, 6, '#b03a3a', 10, 1); px(g, 8, 1, '#b03a3a', 1, 10);
  });
  build('A', 1, g => {
    floorT(g); px(g, 3, 6, '#1a1426', 10, 9); px(g, 4, 7, '#efe3c8', 8, 7); px(g, 4, 7, '#ffffff', 8, 1);
    disc(g, 8, 5, 3.6, '#1a1426'); disc(g, 8, 5, 2.8, '#7fd8ff'); px(g, 7, 4, '#ffffff');
  });
  build('K', 1, g => {
    px(g, 0, 0, '#5a3a20', 16, 16); px(g, 1, 1, '#8a5a32', 14, 14);
    for (const y of [4, 9, 14]) px(g, 1, y, '#5a3a20', 14, 1);
    const cs = ['#d9534f', '#5b7fc7', '#ffd166', '#3fb8b0', '#b18cff'];
    for (const [y0] of [[1], [5], [10]]) for (let x = 2; x < 14; x += 2) px(g, x, y0, cs[(x + y0) % 5], 1, 3);
  });
  build('Q', 1, g => {
    px(g, 0, 0, '#1e1a3a', 16, 16); px(g, 1, 1, '#3a3266', 14, 14);
    disc(g, 8, 8, 5.5, '#120e2a'); disc(g, 8, 8, 4.5, '#5a4ab0');
    for (const [x, y] of [[8, 3], [13, 8], [8, 13], [3, 8]]) px(g, x - 1, y - 1, '#ffd166', 2, 2);
  });
  // --- neve ---
  const snow = (g, r) => { px(g, 0, 0, '#eef6ff', 16, 16); for (let k = 0; k < 5; k++) px(g, Math.floor(r() * 16), Math.floor(r() * 16), k % 2 ? '#d4e4f4' : '#ffffff'); };
  build('._snow', 4, (g, i, r) => snow(g, r));
  build(',_snow', 2, (g, i, r) => { snow(g, r); for (let k = 0; k < 2; k++) { const x = 3 + Math.floor(r() * 10), y = 3 + Math.floor(r() * 10); px(g, x, y, '#7fc8ff'); px(g, x - 1, y, '#bfe6ff'); px(g, x + 1, y, '#bfe6ff'); px(g, x, y - 1, '#bfe6ff'); } });
  build('g_snow', 2, (g, f) => {
    px(g, 0, 0, '#dfeefa', 16, 16);
    for (const [ox, oy] of [[0, 1], [8, 1], [4, 9], [12, 9], [-4, 9]]) CLUMP.forEach((row, y) => {
      for (let x = 0; x < 8; x++) { const ch = row[x]; if (ch === '.') continue; const sx = ox + x + (f && y < 2 ? 1 : 0); if (sx < 0 || sx > 15) continue; px(g, sx, oy + y, ch === 'l' ? '#ffffff' : '#5a8aa0'); }
    });
  });
  build('T_snow', 1, (g, i, r) => {
    snow(g, r); px(g, 7, 12, '#6b4224', 2, 4);
    const tri = (y0, w, c) => { for (let y = 0; y < 4; y++) px(g, 8 - Math.floor((w * (y + 1)) / 8), y0 + y, c, Math.floor((w * (y + 1)) / 4), 1); };
    tri(1, 6, '#1f5a4a'); tri(4, 9, '#1f5a4a'); tri(8, 12, '#1a4a3e');
    px(g, 6, 2, '#ffffff', 4, 1); px(g, 4, 5, '#ffffff', 3, 1); px(g, 10, 6, '#ffffff', 2, 1); px(g, 3, 9, '#ffffff', 4, 1); px(g, 10, 10, '#ffffff', 3, 1);
  });
  build('r_snow', 1, (g, i, r) => { snow(g, r); rockOn(g); px(g, 4, 3, '#ffffff', 7, 2); });
  build('=_snow', 3, (g, i, r) => { px(g, 0, 0, '#c8d8e8', 16, 16); for (let k = 0; k < 6; k++) px(g, Math.floor(r() * 16), Math.floor(r() * 16), k % 2 ? '#b0c4d8' : '#e0ecf8'); });
  build('~_snow', 4, (g, f) => { px(g, 0, 0, '#2a6a8a', 16, 16); const o = f * 2; for (const [x, y] of [[2, 3], [10, 7], [4, 11]]) px(g, (x + o) % 16, y, '#8ad0f0', 3, 1); });
  // --- palude ---
  build('._marsh', 4, (g, i, r) => grass(g, r, '#5f8a4a', '#4a7038', '#7aa05a'));
  build(',_marsh', 2, (g, i, r) => { grass(g, r, '#5f8a4a', '#4a7038', '#7aa05a'); const x = 4 + Math.floor(r() * 8), y = 5 + Math.floor(r() * 6); px(g, x, y, '#f0e0c0', 1, 3); px(g, x - 2, y - 1, '#d94a6a', 5, 2); px(g, x - 1, y - 2, '#ff7a9a', 3, 1); });
  build('g_marsh', 2, (g, f) => {
    px(g, 0, 0, '#4a7038', 16, 16);
    for (let x = 1; x < 16; x += 3) { const h = 8 + (x * 7) % 5; px(g, x + (f && x % 2 ? 1 : 0), 16 - h, '#8aa04a', 1, h); px(g, x + (f && x % 2 ? 1 : 0), 16 - h, '#a07a4a', 1, 2); }
  });
  build('T_marsh', 1, (g, i, r) => {
    grass(g, r, '#5f8a4a', '#4a7038', '#7aa05a');
    px(g, 7, 6, '#4a3a2a', 3, 10); px(g, 4, 5, '#4a3a2a', 3, 2); px(g, 10, 3, '#4a3a2a', 3, 2); px(g, 9, 4, '#4a3a2a', 1, 3);
    disc(g, 6, 4, 3.2, '#3a5a3a'); disc(g, 11, 2.5, 2.6, '#3a5a3a'); px(g, 5, 7, '#6a8a5a', 1, 4); px(g, 12, 5, '#6a8a5a', 1, 3);
  });
  build('r_marsh', 1, (g, i, r) => { grass(g, r, '#5f8a4a', '#4a7038', '#7aa05a'); rockOn(g); px(g, 4, 4, '#5a8a4a', 6, 2); });
  build('=_marsh', 3, (g, i) => { px(g, 0, 0, '#4a7038', 16, 16); for (let x = 0; x < 16; x += 4) { px(g, x, 1, '#8a6038', 3, 14); px(g, x, 1, '#a87a48', 3, 1); } });
  build('~_marsh', 4, (g, f) => { px(g, 0, 0, '#3e5a46', 16, 16); const o = f * 2; for (const [x, y] of [[2, 3], [10, 7], [4, 11], [12, 14]]) px(g, (x + o) % 16, y, '#6e9a6a', 3, 1); px(g, (5 + o) % 14, 9, '#9ad0a0', 2, 2); });
  // --- deserto ---
  const sand = (g, r) => { px(g, 0, 0, '#ecc884', 16, 16); for (let k = 0; k < 6; k++) px(g, Math.floor(r() * 16), Math.floor(r() * 16), k % 2 ? '#d8b070' : '#f6dca0'); };
  build('._desert', 4, (g, i, r) => sand(g, r));
  build(',_desert', 2, (g, i, r) => { sand(g, r); px(g, 4, 9, '#ff7a4a'); px(g, 3, 9, '#ffb03a'); px(g, 5, 9, '#ffb03a'); px(g, 11, 5, '#b0a080', 2, 1); });
  build('g_desert', 2, (g, f) => {
    px(g, 0, 0, '#e0b874', 16, 16);
    for (let x = 1; x < 16; x += 3) { const h = 6 + (x * 5) % 6; px(g, x + (f && x % 2 ? 1 : 0), 16 - h, '#b8a040', 1, h); px(g, x - 1, 16 - h + 2, '#c8b050', 1, 2); }
  });
  build('T_desert', 1, (g, i, r) => {
    sand(g, r); px(g, 6, 3, '#1a1426', 5, 13); px(g, 7, 2, '#1a1426', 3, 1); px(g, 7, 3, '#4aa05a', 3, 13); px(g, 7, 3, '#6ac07a', 1, 12);
    px(g, 2, 6, '#1a1426', 5, 4); px(g, 3, 6, '#4aa05a', 3, 3); px(g, 2, 4, '#1a1426', 3, 3); px(g, 3, 4, '#4aa05a', 1, 3);
    px(g, 10, 8, '#1a1426', 4, 3); px(g, 10, 8, '#4aa05a', 3, 2); px(g, 12, 6, '#1a1426', 2, 3); px(g, 12, 6, '#4aa05a', 1, 3); px(g, 8, 1, '#ff7aa0', 2, 1);
  });
  build('r_desert', 1, (g, i, r) => { sand(g, r); disc(g, 8, 9, 6.6, '#5a3020'); disc(g, 8, 8.5, 5.8, '#c8703a'); disc(g, 9.5, 10.5, 3.6, '#a0502a'); disc(g, 6, 6, 2, '#e8a060'); });
  build('=_desert', 3, (g, i, r) => { px(g, 0, 0, '#d8a868', 16, 16); for (let k = 0; k < 6; k++) px(g, Math.floor(r() * 16), Math.floor(r() * 16), k % 2 ? '#c09050' : '#e8c080'); });
  build('~_desert', 4, (g, f) => { px(g, 0, 0, '#3aa8c8', 16, 16); const o = f * 2; for (const [x, y] of [[2, 3], [10, 7], [4, 11]]) px(g, (x + o) % 16, y, '#a8eaff', 3, 1); });
  // --- interni a tema: grotta, abisso, fari ---
  const wallT = (c0, c1, c2) => g => { px(g, 0, 0, c0, 16, 16); for (let y = 3; y < 16; y += 4) px(g, 0, y, c1, 16, 1); for (let y = 0; y < 16; y += 4) px(g, ((y / 4) % 2) * 8 + 3, y, c1, 1, 3); px(g, 0, 0, c2, 16, 1); };
  build('F_cave', 3, (g, i, r) => { px(g, 0, 0, '#5a5048', 16, 16); for (let k = 0; k < 7; k++) px(g, Math.floor(r() * 16), Math.floor(r() * 16), k % 2 ? '#4a4038' : '#6e6258'); });
  build('X_cave', 1, (g, i, r) => { px(g, 0, 0, '#2a2420', 16, 16); disc(g, 5, 6, 5, '#3e3630'); disc(g, 12, 11, 5, '#3a322c'); px(g, 3, 3, '#5a5048', 3, 1); px(g, 10, 8, '#4e463e', 3, 1); });
  build('g_cave', 2, (g, f, r) => { px(g, 0, 0, '#4a4440', 16, 16); for (let k = 0; k < 9; k++) { const x = (k * 5 + 2) % 15, y = (k * 7 + 3) % 14; px(g, x, y + (f && k % 2 ? 1 : 0), k % 3 ? '#4ad0a0' : '#a0ffd8', 2, 2); } });
  build('r_cave', 1, g => { px(g, 0, 0, '#5a5048', 16, 16); for (let y = 2; y < 15; y++) { const w = Math.max(1, Math.floor((y - 1) / 2)); px(g, 8 - w, y, '#2e2824', w * 2, 1); px(g, 8 - w + 1, y, '#8a7e70', Math.max(1, w - 1), 1); } });
  build('~_cave', 4, (g, f) => { px(g, 0, 0, '#1e3a5a', 16, 16); const o = f * 2; for (const [x, y] of [[2, 3], [10, 7], [4, 11]]) px(g, (x + o) % 16, y, '#4a8ac0', 3, 1); });
  build('F_abyss', 3, (g, i, r) => { px(g, 0, 0, '#2a3a6a', 16, 16); for (let k = 0; k < 6; k++) px(g, Math.floor(r() * 16), Math.floor(r() * 16), k % 2 ? '#22305a' : '#3a4c80'); if (i === 2) { px(g, 4, 6, '#3a8a7a', 1, 6); px(g, 5, 8, '#3a8a7a', 1, 4); } });
  build('X_abyss', 1, wallT('#1a2040', '#121630', '#4a3a8a'));
  build('r_abyss', 1, g => { px(g, 0, 0, '#2a3a6a', 16, 16); for (const [x, h, c] of [[4, 10, '#ff7aa0'], [8, 13, '#ff9ab8'], [11, 8, '#d95f88']]) { px(g, x, 15 - h, c, 2, h); px(g, x - 1, 15 - h + 2, c, 1, 2); px(g, x + 2, 15 - h + 4, c, 1, 2); } });
  build('g_abyss', 2, (g, f) => { px(g, 0, 0, '#22305a', 16, 16); for (let x = 1; x < 16; x += 3) { const h = 7 + (x * 7) % 6; for (let y = 0; y < h; y++) px(g, x + (Math.sin((y + f * 2) * 0.8) > 0 ? 1 : 0), 15 - y, '#3aa88a'); } });
  build('~_abyss', 4, (g, f) => { px(g, 0, 0, '#121a40', 16, 16); const o = f * 2; for (const [x, y] of [[2, 3], [10, 7], [4, 11]]) px(g, (x + o) % 16, y, '#3a4a9a', 3, 1); });
  build('F_tsea', 1, g => floorT(g, '#6a8a9a', '#56748a', '#62808e'));
  build('X_tsea', 1, wallT('#2e4a5c', '#203848', '#4a7088'));
  build('F_tice', 1, g => floorT(g, '#c8dcec', '#a8c0d8', '#b8d0e4'));
  build('X_tice', 1, wallT('#5a7a9a', '#46627e', '#9ac0e0'));
  build('F_tsun', 1, g => floorT(g, '#e0b880', '#c89a60', '#d8ac70'));
  build('X_tsun', 1, wallT('#a0603a', '#804a2a', '#e09060'));
  build('F_lab', 1, g => floorT(g, '#d8c8a8', '#bca888', '#ccb898'));
  build('X_lab', 1, wallT('#4a8a8a', '#3a7070', '#7ac0b8'));
}
// tile con tema della zona (se esiste una variante)
function themeTile(t, tx, ty) {
  const th = world.map && world.map.theme; if (!th) return null;
  const set = TILE[t + '_' + th]; if (!set) return null;
  const h = ((tx * 73856093) ^ (ty * 19349663)) >>> 0;
  if (t === 'g') return set[Math.floor(world.t * 1.6 + (tx + ty) * 0.35) % set.length];
  if (t === '~') return set[Math.floor(world.t * 2.5 + tx * 0.5) % set.length];
  return set[h % set.length];
}
// modifiche persistenti alle mappe (valvole, sigilli, passaggi segreti)
function applyMods() {
  const M = world.map; if (!M.mods) return;
  for (const md of M.mods) {
    if (!G.flags[md.flag]) continue;
    for (const [x, y] of md.cells) { const row = world.grid[y]; if (row) world.grid[y] = row.slice(0, x) + md.t + row.slice(x + 1); }
  }
  world.gcells = [];
  for (let yy = 0; yy < world.h; yy++) for (let xx = 0; xx < world.w; xx++) if (world.grid[yy][xx] === 'g') world.gcells.push([xx, yy]);
}
function setTile(x, y, t) { const row = world.grid[y]; world.grid[y] = row.slice(0, x) + t + row.slice(x + 1); }
const rowCells = (y, x0, x1) => Array.from({ length: x1 - x0 + 1 }, (_, i) => [x0 + i, y]);

// ---------- buio (grotte, abisso): la squadra illumina ----------
const darkBuf = document.createElement('canvas'), dbx = darkBuf.getContext('2d');
function lightRadius() {
  const m = G.party[0]; if (!m) return 26;
  const t = SPECIES[m.sp].t; return ['Fiamma', 'Luce', 'Tuono'].includes(t) ? 62 : 34;
}
function drawDarkness() {
  const d = world.map.darkness; if (!d) return;
  if (darkBuf.width !== W || darkBuf.height !== H) { darkBuf.width = W; darkBuf.height = H; }
  const p = world.player, x = p.px - world.cam.x + 8, y = p.py - world.cam.y + 8;
  const r = lightRadius() * (1 + Math.sin(world.t * 3) * 0.03);
  dbx.globalCompositeOperation = 'source-over'; dbx.clearRect(0, 0, W, H);
  dbx.fillStyle = `rgba(4,2,12,${d})`; dbx.fillRect(0, 0, W, H);
  dbx.globalCompositeOperation = 'destination-out';
  const g = dbx.createRadialGradient(x, y, r * 0.35, x, y, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  dbx.fillStyle = g; dbx.fillRect(0, 0, W, H);
  // le creature luminose nel buio
  for (const q of world.particles) if (q.glow) { const gg = dbx.createRadialGradient(q.x - world.cam.x, q.y - world.cam.y, 0, q.x - world.cam.x, q.y - world.cam.y, 8); gg.addColorStop(0, 'rgba(0,0,0,0.8)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); dbx.fillStyle = gg; dbx.fillRect(q.x - world.cam.x - 8, q.y - world.cam.y - 8, 16, 16); }
  ctx.drawImage(darkBuf, 0, 0, W, H);
}

// ---------- ghiaccio: si scivola fino al primo ostacolo ----------
function trySlide() {
  const p = world.player;
  if (tileAt(p.x, p.y) !== 'I') { p.sliding = false; return false; }
  const [dx, dy] = DIRS[p.dir], nx = p.x + dx, ny = p.y + dy;
  if (blocked(nx, ny, p) || tileAt(nx, ny) === 'D' || wildAt(nx, ny)) { p.sliding = false; return false; }
  const ox = p.x, oy = p.y, f = world.follower;
  beginMove(p, p.dir, 0.075); p.sliding = true;
  if (followerOn()) { f.x = ox; f.y = oy; f.px = ox * TS; f.py = oy * TS; f.dir = p.dir; }
  if (Math.random() < 0.6) world.particles.push({ x: ox * TS + 8, y: oy * TS + 14, vx: -dx * 20 + (Math.random() - .5) * 10, vy: -8, g: 30, life: 0.4, col: '#ffffff', s: 1 });
  return true;
}
