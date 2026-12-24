// Collaudo automatico: gioca la storia dall'inizio al finale in formato iPhone orizzontale.
//   python3 -m http.server 8123   (in un altro terminale, dalla cartella del gioco)
//   node tools/playtest.js [indirizzo] [--from=N] [--shots=cartella]
// Segnala errori JavaScript, script bloccati e passi della storia che non sbloccano il flag atteso.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const URL = process.argv.find(a => a.startsWith('http')) || 'http://localhost:8123/?ora=day';
const SHOTS = (process.argv.find(a => a.startsWith('--shots=')) || '--shots=/tmp/wildbound-shots').slice(8);
fs.mkdirSync(SHOTS, { recursive: true });

// Ogni passo: [descrizione, codice da eseguire nella pagina, flag atteso alla fine]
const R = require('./playtest_route.js');

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ bypassCSP: true,  viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', e => errors.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  p.on('dialog', d => d.dismiss());
  await p.goto(URL); await p.waitForTimeout(2500);
  // --mappa=nomi-prova.json gioca la versione offuscata (tools/build-site.sh --prova): i nomi interni diventano rimandi a quelli nuovi
  const MAP = process.argv.find(a => a.startsWith('--mappa='));
  if (MAP) await p.addScriptTag({ content: JSON.parse(fs.readFileSync(MAP.slice(8), 'utf8')).map(([o, n]) => `try{Object.defineProperty(window,${JSON.stringify(o)},{configurable:true,get:()=>${n},set:v=>{${n}=v}})}catch(_){}`).join('\n') });
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'autopilot.js'), 'utf8') });
  await p.evaluate(R.setup);
  // --from=N riparte dal salvataggio fatto dopo il passo N-1 (i salvataggi si scrivono in SHOTS)
  const FROM = +((process.argv.find(a => a.startsWith('--from=')) || '--from=1').slice(7));
  const TO = +((process.argv.find(a => a.startsWith('--to=')) || '--to=999').slice(5)); // --to=N si ferma dopo il passo N: più tratti possono girare insieme
  if (FROM > 1) {
    const snap = fs.readFileSync(`${SHOTS}/save_${String(FROM - 1).padStart(2, '0')}.json`, 'utf8');
    await p.evaluate(s => { localStorage.setItem(SAVE_KEY, s); uiStack.length = 0; world.busy = 0; loadSave(); questMigrate && questMigrate(); startWorld(G.map, G.x, G.y, G.dir); }, snap);
    await p.waitForTimeout(1500);
  }
  let ok = 0, fail = 0, n = 0;
  for (const [desc, code, flag] of R.steps) {
    n++;
    if (n < FROM) continue;
    if (n > TO) break;
    const before = errors.length, t0 = Date.now();
    let res = 'ok';
    try {
      await p.evaluate(`(async () => { const { idle, walk, goTo, use, talk, travel, step, face, sleep } = BOT; ${code}; await idle(); })()`);
      if (flag && !(await p.evaluate(f => f.split('|').some(x => (x.startsWith('!') ? !G.flags[x.slice(1)] : !!G.flags[x])), flag))) res = `flag ${flag} non attivo`;
    } catch (e) { res = String(e.message || e).split('\n')[0]; }
    const errs = errors.slice(before);
    if (errs.length && res === 'ok') res = 'errori JS';
    const st = await p.evaluate(() => `${world.mapId} (${world.player && world.player.x},${world.player && world.player.y}) · ${G.party.map(m => SPECIES[m.sp].n + ' ' + m.lv).join(', ')} · obiettivo: ${G.goal}`).catch(() => '?');
    const sec = ((Date.now() - t0) / 1000).toFixed(0);
    if (res === 'ok') fs.writeFileSync(`${SHOTS}/save_${String(n).padStart(2, '0')}.json`, await p.evaluate(() => { save(true); return localStorage.getItem(SAVE_KEY); }));
    if (res === 'ok') { ok++; console.log(`✓ ${n}. ${desc} [${sec}s] · ${st.split(' · ')[1] || ''}`); }
    else {
      fail++; console.log(`✗ ${n}. ${desc} [${sec}s] → ${res}\n     ${st}`); errs.forEach(e => console.log('     ' + e));
      await p.screenshot({ path: `${SHOTS}/fail_${String(n).padStart(2, '0')}.png` });
      if (R.stopOnFail) break;
    }
    if (R.shotsAt && R.shotsAt.includes(n)) await p.screenshot({ path: `${SHOTS}/step_${String(n).padStart(2, '0')}.png` });
  }
  console.log(`\n${ok} passi riusciti, ${fail} falliti su ${R.steps.length}`);
  await p.screenshot({ path: `${SHOTS}/fine.png` });
  await b.close();
  process.exit(fail ? 1 : 0);
})();
