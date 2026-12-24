'use strict';
// =============================================================
//  DOPO IL FINALE — Isola del Canto
//  Si raggiunge con la barca di Remo dopo il Faro Zero. Tre rivincite (Mira, Ettore, Elio)
//  e, sulla cima, la Custode Selene: chi la batte diventa "Voce dell'Isola".
// =============================================================
// la Custode: capelli lunghi argento, abito blu notte con bordi d'oro
Object.assign(PEOPLE, {
  selene: { kind: 'pix', hair: 'long', body: 'dress', hd: { from: 'coralla', xf: { h: 225, s: 0.95, l: 1.05 } }, pal: { h: '#c9c6ee', H: '#8d88c4', c: '#e8c870', s: '#f2d2b8', S: '#d4a88e', e: '#2a3050', j: '#33427e', J: '#222d5a', t: '#e8c870', p: '#222d5a', P: '#18204a', q: '#3a2a4a' } },
});
const SELENE = { who: 'Custode Selene', face: { look: 'selene' } };

// creature dell'isola: forme forti; le evoluzioni con disegno provvisorio compaiono solo qui
EXTRA_WILD.isola = [['silvanox', 39, 42, 6], ['oakenguard', 39, 42, 6], ['conchord', 38, 41, 7], ['bloomira', 39, 42, 5, 'n'], ['leviabrand', 41, 43, 2], ['thundrel', 39, 42, 3], ['pyrelume', 39, 42, 3, 'n'], ['voltaurus', 39, 42, 3], ['scorchwyrm', 40, 43, 2], ['tsunotter', 39, 42, 3], ['titanhorn', 41, 43, 2], ['aerodrax', 39, 42, 3], ['skysail', 39, 41, 3], ['tempowl', 40, 43, 3, 'n'],
  ['arborpax', 40, 43, 3], ['yetitan', 39, 42, 3], ['fossaur', 39, 42, 3], ['vespressa', 39, 42, 3], ['mimbaron', 39, 42, 3], ['radicorn', 40, 43, 2]];

MAPS.isola = {
  name: 'Isola del Canto', music: 'route', bg: 'beach', edge: '~', // oltre il bordo c'è il mare
  tiles: [
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~::::XXFFXX::::~~~~~~~~~',
    '~~~~~~~::,rTXFFFFFFXT,r::~~~~~~~',
    '~~~~~~::.,,TX,FFFF,XT,,.::~~~~~~',
    '~~~~~::gg..r.rX=FXr.S..ggT::~~~~',
    '~~~~::gggg.....==......gggTT::~~',
    '~~~::Tgg........=..r....ggTT:~~~',
    '~~~:TTg..~~~....=.......gggg:~~~',
    '~~::TT..~~~~.gg.=.....ggggg..:~~',
    '~~:,T....~~..ggg=.....ggg...T:~~',
    '~~:..r..,....gg.====.......TT:~~',
    '~~:.ggg..r.........=..r.......:~',
    '~~::ggg........,...=....ggg..::~',
    '~~~::::::::::::::::=::::::::::~~',
    '~~~~::::::::::==========::::~~~~',
    '~~~~~~~~::~~~PPP~~~~~~~~:~~~~~~~',
    '~~~~~~~~~~~~~PPP~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ],
  warps: [],
  landing: { x: 14, y: 15 }, // si arriva in barca
  enter: 'arrivoIsola',
  signs: { '20,4': 'Rovine del Faro del Canto — "Qui i guardiani imparavano a cantare con il mare."' },
  items: [{ id: 'a', x: 5, y: 9, item: 'superpoz', qty: 3 }, { id: 'b', x: 27, y: 9, item: 'sfera', qty: 5 }],
  hidden: [{ id: 'h1', x: 3, y: 10, item: 'superpoz', qty: 2 }, { id: 'h2', x: 29, y: 11, item: 'biscotto', qty: 5 }],
  wild: { max: 6, grey: 0, table: [['monolito', 40, 43, 12], ['ventaglio', 40, 43, 12], ['zampone', 40, 43, 12], ['silvano', 41, 44, 8], ['marea', 41, 44, 8], ['fornacio', 41, 44, 6], ['penombra', 41, 44, 10, 'n']] },
  npcs: [
    { id: 'remoI', x: 13, y: 16, dir: 'up', look: 'fisher', name: 'Pescatore Remo', event: 'barca' },
    { id: 'cura', x: 18, y: 13, dir: 'down', look: 'nurse', name: 'Infermiera Corallina', event: 'curaIsola' },
    { id: 'miraI', x: 12, y: 11, dir: 'right', look: 'mira', name: 'Mira',
      trainer: { name: 'Mira', money: 2400, team: [['ventaglio', 44], ['zampone', 44], ['marea', 46]],
        intro: ['Lo sapevo che ti avrei trovato qui!', 'Mi alleno su quest\'isola da quando è finito tutto. Facciamo vedere al mare come cantiamo?'],
        lose: ['Ah! Ancora una volta. Ma sto migliorando, vero?'],
        after: ['Selene, sulla cima, è la custode dell\'isola. Dice che non ha mai perso.', 'Ettore ed Elio sono già qui: battili tutti e due, poi va\' da lei.'] } },
    { id: 'ettoreI', x: 20, y: 7, dir: 'left', look: 'ettore', name: 'Ettore',
      trainer: { name: 'Ettore', money: 2600, team: [['monolito', 45], ['ventaglio', 45], ['fornacio', 47]],
        intro: ['Tu! Stavolta niente scuse: il mio Forjaxx si è allenato nella lava della Gola!'],
        lose: ['Ancora?! ...Va bene. Sei forte. Contento?'],
        after: ['La prossima volta vinco io. Forse. Probabilmente. Ci provo, ecco.'] } },
    { id: 'elioI', x: 8, y: 6, dir: 'right', look: 'elio', name: 'Elio',
      trainer: { name: 'Elio', money: 2600, team: [['monolito', 45], ['penombra', 46], ['silvano', 47]],
        intro: ['Ciao. Sono venuto qui per... ricominciare. Senza la Maestra, senza promesse.', 'Vuoi vedere quanto sono cambiato?'],
        lose: ['Ho perso. Ma stavolta mi sono divertito. È strano, vero?'],
        after: ['Coralla mi scrive ogni settimana. Dice che le maree del sud sono bellissime.'] } },
    { id: 'selene', x: 15, y: 3, dir: 'down', look: 'selene', name: 'Custode Selene', event: 'custodeIsola' },
  ],
};
const ISOLA_RIVALI = ['miraI', 'ettoreI', 'elioI'];
const isolaRivaliBattuti = () => ISOLA_RIVALI.filter(id => G.flags[`tr_isola_${id}`]).length;

Object.assign(EVENTS, {
  async arrivoIsola() {
    if (G.flags.isola1) return; G.flags.isola1 = true;
    await wait(700); // prima il nome dell'isola, poi il racconto
    await say(['L\'Isola del Canto. Qui, dicono, i guardiani dei Fari imparavano a cantare con il mare.', 'Sulla cima ci sono le rovine di un faro antico. Qualcuno ti osserva da lassù.']);
    setGoal('Isola del Canto: batti Mira, Ettore ed Elio, poi sfida la Custode sulla cima'); save(true);
  },
  async curaIsola() {
    const N = { who: 'Infermiera Corallina', face: { look: 'nurse' } };
    await say(['Mi hanno mandata dal Centro Cura di Ponente: qui si lotta tanto!', 'Lascia che curi la tua squadra.'], N);
    await fadeTo(0.7, 250); for (let i = 0; i < 3; i++) { Sound.sfx('heal'); await wait(260); } healAll(); for (const m of G.party) delete m.status; await fadeTo(0, 250);
    G.lastHeal = { map: 'isola', x: 18, y: 14 };
    await say(['Ecco fatto, tutti in piena forma!'], N);
  },
  async custodeIsola() {
    if (G.flags.isolaCampione) {
      await say(['Il mare ti riconosce, Voce dell\'Isola. Torna quando vuoi: le mie creature ti aspettano per una rivincita.'], SELENE);
      const i = await openUI(new Menu([{ label: 'Rivincita' }, { label: 'Un\'altra volta' }], { title: 'Lottare di nuovo?', w: 120, x: () => W / 2 - 60, y: () => 30 }));
      if (i === 0) await seleneLotta(true);
      return;
    }
    const n = isolaRivaliBattuti();
    if (n < 3) {
      await say([`Sei ${gx('arrivato', 'arrivata')} fin quassù... ma il canto si impara insieme.`, `Prima misurati con i tuoi amici sull'isola: hai vinto ${n} sfide su 3.`], SELENE);
      return;
    }
    await say(['Ho visto le tue lotte dalle rovine. Hai accordato il tuo canto con quello di Mira, di Ettore, di Elio.', 'Io custodisco quest\'isola da prima che Coralla nascesse. Mostrami la tua voce più forte.'], SELENE);
    await seleneLotta(false);
  },
});
async function seleneLotta(rivincita) {
  const lv = rivincita ? 4 : 0;
  const res = await battle({ trainer: { name: 'Custode Selene', look: 'selene', money: rivincita ? 3000 : 5000, lose: ['Che voce... il mare canta per te.'],
    team: [tmon('zampone', 48 + lv), tmon('ventaglio', 49 + lv), tmon('emperice', 50 + lv, 'ventaglio'), tmon('crystalwyrm', 50 + lv, 'monolito'), tmon('marea', 52 + lv)] } });
  if (res !== 'win') return;
  if (rivincita) { await say(['Ancora più forte di prima. Grazie per la lotta.'], SELENE); save(true); return; }
  G.flags.isolaCampione = true;
  await say(['Il Faro del Canto non si accende da cento anni. Ma stasera, per te, canterà.'], SELENE);
  Sound.sfx('sing'); await fadeTo(0.6, 500); await wait(600); await fadeTo(0, 500);
  await say(['Da oggi sei la Voce dell\'Isola. Prendi questi: ti serviranno per completare l\'Archivio.'], SELENE);
  addItem('superpoz', 10); addItem('sfera', 20); Sound.sfx('item');
  await say(['Ricevi 10 × Gran Tonico e 20 × Sfera Legame!']);
  setGoal('Completa l\'Archivio: tante creature ti aspettano'); save(true);
}

// la barca di Remo porta anche all'isola, dopo il finale
(function () {
  const base = EVENTS.barca;
  EVENTS.barca = async function (npc) {
    if (!G.flags.fine) return base(npc);
    const REMO_ = { who: 'Pescatore Remo', face: { look: 'fisher' } };
    if (!G.flags.isolaRemo) { G.flags.isolaRemo = true; await say(['Ora che il golfo canta, posso portarti anche all\'Isola del Canto!', 'Nonno Orlo dice che da ragazzo si allenava lassù.'], REMO_); }
    const dests = [{ id: 'approdo', label: 'Approdo Salino', x: 19, y: 11 }, { id: 'porto', label: 'Porto di Ponente', x: 10, y: 14 }, { id: 'isola', label: 'Isola del Canto', x: 14, y: 15 }].filter(d => d.id !== world.mapId);
    const i = await openUI(new Menu([...dests.map(d => ({ label: d.label })), { label: 'Resto qui' }], { title: 'Dove andiamo?', w: 130, x: () => W / 2 - 65, y: () => 30 }));
    if (i < 0 || i >= dests.length) return;
    const d = dests[i];
    await fadeTo(1, 400); Sound.sfx('whoosh');
    world.banner = null; await wait(500);
    loadMap(d.id, d.x, d.y, 'up'); world.banner = { text: world.map.name, t: 2.6 }; save(true);
    await fadeTo(0, 400);
    if (world.map.enter && EVENTS[world.map.enter]) await EVENTS[world.map.enter]();
  };
})();
// Nonno Orlo, a casa, racconta dell'isola
{
  const o = MAPS.approdo.npcs.find(n => n.id === 'orlo');
  if (o) { o.flag = 'isolaCampione'; o.text = [...o.text, 'Quando vorrai, fatti portare da Remo all\'Isola del Canto. Io lì ho imparato a cantare.'];
    o.text2 = ['Voce dell\'Isola! Selene non perdeva una lotta da quando avevo i capelli neri.', 'Il mare porta via, il mare riporta. E a te ha portato una voce grande.']; }
}

// rovine del Faro del Canto: pietra chiara consumata dal mare (muri) e lastre di pietra (pavimento)
const RUIN = {};
function ruinTile(t) {
  if (RUIN[t]) return RUIN[t];
  const c = mkCanvas(16, 16), g = c.getContext('2d');
  if (t === 'X') {
    px(g, 0, 0, '#8a8ea0', 16, 16);
    for (let y = 0; y < 10; y += 5) for (let x = (y / 5) % 2 * 4; x < 16; x += 8) px(g, x + 1, y + 1, '#b8bccb', 6, 3);
    px(g, 0, 10, '#6c7086', 16, 6); px(g, 0, 10, '#9ea2b4', 16, 1); px(g, 0, 15, '#3e4052', 16, 1);
    px(g, 2, 0, '#6aa060', 3, 1); px(g, 11, 5, '#6aa060', 2, 1); px(g, 6, 12, '#5a8a50', 2, 2); // muschio
  } else {
    px(g, 0, 0, '#c9c4b4', 16, 16);
    px(g, 0, 7, '#a8a294', 16, 1); px(g, 7, 0, '#a8a294', 1, 7); px(g, 3, 8, '#a8a294', 1, 8); px(g, 12, 8, '#a8a294', 1, 8);
    px(g, 1, 1, '#dcd8ca', 5, 1); px(g, 9, 9, '#dcd8ca', 2, 1); px(g, 14, 3, '#7ea070', 1, 2);
  }
  return (RUIN[t] = c);
}
{
  const _ti = tileImg;
  tileImg = function (t, tx, ty) { return world.mapId === 'isola' && (t === 'X' || t === 'F') ? ruinTile(t) : _ti(t, tx, ty); };
}

// la lanterna del Faro del Canto, al centro delle rovine: spenta finché non c'è una Voce dell'Isola
MAPS.isola.beforeEnts = (ox, oy) => {
  const x = 15 * TS + ox + 8, y = 2 * TS + oy, lit = !!G.flags.isolaCampione;
  ctx.save();
  px(ctx, x - 11, y - 6, '#6c7086', 22, 6); px(ctx, x - 11, y - 6, '#9ea2b4', 22, 1); px(ctx, x - 11, y - 1, '#3e4052', 22, 1); // basamento
  px(ctx, x - 5, y - 20, '#8a8ea0', 10, 14); px(ctx, x - 5, y - 20, '#b8bccb', 3, 14); px(ctx, x + 4, y - 20, '#6c7086', 1, 14); // colonna
  px(ctx, x - 7, y - 30, '#3e4052', 14, 2); px(ctx, x - 7, y - 21, '#3e4052', 14, 2);
  px(ctx, x - 6, y - 28, lit ? '#fff3a0' : '#5a6078', 12, 7); px(ctx, x - 2, y - 28, lit ? '#ffffff' : '#7a8098', 4, 7); // vetro
  px(ctx, x - 6, y - 28, '#3e4052', 1, 7); px(ctx, x + 5, y - 28, '#3e4052', 1, 7);
  ctx.beginPath(); ctx.moveTo(x - 8, y - 30); ctx.lineTo(x, y - 37); ctx.lineTo(x + 8, y - 30); ctx.closePath(); ctx.fillStyle = '#8a6a3a'; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
};
MAPS.isola.afterTint = (ox, oy) => {
  if (!G.flags.isolaCampione) return;
  const x = 15 * TS + ox + 8, y = 2 * TS + oy - 25, r = (dayPhase() === 'night' ? 80 : 50) + Math.sin(world.t * 2) * 5;
  const g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, 'rgba(255,240,170,0.75)'); g.addColorStop(1, 'rgba(255,240,170,0)');
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
};
