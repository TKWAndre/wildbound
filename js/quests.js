'use strict';
// =============================================================
//  MISSIONI E SOTTO-MISSIONI
//  Principali: sbloccano la strada della storia (barca, Ponente, Gelo, Mezzogiorno).
//  Secondarie: archivio delle creature, lettere del nonno, torneo, piccoli aiuti.
//  Stato: G.quests[id] = { s: passo attuale, done: bool }; i passi completati
//  e le sotto-missioni sono flag (G.flags), così NPC e oggetti possono usare showIf/hideIf.
// =============================================================

// ---------- oggetti chiave (non usabili in lotta, niente prezzo) ----------
Object.assign(ITEMS, {
  alga: { n: 'Filo d\'Alga Dorata', key: true, desc: 'Un filo d\'alga che luccica come oro. Forte come una cima d\'acciaio.' },
  chiave: { n: 'Chiave del Faro', key: true, desc: 'Una grossa chiave di bronzo verde. Apre il portone del Faro di Ponente.' },
  cristallo: { n: 'Cristallo di Brina', key: true, desc: 'Freddo e trasparente. Canta piano se lo avvicini all\'orecchio.' },
  lente: { n: 'Lente di Brina', key: true, desc: 'Vetro soffiato col fuoco di una creatura. Fa vedere il sentiero nella tormenta.' },
  corda: { n: 'Corda della Carovana', key: true, desc: 'Una corda lunghissima, intrecciata con pelo di Zampone.' },
  lettera: { n: 'Lettera di Orlo', key: true, desc: 'Lettere scritte da Nonno Orlo. Rileggile nel Taccuino, sezione Missioni.' },
  coppa: { n: 'Coppa del Molo', key: true, desc: 'Il trofeo del Torneo del Molo. Brilla come il mare a mezzogiorno.' },
});
['Marisa', 'Nadia'].forEach(n => FEMALE.add(n));

const LETTERS = [
  'Ines, ho nascosto questa lettera nel baule perché so che lo apri solo quando ti manco. Lungo la costa ne ho lasciate altre tre: una al Porto di Ponente, una a Brinavetro, una nella Gola del Sole. Se le trovi tutte, saprai dove ho messo il mio regalo.',
  'Al Porto ho imparato che il mare non si comanda: si ascolta. Il capitano dice che sono matto a parlare con le onde. Ma le onde, Ines, rispondono.',
  'A Brinavetro i vetrai soffiano il vetro col fuoco delle creature. Ho visto una lente che faceva vedere attraverso la tormenta. Anche le persone dovrebbero averne una, per vedere attraverso la paura.',
  'Nella Gola il sole picchia, e le carovane cantano per non perdersi. Il regalo è a casa, Ines: l\'Axolune che curavo in segreto alla Casa delle Maree. Dagli un nome. E dagli il nostro nipote.',
];

// ---------- definizioni ----------
// steps: { t: testo, subs?: [{ f: flag, t: testo }] }  ·  after: obiettivo dopo il completamento (principali)
const QUESTS = {
  vela: {
    t: 'La vela di Remo', main: true, where: 'Approdo Salino',
    desc: 'La tempesta ha strappato la vela di Remo. Nonna Ines sa ricucirla, ma serve un filo che non si spezzi.',
    steps: [
      { t: 'Trova 3 Fili d\'Alga Dorata', subs: [{ f: 'alga_dune', t: 'sulle Dune, vicino alla sabbia' }, { f: 'alga_bosco', t: 'nel Bosco, accanto allo stagno' }, { f: 'alga_borgo', t: 'al Borgo, sulla riva del ruscello' }] },
      { t: 'Porta i fili a Nonna Ines' },
      { t: 'Torna da Remo al pontile' },
    ],
    after: 'Sali sulla barca di Remo: rotta per il Porto di Ponente',
  },
  chiave: {
    t: 'La chiave del Faro', main: true, where: 'Porto di Ponente',
    desc: 'Il portone del Faro di Ponente è chiuso a chiave. La chiave ce l\'ha il vecchio Gaspare... o almeno ce l\'aveva.',
    steps: [
      { t: 'Parla con il Lupo di Mare Gaspare, al Porto' },
      { t: 'Trova il Fumbo ladro nella Palude (angolo sud-est)' },
      { t: 'Apri il portone del Faro di Ponente' },
    ],
    after: 'Sali in cima al Faro di Ponente',
  },
  lente: {
    t: 'Il vetro che vede', main: true, where: 'Villaggio Brinavetro',
    desc: 'Nella tormenta del nord non si vede a un passo. La Vetraia Agnese può soffiare una Lente di Brina, se i forni tornano caldi.',
    steps: [
      { t: 'Parla con la Vetraia Agnese' },
      { t: 'Raccogli 3 Cristalli di Brina sul Passo Brinato', subs: [{ f: 'cri_1', t: 'all\'imbocco sud del Passo' }, { f: 'cri_2', t: 'oltre il ghiaccio, a ovest' }, { f: 'cri_3', t: 'oltre il ghiaccio, a est' }] },
      { t: 'Scalda il forno: serve una creatura di Fuoco', subs: [{ f: 'fuocoForno', t: 'libera l\'Emberkin di Iris, o porta una creatura di Fiamma' }] },
      { t: 'Ritira la Lente da Agnese' },
    ],
    after: 'Sali al Faro del Gelo, a nord del villaggio',
  },
  corda: {
    t: 'La carovana perduta', main: true, where: 'Gola del Sole',
    desc: 'Il sentiero per il Faro del Mezzogiorno scende a strapiombo. La mercante Nadia ha la corda giusta... sulla groppa delle sue Zampone, scappate nella tempesta di sabbia.',
    steps: [
      { t: 'Parla con la mercante Nadia' },
      { t: 'Ritrova le 3 Zampone della carovana', subs: [{ f: 'zam_1', t: 'una si è rifugiata a nord-est, tra le rocce' }, { f: 'zam_2', t: 'una è grigia di Quiete, a ovest' }, { f: 'zam_3', t: 'una ha fame, al centro della gola' }] },
      { t: 'Torna da Nadia' },
    ],
    after: 'Scendi al Faro del Mezzogiorno, in fondo alla Gola',
  },
  archivio: {
    t: 'Il censimento di Mira', where: 'Ovunque',
    desc: 'Mira vuole completare l\'Archivio iniziato da Nonno Orlo. Ogni traguardo ha un premio, e ogni zona completata pure.',
    steps: [{ t: 'Registra le creature (catturandole o facendole evolvere)' }],
  },
  quiete: {
    t: 'Spezzare la Quiete', where: 'Ovunque',
    desc: 'Ogni creatura grigia liberata in lotta torna a sentire la propria voce. La Maestra Coralla tiene il conto.',
    steps: [{ t: 'Libera le creature grigie lottando con loro' }],
  },
  lettere: {
    t: 'Le lettere del nonno', where: 'Tutta la costa',
    desc: 'Nonno Orlo ha nascosto delle lettere lungo la costa. L\'ultima parla di un regalo.',
    steps: [
      { t: 'Trova le 4 lettere di Orlo', subs: [{ f: 'let_0', t: 'nel baule della Nonna' }, { f: 'let_1', t: 'alla Capitaneria del Porto' }, { f: 'let_2', t: 'in una casa di Brinavetro' }, { f: 'let_3', t: 'nella Gola del Sole, a nord-est' }] },
      { t: 'Torna da Nonna Ines' },
    ],
  },
  chirrup: {
    t: 'Il Chirrup del mozzo', where: 'Porto di Ponente',
    desc: 'Il Chirrup di Mozzo Pino è volato via spaventato dalla nebbia, verso la palude.',
    steps: [{ t: 'Cerca il Chirrup nella Palude (angolo nord-ovest)' }, { t: 'Riportalo a Mozzo Pino' }],
  },
  torneo: {
    t: 'Il Torneo del Molo', where: 'Porto di Ponente',
    desc: 'Ora che il Faro di Ponente canta, al Porto si torna a fare festa. La Capitana Marisa organizza il torneo.',
    steps: [{ t: 'Vinci i tre turni del torneo', subs: [{ f: 'tor_1', t: 'Primo turno: Mozzo Brando' }, { f: 'tor_2', t: 'Secondo turno: Nostromo Fosco' }, { f: 'tor_3', t: 'Finale: Capitana Marisa' }] }],
  },
};
const QUEST_ORDER = ['vela', 'chiave', 'lente', 'corda', 'archivio', 'quiete', 'lettere', 'chirrup', 'torneo'];
const DEX_TIERS = [[5, 'sfera', 5], [10, 'superpoz', 3], [15, 'sfera', 10], [25, 'superpoz', 5], [40, 'biscotto', 10], [60, 'sfera', 20]];
const PURE_TIERS = [[5, 'pozione', 5], [10, 'superpoz', 3], [25, 'sfera', 10], [50, 'superpoz', 8]];

// ---------- API ----------
const qState = id => (G.quests || (G.quests = {}))[id];
const qActive = id => { const s = qState(id); return !!s && !s.done; };
const qDone = id => !!(qState(id) && qState(id).done);
const qAt = (id, s) => qActive(id) && qState(id).s === s;
function qGoal(id) { const Q = QUESTS[id], s = qState(id); if (Q.main && s && !s.done) setGoal(Q.steps[s.s].t); }
function qStart(id, silent) {
  if (qState(id)) return false;
  G.quests[id] = { s: 0, done: false }; G.flags['qa_' + id] = true;
  if (!silent) { toast('Nuova missione: ' + QUESTS[id].t); Sound.sfx('item'); }
  qGoal(id); refreshEnts(); return true;
}
function qStep(id, to) {
  const s = qState(id); if (!s || s.done) return;
  G.flags[`qs_${id}_${s.s}`] = true; s.s = to ?? s.s + 1;
  if (s.s >= QUESTS[id].steps.length) return qFinish(id);
  toast(QUESTS[id].t + ': nuovo passo'); qGoal(id); refreshEnts();
}
function qFinish(id, silent) {
  if (!qState(id)) G.quests[id] = { s: 0 };
  const s = qState(id); if (s.done) return;
  s.done = true; s.s = QUESTS[id].steps.length; G.flags['qd_' + id] = true; delete G.flags['qa_' + id];
  if (!silent) { toast('Missione completata: ' + QUESTS[id].t); Sound.sfx('fanfare'); }
  if (QUESTS[id].after && !silent) setGoal(QUESTS[id].after);
  refreshEnts();
}
const subsDone = (id, i) => (QUESTS[id].steps[i].subs || []).every(x => G.flags[x.f]);
function give(k, n) { addItem(k, n); Sound.sfx('item'); return `Ricevi ${n > 1 ? n + ' × ' : ''}${ITEMS[k].n}!`; }

// NPC e oggetti che compaiono/scompaiono a missione in corso, senza ricaricare la mappa
function refreshEnts() {
  if (!world.map) return;
  const M = world.map, id = world.mapId;
  const vis = n => !(n.hideIf && G.flags[n.hideIf]) && !(n.showIf && !G.flags[n.showIf]);
  world.npcs = world.npcs.filter(e => { const d = (M.npcs || []).find(n => n.id === e.id); return !d || vis(d); });
  for (const n of M.npcs || []) if (vis(n) && !world.npcs.some(e => e.id === n.id)) world.npcs.push(makeEnt({ ...n, home: { x: n.x, y: n.y }, spr: n.look ? charSprite(n.look, n.name) : null, face: n.dir === 'right' ? 'right' : 'left' }));
  const ivis = it => !G.flags[`it_${id}_${it.id}`] && vis(it);
  world.items = world.items.filter(e => { const d = (M.items || []).find(i => i.id === e.id); return !d || ivis(d); });
  for (const it of M.items || []) if (ivis(it) && !world.items.some(e => e.id === it.id)) world.items.push({ ...it });
  dedupeNpcs();
}

// la stessa persona (stesso nome e aspetto) non deve mai comparire due volte nella stessa mappa (gli allenatori generici sì)
function dedupeNpcs() {
  const seen = new Set();
  world.npcs = world.npcs.filter(n => { if (!n.name || n.mon || n.trainer) return true; const k = n.name + '|' + n.look; if (seen.has(k)) return false; seen.add(k); return true; });
}
// Salvataggi già avanti nella storia: le missioni che bloccherebbero la strada risultano fatte.
function questMigrate() {
  if (!G.quests) G.quests = {};
  const F = G.flags;
  if (F.porto1 || F.faro2) qFinish('vela', true);
  if (F.faro2) qFinish('chiave', true);
  if (F.faro3) qFinish('lente', true);
  if (F.faro4 || F.finale0) qFinish('corda', true);
  if (F.starter) qStart('archivio');
  if (F.faro1) qStart('quiete');
}

// ---------- premi automatici: archivio e Quiete ----------
function dexCount() { return DEX_ORDER.filter(k => G.caught[k]).length; }
function zoneList() {
  const out = [];
  for (const [id, M] of Object.entries(MAPS)) {
    if (!M.wild || M.interior) continue;
    const sp = [...new Set([...M.wild.table, ...((typeof EXTRA_WILD !== 'undefined' && EXTRA_WILD[id]) || [])].map(r => r[0]).filter(s => SPECIES[s] && (typeof MONIMG === 'undefined' || MONIMG[s])))];
    if (sp.length) out.push({ id, name: M.name, sp });
  }
  return out;
}
async function questRewards() {
  if (qActive('archivio')) {
    const n = dexCount();
    for (const [need, k, q] of DEX_TIERS) if (n >= need && !G.flags['dex_' + need]) { G.flags['dex_' + need] = true; addItem(k, q); toast(`Archivio: ${need} specie! Premio ${q} × ${ITEMS[k].n}`); Sound.sfx('fanfare'); await wait(900); }
    for (const z of zoneList()) if (!G.flags['zona_' + z.id] && z.sp.every(s => G.caught[s])) { G.flags['zona_' + z.id] = true; G.money += 500; toast(`Zona completata: ${z.name}! +500 ✦`); Sound.sfx('fanfare'); await wait(900); }
  }
  if (qActive('quiete')) {
    const n = G.purified || 0;
    for (const [need, k, q] of PURE_TIERS) if (n >= need && !G.flags['pure_' + need]) { G.flags['pure_' + need] = true; addItem(k, q); toast(`${need} creature liberate! Premio ${q} × ${ITEMS[k].n}`); Sound.sfx('fanfare'); await wait(900); }
  }
}
// dopo ogni lotta: premi dell'archivio e della Quiete
{
  const _battle = battle;
  battle = async function (opts) { const r = await _battle(opts); try { await questRewards(); } catch (_) {} return r; };
}
// prima di ogni mappa: aggiorna le missioni dei vecchi salvataggi
{
  const _load = loadMap;
  loadMap = function (...a) { questMigrate(); const r = _load.apply(this, a); dedupeNpcs(); return r; };
}

// ---------- oggetti di missione: raccolta ----------
async function pickItem(it) {
  G.flags[`it_${world.mapId}_${it.id}`] = true; world.items.splice(world.items.indexOf(it), 1);
  addItem(it.item, it.qty); Sound.sfx('item');
  await say([`Hai trovato ${it.qty > 1 ? it.qty + ' × ' : ''}${ITEMS[it.item].n}!`]);
  if (it.qf) { G.flags[it.qf] = true; await questItem(it); }
}
async function questItem(it) {
  if (it.item === 'alga' && qAt('vela', 0)) {
    const n = G.bag.alga || 0;
    if (subsDone('vela', 0)) { await say(['Tre fili d\'alga dorata! Basteranno per la vela.']); qStep('vela'); }
    else await say([`Fili d'alga: ${n}/3.`]);
  }
  if (it.item === 'cristallo' && qAt('lente', 1)) {
    if (subsDone('lente', 1)) { await say(['Tre cristalli! Ora serve solo il fuoco di una creatura per fonderli.']); qStep('lente'); lenteFuoco(); }
    else await say([`Cristalli di Brina: ${G.bag.cristallo || 0}/3.`]);
  }
  if (it.item === 'lettera') await readLetter(it.qf);
}
async function readLetter(flag) {
  const i = Number(flag.split('_')[1]);
  if (!qState('lettere')) qStart('lettere');
  await say(['È una lettera di Nonno Orlo!', '«' + LETTERS[i] + '»'], ORLO);
  if (qAt('lettere', 0) && subsDone('lettere', 0)) { await say(['Era l\'ultima lettera. La Nonna deve saperlo!']); qStep('lettere'); }
}
// il forno è caldo se hai già una creatura di Fiamma in squadra
function lenteFuoco() { if (!G.flags.fuocoForno && G.party.some(m => SPECIES[m.sp].t === 'Fiamma' && m.hp > 0)) G.flags.fuocoForno = true; }

// ---------- dati sulle mappe ----------
const QMAP = {
  dune: { items: [{ id: 'q_alga1', x: 18, y: 1, item: 'alga', qty: 1, qf: 'alga_dune', showIf: 'qa_vela' }] },
  bosco: { items: [{ id: 'q_alga2', x: 19, y: 6, item: 'alga', qty: 1, qf: 'alga_bosco', showIf: 'qa_vela' }] },
  borgo: { items: [{ id: 'q_alga3', x: 18, y: 15, item: 'alga', qty: 1, qf: 'alga_borgo', showIf: 'qa_vela' }] },
  passo: { items: [
    { id: 'q_cri1', x: 8, y: 11, item: 'cristallo', qty: 1, qf: 'cri_1', showIf: 'qa_lente' },
    { id: 'q_cri2', x: 2, y: 1, item: 'cristallo', qty: 1, qf: 'cri_2', showIf: 'qa_lente' },
    { id: 'q_cri3', x: 22, y: 1, item: 'cristallo', qty: 1, qf: 'cri_3', showIf: 'qa_lente' }] },
  gola: {
    items: [{ id: 'q_let3', x: 36, y: 1, item: 'lettera', qty: 1, qf: 'let_3' }],
    npcs: [
      { id: 'nadia', x: 36, y: 5, dir: 'left', look: 'hiker', name: 'Mercante Nadia', event: 'nadia' },
      { id: 'zam1', x: 37, y: 2, dir: 'down', mon: 'zampone', name: 'Zampone della carovana', event: 'zampone', zi: 1, showIf: 'qa_corda', hideIf: 'zam_1' },
      { id: 'zam2', x: 2, y: 11, dir: 'right', mon: 'zampone', name: 'Zampone della carovana', event: 'zampone', zi: 2, showIf: 'qa_corda', hideIf: 'zam_2', greyUntil: 'zam_2' },
      { id: 'zam3', x: 20, y: 3, dir: 'down', mon: 'zampone', name: 'Zampone della carovana', event: 'zampone', zi: 3, showIf: 'qa_corda', hideIf: 'zam_3' },
    ],
    triggers: [{ x: 36, y: 13, event: 'bloccoGola', unless: 'qd_corda' }, { x: 37, y: 13, event: 'bloccoGola', unless: 'qd_corda' }],
  },
  palude: {
    npcs: [
      { id: 'ladro', x: 36, y: 12, dir: 'left', mon: 'ombrino', name: 'Fumbo ladro', event: 'ladro', showIf: 'qa_chiave', hideIf: 'chiaveFaro' },
      { id: 'chirrupP', x: 1, y: 3, dir: 'right', mon: 'svolazzo', name: 'Chirrup di Pino', event: 'chirrupPalude', showIf: 'qa_chirrup', hideIf: 'chirrupOk' },
    ],
    triggers: [{ x: 37, y: 7, event: 'portoneFaro', unless: 'qd_chiave' }, { x: 37, y: 8, event: 'portoneFaro', unless: 'qd_chiave' }],
  },
  brina: {
    npcs: [{ id: 'emberIris', x: 9, y: 7, dir: 'left', mon: 'tizzo', name: 'Emberkin di Iris', event: 'emberIris', greyUntil: 'emberIris' }],
    triggers: [{ x: 12, y: 1, event: 'tormenta', unless: 'qd_lente' }, { x: 13, y: 1, event: 'tormenta', unless: 'qd_lente' }],
  },
  porto: {
    npcs: [
      { id: 'marisa', x: 20, y: 13, dir: 'down', look: 'sailor', name: 'Capitana Marisa', event: 'torneo', showIf: 'faro2' },
      { id: 'chirrupPino', x: 19, y: 11, dir: 'left', mon: 'svolazzo', name: 'Chirrup di Pino', showIf: 'qd_chirrup', text: ['Chirrup! Chirr-chirrup!'] },
    ],
  },
};
for (const [id, add] of Object.entries(QMAP)) {
  const M = MAPS[id]; if (!M) continue;
  if (add.items) M.items = [...(M.items || []), ...add.items];
  if (add.npcs) M.npcs = [...(M.npcs || []), ...add.npcs];
  if (add.triggers) M.triggers = [...(M.triggers || []), ...add.triggers];
}
// NPC esistenti che diventano punti di missione
{
  const setEv = (map, id, ev) => { const n = (MAPS[map].npcs || []).find(n => n.id === id); if (n) n.event = ev; };
  setEv('porto', 'vecchio', 'gaspare'); setEv('porto', 'bimbo', 'pino'); setEv('brina', 'vetraia', 'agnese'); setEv('brina', 'bimba2', 'iris');
}

// ---------- personaggi delle missioni ----------
const GASPARE = { who: 'Lupo di Mare Gaspare', face: { look: 'old' } };
const AGNESE = { who: 'Vetraia Agnese', face: { look: 'old' } };
const NADIA = { who: 'Mercante Nadia', face: { look: 'hiker' } };
const MARISA = { who: 'Capitana Marisa', face: { look: 'sailor' } };
const PINO = { who: 'Mozzo Pino', face: { look: 'boy' } };
const IRIS = { who: 'Piccola Iris', face: { look: 'girl' } };
async function firstLetter() {
  await say(['E... prendi anche questa. L\'ho trovata nel baule di tuo nonno, cercando il filo.', 'È per me, ma voglio che la legga tu.'], NONNA);
  G.flags.let_0 = true; Sound.sfx('item'); addItem('lettera', 1); await readLetter('let_0');
}

// ---------- eventi ----------
const _ev = { barca: EVENTS.barca, parlaNonna: EVENTS.parlaNonna, arrivoPorto: EVENTS.arrivoPorto, capitaneria: EVENTS.capitaneria, casaBrina: EVENTS.casaBrina, arrivoBrina: EVENTS.arrivoBrina };
Object.assign(EVENTS, {
  // ===== M1: la vela di Remo =====
  async barca() {
    if (!G.flags.faro1 || qDone('vela')) return _ev.barca();
    if (!qState('vela')) {
      await say(['Hai acceso il Faro?! Stanotte ho sentito i pesci cantare di nuovo!', 'Il mare si è calmato... ma guarda la mia vela. La tempesta l\'ha fatta a brandelli.', 'Nonna Ines sa ricucire qualunque cosa, ma una vela da mare aperto vuole un filo speciale: l\'alga dorata.', 'Cresce solo dove il canto di Lumora è tornato: sulle Dune, nel Bosco, al Borgo. Ne servono tre fili.'], REMO);
      qStart('vela'); return;
    }
    if (qAt('vela', 2)) {
      await say(['La vela! Ricucita con l\'alga dorata... è più bella di quando era nuova!', 'Tua nonna è una maga. Forza, issiamo e partiamo!'], REMO);
      G.flags.barca1 = true; qFinish('vela'); return _ev.barca();
    }
    if (qAt('vela', 1)) { await say(['Hai i fili? Portali a Nonna Ines, è lei la sarta del villaggio.'], REMO); return; }
    await say([`Fili d'alga dorata: ${G.bag.alga || 0}/3. Sulle Dune, nel Bosco e al Borgo, vicino all'acqua.`], REMO);
  },
  async parlaNonna(n) {
    if (qAt('vela', 1)) {
      await say(['Alga dorata! Non ne vedevo da quando ero ragazza. Tuo nonno me la portava per farmi i braccialetti.', 'Dammi la vela... e un biscotto. Ecco.']);
      await fadeTo(1, 400); Sound.sfx('item'); await wait(700); await fadeTo(0, 400);
      G.bag.alga = 0;
      await say(['Fatto! Questa vela non la strappa neanche un drago. Portala a Remo.'], NONNA);
      qStep('vela'); await firstLetter(); return;
    }
    if (G.flags.faro1 && qDone('vela') && !G.flags.let_0) { await firstLetter(); return; }
    if (qAt('lettere', 1)) {
      await say(['Quattro lettere... Le ha scritte tutte per me. Quel vecchio testone.', 'Il regalo? Alla Casa delle Maree c\'era una vasca che nessuno poteva toccare. Ora capisco.'], NONNA);
      await fadeTo(1, 400); await wait(500); await fadeTo(0, 400);
      const m = makeMon('marea', Math.max(18, Math.min(32, (lead() ? lead().lv : 20)))); m.ami = 120;
      G.seen.marea = G.caught.marea = true;
      if (G.party.length < 6) G.party.push(m); else G.box.push(m);
      Sound.sfx('catch');
      await say([`Ricevi l'Axolune di Nonno Orlo! ${G.party.includes(m) ? '' : '(inviato al Deposito)'}`, 'Ti guarda con occhi buoni, come se ti conoscesse da sempre.']);
      qFinish('lettere'); return;
    }
    return _ev.parlaNonna(n);
  },

  // ===== M2: la chiave del Faro =====
  async arrivoPorto() {
    const first = !G.flags.porto1; await _ev.arrivoPorto();
    if (first && !qState('chiave')) { await say(['Una vecchia guardia ti si avvicina: «Il Faro è chiuso a chiave da mesi. Se vuoi entrare, chiedi al vecchio Gaspare.»']); qStart('chiave'); }
  },
  async gaspare() {
    if (qDone('chiave')) { await say(['Ai miei tempi la canzone delle maree la sapevano tutti...', '«Prima Levante, poi il Cuore, poi Ponente.» Così si apre il mare. Così si chiude.'], GASPARE); return; }
    if (!qState('chiave')) qStart('chiave', true);
    if (qAt('chiave', 0)) {
      await say(['La chiave del Faro? Ce l\'avevo al collo, eccome. Bronzo verde, pesante così.', 'E dentro il Faro, ricorda la canzone delle maree: «Prima Levante, poi il Cuore, poi Ponente».', 'Poi un Fumbo me l\'ha sfilata mentre dormivo. Quelle ombrette vanno matte per le cose che luccicano.', 'È scappato nella palude, verso sud-est, dove le lanterne sono spente. Se lo trovi, la chiave è tua.'], GASPARE);
      qStep('chiave'); return;
    }
    await say(['Il Fumbo? Sud-est della palude, oltre l\'acqua scura. Attento: morde, ma solo per paura.'], GASPARE);
  },
  async ladro(n) {
    Sound.sfx('cry', DEX_ORDER.indexOf('ombrino'));
    await say(['Il Fumbo stringe tra le zampe una grossa chiave verde. Ti vede e soffia!']);
    const res = await battle({ wild: makeMon('ombrino', 17) });
    if (res !== 'win' && res !== 'caught') { await say(['Il Fumbo si rintana tra le canne, con la chiave ancora stretta.']); return; }
    G.flags.chiaveFaro = true; removeNpc('ladro');
    await say([res === 'caught' ? 'Il Fumbo lascia cadere la chiave prima di entrare nella Sfera.' : 'Il Fumbo scappa via... e lascia cadere la chiave!', give('chiave', 1)]);
    qStep('chiave', 2);
  },
  async portoneFaro() {
    if (!qState('chiave')) qStart('chiave', true);
    if (G.flags.chiaveFaro) {
      await say(['Infili la Chiave del Faro nella serratura. Gira con un CLACK che rimbomba nella palude.']);
      Sound.sfx('door'); G.bag.chiave = 0; qFinish('chiave'); return;
    }
    Sound.sfx('bump');
    await say(['Il portone del Faro di Ponente è chiuso a chiave.', qAt('chiave', 0) ? 'Inciso sul legno: «Chiave presso Gaspare, Porto di Ponente».' : 'La chiave ce l\'ha il Fumbo ladro, a sud-est della palude.']);
    await stepBack('left');
  },

  // ===== M3: il vetro che vede =====
  async arrivoBrina() {
    const first = !G.flags.brina1; await _ev.arrivoBrina();
    if (first) setGoal('Parla con la Vetraia Agnese: forse sa come attraversare la tormenta');
  },
  async tormenta() {
    if (qDone('lente')) return;
    Sound.sfx('bump');
    await say(['La tormenta grigia ti acceca: non vedi nemmeno i tuoi piedi.', 'Un abitante grida: «Torna indietro! Senza una Lente di Brina lassù ci si perde. Chiedi alla Vetraia Agnese!»']);
    if (!qState('lente')) qStart('lente');
    await stepBack('down');
  },
  async agnese() {
    if (qDone('lente') || G.flags.faro3) { await say([G.flags.faro3 ? 'I forni sono tornati caldi! Guarda che colori ha il vetro adesso.' : 'La lente ti guiderà. Il vetro ricorda il fuoco che l\'ha fatto.'], AGNESE); return; }
    if (!qState('lente')) qStart('lente', true);
    if (qAt('lente', 0)) {
      await say(['Una Lente di Brina? Sì, so soffiarla. Il vetro di brina vede attraverso la tormenta.', 'Ma mi servono tre Cristalli di Brina, che crescono sul Passo. E i miei forni sono freddi da quando c\'è la Quiete.', 'Soffiamo il vetro col fuoco delle creature, capisci? Senza fuoco, niente lente.'], AGNESE);
      qStep('lente'); return;
    }
    if (qAt('lente', 1)) { await say([`Cristalli: ${G.bag.cristallo || 0}/3. Sul Passo Brinato: uno all'imbocco, due oltre il ghiaccio.`], AGNESE); return; }
    if (qAt('lente', 2)) {
      lenteFuoco();
      if (!G.flags.fuocoForno) { await say(['I cristalli ci sono. Ora il fuoco: una creatura di Fiamma in squadra, o...', 'La piccola Iris aveva un Emberkin. Da quando è diventato grigio non scalda più nemmeno le mani.'], AGNESE); return; }
      const m = G.party.find(m => SPECIES[m.sp].t === 'Fiamma' && m.hp > 0);
      await say([m ? `${nm(m)} soffia nel forno. Le fiamme tornano arancioni!` : 'L\'Emberkin di Iris soffia nel forno. Le fiamme tornano arancioni!']);
      await fadeTo(1, 400); Sound.sfx('fire'); await wait(800); await fadeTo(0, 400);
      G.bag.cristallo = 0; qStep('lente');
    }
    if (qAt('lente', 3)) {
      await say(['Ecco. Guarda attraverso: la tormenta diventa un velo, e sotto c\'è il sentiero.', 'Tuo nonno ne aveva una uguale. Diceva che serviva a vedere attraverso la paura.'], AGNESE);
      await say([give('lente', 1)]);
      qFinish('lente');
    }
  },
  async iris() {
    if (G.flags.emberIris) { await say(['Il mio Emberkin è di nuovo caldo! Grazie, grazie, grazie!'], IRIS); return; }
    await say(['Il mio Emberkin non mi guarda più. È tutto grigio e freddo.', 'La Vetraia dice che bisogna lottare con lui, per farlo sentire di nuovo. Io non ci riesco...'], IRIS);
  },
  async emberIris() {
    if (G.flags.emberIris) { Sound.sfx('cry', DEX_ORDER.indexOf('tizzo')); await say(['L\'Emberkin di Iris sbuffa scintille felici.']); return; }
    if (!(await ask('L\'Emberkin di Iris è grigio. Lotti per liberarlo?', 'Sì', 'No'))) return;
    const res = await battle({ wild: makeMon('tizzo', 22, true), noCatch: true });
    if (res !== 'win') return;
    G.flags.emberIris = true; G.flags.fuocoForno = true;
    const e = world.npcs.find(n => n.id === 'emberIris'); if (e) e.grey = false;
    await say(['Il grigio si scioglie come neve al sole. L\'Emberkin torna arancione e corre da Iris!']);
    await say(['Sei tornato! E sei caldissimo! Vai dalla Vetraia, ha bisogno di te!'], IRIS);
  },

  // ===== M4: la carovana perduta =====
  async bloccoGola() {
    if (qDone('corda')) return;
    Sound.sfx('bump');
    await say(['Il sentiero finisce in uno strapiombo. Laggiù si vede il Faro del Mezzogiorno.', 'Senza una corda non si scende. Più a nord c\'è una mercante con la sua carovana...']);
    if (!qState('corda')) qStart('corda');
    await stepBack('up');
  },
  async nadia() {
    if (qDone('corda')) { await say(['La carovana riparte al tramonto. Buon viaggio, piccolo canto!'], NADIA); return; }
    if (!qState('corda')) qStart('corda', true);
    if (qAt('corda', 0)) {
      await say(['Una corda? Ne ho una lunghissima! Peccato che sia legata sulla groppa delle mie Zampone.', 'La tempesta di sabbia le ha spaventate. Sono scappate in tre direzioni diverse.', 'Una è tra le rocce a nord-est. Una è diventata grigia, l\'ho vista a ovest. E la terza... ha fame. Sempre fame.'], NADIA);
      qStep('corda'); return;
    }
    if (qAt('corda', 1)) { const n = [1, 2, 3].filter(i => G.flags['zam_' + i]).length; await say([`Zampone ritrovate: ${n}/3. Le riconosci dai campanelli!`], NADIA); return; }
    if (qAt('corda', 2)) {
      await say(['Tutte e tre! Non so come ringraziarti.', 'Ecco la corda, e qualcosa per il viaggio.'], NADIA);
      await say([give('corda', 1), give('superpoz', 3), 'Ricevi anche 800 ✦!']); G.money += 800;
      await say(['La corda ti basterà per calarti giù dallo strapiombo, in fondo alla Gola.'], NADIA);
      qFinish('corda');
    }
  },
  async zampone(n) {
    if (!qAt('corda', 1)) return;
    const i = n.zi; Sound.sfx('cry', DEX_ORDER.indexOf('zampone'));
    if (i === 1) { await say(['La Zampone trema tra le rocce. Ti avvicini piano, a mani aperte...', 'Si calma e ti annusa. Il campanello sul collo tintinna.']); }
    else if (i === 2) {
      const res = await battle({ wild: makeMon('zampone', 29, true), noCatch: true }); if (res !== 'win') return;
      await say(['Il grigio sparisce dal pelo della Zampone. Ti lecca la faccia!']);
    } else {
      if (!G.bag.biscotto) { await say(['La Zampone ti fissa e fa brontolare la pancia. Vuole qualcosa da mangiare...', '(Ti serve un Biscotto Salato. Li vendono nei Centri Cura.)']); return; }
      G.bag.biscotto--; Sound.sfx('heart'); await say(['Le offri un Biscotto Salato. Lo divora in un boccone e ti segue felice!']);
    }
    G.flags['zam_' + i] = true; removeNpc(n.id); toast(`Zampone ritrovata (${[1, 2, 3].filter(k => G.flags['zam_' + k]).length}/3)`);
    if (subsDone('corda', 1)) { await say(['Tutte e tre le Zampone sono tornate alla carovana!']); qStep('corda'); }
  },

  // ===== S: lettere =====
  async capitaneria() {
    await _ev.capitaneria();
    if (qActive('lettere') && !G.flags.let_1) { await say(['«Ah, sei il nipote di Orlo? Aspetta. Mi lasciò questa, anni fa. Disse: arriverà qualcuno a prenderla.»']); G.flags.let_1 = true; addItem('lettera', 1); Sound.sfx('item'); await readLetter('let_1'); }
  },
  async casaBrina() {
    await _ev.casaBrina();
    if (qActive('lettere') && !G.flags.let_2) { await say(['«Una lettera di Orlo? Sì! È rimasta incastrata dietro lo specchio di vetro, la teniamo per lui.»']); G.flags.let_2 = true; addItem('lettera', 1); Sound.sfx('item'); await readLetter('let_2'); }
  },

  // ===== S: il Chirrup del mozzo =====
  async pino() {
    if (qDone('chirrup')) { await say(['Il mio Chirrup non si stacca più dalla mia spalla. Grazie!'], PINO); return; }
    if (qAt('chirrup', 1)) {
      await say(['CHIRRUP! Sei tornato!', 'Tieni, sono i miei risparmi. Non sono tanti... ma sono tuoi.'], PINO);
      await say([give('superpoz', 3)]); G.money += 300; qFinish('chirrup'); return;
    }
    await say(['Hai visto un ragazzo con i capelli verdi? Correva verso la palude piangendo.', 'E il mio Chirrup è volato via nella nebbia, nella stessa direzione. A nord-ovest della palude, credo...'], PINO);
    qStart('chirrup');
  },
  async chirrupPalude() {
    await say(['Il Chirrup è impigliato tra le canne. Piano piano, liberi le ali...', 'Chirrup! Ti salta sulla spalla.']);
    G.flags.chirrupOk = true; removeNpc('chirrupP'); qStep('chirrup');
  },

  // ===== S: il Torneo del Molo =====
  async torneo() {
    if (qDone('torneo')) { await say(['La Coppa del Molo è tua. Torna quando vuoi: il mare ama le rivincite!'], MARISA); return; }
    if (!qState('torneo')) {
      await say(['Il Faro canta di nuovo, e il Porto torna a fare festa! E che festa è senza torneo?', 'Tre turni, uno dopo l\'altro. Vinci e la Coppa del Molo è tua.'], MARISA);
      if (!(await ask('Partecipi al Torneo del Molo?', 'Sì', 'Non ora'))) return;
      qStart('torneo');
    } else if (!(await ask('Riprendi il torneo dal turno ' + (1 + [1, 2, 3].filter(i => G.flags['tor_' + i]).length) + '?', 'Sì', 'Non ora'))) return;
    const R = [
      { name: 'Mozzo Brando', look: 'boy', money: 600, lose: ['Ehi, ero appena arrivato!'], team: [makeMon('svolazzo', 22), makeMon('gocciola', 23)] },
      { name: 'Nostromo Fosco', look: 'fisher', money: 900, lose: ['Hai la mano ferma, ragazzo. Come Orlo.'], team: [makeMon('zampone', 24), makeMon('ciottolo', 24), makeMon('marea', 25)] },
      { name: 'Capitana Marisa', look: 'sailor', money: 1500, lose: ['Ah! Il mare ha scelto te.'], team: [makeMon('ventaglio', 26), makeMon('monolito', 26), makeMon('marea', 27), makeMon('fornacio', 27)] },
    ];
    for (let i = 1; i <= 3; i++) {
      if (G.flags['tor_' + i]) continue;
      await say([i < 3 ? `Turno ${i}! Contro di te: ${R[i - 1].name}!` : 'Finale! Contro di te... io!'], MARISA);
      const res = await battle({ trainer: R[i - 1] });
      if (res !== 'win') { await say(['Peccato! Riposati e torna: si riparte dallo stesso turno.'], MARISA); return; }
      G.flags['tor_' + i] = true; healAll(); toast(`Turno ${i} vinto!`);
    }
    await say(['Che lotta! Il Torneo del Molo è tuo!', 'Ecco la Coppa. E un regalo da parte di tutto il Porto.'], MARISA);
    await say([give('coppa', 1), give('sfera', 10)]);
    qFinish('torneo');
  },
});


// ---------- Taccuino: sezione Missioni ----------
function questLines(w) {
  const out = [], ids = QUEST_ORDER.filter(id => qState(id));
  if (!ids.length) return [['Ancora nessuna missione. Parla con le persone che incontri!', COL.dim]];
  const act = ids.filter(id => !qDone(id)), done = ids.filter(id => qDone(id));
  const sec = (t) => out.push([t, COL.accent]);
  const one = id => {
    const Q = QUESTS[id], s = qState(id);
    out.push([(Q.main ? '★ ' : '◆ ') + Q.t + '  · ' + Q.where, COL.gold]);
    for (const l of wrap(Q.desc, w, 6.5, 600)) out.push(['   ' + l, COL.text]);
    Q.steps.forEach((st, i) => {
      if (i > s.s) return;
      const ok = i < s.s; out.push([(ok ? '   ✓ ' : '   ▸ ') + st.t, ok ? COL.dim : COL.text]);
      if (!ok) for (const x of st.subs || []) out.push([(G.flags[x.f] ? '      ✓ ' : '      · ') + x.t, G.flags[x.f] ? COL.dim : COL.text]);
    });
    if (id === 'archivio') {
      const n = dexCount(), next = DEX_TIERS.find(t => !G.flags['dex_' + t[0]]);
      out.push([`   Specie registrate: ${n}/${DEX_ORDER.length}` + (next ? ` · prossimo premio a ${next[0]}` : ' · tutti i premi presi!'), COL.text]);
      for (const z of zoneList()) { const c = z.sp.filter(s => G.caught[s]).length; out.push([`      ${c === z.sp.length ? '✓' : '·'} ${z.name}: ${c}/${z.sp.length}`, c === z.sp.length ? COL.dim : COL.text]); }
    }
    if (id === 'quiete') { const n = G.purified || 0, next = PURE_TIERS.find(t => !G.flags['pure_' + t[0]]); out.push([`   Creature liberate: ${n}` + (next ? ` · prossimo premio a ${next[0]}` : ' · tutti i premi presi!'), COL.text]); }
    if (id === 'lettere') LETTERS.forEach((L, i) => { if (G.flags['let_' + i]) { out.push([`   Lettera ${i + 1}`, COL.accent]); for (const l of wrap('«' + L + '»', w - 10, 6.5, 600)) out.push(['     ' + l, COL.text]); } });
    out.push(['', COL.dim]);
  };
  if (act.length) { sec('IN CORSO'); act.filter(id => QUESTS[id].main).forEach(one); act.filter(id => !QUESTS[id].main).forEach(one); }
  if (done.length) { sec('COMPLETATE'); for (const id of done) out.push(['✓ ' + QUESTS[id].t, COL.dim]); }
  return out;
}
{
  const P = Notebook.prototype, _lines = P.lines, _update = P.update, _draw = P.draw;
  // le sezioni originali (Indizi, Diario, Note) diventano 1-3; la 0 è Missioni
  P.lines = function () {
    if (!this.qt) { this.qt = true; this.tabs = ['Missioni', 'Indizi', 'Diario', 'Note']; }
    if (this.tab === 0) return questLines(W - 40);
    const t = this.tab; this.tab = t - 1; try { return _lines.call(this); } finally { this.tab = t; }
  };
  P.update = function () {
    if (!this.qt) this.lines();
    const n = this.tabs.length, old = this.tab;
    if (input.pressed.left) this.tab = (this.tab + n - 1) % n;
    if (input.pressed.right) this.tab = (this.tab + 1) % n;
    if (old !== this.tab) { this.scroll = 0; Sound.sfx('blip'); return; }
    const L = this.lines().length, vis = 15;
    if (input.pressed.down) this.scroll = Math.min(Math.max(0, L - vis), this.scroll + 3);
    if (input.pressed.up) this.scroll = Math.max(0, this.scroll - 3);
    if (input.tap) {
      const tw = (W - 20) / n, i = Math.floor((input.tap.x - 10) / tw);
      if (input.tap.y < 30 && i >= 0 && i < n) { this.tab = i; this.scroll = 0; Sound.sfx('blip'); return; }
      if (input.tap.y > H / 2) { this.scroll = Math.min(Math.max(0, L - vis), this.scroll + 6); if (this.scroll >= L - vis) { Sound.sfx('blip'); closeUI(this); } return; }
      if (input.tap.y > 30) { this.scroll = Math.max(0, this.scroll - 6); return; }
    }
    if (input.pressed.b || input.pressed.start || input.pressed.a) { Sound.sfx('blip'); closeUI(this); }
  };
  P.draw = function () {
    if (!this.qt) this.lines();
    panel(0, 0, W, H, 'rgba(30,22,16,0.98)', 0);
    ctx.fillStyle = '#f1e6cc'; ctx.fillRect(6, 6, W - 12, H - 12);
    ctx.fillStyle = 'rgba(120,90,60,0.15)'; for (let y = 41.5; y < H - 8; y += 9) ctx.fillRect(14, y, W - 28, 0.5);
    const n = this.tabs.length, tw = (W - 20) / n;
    this.tabs.forEach((t, i) => { rr(10 + i * tw, 10, tw - 4, 16, 5); ctx.fillStyle = i === this.tab ? '#8a5a32' : '#c8b08a'; ctx.fill(); txt(t, 10 + i * tw + tw / 2 - 2, 21, 7, i === this.tab ? '#fff' : '#5a3a20', 'center', 800); });
    const L = this.lines(), vis = 15;
    L.slice(this.scroll, this.scroll + vis).forEach(([l, c], i) => txt(l, 16, 39 + i * 9, 6.5, c === COL.text ? '#3a2a1a' : c === COL.dim ? '#9a8a70' : c === COL.gold ? '#a0502a' : '#2a6a8a', 'left', c === COL.gold || c === COL.accent ? 800 : 600));
    if (L.length > vis) txt(`${this.scroll + 1}-${Math.min(L.length, this.scroll + vis)} / ${L.length}  ▲▼`, W - 14, H - 9.5, 6.2, '#7a6040', 'right');
    txt('◀▶ sezioni · B chiudi', 14, H - 9.5, 6.2, '#7a6040', 'left');
  };
}
