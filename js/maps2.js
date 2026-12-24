'use strict';
// =============================================================
//  MAPPE — tutto il mondo di gioco, dal Rito dei Wildling al Faro Zero
// =============================================================
// Personaggi nuovi
Object.assign(LOOKS, {
  coralla: { h: '#bfe8e0', H: '#7fc0b8', j: '#1f6a6a', J: '#144a4a', p: '#2a3a4a', s: '#f6d4b8', S: '#dcae90' },
  ettore: { h: '#ff7a2a', H: '#c9501a', j: '#2a2030', J: '#d9343a', p: '#2a2030' },
  elio: { h: '#9ad86a', H: '#6aa848', j: '#e8e0c8', J: '#b8ae90', p: '#4a6a3a' },
  orlo: { h: '#f0f0f0', H: '#c8c8c8', j: '#2a4a8a', J: '#1a3060', p: '#3a3a4a' },
  bruma: { h: '#b0aac8', H: '#7a7498', j: '#4e4a6a', J: '#34304a', p: '#2a2838' },
  sailor: { h: '#ffffff', H: '#d8d8e8', j: '#2a4a9a', J: '#1a3070', p: '#e8e8f0' },
  monk: { h: '#d8c8b0', H: '#a89880', j: '#c8703a', J: '#a0502a', p: '#5a3a2a' },
});
// tabelle dei selvatici: [specie, livMin, livMax, peso, 'n' = solo di notte]
// (le specie appaiono solo quando la loro illustrazione esiste)
Object.assign(EXTRA_WILD, {
  palude: [['toxilli', 14, 17, 14], ['fungloom', 14, 17, 12], ['bogblob', 15, 17, 10], ['puddlop', 14, 16, 12], ['blightnewt', 15, 18, 6], ['drizzlot', 14, 16, 8], ['shroomshade', 15, 18, 6, 'n']],
  passo: [['snowpip', 20, 23, 14], ['icicub', 20, 23, 10], ['rimefox', 21, 24, 10], ['flurrfly', 20, 23, 10], ['permafrog', 21, 23, 8], ['cumulamb', 21, 24, 6]],
  grotta: [['gravlet', 24, 27, 14], ['shardlet', 24, 27, 10], ['crystit', 25, 28, 8], ['nyxbat', 24, 27, 14], ['inkpot', 25, 28, 8], ['rubblemole', 25, 28, 8]],
  gola: [['sunbun', 28, 31, 12], ['halopup', 28, 31, 10], ['salamite', 28, 31, 10], ['duneskink', 28, 31, 12], ['cactiny', 29, 32, 8], ['kilnbug', 28, 30, 8], ['lunelle', 29, 32, 6, 'n']],
  abisso: [['anglim', 34, 37, 12], ['coralette', 34, 37, 10], ['masquie', 35, 38, 8], ['stingrae', 34, 37, 10], ['ammonix', 35, 38, 8]],
});
// linee Tuono e Fiamma (lotto 5): basi nelle zone prima del livello d'evoluzione, forme evolute più avanti
for (const [m, rows] of Object.entries({
  // allenamento prima del Faro di Levante (boss Lv 14): poche creature un po' più forti nel Bosco
  bosco: [['zappik', 6, 8, 7], ['ciottolo', 9, 11, 6], ['snuffle', 9, 11, 6], ['acornib', 9, 11, 5], ['ombrino', 9, 11, 6]],
  palude: [['cindle', 14, 16, 8], ['buzzwing', 14, 16, 6], ['fizzlet', 15, 17, 8], ['pulsquid', 15, 18, 6], ['chilibun', 15, 17, 6]],
  passo: [['wattle', 20, 22, 6], ['fumpup', 20, 22, 6], ['sparrot', 21, 23, 6], ['plugpup', 21, 24, 6], ['cindrimp', 21, 24, 5], ['staticloud', 23, 25, 2]],
  grotta: [['coilby', 24, 26, 8], ['lavaclam', 24, 27, 8], ['glimmox', 25, 27, 6]],
  gola: [['voltbeet', 28, 31, 5], ['hertzel', 29, 32, 4], ['waxwick', 29, 32, 3, 'n'], ['habanyro', 29, 31, 4], ['ashfang', 30, 32, 2]],
  abisso: [['voltacula', 34, 37, 4], ['basaltusk', 35, 38, 3], ['teslor', 35, 37, 3]],
})) (EXTRA_WILD[m] = EXTRA_WILD[m] || []).push(...rows);
// linee Vento, Onda, Foglia e Roccia (lotto 6)
for (const [m, rows] of Object.entries({
  dune: [['fluffinch', 3, 5, 9], ['splotter', 4, 5, 7]],
  bosco: [['dandefloat', 6, 8, 7], ['owlbit', 6, 8, 8, 'n'], ['splotter', 7, 9, 5]],
  palude: [['lilypadra', 14, 17, 8], ['thornet', 14, 16, 7], ['kelpup', 15, 17, 6], ['bambuddy', 14, 16, 5]],
  passo: [['breezle', 20, 23, 6], ['sailsquirr', 20, 22, 6], ['kitefly', 20, 21, 6], ['cobblehorn', 20, 21, 6], ['swiftail', 21, 24, 4], ['hoolark', 21, 24, 6, 'n']],
  grotta: [['terrahorn', 25, 28, 6], ['swiftail', 25, 27, 5]],
  gola: [['zephyrfly', 28, 31, 4], ['puffpetal', 28, 30, 4], ['galewisp', 29, 31, 3], ['terrahorn', 29, 32, 4]],
  abisso: [['kelpsire', 34, 37, 6], ['torrentter', 34, 36, 4]],
})) (EXTRA_WILD[m] = EXTRA_WILD[m] || []).push(...rows);
// lotto 7: le ultime linee senza casa
for (const [m, rows] of Object.entries({
  dune: [['tuftail', 3, 5, 6], ['mimbo', 4, 5, 6]],
  bosco: [['sproutle', 6, 9, 8], ['wasplet', 6, 8, 8], ['grimcrow', 7, 9, 8, 'n'], ['dawnling', 8, 10, 4], ['gobblet', 8, 10, 5]],
  palude: [['viperoot', 14, 17, 8], ['skunkle', 14, 17, 8], ['shadecat', 14, 17, 8, 'n'], ['groveshell', 16, 18, 4], ['mimbo', 14, 16, 4], ['lumicorn', 15, 17, 2]],
  passo: [['glazeal', 20, 23, 7], ['sleetsprite', 20, 23, 7], ['yetiny', 21, 24, 6], ['pawdle', 20, 23, 5], ['loafin', 20, 22, 5], ['plumetail', 20, 23, 5], ['ignitt', 20, 22, 3]],
  grotta: [['fossipup', 24, 27, 8], ['prismouse', 24, 25, 5], ['snoozzard', 24, 27, 6], ['gloomlynx', 26, 28, 4]],
  gola: [['belladrake', 29, 32, 4], ['gobbleroar', 28, 31, 5], ['pawdrian', 28, 31, 4], ['lazodon', 29, 32, 4], ['mufflop', 28, 30, 4], ['ravenoir', 28, 31, 5, 'n'], ['mephitar', 29, 31, 3]],
  abisso: [['floezeal', 34, 37, 6], ['blizzaria', 34, 37, 4], ['gloomlynx', 34, 37, 6], ['prismalion', 35, 38, 3], ['auroriole', 35, 38, 3]],
})) (EXTRA_WILD[m] = EXTRA_WILD[m] || []).push(...rows);
// allenamento prima di ogni Faro: qualche creatura vicina al livello dei custodi, così chi è indietro può recuperare
for (const [m, rows] of Object.entries({
  palude: [['zampone', 19, 21, 5], ['penombra', 19, 21, 4], ['bogblob', 19, 21, 5], ['blightnewt', 19, 21, 4]],
  passo: [['monolito', 24, 26, 5], ['ventaglio', 24, 26, 5], ['cumulamb', 24, 25, 4], ['plugpup', 24, 25, 4]],
  gola: [['zampone', 31, 33, 5], ['monolito', 31, 33, 5], ['penombra', 31, 33, 4]],
})) EXTRA_WILD[m].push(...rows);

// ---------- Approdo Salino (ridisegnato: c'è la Casa delle Maree) ----------
Object.assign(MAPS.approdo, {
  tiles: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T,...,......T....,.....,...,.T',
    'T..RRRRR....T...LLLL...UUUUU.T',
    'T..RRRRR........LLLL...UUUUU.T',
    'T..WWDWW........WDWW...WWDWW.T',
    'T....=...........=.......=...T',
    'T....=========================',
    'T....=..........,.............',
    'T....=...................S...T',
    'T::::=:::::::::::::::::::::::T',
    'T:::::::::::::::::PPP::::::::T',
    'T::::::r::::::::::PPP::::::::T',
    '~~~~~~~~~~~~~~~~~~PPP~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~PPP~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ],
  warps: [{ x: 29, y: 6, to: 'dune', tx: 1, ty: 6, dir: 'right' }, { x: 29, y: 7, to: 'dune', tx: 1, ty: 7, dir: 'right' }],
  doors: [{ x: 5, y: 4, event: 'casaNonna' }, { x: 17, y: 4, event: 'casaPesca' }, { x: 25, y: 4, to: 'maree', tx: 7, ty: 7, dir: 'up' }],
  triggers: [{ x: 28, y: 6, event: 'bloccoUscita', unless: 'nonna1' }, { x: 28, y: 7, event: 'bloccoUscita', unless: 'nonna1' }],
  signs: { '25,8': 'Approdo Salino — "Il mare porta via, il mare riporta." · ↑ Casa delle Maree' },
});
MAPS.approdo.npcs = MAPS.approdo.npcs.map(n => n.id === 'pescatore' ? { id: 'remo', x: 19, y: 13, dir: 'up', look: 'fisher', name: 'Pescatore Remo', event: 'barca' } : n);
MAPS.approdo.npcs.push(
  { id: 'mira0', x: 22, y: 6, dir: 'left', look: 'mira', name: 'Mira', showIf: 'finale0', hideIf: 'finale1', event: 'deduzione' },
  { id: 'orlo', x: 7, y: 5, dir: 'left', look: 'orlo', name: 'Nonno Orlo', showIf: 'fine', text: ['Dieci lune nel buio del Faro Zero... e il primo viso che vedo sei tu.', 'Il mare porta via, il mare riporta. Hai riportato me, piccolo mio.'] },
);
MAPS.dune.wild.table = [['zampetto', 3, 5, 35], ['svolazzo', 3, 5, 30], ['ciottolo', 4, 6, 20]];
MAPS.bosco.wild.table = [['svolazzo', 6, 8, 18], ['ciottolo', 6, 8, 18], ['zampetto', 6, 7, 16], ['ombrino', 6, 8, 12], ['ombrino', 7, 9, 30, 'n']];
MAPS.bosco.npcs.find(n => n.id === 'ada').trainer.team = [['muschio', 9], ['silvano', 11]];
MAPS.cima.lamp = { x: 8, y: 2, flag: 'faro1' };

Object.assign(MAPS, {
  // ---------- Casa delle Maree (laboratorio di Coralla) ----------
  maree: {
    name: 'Casa delle Maree', music: 'town', bg: 'lab', theme: 'lab', interior: true, quiet: 0.3,
    tiles: [
      'XXXXXXXXXXXXXXXX',
      'XKKKKFFFFFFKKKKX',
      'XFFFFFFFFFFFFFFX',
      'XFFFAFFAFFAFFFFX',
      'XFFFFFFFFFFFFFFX',
      'XFFFFFFFFFFFFFFX',
      'XKFFFFFFFFFFFFKX',
      'XFFFFFFFFFFFFFFX',
      'XFFFFFFMMFFFFFFX',
      'XXXXXXXXXXXXXXXX',
    ],
    warps: [{ x: 7, y: 8, to: 'approdo', tx: 25, ty: 5, dir: 'down' }, { x: 8, y: 8, to: 'approdo', tx: 25, ty: 5, dir: 'down' },
      { x: 13, y: 2, to: 'abisso', tx: 3, ty: 2, dir: 'down', showIf: 'finale1' }],
    mods: [{ flag: 'finale1', cells: [[13, 2]], t: 'E' }],
    tileEvents: { A: 'piedistallo', K: 'lavagna' },
    triggers: [{ x: 7, y: 7, event: 'rito', unless: 'rito' }, { x: 8, y: 7, event: 'rito', unless: 'rito' },
      { x: 7, y: 7, event: 'ritornoUovo', unless: 'starter' }, { x: 8, y: 7, event: 'ritornoUovo', unless: 'starter' }],
    npcs: [
      { id: 'coralla', x: 7, y: 2, dir: 'down', look: 'coralla', name: 'Maestra Coralla', hideIf: 'starter', text: ['...'] },
      { id: 'ettore0', x: 4, y: 5, dir: 'right', look: 'ettore', name: 'Ettore', hideIf: 'starter', text: ['...'] },
      { id: 'elio0', x: 11, y: 5, dir: 'left', look: 'elio', name: 'Elio', hideIf: 'starter', text: ['...'] },
      { id: 'coralla2', x: 7, y: 2, dir: 'down', look: 'coralla', name: 'Maestra Coralla', showIf: 'starter', hideIf: 'faro2',
        text: ['Ho sentito che hai riacceso il Faro di Levante. Che coraggio...', 'Io studio le maree. Sapevi che il mare respira insieme ai Fari?'], flag: 'faro1',
        text2: ['Il Faro di Levante canta di nuovo. Bene... bene.', 'Se vai a Ponente, ricorda la canzone sulla lavagna. Il mare la conosce.'] },
      { id: 'coralla3', x: 7, y: 2, dir: 'down', look: 'coralla', name: 'Maestra Coralla', showIf: 'fine', event: 'coralleEpilogo' },
    ],
  },

  // ---------- Capitolo 2: Porto di Ponente ----------
  porto: {
    name: 'Porto di Ponente', music: 'town', bg: 'beach', quiet: 0.7, quietFlag: 'faro2', enter: 'arrivoPorto',
    tiles: [
      'TTTTTTTTTTTTTT==TTTTTTTTTTTTTT',
      'T......,......==......,......T',
      'T..CCCC.......==.....LLLL....T',
      'T..CCCC.......==.....LLLL....T',
      'T..WWDW.......==.....WDWW....T',
      'T....=........==......=......T',
      'T....=========================',
      'T.............==..............',
      'T..HHHHH......==....S........T',
      'T..HHHHH......==.............T',
      'T..WWDWW......==.............T',
      'T....=........==.....,.......T',
      'T....==========..............T',
      'T::::::::::::::::::::::::::::T',
      'T::::::::PPP:::::::::::::::::T',
      '~~~~~~~~~PPP~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~PPP~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    ],
    warps: [
      { x: 29, y: 6, to: 'palude', tx: 1, ty: 7, dir: 'right' }, { x: 29, y: 7, to: 'palude', tx: 1, ty: 8, dir: 'right' },
      { x: 14, y: 0, to: 'passo', tx: 12, ty: 11, dir: 'up' }, { x: 15, y: 0, to: 'passo', tx: 13, ty: 11, dir: 'up' },
    ],
    doors: [{ x: 5, y: 4, event: 'centro' }, { x: 22, y: 4, event: 'casaVela' }, { x: 5, y: 10, event: 'capitaneria' }],
    triggers: [{ x: 14, y: 2, event: 'bloccoNord', unless: 'faro2' }, { x: 15, y: 2, event: 'bloccoNord', unless: 'faro2' }],
    signs: { '20,8': 'Porto di Ponente — ↑ Passo Brinato · → Palude delle Lanterne e Faro di Ponente' },
    hidden: [{ id: 'h1', x: 27, y: 14, item: 'superpoz', qty: 1 }, { id: 'h2', x: 2, y: 1, item: 'sfera', qty: 3 }],
    items: [{ id: 'a', x: 1, y: 13, item: 'biscotto', qty: 3 }],
    npcs: [
      { id: 'remoP', x: 10, y: 15, dir: 'up', look: 'fisher', name: 'Pescatore Remo', event: 'barca' },
      { id: 'guardia', x: 16, y: 2, dir: 'left', look: 'sailor', name: 'Guardia del Porto', hideIf: 'faro2', text: ['Il Passo Brinato è chiuso: da quando il Faro di Ponente tace, la tormenta non si ferma mai.'] },
      { id: 'vela', x: 24, y: 9, dir: 'down', look: 'girl', name: 'Velista Nora', wander: true,
        text: ['Il Faro di Ponente è allagato! I Silenti hanno aperto le chiuse e l\'acqua è salita fino alla lanterna.', 'Dicono che ci siano tre valvole, là dentro. Ma nessuno sa in che ordine girarle.'],
        text2: ['La marea è tornata normale! Le barche possono uscire di nuovo.'], flag: 'faro2' },
      { id: 'vecchio', x: 8, y: 7, dir: 'down', look: 'old', name: 'Lupo di Mare Gaspare', wander: true,
        text: ['Ai miei tempi la canzone delle maree la sapevano tutti...', '«Prima Levante, poi il Cuore, poi Ponente.» Così si apre il mare. Così si chiude.'] },
      { id: 'bimbo', x: 18, y: 11, dir: 'left', look: 'boy', name: 'Mozzo Pino',
        text: ['Hai visto un ragazzo con i capelli verdi? Correva verso la palude piangendo.', 'Parlava da solo... «lei me l\'ha promesso, lei me l\'ha promesso».'] },
      { id: 'mar1', x: 12, y: 12, dir: 'right', look: 'sailor', name: 'Marinaio Ugo', sight: 3,
        trainer: { name: 'Marinaio Ugo', team: [['ventaglio', 15], ['zampone', 15]], money: 360,
          intro: ['Uomo in mare! Cioè... sfida in banchina!'], lose: ['Affondato. Con tutta la nave.'],
          after: ['Le creature di Veleno nella palude ti avvelenano: tieni pronta l\'Erba Pura!'] } },
    ],
  },

  palude: {
    name: 'Palude delle Lanterne', music: 'forest', bg: 'marsh', theme: 'marsh', quiet: 0.85, quietFlag: 'faro2',
    tiles: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T...uuuu....gggg......~~~~~....gggg...T',
      'T..uuuuuu...gggg.....~~~~~~~...gggg...T',
      'T..uuu.......gg......~~~~~~~..........T',
      'T.......TT............~~~~~....TT.....T',
      'T..gggg.TT...uuuuu.............TT.uu..T',
      'T..gggg......uuuuu.S...gggg.......uu..T',
      '=======================================',
      '=======================================',
      'T....uuu.....gggg....TT.....uuuuu.....T',
      'T...uuuuu....gggg....TT....uuuuuuu....T',
      'T....uuu..............,.....uuuuu.....T',
      'T..~~~~.....gggggg.......gggg.........T',
      'T..~~~~.....gggggg.......gggg.....r...T',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    warps: [
      { x: 0, y: 7, to: 'porto', tx: 28, ty: 6, dir: 'left' }, { x: 0, y: 8, to: 'porto', tx: 28, ty: 7, dir: 'left' },
      { x: 38, y: 7, to: 'faro2', tx: 9, ty: 9, dir: 'up' }, { x: 38, y: 8, to: 'faro2', tx: 10, ty: 9, dir: 'up' },
    ],
    triggers: [{ x: 22, y: 7, event: 'incontroElio', unless: 'elio1' }, { x: 22, y: 8, event: 'incontroElio', unless: 'elio1' }],
    signs: { '19,6': 'Palude delle Lanterne — → Faro di Ponente. Attenzione: creature velenose!' },
    items: [{ id: 'a', x: 35, y: 13, item: 'superpoz', qty: 1 }, { id: 'b', x: 2, y: 1, item: 'antidoto', qty: 3 }],
    hidden: [{ id: 'h1', x: 30, y: 2, item: 'sfera', qty: 3 }, { id: 'h2', x: 9, y: 13, item: 'antidoto', qty: 2 }],
    wild: { max: 6, grey: 0.3, table: [['ombrino', 14, 17, 18], ['zampone', 14, 16, 12], ['svolazzo', 14, 16, 10], ['silvano', 15, 17, 5], ['marea', 16, 18, 5, 'n'], ['penombra', 16, 18, 4, 'n']] },
    npcs: [
      { id: 'pal1', x: 10, y: 6, dir: 'down', look: 'hiker', name: 'Cercatore Bepi', sight: 2,
        trainer: { name: 'Cercatore Bepi', team: [['ciottolo', 15], ['monolito', 17]], money: 380,
          intro: ['Cerco lanterne perdute nel fango. Ho trovato te!'], lose: ['Il fango mi ha rallentato. Sì, è colpa del fango.'],
          after: ['Di notte le lanterne della palude si accendono da sole. Sono creature, non lanterne!'] } },
      { id: 'pal2', x: 30, y: 9, dir: 'up', look: 'silente', name: 'Silente', sight: 3,
        trainer: { name: 'Silente', team: [['ombrino', 16, 'grey'], ['zampone', 17, 'grey']], money: 400,
          intro: ['La Maestra dice che il Faro di Ponente deve restare sommerso.'], lose: ['...la Maestra non sarà contenta.'],
          after: ['Maestra? Ho detto Maestra? Intendevo... Ser Vesper. Sì. Lui.'] } },
    ],
  },

  faro2: {
    name: 'Faro di Ponente', music: 'faro', bg: 'tsea', theme: 'tsea', interior: true, quiet: 1, quietFlag: 'faro2', puzzle: true,
    tiles: [
      'XXXXXXXXXXXXXXXXXXXX',
      'XFFFFFFFFEEFFFFFFFFX',
      'XFFFFFFFFFFFFFFFFFFX',
      'X~~~~~~~~~~~~~~~~~~X',
      'XFFFFFFFFFFFFFFFFFFX',
      'X~~~~~~~~~~~~~~~~~~X',
      'XFFFFFFFFFFFFFFFFFFX',
      'X~~~~~~~~~~~~~~~~~~X',
      'XFFVFFFFFFVFFFFFFVFX',
      'XFFFFFFFFFFFFFFFFFFX',
      'XFFFFFFFFMMFFFFFFFFX',
      'XXXXXXXXXXXXXXXXXXXX',
    ],
    warps: [
      { x: 9, y: 10, to: 'palude', tx: 37, ty: 7, dir: 'left' }, { x: 10, y: 10, to: 'palude', tx: 37, ty: 8, dir: 'left' },
      { x: 9, y: 1, to: 'faro2top', tx: 7, ty: 9, dir: 'up' }, { x: 10, y: 1, to: 'faro2top', tx: 8, ty: 9, dir: 'up' },
    ],
    mods: [{ flag: 'valv1', cells: rowCells(7, 1, 18), t: 'F' }, { flag: 'valv2', cells: rowCells(5, 1, 18), t: 'F' }, { flag: 'valv3', cells: rowCells(3, 1, 18), t: 'F' }],
    tileEvents: { V: 'valvola' },
    items: [{ id: 'nota', x: 1, y: 9, item: 'pozione', qty: 2 }],
    npcs: [
      { id: 'sil3', x: 15, y: 6, dir: 'left', look: 'silente', name: 'Silente', sight: 3,
        trainer: { name: 'Silente', team: [['penombra', 18, 'grey'], ['ciottolo', 18, 'grey']], money: 420,
          intro: ['Hai trovato il ritmo delle valvole? Peccato. Non salirai.'], lose: ['Il mare... si sta ritirando...'],
          after: ['Le valvole obbediscono solo alla canzone della Maestra. Come facevi a saperla?'] } },
      { id: 'sil4', x: 4, y: 4, dir: 'right', look: 'silente', name: 'Silente', sight: 3,
        trainer: { name: 'Silente', team: [['ventaglio', 19, 'grey'], ['ombrino', 19, 'grey']], money: 440,
          intro: ['Sorella Bruma ti aspetta in cima. Ma prima, il silenzio!'], lose: ['Shhh... no... troppo forte...'],
          after: ['Sorella Bruma ha perso la sua voce anni fa. Ora la Quiete è tutto ciò che ha.'] } },
    ],
  },
  faro2top: topMap('Cima di Ponente', 'tsea', 'faro2', { to: 'faro2', tx: 9, ty: 2 }, 'bossPonente', [
    { id: 'bruma', x: 8, y: 5, dir: 'down', look: 'bruma', name: 'Sorella Bruma', hideIf: 'faro2', text: ['...'] }]),

  // ---------- Capitolo 3: il Nord gelato ----------
  passo: {
    name: 'Passo Brinato', music: 'route', bg: 'snow', theme: 'snow', quiet: 0.8, quietFlag: 'faro3', weather: 'snow', puzzle: true,
    tiles: [
      'TTTTTTTTTTTT==TTTTTTTTTTTT',
      'T.....gggg..==..gggg.....T',
      'TTTTTTTTTTTT..TTTTTTTTTTTT',
      'TIrIIIIIIIIIIIrIIIIIIIIIIT',
      'TIIIIIIIIIIrIIIIIIIIIIIIIT',
      'TIIIIIIIIIIIrIIIIIIIIIIIIT',
      'TrIIIIIrIIIIIIIIIIIIIIIIIT',
      'TIIIIIIIIIIIIrIIIIIIIIIIIT',
      'TIIrIIIIIIIIIIIIIIIIrIIIIT',
      'TTTTTTTTTTTT..TTTTTTTTTTTT',
      'T....gggg...==...gggg....T',
      'T..,........==.........,.T',
      'TTTTTTTTTTTT==TTTTTTTTTTTT',
    ],
    warps: [
      { x: 12, y: 12, to: 'porto', tx: 14, ty: 1, dir: 'down' }, { x: 13, y: 12, to: 'porto', tx: 15, ty: 1, dir: 'down' },
      { x: 12, y: 0, to: 'brina', tx: 12, ty: 12, dir: 'up' }, { x: 13, y: 0, to: 'brina', tx: 13, ty: 12, dir: 'up' },
    ],
    signs: {},
    items: [{ id: 'a', x: 1, y: 10, item: 'superpoz', qty: 1 }, { id: 'b', x: 24, y: 1, item: 'sfera', qty: 4 }],
    hidden: [{ id: 'h1', x: 2, y: 1, item: 'biscotto', qty: 3 }],
    wild: { max: 5, grey: 0.3, table: [['ciottolo', 20, 23, 16], ['monolito', 22, 24, 6], ['ventaglio', 20, 23, 12], ['svolazzo', 20, 22, 10]] },
    npcs: [
      { id: 'pas1', x: 21, y: 10, dir: 'left', look: 'hiker', name: 'Alpinista Greta', sight: 3,
        trainer: { name: 'Alpinista Greta', team: [['monolito', 21], ['ventaglio', 21]], money: 460,
          intro: ['Il ghiaccio non perdona! E nemmeno io!'], lose: ['Sono scivolata. Metaforicamente.'],
          after: ['Sul ghiaccio non puoi fermarti finché non sbatti contro qualcosa. Usa i massi!'] } },
    ],
  },

  brina: {
    name: 'Villaggio Brinavetro', music: 'town', bg: 'snow', theme: 'snow', quiet: 0.6, quietFlag: 'faro3', weather: 'snow', enter: 'arrivoBrina',
    tiles: [
      'TTTTTTTTTTTT==TTTTTTTTTTTT',
      'T...........==...........T',
      'T..CCCC.....==.....LLLL..T',
      'T..CCCC.....==.....LLLL..T',
      'T..WWDW.....==.....WDWW..T',
      'T....=......==......=....T',
      'T....==================...',
      'T...........==............',
      'T..HHHH.....==.....S.....T',
      'T..HHHH.....==...........T',
      'T..WDWW.....==...........T',
      'T...=.......==......,....T',
      'T...........==...........T',
      'TTTTTTTTTTTT==TTTTTTTTTTTT',
    ],
    warps: [
      { x: 12, y: 13, to: 'passo', tx: 12, ty: 1, dir: 'down' }, { x: 13, y: 13, to: 'passo', tx: 13, ty: 1, dir: 'down' },
      { x: 12, y: 0, to: 'faro3', tx: 9, ty: 10, dir: 'up' }, { x: 13, y: 0, to: 'faro3', tx: 10, ty: 10, dir: 'up' },
      { x: 25, y: 6, to: 'grotta', tx: 1, ty: 7, dir: 'right' }, { x: 25, y: 7, to: 'grotta', tx: 1, ty: 8, dir: 'right' },
    ],
    doors: [{ x: 5, y: 4, event: 'centro' }, { x: 20, y: 4, event: 'casaVetraio' }, { x: 4, y: 10, event: 'casaBrina' }],
    triggers: [{ x: 24, y: 6, event: 'bloccoEst', unless: 'faro3' }, { x: 24, y: 7, event: 'bloccoEst', unless: 'faro3' },
      { x: 12, y: 8, event: 'sfidaEttore', unless: 'ettore2' }, { x: 13, y: 8, event: 'sfidaEttore', unless: 'ettore2' }],
    signs: { '19,8': 'Villaggio Brinavetro — ↑ Faro del Gelo · → Grotta del Canto' },
    npcs: [
      { id: 'ettore2', x: 13, y: 5, dir: 'down', look: 'ettore', name: 'Ettore', hideIf: 'ettore2', text: ['...'] },
      { id: 'vetraia', x: 17, y: 11, dir: 'down', look: 'old', name: 'Vetraia Agnese', wander: true,
        text: ['Soffiamo il vetro col fuoco delle creature. Ma da quando c\'è la Quiete, i fuochi sono freddi.', 'Lassù, nel Faro del Gelo, c\'è un uomo vestito di nero. Non parla con nessuno.'],
        text2: ['I forni sono tornati caldi! Guarda che colori ha il vetro adesso.'], flag: 'faro3' },
      { id: 'bimba2', x: 8, y: 7, dir: 'right', look: 'girl', name: 'Piccola Iris', wander: true,
        text: ['Nel ghiaccio del Faro si scivola tantissimo! Io ci gioco, ma la mamma non vuole.'] },
    ],
  },

  faro3: {
    name: 'Faro del Gelo', music: 'faro', bg: 'tice', theme: 'tice', interior: true, quiet: 1, quietFlag: 'faro3', puzzle: true,
    tiles: [
      'XXXXXXXXXXXXXXXXXXXX',
      'XFFFFFFFFEEFFFFFFFFX',
      'XXXXXXXXIIIIXXXXXXXX',
      'XIIIIIIIIIIIIIIIIIIX',
      'XIIIIIIIIIIIIIIIIIIX',
      'XIIIrIIIIIIIIIIIIIIX',
      'XIIrIIIIIrrrIIIIIIrX',
      'XIIIIIIrIrIIIIIIIIIX',
      'XrIIIIIIrIIIIIIIIIIX',
      'XFFFFFFFFFFFFFFFFFFX',
      'XFFFFFFFFMMFFFFFFFFX',
      'XXXXXXXXXXXXXXXXXXXX',
    ],
    warps: [
      { x: 9, y: 10, to: 'brina', tx: 12, ty: 1, dir: 'down' }, { x: 10, y: 10, to: 'brina', tx: 13, ty: 1, dir: 'down' },
      { x: 9, y: 1, to: 'faro3top', tx: 7, ty: 9, dir: 'up' }, { x: 10, y: 1, to: 'faro3top', tx: 8, ty: 9, dir: 'up' },
    ],
    npcs: [
      { id: 'sil5', x: 3, y: 9, dir: 'right', look: 'silente', name: 'Silente', sight: 5,
        trainer: { name: 'Silente', team: [['monolito', 24, 'grey'], ['penombra', 24, 'grey']], money: 480,
          intro: ['Il ghiaccio è silenzio che si è fatto pietra. Bellissimo, vero?'], lose: ['Il ghiaccio... si incrina...'],
          after: ['Ser Vesper è lassù. Non lotta più per la Quiete: lotta perché non sa più fare altro.'] } },
    ],
  },
  faro3top: topMap('Cima del Gelo', 'tice', 'faro3', { to: 'faro3', tx: 9, ty: 2 }, 'bossGelo', [
    { id: 'vesper3', x: 8, y: 5, dir: 'down', look: 'vesper', name: 'Ser Vesper', hideIf: 'faro3', text: ['...'] }]),

  // ---------- Capitolo 4: verso il sole ----------
  grotta: {
    name: 'Grotta del Canto', music: 'faro', bg: 'cave', theme: 'cave', interior: true, darkness: 0.93, quiet: 0.7, quietFlag: 'faro4', enter: 'entraGrotta',
    tiles: [
      'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
      'XFFFFXFFFFFFFFXFFFFFFggFFFFFFFFX',
      'XFggFXFFrFFFFFXFFXXXXggXXXXFFrFX',
      'XFggFXFFFFXXFFXFFXFFFFFFFFXFFFFX',
      'XFFFFFFFFFXFFFFFFXFFrFFFFFXXXFFX',
      'XXXXFXXXXFXFFggFFXFFFFFggFFFXFFX',
      'XFFFFFFFXFXFFggFFFFFXXXggXFFXFFX',
      'FFFFFFFFXFFFFFFFFFFFXFFFFXFFFFFF',
      'FFFFrFFFXFFFXXXXXXFFXFFFFFFFXFFF',
      'XFFFFFFFXFFFXFFFFXFFXXXXXXFFXFFX',
      'XXXXXFFXXFFFXFggFXFFFFFFFXFFXXXX',
      'XFFFFFFFFFFFXFggFFFFggFFFXFFFFFX',
      'XFFrFFggFFFFXFFFFXFFggFFFFFFrFFX',
      'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    ],
    warps: [
      { x: 0, y: 7, to: 'brina', tx: 24, ty: 6, dir: 'left' }, { x: 0, y: 8, to: 'brina', tx: 24, ty: 7, dir: 'left' },
      { x: 31, y: 7, to: 'gola', tx: 1, ty: 7, dir: 'right' }, { x: 31, y: 8, to: 'gola', tx: 1, ty: 8, dir: 'right' },
    ],
    items: [{ id: 'a', x: 1, y: 11, item: 'superpoz', qty: 2 }, { id: 'b', x: 30, y: 1, item: 'sfera', qty: 5 }, { id: 'c', x: 15, y: 9, item: 'antidoto', qty: 2 }],
    hidden: [{ id: 'h1', x: 2, y: 1, item: 'biscotto', qty: 4 }, { id: 'h2', x: 19, y: 11, item: 'superpoz', qty: 1 }],
    wild: { max: 6, grey: 0.3, table: [['ciottolo', 24, 27, 16], ['ombrino', 24, 27, 16], ['monolito', 26, 28, 6], ['penombra', 26, 28, 6], ['fornacio', 25, 27, 6]] },
    npcs: [
      { id: 'gr1', x: 18, y: 7, dir: 'left', look: 'hiker', name: 'Speleologo Tito', sight: 3,
        trainer: { name: 'Speleologo Tito', team: [['monolito', 26], ['ciottolo', 25], ['penombra', 26]], money: 520,
          intro: ['Chi va là? Ah, una lucina. Lottiamo al buio!'], lose: ['Ho visto la luce. La tua, purtroppo.'],
          after: ['Le creature di Fuoco, Luce e Tuono illuminano molto di più il buio. Mettine una in testa!'] } },
    ],
  },

  gola: {
    name: 'Gola del Sole', music: 'route', bg: 'desert', theme: 'desert', quiet: 0.8, quietFlag: 'faro4',
    tiles: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T....gggg.......rr.......gggg......T...T',
      'T...gggggg.....rrrr.....gggggg.....T...T',
      'T....gggg.......rr.......gggg..........T',
      'T........TT..........TT........gggg....T',
      'T..rr....TT...gggg...TT...rr...gggg....T',
      'T..rr.........gggg........rr...........T',
      '=================================......T',
      '=========================.=======......T',
      'T......gggg.....TT.....gggg.....==.....T',
      'T.....gggggg....TT....gggggg....==..r..T',
      'T......gggg...........gggg......==.....T',
      'T..T.......rr.......,........T..=====..T',
      'T..........rr...........gggg.......=...T',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT==TT',
    ],
    warps: [
      { x: 0, y: 7, to: 'grotta', tx: 30, ty: 7, dir: 'left' }, { x: 0, y: 8, to: 'grotta', tx: 30, ty: 8, dir: 'left' },
      { x: 36, y: 14, to: 'faro4', tx: 9, ty: 9, dir: 'up' }, { x: 37, y: 14, to: 'faro4', tx: 10, ty: 9, dir: 'up' },
    ],
    triggers: [{ x: 35, y: 12, event: 'incontroElio2', unless: 'elio2' }, { x: 36, y: 12, event: 'incontroElio2', unless: 'elio2' }],
    items: [{ id: 'a', x: 38, y: 1, item: 'superpoz', qty: 2 }, { id: 'b', x: 1, y: 13, item: 'sfera', qty: 5 }],
    hidden: [{ id: 'h1', x: 13, y: 2, item: 'biscotto', qty: 3 }, { id: 'h2', x: 36, y: 6, item: 'superpoz', qty: 1 }],
    wild: { max: 6, grey: 0.35, table: [['zampone', 28, 31, 16], ['ventaglio', 28, 31, 14], ['monolito', 29, 31, 10], ['penombra', 30, 32, 5], ['fornacio', 28, 30, 5], ['silvano', 28, 30, 4]] },
    npcs: [
      { id: 'go1', x: 12, y: 6, dir: 'down', look: 'monk', name: 'Pellegrino Amir', sight: 3,
        trainer: { name: 'Pellegrino Amir', team: [['zampone', 29], ['monolito', 29], ['ventaglio', 30]], money: 560,
          intro: ['Cammino verso il Faro del Mezzogiorno da tre giorni. Tu mi sembri un buon motivo per fermarmi.'], lose: ['Il sole oggi è con te.'],
          after: ['Si dice che nel Faro del Mezzogiorno viva un drago fatto di luce. È lui che manda i fulmini d\'estate.'] } },
      { id: 'go2', x: 27, y: 9, dir: 'up', look: 'silente', name: 'Silente', sight: 3,
        trainer: { name: 'Silente', team: [['penombra', 30, 'grey'], ['fornacio', 30, 'grey']], money: 580,
          intro: ['La Maestra ci ha detto di fermare chiunque abbia un Wildling del fulmine. Cioè te.'], lose: ['Quel fulmine... è proprio come diceva lei.'],
          after: ['La Maestra vuole il tuo compagno. Dice che è la chiave del Faro Zero.'] } },
    ],
  },

  faro4: {
    name: 'Faro del Mezzogiorno', music: 'faro', bg: 'tsun', theme: 'tsun', interior: true, quiet: 1, quietFlag: 'faro4',
    tiles: [
      'XXXXXXXXXXXXXXXXXXXX',
      'XFFFFFFFFEEFFFFFFFFX',
      'XFFrrFFFFFFFFFFrrFFX',
      'XFFFFFFXXFFXXFFFFFFX',
      'XFFFFFFXFFFFXFFFFFFX',
      'XFFrFFFFFFFFFFFFrFFX',
      'XFFFFFFXXFFXXFFFFFFX',
      'XFFFFFFFFFFFFFFFFFFX',
      'XFFrrFFFFFFFFFFrrFFX',
      'XFFFFFFFFMMFFFFFFFFX',
      'XXXXXXXXXXXXXXXXXXXX',
    ],
    warps: [
      { x: 9, y: 9, to: 'gola', tx: 36, ty: 13, dir: 'up' }, { x: 10, y: 9, to: 'gola', tx: 37, ty: 13, dir: 'up' },
      { x: 9, y: 1, to: 'faro4top', tx: 7, ty: 9, dir: 'up' }, { x: 10, y: 1, to: 'faro4top', tx: 8, ty: 9, dir: 'up' },
    ],
    npcs: [
      { id: 'sil6', x: 5, y: 4, dir: 'right', look: 'silente', name: 'Silente', sight: 4,
        trainer: { name: 'Silente', team: [['monolito', 32, 'grey'], ['penombra', 32, 'grey'], ['zampone', 31, 'grey']], money: 620,
          intro: ['Il drago del sole è già addormentato. Torna a casa.'], lose: ['Non... non dovevi arrivare fin qui.'],
          after: ['Abbiamo seguito la Maestra perché ci ha promesso la pace. Ma è pace questa?'] } },
      { id: 'sil7', x: 14, y: 6, dir: 'left', look: 'silente', name: 'Silente', sight: 4,
        trainer: { name: 'Silente', team: [['ventaglio', 32, 'grey'], ['fornacio', 33, 'grey']], money: 640,
          intro: ['Ultimo avvertimento. Ultima lotta.'], lose: ['Va\'... va\' pure.'],
          after: ['Il Faro Zero... è sotto il golfo di Levante. Non ti dirò altro.'] } },
    ],
  },
  faro4top: topMap('Cima del Mezzogiorno', 'tsun', 'faro4', { to: 'faro4', tx: 9, ty: 2 }, 'bossSole', []),

  // ---------- Finale: il Faro Zero ----------
  abisso: {
    name: 'Faro Zero', music: 'faro', bg: 'abyss', theme: 'abyss', interior: true, darkness: 0.85, quiet: 1, quietFlag: 'fine', enter: 'entraAbisso', puzzle: true,
    tiles: [
      'XXXXXXXXXXXXXXXXXXXXXXXXXXXX',
      'XFFFFFFFXFFFFFFFFFFFFFFFFFFX',
      'XFFEFFFFXFFrFFFFggggFFFrFFFX',
      'XFFFFFFFXFFFFFFFFggggFFFFFFX',
      'XFFFFFFFFFFFXXXXXXXXXXXQQXXX',
      'XXXXFFXXXXFFXFFFFFFFFFFFFFFX',
      'XggFFFFFFFFFXFFrFFFFFFFFrFFX',
      'XggFFrFFFFFFXFFFFFFFFFFFFFFX',
      'XFFFFFFFggFFFFFFFFFggFFFFFFX',
      'XFFFFFFFggFFXFFFFFFggFFFFEEX',
      'XXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    ],
    warps: [
      { x: 3, y: 2, to: 'maree', tx: 12, ty: 2, dir: 'left' },
      { x: 25, y: 9, to: 'cuore', tx: 8, ty: 10, dir: 'up' }, { x: 26, y: 9, to: 'cuore', tx: 9, ty: 10, dir: 'up' },
    ],
    mods: [{ flag: 'sigillo', cells: [[23, 4], [24, 4]], t: 'F' }],
    tileEvents: { Q: 'sigillo' },
    items: [{ id: 'a', x: 1, y: 9, item: 'superpoz', qty: 3 }, { id: 'b', x: 26, y: 1, item: 'superpoz', qty: 2 }],
    wild: { max: 5, grey: 0.5, table: [['penombra', 31, 34, 16], ['ombrino', 30, 32, 10], ['monolito', 31, 34, 8]] },
    npcs: [
      { id: 'sil8', x: 14, y: 8, dir: 'left', look: 'silente', name: 'Silente', sight: 4,
        trainer: { name: 'Silente', team: [['penombra', 33, 'grey'], ['monolito', 33, 'grey'], ['fornacio', 33, 'grey']], money: 700,
          intro: ['Laggiù la Maestra sta svegliando Umbrathys. Non puoi più fermarla.'], lose: ['Allora... forse puoi.'],
          after: ['Il vecchio custode è laggiù. Dorme da dieci lune, avvolto nella Quiete.'] } },
    ],
  },
  cuore: {
    name: 'Cuore del Faro Zero', music: 'faro', bg: 'abyss', theme: 'abyss', interior: true, quiet: 1, quietFlag: 'fine', lamp: { x: 8, y: 2, flag: 'fine' },
    tiles: [
      'XXXXXXXXXXXXXXXXXX',
      'XFFFFFFFFFFFFFFFFX',
      'XFFFFFFYYYYFFFFFFX',
      'XFFFFFFYYYYFFFFFFX',
      'XFFrFFFFFFFFFFrFFX',
      'XFFFFFFFFFFFFFFFFX',
      'XFFFFFFFFFFFFFFFFX',
      'XFFrFFFFFFFFFFrFFX',
      'XFFFFFFFFFFFFFFFFX',
      'XFFFFFFFFFFFFFFFFX',
      'XFFFFFFFEEFFFFFFFX',
      'XXXXXXXXXXXXXXXXXX',
    ],
    warps: [{ x: 8, y: 10, to: 'abisso', tx: 25, ty: 8, dir: 'down' }, { x: 9, y: 10, to: 'abisso', tx: 26, ty: 8, dir: 'down' }],
    triggers: Array.from({ length: 16 }, (_, i) => ({ x: i + 1, y: 7, event: 'finale', unless: 'fine' })).filter(t => t.x !== 3 && t.x !== 14),
    tileEvents: { Y: 'lanternaZero' },
    npcs: [
      { id: 'coralla9', x: 8, y: 5, dir: 'up', look: 'coralla', name: 'Maestra Coralla', hideIf: 'fine', event: 'finale' },
      { id: 'umbra', x: 13, y: 5, dir: 'left', mon: 'umbrathys', name: 'Umbrathys', showIf: 'fine', text: ['Umbrathys ti guarda con occhi profondi come il mare di notte. Poi chiude gli occhi, sereno.'] },
    ],
  },
});
// cima di un faro (stessa pianta di quella di Levante)
function topMap(name, theme, flag, back, bossEvent, npcs) {
  return {
    name, music: 'faro', bg: theme, theme, interior: true, quiet: 1, quietFlag: flag, lamp: { x: 8, y: 2, flag },
    tiles: ['XXXXXXXXXXXXXXXX', 'XFFFFFFFFFFFFFFX', 'XFFFFFYYYYFFFFFX', 'XFFFFFYYYYFFFFFX', 'XFFFFFFFFFFFFFFX', 'XFFFFFFFFFFFFFFX',
      'XFFFFFFFFFFFFFFX', 'XFFFFFFFFFFFFFFX', 'XFFFFFFFFFFFFFFX', 'XFFFFFFFFFFFFFFX', 'XFFFFFFEEFFFFFFX', 'XXXXXXXXXXXXXXXX'],
    warps: [{ x: 7, y: 10, to: back.to, tx: back.tx, ty: back.ty, dir: 'down' }, { x: 8, y: 10, to: back.to, tx: back.tx + 1, ty: back.ty, dir: 'down' }],
    triggers: [{ x: 7, y: 7, event: bossEvent, unless: flag }, { x: 8, y: 7, event: bossEvent, unless: flag }],
    tileEvents: { Y: 'lanternaCima' },
    npcs,
  };
}
// i vecchi mapId senza tema restano com'erano
MAPS.borgo.npcs.push({ id: 'mira3', x: 16, y: 3, dir: 'down', look: 'mira', name: 'Mira', showIf: 'faro1', hideIf: 'fine',
  text: ['Il Borgo è salvo grazie a te! Io resto qui ad aiutare.', 'Il mio maestro, il custode Orlo... sono sicura che è ancora vivo. Da qualche parte.'] });
