// Percorso della storia per tools/playtest.js. Il codice di ogni passo gira nella pagina del gioco.
// La squadra viene potenziata (livello alto) per collaudare la storia, non il bilanciamento.
// la squadra ha statistiche moltiplicate (vedi setup) ma livelli ed evoluzioni naturali
const boost = `for (const m of G.party) { calcStats(m); m.hp = m.maxhp; delete m.status; } G.bag.sfera = 50; G.bag.superpoz = 30; G.bag.biscotto = 10;`;
const door = ev => `{ const d = world.map.doors.find(d => d.event === '${ev}'); await use(d.x, d.y); }`;
const tiles = ch => `[...world.grid.entries()].flatMap(([y, r]) => [...r].map((c, x) => c === '${ch}' ? [x, y] : null).filter(Boolean))`;
// raccoglie tutti gli oggetti visibili della mappa che rispondono al filtro
const pickAll = filter => `for (let k = 0; k < 10; k++) { const it = world.items.find(${filter}); if (!it) break; await use(it.x, it.y); }`;

module.exports = {
  stopOnFail: true,
  shotsAt: [],
  setup: () => {
    const orig = calcStats;
    window.calcStats = m => { orig(m); if (G.party.includes(m)) { m.maxhp *= 6; m.atk *= 6; m.def *= 6; m.spd *= 6; } };
    BOT.choose.push(
      { re: /Sovrascrivere/, i: 0 },
      { re: /Raccogli l'uovo/, i: 0 },
      { re: /dargli un nome/, i: 1 },
      { re: /^Il tuo nome$/, i: 1 },
      { re: /^Dove andiamo/, i: 0 },
      { re: /Lotti per liberarlo/, i: 0 },
      { re: /^Quale uovo/, i: 0 },
      { re: /Chi parlava nella Conchiglia/, i: 2 },
      { re: /Cosa lo dimostra/, i: 3 },
      { re: /Dove comincia la via/, i: 1 },
    );
  },
  steps: [
    ['Nuova partita, creazione del personaggio e prologo', `
      await sleep(500); press('a'); await sleep(80); release('a');
      for (let i = 0; i < 400 && !(mode === 'world' && G.flags.intro && !BOT.busy()); i++) await sleep(100);`, 'intro'],
    ['Andare a dormire (casa della nonna)', door('casaNonna'), 'notte'],
    ['Entrare nella Casa delle Maree: il Rito è già finito', door('portaMaree'), 'rito'],
    ['Trovare l\'uovo sulla spiaggia', `await travel('approdo'); await use(world.egg.x, world.egg.y);`, 'uovo1'],
    ['Portare Kibolt alla Maestra, lotta con Ettore', `${boost} ${door('portaMaree')}`, 'starter'],
    ['Parlare con la Nonna', `await travel('approdo'); await talk('nonna');`, 'nonna1'],
    ['Dune e Bosco: incontro con Mira', `${boost} await travel('bosco'); await walk(BOT.at(12, 8), 'trigger Mira');`, 'mira1'],
    ['Sciogliere i rovi grigi', `for (let k = 0; k < 10; k++) { const t = ${tiles('b')}.find(([x, y]) => BOT.path(BOT.near(x, y))); if (!t) break; await use(t[0], t[1]); }`, ''],
    ['Borgo Mulino: sfida con Mira', `await travel('borgo'); await walk(BOT.at(14, 4), 'trigger Mira');`, 'mira2'],
    ['Faro di Levante fino alla cima e boss Lumora', `${boost} await travel('cima'); await walk(BOT.at(7, 7), 'trigger boss');`, 'faro1'],
    // ---- capitolo 2 ----
    ['Remo: la vela strappata', `await travel('approdo'); await talk('remo');`, 'qa_vela'],
    ['Raccogliere i 3 fili d\'alga dorata', `await travel('dune'); await use(18, 1); await travel('bosco'); await use(19, 6); await travel('borgo'); await use(18, 15);`, 'alga_dune'],
    ['La Nonna ricuce la vela', `await travel('approdo'); await talk('nonna');`, 'let_0'],
    ['In barca verso il Porto di Ponente', `${boost} await talk('remo'); await idle(); if (world.mapId === 'approdo') await talk('remo');`, 'porto1'],
    ['Gaspare e la chiave rubata', `await talk('vecchio');`, ''],
    ['Palude: incontro con Elio', `${boost} await travel('palude'); await walk(BOT.at(22, 7), 'trigger Elio');`, 'elio1'],
    ['Palude: il Fumbo ladro', `await talk('ladro');`, 'chiaveFaro'],
    ['Aprire il portone del Faro di Ponente', `await walk(BOT.at(37, 7), 'portone');`, 'qd_chiave'],
    ['Faro di Ponente: valvole nell\'ordine della ninna nanna', `await travel('faro2'); await use(17, 8); await use(10, 8); await use(3, 8);`, 'valv3'],
    ['Cima di Ponente: boss', `${boost} await travel('faro2top'); await walk(BOT.at(7, 7), 'trigger boss');`, 'faro2'],
    // ---- capitolo 3 ----
    ['Passo Brinato fino a Brinavetro', `${boost} await travel('brina');`, 'brina1'],
    ['Brinavetro: sfida con Ettore', `await walk(BOT.at(12, 8), 'trigger Ettore');`, 'ettore2'],
    ['Vetraia Agnese', `await talk('vetraia'); await idle(); if (!G.flags.qa_lente) await talk('vetraia');`, 'qa_lente'],
    ['Passo Brinato: 3 Cristalli di Brina sul ghiaccio', `await travel('passo'); ${pickAll("i => i.item === 'cristallo'")}`, 'cri_3'],
    ['Liberare l\'Emberkin di Iris', `await travel('brina'); await talk('emberIris');`, 'fuocoForno'],
    ['Ritirare la Lente da Agnese', `await talk('vetraia'); await idle(); if (!G.flags.qd_lente) await talk('vetraia');`, 'qd_lente'],
    ['Faro del Gelo (ghiaccio) e boss', `${boost} await travel('faro3top'); await walk(BOT.at(7, 7), 'trigger boss');`, 'faro3'],
    // ---- capitolo 4 ----
    ['Grotta del Canto e Gola del Sole', `${boost} await travel('gola');`, 'grotta1'],
    ['Gola: Elio di nuovo', `await walk(BOT.at(35, 12), 'trigger Elio');`, 'elio2'],
    ['Mercante Nadia', `await talk('nadia');`, 'qa_corda'],
    ['Ritrovare le 3 Zampone', `for (const id of ['zam1', 'zam2', 'zam3']) { if (world.npcs.find(n => n.id === id)) await talk(id); }`, 'zam_3'],
    ['La corda di Nadia', `await talk('nadia');`, 'qd_corda'],
    ['Faro del Mezzogiorno e boss Solvarion', `${boost} await travel('faro4top'); await walk(BOT.at(7, 7), 'trigger boss');`, 'finale0'],
    // ---- finale ----
    ['Deduzione con Mira', `await travel('approdo'); await talk('mira0');`, 'finale1'],
    ['Casa delle Maree: il passaggio segreto', `await travel('approdo'); ${door('portaMaree')}`, 'passaggio'],
    ['Faro Zero: il sigillo delle quattro Note', `${boost} await travel('abisso'); { const [x, y] = ${tiles('Q')}[0]; await use(x, y); }`, 'sigillo'],
    ['Cuore del Faro Zero: Coralla e Umbrathys', `${boost} await travel('cuore'); await walk((x, y) => y === 7 && MAPS.cuore.triggers.some(t => t.x === x && t.y === y), 'trigger finale');`, 'fine'],
    // ---- dopo il finale ----
    ['Il nuovo Rito: uovo da Coralla', `await travel('approdo'); ${door('portaMaree')} await talk('coralla3');`, 'uovaRito'],
    ['Leggendario Solvarion nella lanterna', `${boost} await travel('approdo'); await talk('remo'); await travel('faro4top'); { const [x, y] = ${tiles('Y')}[0]; await use(x, y); }`, 'vinto_solvarion|riposo_solvarion'],
    ['Leggendario Umbrathys nel Faro Zero', `${boost} await travel('porto'); await talk('remoP'); await travel('approdo'); ${door('portaMaree')} await travel('cuore'); { const [x, y] = ${tiles('Y')}[0]; await use(x, y); }`, 'vinto_umbrathys|riposo_umbrathys'],
    // ---- Isola del Canto ----
    ['In barca all\'Isola del Canto', `${boost} await travel('approdo'); BOT.choose.unshift({ re: /^Dove andiamo/, i: t => t.items.findIndex(x => x.label === 'Isola del Canto') }); try { await talk('remo'); } finally { BOT.choose.shift(); }`, 'isola1'],
    ['Isola: rivincite con Mira, Ettore ed Elio', `${boost} for (const id of ['miraI', 'ettoreI', 'elioI']) await talk(id);`, 'tr_isola_miraI'],
    ['Isola: la Custode Selene', `${boost} await talk('selene');`, 'isolaCampione'],
  ],
};
