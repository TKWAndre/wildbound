'use strict';
// =============================================================
//  STORIA — Capitolo 1: «Il Faro di Levante»
// =============================================================
const NONNA = { who: 'Nonna Ines', face: { look: 'nonna' } };
const MIRA = { who: 'Mira', face: { look: 'mira' } };
const VESPER = { who: 'Ser Vesper', face: { look: 'vesper' } };
const npcById = id => world.npcs.find(n => n.id === id);
const lead = () => G.party[0];
function setGoal(g) { G.goal = g; if (g) toast('Nuovo obiettivo'); }
async function stepBack(dir) { const p = world.player; beginMove(p, dir, 0.2); await until(() => !p.moving); }
async function folHop(mood = 'happy', bubble = '!') { const f = world.follower; f.hop = 1; f.bubble = bubble; f.bubbleT = 1.2; f.idleMood = mood; if (G.party[0]) Sound.sfx('cry', DEX_ORDER.indexOf(G.party[0].sp)); await wait(450); }

const EVENTS = {
  // ---------------- Approdo Salino ----------------
  async parlaNonna(npc) {
    if (!G.flags.uovo1) {
      await say(['Quella luce dorata è caduta vicino al pontile, sulla spiaggia.', 'Vai a vedere, ma stai attento ai fulmini!'], NONNA);
      return;
    }
    if (!G.flags.faro1) {
      await say(['Venite qui, voi due. Una tazza di tè d\'alghe e via la stanchezza.'], NONNA);
      await fadeTo(1, 250); healAll(); Sound.sfx('heal'); G.lastHeal = { map: 'approdo', x: 6, y: 6 }; await fadeTo(0, 250);
      await say(['Ecco fatto. La strada per il Borgo Mulino è a est, oltre le dune.', 'Se senti freddo dentro, quando la nebbia si fa fitta... stringi forte la tua squadra.'], NONNA);
    } else {
      await fadeTo(1, 250); healAll(); Sound.sfx('heal'); await fadeTo(0, 250);
      await say([`Il Faro brilla di nuovo... e tu sei ${gx('tornato tutto intero', 'tornata tutta intera')}.`, 'Tuo nonno ne sarebbe stato fiero. Lui diceva sempre: «Ogni Wildling trova la sua strada verso casa».'], NONNA);
    }
  },
  async casaNonna() {
    Sound.sfx('door');
    if (!G.flags.uovo1) { await say(['Non è il momento di tornare a letto! C\'è quella luce sulla spiaggia...']); return; }
    await fadeTo(1, 250); healAll(); Sound.sfx('heal'); G.lastHeal = { map: 'approdo', x: 5, y: 5 };
    await say(['Casa. Odore di pane e di sale. Ti sdrai un attimo sul tuo vecchio letto...', 'La squadra si riposa completamente.']);
    await fadeTo(0, 250);
  },
  async casaPesca() { Sound.sfx('bump'); await say(['La casa di Remo il pescatore. Dalla finestra si vede una rete piena di conchiglie... e nessun pesce.']); },
  async bloccoUscita() {
    if (G.flags.uovo) return;
    Sound.sfx('thunder'); FX.flash = 0.6; tween(FX, 'flash', 0, 400);
    await say(['Il vento della tempesta ti spinge indietro!', 'Prima vai a vedere cos\'era quella luce caduta sulla spiaggia.']);
    await stepBack('left');
  },
  async uovo() {
    const e = world.egg;
    await say(['Tra la sabbia bagnata c\'è un uovo tiepido, coperto di piccole scintille dorate.', 'Sembra... che respiri.']);
    if (!(await ask('Raccogli l\'uovo?'))) { await say(['L\'uovo trema appena, come se ti chiamasse.']); return; }
    e.shake = 0.3; Sound.sfx('crack'); await wait(700);
    e.shake = 0.6; e.cracks = true; Sound.sfx('crack'); await wait(600);
    Sound.sfx('thunder'); FX.flash = 1; await wait(120); tween(FX, 'flash', 0, 800);
    world.egg = null; G.flags.uovo1 = true;
    const m = makeMon('scintillo', 5); m.ami = 90;
    G.party.push(m); G.seen.scintillo = G.caught.scintillo = true;
    placeFollower();
    const f = world.follower, p = world.player;
    f.x = e.x; f.y = e.y; f.px = e.x * TS; f.py = e.y * TS; faceTo(f, OPP[p.dir]);
    await folHop('happy', '!');
    await say(['Dall\'uovo salta fuori un cucciolo crepitante di elettricità!', 'Starnutisce una scintilla... poi ti guarda dritto negli occhi.'], { face: { mon: 'scintillo', mood: 'happy' } });
    await say([`È un Kibolt! Ti si arrampica addosso come se ti conoscesse da sempre.`]);
    if (await ask('Vuoi dargli un nome?')) { const r = safePrompt('Nome del tuo compagno', 'Kibolt'); const n = (r || '').trim().slice(0, 12); if (n) m.nick = n; }
    f.bubble = '♥'; f.bubbleT = 1.5; Sound.sfx('heart'); await wait(500);
    await say([`${nm(m)} trema per il freddo della tempesta. Meglio tornare a casa...`]);
    // --- il mattino dopo ---
    await fadeTo(1, 600); Sound.play(null); await wait(500);
    G.flags.uovo = true;
    loadMap('approdo', 6, 6, 'up'); healAll();
    const nonna = npcById('nonna'); if (nonna) faceTo(nonna, 'down');
    mode = 'world'; await wait(300); await fadeTo(0, 700);
    world.banner = { text: 'Il mattino dopo...', t: 2.6 };
    await wait(800);
    await say([`Buongiorno, dormiglioni! ${nm(m)} ha già mangiato tre dei miei biscotti.`, 'Sai, un tempo nascevano creature dai fulmini ogni estate. Tuo nonno le chiamava «Wildling».'], NONNA);
    await say(['Ma da tre lune il Faro di Levante è spento. E da allora sale la Quiete.', 'Una nebbia grigia che ruba alle creature il loro Canto: la voce, i colori, la voglia di giocare.', 'Le creature avvolte dalla Quiete diventano grigie e ostili. Se le sconfiggi, però, la nebbia si spezza e tornano sé stesse.'], NONNA);
    await say(['Tre giorni fa ho visto delle figure incappucciate salire verso il Faro, oltre il Borgo Mulino.', `${nm(m)} è nato da un fulmine: il suo Canto è fortissimo. Forse è proprio quello che serve.`, 'Tieni. Erano di tuo nonno.'], NONNA);
    addItem('sfera', 5); addItem('pozione', 3); addItem('biscotto', 2); Sound.sfx('item');
    await say(['Ricevi 5 × Sfera Legame, 3 × Tonico e 2 × Biscotto Salato!']);
    await say(['Con le Sfere Legame puoi chiedere alle creature selvatiche di venire con te. Quelle grigie, però, non ti sentono finché non spezzi la Quiete.', 'E se perdi la strada, torna da me. Qui c\'è sempre un tè caldo.'], NONNA);
    G.lastHeal = { map: 'approdo', x: 6, y: 6 };
    setGoal('Attraversa le Dune verso il Borgo Mulino');
    save(true);
  },

  // ---------------- Bosco Sussurro ----------------
  async incontroMira() {
    const p = world.player;
    Sound.sfx('alert'); Sound.play(null);
    const mira = makeEnt({ x: 17, y: p.y, dir: 'left', spr: charSprite('mira'), face: 'left' });
    const gl = makeEnt({ x: 19, y: p.y, dir: 'left', mon: 'ombrino', grey: true, face: 'left', seed: 3 });
    world.extra.push(mira, gl);
    faceTo(p, 'right');
    await say(['Aiutoooo!'], { who: '???' });
    const run = walkTo(mira, p.x + 1, p.y, 0.12); await wait(240); walkTo(gl, p.x + 3, p.y, 0.16); await run;
    faceTo(mira, 'left');
    await say(['Tu! Hai una creatura? Quel Fumbo è avvolto dalla Quiete e non mi molla più!', 'Ti prego, fallo tornare in sé!'], MIRA);
    await walkTo(mira, p.x - 1, p.y === 8 ? 9 : 8, 0.12, true); faceTo(mira, 'right');
    await walkTo(gl, p.x + 1, p.y, 0.2); faceTo(gl, 'left');
    gl.mood = 'attack'; await wait(300);
    const foe = makeMon('ombrino', 7, true);
    const res = await battle({ wild: foe, noRun: true });
    world.extra = [];
    if (res === 'lose') return;
    const m2 = makeEnt({ x: p.x + 1, y: p.y, dir: 'left', spr: charSprite('mira'), face: 'left' });
    world.extra.push(m2);
    await say(['Wow... il grigio è sparito! Era solo un Fumbo spaventato, in fondo.', 'Io sono Mira, apprendista del vecchio guardiano del Faro. Ehm, ex guardiano. È sparito anche lui.'], MIRA);
    await say([`E quello è il tuo compagno? ${nm(lead())}... che Canto potente! Lo sento fin qui.`, 'Senti, prendi questo. È un Diapason del Canto: vibra quando lo avvicini alla Quiete.', 'Da sola non riesco a usarlo, ma con un Canto forte come il suo... potresti sciogliere i rovi grigi che bloccano il sentiero!'], MIRA);
    G.flags.eco = true; Sound.sfx('item');
    await say(['Ricevi il Diapason del Canto! Puoi sciogliere i rovi grigi esaminandoli.']);
    await say(['Io corro avanti al Borgo Mulino ad avvisare tutti. Ci vediamo là!'], MIRA);
    await walkTo(m2, p.x + 9, p.y, 0.12);
    world.extra = [];
    G.flags.mira1 = true; setGoal('Sciogli i rovi grigi e raggiungi il Borgo Mulino');
    Sound.play(musicFor()); save(true);
  },
  async rovi(tx, ty) {
    if (!G.flags.eco) { await say(['Rovi grigi, freddi al tatto. Sembrano fatti di silenzio.', 'Le spine si muovono appena, come se dormissero.']); return; }
    if (!lead()) return;
    await say([`Il Diapason del Canto vibra forte... ${nm(lead())}, fai sentire la tua voce!`]);
    await folHop('attack', '!'); Sound.sfx('bramble');
    const cells = []; const seen = new Set(); const q = [[tx, ty]];
    while (q.length) { const [x, y] = q.pop(); const k = x + ',' + y; if (seen.has(k)) continue; seen.add(k); if (tileAt(x, y) !== 'b') continue; cells.push([x, y]); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
    for (const [x, y] of cells) {
      G.flags[`br_${world.mapId}_${x}_${y}`] = true;
      const row = world.grid[y]; world.grid[y] = row.slice(0, x) + '=' + row.slice(x + 1);
      for (let i = 0; i < 10; i++) world.particles.push({ x: x * TS + 8, y: y * TS + 8, vx: (Math.random() - .5) * 60, vy: -30 - Math.random() * 40, g: 60, life: 0.8, col: pick(['#fff3a0', '#7ff0ff', '#c8c0d8']), s: 1.5 });
    }
    lead().ami = Math.min(255, (lead().ami || 0) + 3);
    await say(['I rovi si sciolgono in una pioggia di scintille! Il sentiero è libero.']);
    if (/^Sciogli i rovi/.test(G.goal || '')) setGoal('Raggiungi il Borgo Mulino');
    save(true);
  },

  // ---------------- Borgo Mulino ----------------
  async sfidaMira() {
    const p = world.player, mira = npcById('mira'); if (!mira) return;
    Sound.sfx('alert'); mira.bubble = '!'; await wait(500); mira.bubble = null;
    await walkTo(mira, p.x, p.y - 1, 0.15); faceTo(mira, 'down'); faceTo(p, 'up');
    await say([`${G.name}! Ce l'hai fatta! Ho avvisato tutti: il Borgo è in pensiero per il Faro.`, 'Vuoi salire lassù, vero? Lassù ci sono i Silenti, quelli incappucciati...', `Prima però fammi vedere se sei ${gx('pronto', 'pronta')}. Non ti lascio andare a farti male!`], MIRA);
    const res = await battle({ trainer: { name: 'Mira', look: 'mira', money: 400, lose: [`Ok, ok! Sei ${gx('pronto', 'pronta')}. Più che ${gx('pronto', 'pronta')}.`], team: [makeMon('ciottolo', 11), makeMon('gocciola', 11)] } });
    if (res !== 'win') return;
    G.flags.mira2 = true;
    await say(['Il guardiano diceva che il Faro non è solo una luce: è una voce.', 'Dentro la lanterna dorme una creatura antichissima. Se i Silenti l\'hanno addormentata, è per quello che sale la Quiete.'], MIRA);
    addItem('superpoz', 3); Sound.sfx('item');
    await say(['Prendi questi, ti serviranno. Passa dal Centro Cura, quello col tetto rosa, e fai scorta di Tonici al Market!'], MIRA);
    await say(['Ricevi 3 × Gran Tonico!']);
    await say(['Io resto qui a proteggere il Borgo. Vai, e torna con la luce!'], MIRA);
    await walkTo(mira, p.x - 3, p.y - 1, 0.15); mira.x = -10; world.npcs = world.npcs.filter(n => n !== mira);
    setGoal('Sali sul Faro di Levante, a nord del Borgo');
    save(true);
  },
  async centro() {
    Sound.sfx('door');
    const N = { who: 'Infermiera Opale', face: { look: 'nurse' } };
    await say([`${gx('Benvenuto', 'Benvenuta')} al Centro Cura del Borgo Mulino!`], N);
    for (;;) {
      const c = await openUI(new Menu([{ label: 'Cura la squadra' }, { label: 'Negozio' }, { label: 'Deposito' }, { label: 'Arrivederci' }], { title: 'Cosa desideri?', w: 120, x: () => W - 126, y: () => 10 }));
      if (c === 0) {
        await fadeTo(0.7, 250); for (let i = 0; i < 3; i++) { Sound.sfx('heal'); await wait(260); } healAll(); await fadeTo(0, 250);
        G.lastHeal = { map: 'borgo', x: 5, y: 13 };
        await say(['Ecco fatto, tutti in piena forma! Tornate quando volete.'], N);
      } else if (c === 1) await shop();
      else if (c === 2) await depositMenu();
      else break;
    }
    await say(['A presto, e attenzione alla nebbia!'], N);
  },
  async mulino() {
    Sound.sfx('door');
    if (!G.flags.faro1) await say(['Dentro il mulino le macine girano lente. La farina che cade è grigia come cenere.']);
    else {
      await say(['Dentro il mulino profuma di pane. La farina è tornata bianca!']);
      if (!G.flags.giftMulino) { G.flags.giftMulino = true; addItem('biscotto', 5); Sound.sfx('item'); await say(['Sul tavolo c\'è un biglietto: «Per chi ha riacceso il Faro». Ricevi 5 × Biscotto Salato!']); }
    }
  },
  async casaBice() { Sound.sfx('bump'); await say(['La porta è socchiusa. Dentro, una collezione di sassi tutti con un nome scritto sopra.']); },
  async casaGino() {
    Sound.sfx('door');
    if (!G.flags.giftGino) { G.flags.giftGino = true; addItem('pozione', 2); Sound.sfx('item'); await say([`Una vecchietta ti fa entrare: «Sei ${gx('quello', 'quella')} che va al Faro? Mangia qualcosa, e prendi questi».`, 'Ricevi 2 × Tonico!']); }
    else await say(['La vecchietta lavora a maglia una sciarpa lunghissima. «È per il prossimo inverno. O il prossimo secolo.»']);
  },

  // ---------------- Faro ----------------
  async lanterna() {
    if (G.flags.faro1) await say(['La grande lanterna brilla calda. Dentro la luce, una sagoma stellata nuota piano.']);
    else await say(['La grande lanterna è fredda e opaca. Dentro, qualcosa di enorme respira piano.']);
  },
  async boss() {
    const p = world.player, v = npcById('vesper'); if (!v) return;
    Sound.play(null);
    const lum = makeEnt({ x: 8, y: 3, dir: 'down', mon: 'lumaris', grey: true, face: 'left', scale: 2.4, seed: 7 });
    lum.px -= 8; world.extra.push(lum);
    faceTo(p, 'up'); await wait(300);
    faceTo(v, 'down');
    await say([`Shhh. Sei ${gx('arrivato', 'arrivata')} fin qui, piccolo Wildling rumoroso.`], VESPER);
    await say(['Sai cos\'è davvero il Faro? Non una luce. Una voce.', 'Lumora, la balena delle costellazioni, canta da secoli dentro questa lanterna. Il suo canto tiene acceso il Canto di ogni creatura della costa.'], VESPER);
    await say(['Una notte di tempesta ho perso tutto. Il mio compagno, la mia barca, la mia casa.', 'Il dolore era un rumore che non smetteva mai... finché non ho trovato la Quiete.', 'Niente Canto, niente dolore. Ho fatto addormentare Lumora. Presto tutta Levante dormirà con lei, e nessuno soffrirà più.'], VESPER);
    await folHop('attack', '!');
    await say([`${nm(lead())} ringhia, il pelo pieno di scintille. Non ha nessuna intenzione di dormire.`]);
    await say(['Vuoi svegliarla? Allora ascolta quanto è profondo il suo silenzio.'], VESPER);
    Sound.sfx('thunder'); FX.flash = 0.8; tween(FX, 'flash', 0, 600);
    lum.mood = 'attack'; await wait(500);
    const res = await battle({ wild: makeMon('lumaris', (typeof bossLv === 'function' ? bossLv(14) : 14), true), boss: true, noRun: true, noJoin: true });
    world.extra = world.extra.filter(e => e !== lum);
    if (res === 'lose') { world.extra = []; return; }
    // vittoria: il Faro si riaccende
    world.extra.push(lum); lum.grey = false; lum.mood = 'happy';
    G.flags.faro1 = true; world.lampOn = true;
    FX.flash = 1; Sound.sfx('purify'); await wait(150); tween(FX, 'flash', 0, 1400);
    Sound.play('vittoria');
    await wait(900);
    await say(['La lanterna si accende! Una luce dorata esplode dalla cima del Faro e corre sul mare.', 'Nella luce, la nebbia grigia si scioglie come neve al sole.']);
    faceTo(v, 'up'); await wait(600); faceTo(v, 'down');
    await say(['...Quella luce. Avevo dimenticato quanto fosse calda.', 'Non credere di aver vinto. Ci sono altri fari, e altri silenzi. Ponente dorme già.', 'Ci rivedremo, piccolo Wildling.'], VESPER);
    for (let i = 0; i < 24; i++) world.particles.push({ x: v.x * TS + 8, y: v.y * TS + 6, vx: (Math.random() - .5) * 50, vy: -10 - Math.random() * 40, g: 0, life: 1.2, col: pick(['#6a6680', '#9a96b0', '#4a4658']), s: 2 });
    Sound.sfx('whoosh'); world.npcs = world.npcs.filter(n => n !== v);
    await wait(700);
    Sound.sfx('sing');
    await say(['Piccolo Wildling... e tu, piccolo umano.', 'Ho dormito un sonno senza stelle. Il vostro rumore mi ha svegliata. Grazie.'], { who: 'Lumora', face: { mon: 'lumaris', mood: 'happy' } });
    const k = G.party.find(m => m.sp === 'scintillo') || G.party.find(m => m.sp === 'fulgore');
    if (k) {
      await say([`Lumora intona un canto antico. La luce del Faro avvolge ${nm(k)}...`]);
      if (k.sp === 'scintillo') await evolveScene(k, 'fulgore', { intro: `Il Canto di ${nm(k)} risuona con la voce di Lumora!`, learn: 'ecoluce' });
      else { await learnMove(k, 'ecoluce'); }
    }
    await say(['Il Faro di Levante è di nuovo acceso. Ma lontano, a ovest, altre luci tacciono.', 'Quando sarete pronti, il mare vi porterà da loro.'], { who: 'Lumora', face: { mon: 'lumaris', mood: 'happy' } });
    await openUI(new Card(drawCredits));
    await fadeTo(1, 700);
    world.extra = []; world.lampOn = false;
    healAll();
    loadMap('borgo', 14, 1, 'down'); world.banner = { text: 'Borgo Mulino', t: 2.6 };
    G.lastHeal = { map: 'borgo', x: 5, y: 13 };
    setGoal('Capitolo 2 in arrivo: le luci di Ponente');
    save(true);
    await fadeTo(0, 700);
    await say(['Il Borgo Mulino è tornato a colori. Le pale girano, la gente ride, le creature cantano.', 'Puoi continuare a esplorare, completare l\'Archivio e far crescere la tua squadra.']);
  },
};

// =============================================================
//  NEGOZIO, DEPOSITO, MENU
// =============================================================
async function shop() {
  const keys = ['sfera', 'pozione', 'superpoz', 'antidoto', 'biscotto'];
  for (;;) {
    const i = await openUI(new Menu(keys.map(k => ({ label: ITEMS[k].n, sub: ITEMS[k].price + ' ✦' })), { title: `Negozio · hai ${G.money} ✦`, x: () => W / 2 - 100, y: () => 8, w: 200, footer: j => ITEMS[keys[j]].desc }));
    if (i < 0) return;
    const k = keys[i], price = ITEMS[k].price;
    const q = await openUI(new Menu([1, 5, 10].map(n => ({ label: '× ' + n, sub: (n * price) + ' ✦', disabled: n * price > G.money })), { title: 'Quanti?', x: () => W / 2 + 104, y: () => 40, w: 80 }));
    if (q < 0) continue;
    const n = [1, 5, 10][q]; G.money -= n * price; addItem(k, n); Sound.sfx('item');
    await say([`Hai comprato ${n} × ${ITEMS[k].n}.`]);
    if (k === 'sfera' && n >= 10) { addItem('sfera'); await say(['Bonus! Ricevi anche 1 Sfera Legame in omaggio.']); }
  }
}
async function depositMenu() {
  // a pagine da 8: il Deposito non ha limiti, tutte le creature devono poter tornare in squadra
  let off = 0;
  for (;;) {
    if (!G.box.length) { await say(['Il Deposito è vuoto.']); return; }
    if (off >= G.box.length) off = 0;
    const page = G.box.slice(off, off + 8), more = G.box.length > 8;
    const items = page.map(m => ({ label: nm(m), sub: 'Lv ' + m.lv }));
    if (more) items.push({ label: `Altre ▸ (${Math.floor(off / 8) + 1}/${Math.ceil(G.box.length / 8)})` });
    const sel = await openUI(new Menu(items, { title: 'Deposito', x: () => W / 2 - 90, y: () => 8, w: 180 }));
    if (sel < 0) return;
    if (more && sel === page.length) { off += 8; continue; }
    const i = off + sel;
    if (G.party.length < 6) { const m = G.box.splice(i, 1)[0]; G.party.push(m); await say([`${nm(m)} si unisce alla squadra.`]); return; }
    const j = await openUI(new PartyScreen('item', 'Scambiare con chi?')); if (j < 0) continue;
    const tmp = G.party[j]; G.party[j] = G.box[i]; G.box[i] = tmp;
    await say([`${nm(G.party[j])} entra in squadra, ${nm(tmp)} va nel Deposito.`]);
    placeFollower(); return;
  }
}
let lastStart = 0;
async function startMenu() {
  Sound.sfx('select');
  for (;;) {
    const items = [{ label: 'Squadra', disabled: !G.party.length }, { label: 'Archivio' }, { label: 'Borsa' }, { label: 'Scheda' }, { label: 'Opzioni' }, { label: 'Salva' }, { label: 'Chiudi' }];
    const i = await openUI(new Menu(items, { x: () => W - 92, y: () => 6, w: 86, sel: lastStart, rowH: 15 }));
    if (i >= 0) lastStart = i;
    if (i === 0) await partyField();
    else if (i === 1) await openUI(new DexScreen());
    else if (i === 2) await bagField();
    else if (i === 3) await openUI(new Card(drawTrainerCard));
    else if (i === 4) await optionsMenu();
    else if (i === 5) save();
    else return;
  }
}
async function chooseDifficulty(first) {
  const ks = Object.keys(DIFF), cur = Math.max(0, ks.indexOf((G.opt && G.opt.diff) || 'normale'));
  const i = await openUI(new Menu(ks.map(k => ({ label: DIFF[k].label })), { title: first ? 'Che avventura vuoi?' : 'Difficoltà', x: () => W / 2 - 130, y: () => 24, w: 260, sel: cur, cancel: !first,
    footer: j => DIFF[ks[j]] ? DIFF[ks[j]].info + (first ? ' Potrai cambiarla nelle Opzioni.' : '') : '' }));
  if (i >= 0 && ks[i]) G.opt.diff = ks[i];
}
async function optionsMenu() {
  for (;;) {
    const items = [{ label: 'Audio', sub: Sound.on() ? 'Sì' : 'No' }, { label: 'Lotte d\'azione', sub: G.opt.action ? 'Sì' : 'No' }, { label: 'Difficoltà', sub: diff().label }, { label: 'Indietro' }];
    const i = await openUI(new Menu(items, { title: 'Opzioni', x: () => W - 200, y: () => 30, w: 140, footer: j => ['Musica ed effetti sonori.', 'Cerchio a tempo quando attacchi e parata con "!" quando attacca il nemico. Se le disattivi, le lotte sono classiche a turni.', 'Cambia la difficoltà: anche a metà avventura.', ''][j] }));
    if (i === 0) { Sound.toggle(); Sound.init(); }
    else if (i === 1) G.opt.action = !G.opt.action;
    else if (i === 2) await chooseDifficulty();
    else return;
  }
}
async function partyField() {
  for (;;) {
    const i = await openUI(new PartyScreen('field')); if (i < 0) return;
    const c = await openUI(new Menu([{ label: 'Info' }, { label: 'Metti in testa', disabled: i === 0 }, { label: 'Annulla' }], { x: () => W - 100, y: () => H - 62, w: 94 }));
    if (c === 0) await openUI(new Summary(G.party[i]));
    else if (c === 1) { const [m] = G.party.splice(i, 1); G.party.unshift(m); placeFollower(); toast(`${nm(m)} ora ti segue!`); }
  }
}
async function bagField() {
  for (;;) {
    const keys = Object.keys(ITEMS).filter(k => G.bag[k] > 0);
    if (!keys.length) { await say(['La borsa è vuota.']); return; }
    const i = await openUI(new Menu(keys.map(k => ({ label: ITEMS[k].n, sub: '×' + G.bag[k] })), { title: `Borsa · ${G.money} ✦`, x: () => W / 2 - 100, y: () => 8, w: 200, footer: j => ITEMS[keys[j]].desc }));
    if (i < 0) return;
    const k = keys[i];
    if (ITEMS[k].key) { await say([ITEMS[k].desc, '(Oggetto chiave: serve per una missione.)']); continue; }
    if (!ITEMS[k].heal) { await say(['Si usa durante le lotte, contro le creature selvatiche.']); continue; }
    if (!G.party.length) { await say(['Non hai creature su cui usarla.']); continue; }
    const t = await openUI(new PartyScreen('item')); if (t < 0) continue;
    const m = G.party[t];
    if (m.hp <= 0) { await say(['È troppo stanco: portalo a riposare.']); continue; }
    if (m.hp >= m.maxhp && !ITEMS[k].ami) { await say(['Non avrebbe alcun effetto.']); continue; }
    const b = m.hp; m.hp = Math.min(m.maxhp, m.hp + ITEMS[k].heal); G.bag[k]--; Sound.sfx('heal');
    if (ITEMS[k].ami) { m.ami = Math.min(255, (m.ami || 0) + ITEMS[k].ami); Sound.sfx('heart'); }
    await say([ITEMS[k].ami ? `${nm(m)} sgranocchia felice! (+${m.hp - b} PS, più amicizia)` : `${nm(m)} recupera ${m.hp - b} PS.`], { face: { mon: m.sp, mood: 'happy' } });
  }
}
function drawTrainerCard() {
  const x = 16, y = 14, w = W - 32, h = H - 28;
  panel(x, y, w, h, 'rgba(24,18,56,0.98)', 10);
  const g = ctx.createLinearGradient(x, y, x + w, y); g.addColorStop(0, 'rgba(110,231,255,.25)'); g.addColorStop(1, 'rgba(255,143,177,.25)');
  rr(x, y, w, 24, 10); ctx.fillStyle = g; ctx.fill();
  txt('SCHEDA DELL\'ALLENATORE', x + 10, y + 16, 7, COL.text, 'left', 900);
  ctx.imageSmoothingEnabled = false; ctx.drawImage(world.player.spr.down[0], x + w - 60, y + 34, 44, 44);
  if (G.party[0]) monIcon(G.party[0].sp, x + w - 90, y + 80, 34, { mood: 'happy' });
  txt(G.name, x + 10, y + 42, 11, COL.text, 'left', 900);
  const tt = Math.floor(G.time / 60), seen = DEX_ORDER.filter(k => G.seen[k]).length, caught = DEX_ORDER.filter(k => G.caught[k]).length;
  [['Monete', G.money + ' ✦'], ['Archivio', `${caught} presi · ${seen} visti`], ['Creature liberate', String(G.purified || 0)], ['Tempo di gioco', `${Math.floor(tt / 60)}h ${String(tt % 60).padStart(2, '0')}m`], ['Fari riaccesi', G.flags.faro1 ? '★ Levante' : '—']]
    .forEach(([k, v], i) => { txt(k, x + 10, y + 60 + i * 15, 7, COL.dim); txt(v, x + w - 112, y + 60 + i * 15, 7.5, COL.text, 'right', 800); });
}
function drawCredits() {
  const t = world.t;
  ctx.fillStyle = '#0a0820'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t + i)); ctx.fillStyle = i % 4 ? '#ffffff' : '#ffd166'; ctx.fillRect((i * 67) % W, (i * 37) % H, 1, 1); }
  ctx.globalAlpha = 1;
  txtO('Fine del Capitolo 1', W / 2, 30, 13, COL.gold, 'center', 900, COL.ink, 3);
  txt('— Il Faro di Levante —', W / 2, 42, 7.5, COL.accent, 'center', 800);
  const caught = DEX_ORDER.filter(k => G.caught[k]).length;
  const lines = [`Hai riacceso il Faro con ${nm(G.party[0])} al tuo fianco.`, `Creature liberate dalla Quiete: ${G.purified || 0} · Archivio: ${caught}/${DEX_ORDER.length}`, 'A ovest, i fari di Ponente sono ancora spenti...'];
  let y = 58; for (const l of lines) { for (const w of wrap(l, W - 40, 7.5)) { txt(w, W / 2, y, 7.5, COL.text, 'center', 600); y += 11; } }
  const ks = DEX_ORDER.filter(k => G.caught[k] && !SPECIES[k].boss).slice(0, 14), cw = (W - 20) / Math.max(1, ks.length);
  ks.forEach((k, i) => { const x = 10 + cw * (i + 0.5), yy = 150 + Math.sin(t * 3 + i) * 1.5; if (G.caught[k]) monIcon(k, x, yy, 16, { seed: i }); else silhouette(k, x, yy, 16); });
  if (Math.floor(t * 1.5) % 2 === 0) txt('Premi A', W / 2, H - 6, 6, COL.dim, 'center');
}

// =============================================================
//  TITOLO E NUOVA PARTITA
// =============================================================
const TITLE_MONS = ['scintillo', 'muschio', 'tizzo', 'gocciola', 'svolazzo', 'zampetto', 'ciottolo'];
function drawTitle() {
  const t = world.t;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b0a2a'); g.addColorStop(0.55, '#2b2a78'); g.addColorStop(0.75, '#6a4aa8'); g.addColorStop(1, '#ff9ab8');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 + i * 1.7)); ctx.fillStyle = i % 5 ? '#ffffff' : '#ffe9a0'; ctx.fillRect((i * 97) % W, (i * 41) % 100, i % 7 ? 0.8 : 1.4, i % 7 ? 0.8 : 1.4); }
  ctx.globalAlpha = 1;
  // faro sulla scogliera
  const lx = W * 0.82, ly = 92;
  ctx.fillStyle = '#1a1638'; ctx.beginPath(); ctx.moveTo(W * 0.62, 132); ctx.quadraticCurveTo(W * 0.72, 100, lx - 14, 98); ctx.lineTo(W + 2, 96); ctx.lineTo(W + 2, 132); ctx.fill();
  const a = Math.sin(t * 0.9) * 0.9 - 2.6;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const bg = ctx.createRadialGradient(lx, ly - 30, 2, lx, ly - 30, W * 0.9); bg.addColorStop(0, 'rgba(255,240,170,0.55)'); bg.addColorStop(1, 'rgba(255,240,170,0)');
  ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(lx, ly - 30); ctx.arc(lx, ly - 30, W * 0.9, a - 0.12, a + 0.12); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#e8e2f4'; ctx.beginPath(); ctx.moveTo(lx - 7, ly); ctx.lineTo(lx - 4.5, ly - 26); ctx.lineTo(lx + 4.5, ly - 26); ctx.lineTo(lx + 7, ly); ctx.fill();
  ctx.fillStyle = '#e8485a'; for (let i = 0; i < 2; i++) ctx.fillRect(lx - 6.4 + i * 0.8, ly - 8 - i * 10, 12.8 - i * 1.6, 4);
  ctx.fillStyle = '#3a3460'; ctx.fillRect(lx - 6, ly - 34, 12, 8);
  const lg = ctx.createRadialGradient(lx, ly - 30, 0, lx, ly - 30, 12); lg.addColorStop(0, '#ffffff'); lg.addColorStop(0.3, '#fff3a0'); lg.addColorStop(1, 'rgba(255,200,80,0)');
  ctx.fillStyle = lg; ctx.fillRect(lx - 12, ly - 42, 24, 24);
  // mare
  const sg = ctx.createLinearGradient(0, 118, 0, H); sg.addColorStop(0, '#3a3a8a'); sg.addColorStop(1, '#141640');
  ctx.fillStyle = sg; ctx.fillRect(0, 120, W, H - 120);
  ctx.fillStyle = 'rgba(255,220,180,0.35)'; for (let i = 0; i < 18; i++) { const y = 124 + (i % 6) * 9; ctx.fillRect(((i * 53 + t * (6 + i % 3 * 3)) % (W + 30)) - 15, y, 10 + i % 4 * 4, 0.8); }
  // spiaggia con creature
  ctx.fillStyle = '#2a2050'; ctx.beginPath(); ctx.moveTo(0, 150); ctx.quadraticCurveTo(W * 0.3, 140, W * 0.6, 152); ctx.lineTo(W * 0.6, H); ctx.lineTo(0, H); ctx.fill();
  TITLE_MONS.forEach((k, i) => {
    const x = W * 0.06 + i * (W * 0.075), y = 152 - Math.sin(i * 0.5) * 3 - Math.abs(Math.sin(t * 3 + i)) * 2;
    monIcon(k, x, y, 15 + (i === 0 ? 4 : 0), { seed: i, mirror: true });
  });
  // logo
  const y = 50 + Math.sin(t * 1.4) * 2;
  font(30, 900); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = 5; ctx.strokeStyle = '#120e2a'; ctx.strokeText('WILDBOUND', W * 0.42, y);
  const tg = ctx.createLinearGradient(0, y - 24, 0, y); tg.addColorStop(0, '#fff6c0'); tg.addColorStop(1, '#ffae3a');
  ctx.fillStyle = tg; ctx.fillText('WILDBOUND', W * 0.42, y);
  txt('L \' E C O   D E I   F A R I', W * 0.42, y + 14, 7, '#e6dcff', 'center', 800);
  if (!uiStack.length && !world.busy && Math.floor(t * 1.6) % 2 === 0) txtO('Tocca o premi A', W * 0.42, 100, 8, COL.text, 'center', 800, '#120e2a', 2.4);
  txt('© 2026 · gioco originale', W - 6, H - 5, 5, 'rgba(255,255,255,.5)', 'right', 600);
}
function drawIntro() {
  ctx.fillStyle = '#07061a'; ctx.fillRect(0, 0, W, H);
  const t = world.t;
  for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t * 0.6 + i)); ctx.fillStyle = '#ffffff'; ctx.fillRect((i * 83) % W, (i * 47) % H, 1, 1); }
  ctx.globalAlpha = 1;
  const g = ctx.createRadialGradient(W / 2, 70, 4, W / 2, 70, 80); g.addColorStop(0, 'rgba(255,243,160,0.25)'); g.addColorStop(1, 'rgba(255,243,160,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  monIcon('lumaris', W / 2, 100 + Math.sin(t) * 3, 54, { grey: !G.flags.introLum, seed: 1 });
}
async function titleMenu() {
  Sound.init(); Sound.sfx('select');
  const items = hasSave() ? [{ label: 'Continua' }, { label: 'Nuova partita' }] : [{ label: 'Nuova partita' }];
  const i = await openUI(new Menu(items, { x: () => W * 0.42 - 55, y: () => 112, w: 110 }));
  if (i < 0) return;
  if (items[i].label === 'Continua') {
    if (loadSave()) { await fadeTo(1, 300); startWorld(G.map, G.x, G.y, G.dir); await fadeTo(0, 300); }
  } else await newGame();
}
async function newGame() {
  if (hasSave() && !(await ask('Sovrascrivere il salvataggio?', 'Sì, ricomincia', 'No'))) return;
  G = newState();
  await fadeTo(1, 300); mode = 'intro'; Sound.play('notte'); await fadeTo(0, 500);
  await say(['Sulla costa di Levante vivono creature selvagge che tutti chiamano Wildling.', 'Ogni Wildling ha un Canto: la sua voce, il suo colore, il suo cuore.', 'Per secoli, il canto del Faro ha custodito i Canti di tutte le creature del mare e della terra.', 'Ma da tre lune il Faro tace. E dal mare sale una nebbia grigia che spegne i Canti uno dopo l\'altro.', 'La gente la chiama... la Quiete.']);
  await say(['E tu? Come ti chiami?']);
  const names = ['Ari', 'Noa', 'Sole', 'Kai'];
  const i = await openUI(new Menu([...names.map(n => ({ label: n })), { label: 'Scrivi…' }], { title: 'Il tuo nome', x: () => W / 2 - 50, y: () => 20, w: 100, cancel: false }));
  let name = names[i];
  if (i === 4) { const r = safePrompt('Come ti chiami?', 'Ari'); name = ((r || '').trim().slice(0, 10)) || 'Ari'; }
  G.name = name;
  await say([`${name}. Stanotte, sull'Approdo Salino, si scatena una tempesta.`, 'E un fulmine sta per cambiare tutto.']);
  await fadeTo(1, 500);
  G.flags.intro = true;
  startWorld('approdo', 5, 5, 'right'); world.banner = { text: 'Approdo Salino · notte', t: 2.6 };
  save(true); await fadeTo(0, 600);
  Sound.sfx('thunder'); FX.flash = 1; tween(FX, 'flash', 0, 600); await wait(700);
  const nonna = npcById('nonna'); if (nonna) faceTo(nonna, 'left');
  await say([`${name}! L'hai visto anche tu? Quel fulmine è caduto sulla spiaggia, vicino al pontile!`, 'E c\'era una luce... dorata, come quella del Faro di una volta.', 'Vai a dare un\'occhiata. Io resto qui a guardare il mare.'], NONNA);
  setGoal('Indaga sulla luce caduta sulla spiaggia');
}

// =============================================================
//  CICLO PRINCIPALE
// =============================================================
function update(dt) {
  world.t += dt; gameTime += dt;
  if (mode === 'world' || mode === 'battle') G.time += dt;
  updTweens(dt); updTimers();
  if (uiStack.length) uiStack[uiStack.length - 1].update(dt);
  if (mode === 'title') { if (!uiStack.length && !world.busy && (input.pressed.a || input.pressed.start || input.tap)) runScript(titleMenu, false); }
  else if (mode === 'world') updateWorld(dt);
  else if (mode === 'battle') updateBattle(dt);
  if (toastQ.t > 0 && mode !== 'battle' && mode !== 'evo') toastQ.t -= dt;
}
function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(S, 0, 0, S, 0, 0); ctx.imageSmoothingEnabled = false;
  if (mode === 'title') drawTitle();
  else if (mode === 'intro') drawIntro();
  else if (mode === 'world') { drawWorld(); drawWorldHud(); }
  else if (mode === 'battle' && B) drawBattle();
  else if (mode === 'evo' && EVO) drawEvo();
  if (FX.flash > 0) { ctx.fillStyle = FX.flashCol; ctx.globalAlpha = Math.min(1, FX.flash); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (FX.wipe > 0) { ctx.fillStyle = '#000'; const n = 12, h = H / n; for (let i = 0; i < n; i++) { const w = W * FX.wipe; ctx.fillRect(i % 2 ? W - w : 0, i * h, w, h + 0.5); } }
  if (FX.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${FX.fade})`; ctx.fillRect(0, 0, W, H); }
  for (const el of uiStack) el.draw();
  // avvisi: mai sopra la lotta o l'evoluzione (aspettano il ritorno sulla mappa)
  if (toastQ.t > 0 && toastQ.msg && mode !== 'battle' && mode !== 'evo') {
    const a = clamp(Math.min(toastQ.t * 3, (2.2 - toastQ.t) * 5), 0, 1), ty = (world.banner && world.banner.t > 0 ? 30 : G.goal ? 28 : 8) - (1 - EASE.outCubic(a)) * 8; ctx.globalAlpha = a; font(7, 800);
    const msg = '✦ ' + toastQ.msg, w = ctx.measureText(msg).width + 20, x = W / 2 - w / 2;
    panel(x, ty, w, 14, 'rgba(24,18,56,0.96)', 7);
    rr(x + 3, ty + 3, 2.5, 8, 1.2); ctx.fillStyle = '#5ee08a'; ctx.fill();
    txt(msg, W / 2 + 2, ty + 9.5, 7, '#f4f0ff', 'center', 800); ctx.globalAlpha = 1;
  }
  syncUiState();
}
// stato dell'interfaccia sul <body>: i comandi su schermo si adattano (≡ solo in esplorazione, croce attenuata nei dialoghi)
let _uiState = '';
function syncUiState() {
  const top = uiStack[uiStack.length - 1];
  const s = (mode === 'title' && !(top instanceof Dialog)) || mode === 'evo' ? 'title' : mode === 'battle' && top instanceof Menu ? 'battlemenu' : mode === 'battle' && (!top || top instanceof Dialog) ? 'battle' : top ? (top instanceof Dialog ? 'dialog' : ['HeroCreator', 'DexScreen', 'Notebook'].includes(top.constructor.name) ? 'touch' : 'menu') : mode === 'world' && !world.busy ? 'world' : mode;
  if (s !== _uiState) { _uiState = s; document.body.dataset.ui = s; }
}
function endFrame() {
  input.pressed = {}; input.tap = null;
  const fw = frameWaiters; frameWaiters = []; fw.forEach(r => r());
}
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  try { update(dt); render(); } catch (e) { console.error(e); }
  endFrame();
  requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'world' && !world.busy) save(true); });

buildTiles(); buildTiles2(); resize();
world.map = MAPS.approdo; world.player.spr = heroSprite();
requestAnimationFrame(loop);
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !/localhost|127\.0\.0\.1/.test(location.hostname)) {
  // Aggiornamenti: il nuovo service worker si attiva da solo (skipWaiting). Al titolo la pagina si ricarica subito,
  // altrimenti compare una finestrella con «Aggiorna» (salva e ricarica); mai a metà battaglia.
  let hadCtl = !!navigator.serviceWorker.controller, offering = false;
  navigator.serviceWorker.register('sw.js').then(reg => {
    const chk = () => { if (navigator.onLine !== false) reg.update().catch(() => {}); };
    addEventListener('online', chk); setInterval(chk, 300000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) chk(); });
  }).catch(() => {});
  const offer = () => {
    if (mode === 'title') { location.reload(); return; }
    if (mode !== 'world' || world.busy) { setTimeout(offer, 3000); return; } // mai in battaglia, scene o evoluzioni
    if (document.getElementById('upd')) return;
    const d = document.createElement('div'); d.id = 'upd'; d.setAttribute('role', 'status');
    d.innerHTML = '<span>Nuova versione pronta</span><button type="button">Aggiorna</button>';
    d.querySelector('button').onclick = () => { try { save(true); } catch (_) {} location.reload(); };
    document.body.appendChild(d);
  };
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadCtl) { hadCtl = true; return; } // prima installazione: niente da aggiornare
    if (!offering) { offering = true; offer(); }
  });
}
// accesso di debug dalla console
window.WB = {
  get G() { return G; }, get mode() { return mode; }, get B() { return B; }, uiStack, world, MAPS, EVENTS,
  warp: (m, x, y) => startWorld(m, x, y, 'down'),
  async step(n = 1, keys = {}) {
    for (let i = 0; i < n; i++) {
      for (const k in keys) { if (keys[k] === 'tap') press(k); else input.down[k] = keys[k]; }
      update(1 / 60); render(); endFrame();
      for (const k in keys) if (keys[k] === 'tap') release(k);
      await new Promise(r => setTimeout(r, 0));
    }
  },
};
