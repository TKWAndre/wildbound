'use strict';
// =============================================================
//  STORIA COMPLETA — «Wildbound: Il Canto dei Fari»
//  Prologo · Il Rito dei Wildling        (Approdo Salino, Casa delle Maree)
//  Cap. 1  · Il Faro di Levante       (Dune, Bosco Sussurro, Borgo Mulino, Faro)
//  Cap. 2  · La Marea di Ponente      (Porto, Palude delle Lanterne, Faro sommerso)
//  Cap. 3  · Il Silenzio del Gelo     (Passo Brinato, Brinavetro, Faro del Gelo)
//  Cap. 4  · Il Drago del Mezzogiorno (Grotta del Canto, Gola del Sole, Faro)
//  Finale  · Il Quinto Canto          (la deduzione, il Faro Zero)
// =============================================================
const CORALLA = { who: 'Maestra Coralla', face: { look: 'coralla' } };
const ETTORE = { who: 'Ettore', face: { look: 'ettore' } };
const ELIO = { who: 'Elio', face: { look: 'elio' } };
const BRUMA = { who: 'Sorella Bruma', face: { look: 'bruma' } };
const ORLO = { who: 'Nonno Orlo', face: { look: 'orlo' } };
const REMO = { who: 'Pescatore Remo', face: { look: 'fisher' } };
const ME = () => ({ who: G.name, face: { hero: true } });
const LUMORA = { who: 'Lumora', face: { mon: 'lumaris', mood: 'happy' } };
const SOLV = { who: 'Solvarion', face: { mon: 'solvarion', mood: 'happy' } };

const CHAPTERS = [
  ['Prologo', 'Il Rito dei Wildling'], ['Capitolo 1', 'Il Faro di Levante'], ['Capitolo 2', 'La Marea di Ponente'],
  ['Capitolo 3', 'Il Silenzio del Gelo'], ['Capitolo 4', 'Il Drago del Mezzogiorno'], ['Finale', 'Il Quinto Canto'],
];
const NOTE_NAMES = ['Levante', 'Ponente', 'Gelo', 'Mezzogiorno'];
const DIARY = [
  'Diario di Orlo, custode di Levante. — I quattro Fari non sono luci: sono voci. Cantano perché qualcosa, sotto il mare, continui a dormire.',
  'Sotto il golfo c\'è un quinto faro, il Faro Zero. Lì dorme Umbrathys, il drago del silenzio. Ma il suo non è un sonno sereno: soffre.',
  'C. dice che il canto dei Fari è una catena. Ha ragione a metà. Se i Fari tacessero, Umbrathys si sveglierebbe... e il suo silenzio coprirebbe ogni cosa.',
  'Scendo al Faro Zero da solo, dalla via che comincia dove arrivano le maree. Se non torno: C. conosce la via. Ma non fidarti del suo dolore.',
];
const CLUE_TEXT = {
  canto: 'Coralla canticchia una ninna nanna: «La marea dorme, la marea va... prima Levante, poi il Cuore, poi Ponente».',
  alba: 'Il Rito si è sempre fatto a mezzogiorno. Quest\'anno Coralla l\'ha anticipato all\'alba, senza avvisare nessuno.',
  lavagna: 'Sulla lavagna della Casa delle Maree la stessa canzone è firmata «— C.».',
  maestraPonente: 'Il capitano del porto: «la Maestra delle Maree» veniva spesso a studiare il Faro di Ponente.',
  lei: 'Elio, nella palude: «Lei mi ha promesso che guarirà Mossu». A capo dei Silenti c\'è una donna?',
  valvole: 'Un Silente: le valvole di Ponente «obbediscono solo alla canzone della Maestra».',
  bruma: 'Sorella Bruma: Vesper non è il capo. Ascolta ordini da una conchiglia... con la voce di una donna.',
  conchiglia: 'La Conchiglia Sussurrante di Vesper canta: «La marea dorme, la marea va...». Dove l\'hai già sentita?',
  kibolt: 'Un Silente nella Gola: «la Maestra» vuole il tuo Kibolt. Dice che è la chiave del Faro Zero.',
  rito: 'Elio: «Tutto è cominciato il giorno del Rito».',
  cartella: 'Nella Casa delle Maree c\'è una cartella vuota con l\'etichetta «Faro Zero».',
};
function clue(id) { if (G.clues[id]) return; G.clues[id] = true; toast('Nuovo indizio nel Taccuino'); Sound.sfx('item'); }
async function giveNote(i) {
  G.flags['nota' + i] = true; G.note = NOTE_NAMES.filter((_, k) => G.flags['nota' + k]).length;
  FX.flash = 0.7; FX.flashCol = '#fff3a0'; tween(FX, 'flash', 0, 700); Sound.sfx('sing');
  await say([`Ricevi la Nota di ${NOTE_NAMES[i]}! (${G.note}/4)`, 'Una piccola conchiglia di luce che vibra con il canto del suo Faro.']);
  FX.flashCol = '#ffffff';
}
async function diary(i) {
  if (G.flags['diario' + i]) return; G.flags['diario' + i] = true; Sound.sfx('item');
  await say([`Trovi una pagina del diario di Nonno Orlo! (${i + 1}/4)`, '«' + DIARY[i] + '»']);
}
async function chapterCard(n) {
  G.chapter = n; const [a, b] = CHAPTERS[n];
  await openUI(new TimedCard(() => {
    ctx.fillStyle = '#07061a'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 50; i++) { ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(world.t * 0.8 + i)); ctx.fillStyle = i % 4 ? '#fff' : '#ffd166'; ctx.fillRect((i * 67) % W, (i * 37) % H, 1, 1); }
    ctx.globalAlpha = 1;
    txt(a.toUpperCase(), W / 2, H / 2 - 10, 7.5, COL.accent, 'center', 800);
    txtO(b, W / 2, H / 2 + 10, 14, COL.gold, 'center', 900, COL.ink, 3);
  }, 2600));
}
class TimedCard { constructor(fn, ms) { this.fn = fn; this.t = 0; this.ms = ms; } update(dt) { this.t += dt * 1000; if (this.t > this.ms || (this.t > 600 && anyPress())) closeUI(this); } draw() { this.fn(); } }
// accende la lanterna di una cima (animazione condivisa)
async function lightLamp(flag) {
  world.lampOn = true; G.flags[flag] = true;
  FX.flash = 1; Sound.sfx('purify'); await wait(150); tween(FX, 'flash', 0, 1400);
  Sound.play('vittoria'); await wait(900);
}
// un boss non supera di più di 2 livelli la creatura più forte della squadra (mai sotto base-3):
// chi arriva un po' indietro non resta bloccato, chi è allenato trova il boss pieno
function bossLv(base) { const top = Math.max(1, ...G.party.map(m => m.lv)); return Math.max(base - 3, Math.min(base, top + diff().boss)); }
async function bossFight(sp, fb, lv, extra = {}) {
  const m = makeMon(artSp(sp, fb), bossLv(lv), true); m.boss = true; calcStats(m); m.hp = m.maxhp;
  return battle({ wild: m, boss: true, noRun: true, noJoin: true, ...extra });
}
// squadre dei custodi della storia: stesso tetto di livello dei boss
const tmon = (sp, lv, fb, grey) => makeMon(artSp(sp, fb), bossLv(lv), grey);
function removeNpc(id) { world.npcs = world.npcs.filter(n => n.id !== id); }
async function lampMonEnt(sp, fb) { const e = makeEnt({ x: 8, y: 3, dir: 'down', mon: artSp(sp, fb), grey: true, face: 'left', scale: 2.4, seed: 5 }); e.px -= 8; world.extra.push(e); return e; }

Object.assign(EVENTS, {
  // ================= PROLOGO =================
  async casaNonna() {
    Sound.sfx('door');
    if (!G.flags.notte) { // la notte della tempesta: si va a dormire
      await say(['Casa. La pioggia batte sui vetri e il mare ruggisce.', 'Ti infili sotto le coperte. Domani è il giorno del Rito...']);
      await fadeTo(1, 700); Sound.play(null); await wait(600);
      G.flags.notte = true; world.weather = null;
      loadMap('approdo', 5, 5, 'down'); healAll();
      const n = npcById('nonna'); if (n) faceTo(n, 'left');
      await wait(300); await fadeTo(0, 700);
      world.banner = { text: 'Il mattino dopo... tardissimo!', t: 2.6 };
      await wait(700);
      await say([`${G.name}! Ma sei ancora qui?! È quasi mezzogiorno!`, 'Il Rito dei Wildling! La Maestra Coralla ti aspetta alla Casa delle Maree, quella col tetto turchese.', 'Corri, corri! Non vorrai restare senza creatura!'], NONNA);
      setGoal('Corri alla Casa delle Maree (tetto turchese)'); save(true); return;
    }
    await fadeTo(1, 250); healAll(); Sound.sfx('heal'); G.lastHeal = { map: 'approdo', x: 5, y: 5 };
    await say(['Casa. Odore di pane e di sale. Ti sdrai un attimo sul tuo vecchio letto...', 'La squadra si riposa completamente.']);
    await fadeTo(0, 250);
  },
  async portaMaree() {
    if (!G.flags.notte) { Sound.sfx('bump'); await say(['La Casa delle Maree è chiusa. Dalla finestra si vede una lampada accesa... e un\'ombra che cammina avanti e indietro.']); return; }
    Sound.sfx('door'); await warp('maree', 7, 7, 'up');
  },
  async entraMaree() {
    if (!G.flags.rito) return EVENTS.rito();
    if (G.flags.uovo1 && !G.flags.starter) return EVENTS.ritornoUovo();
    if (G.flags.finale1 && !G.flags.passaggio) {
      G.flags.passaggio = true;
      await say(['La Casa delle Maree è vuota e fredda. Sul tavolo, una tazza di tè mai bevuto.', 'Lo scaffale in fondo è stato spostato: dietro, una scala scende nel buio, verso il rumore del mare.']);
      setGoal('Scendi la scala segreta: il Faro Zero ti aspetta'); return;
    }
    if (G.flags.faro2 && !G.flags.fine && !G.flags.bigliettoC) { G.flags.bigliettoC = true; await say(['La Casa delle Maree è vuota. Sul tavolo c\'è un biglietto:', '«Sono partita per studiare le maree del sud. Non cercatemi. — C.»']); }
  },
  async rito() {
    const p = world.player, cor = npcById('coralla'), et = npcById('ettore0'), el = npcById('elio0');
    G.flags.rito = true; await wait(300);
    faceTo(et, 'right'); et.bubble = '!'; await wait(500); et.bubble = null;
    await say(['Guarda chi si vede! Il dormiglione dell\'Approdo!', 'Arrivi tardi, sai? Il Rito è già finito!'], ETTORE);
    await walkTo(p, 7, 5, 0.16, true); faceTo(p, 'up');
    await say([`Oh... ${G.name}. Mi dispiace tanto.`, 'Il Rito si è svolto all\'alba. Ho dovuto anticiparlo: con la Quiete che sale, non c\'era tempo da perdere.'], CORALLA);
    await say(['All\'alba? Ma la nonna aveva detto a mezzogiorno...'], ME());
    await say(['Le tre creature del Rito hanno già scelto i loro compagni.', 'Emberkin, di Fuoco, è andato a Ettore. Mossu, di Foglia, a Elio.', 'E Plipp, d\'Acqua, è con Mira, l\'apprendista del Faro. È già corsa verso il Bosco Sussurro.'], CORALLA);
    faceTo(p, 'left'); faceTo(et, 'right');
    await say(['Emberkin e io diventeremo i più forti di tutta la costa! Tu puoi sempre allenare un sasso.'], ETTORE);
    faceTo(p, 'right'); faceTo(el, 'left');
    await say(['S-scusa... non volevo prendertelo. Mossu mi ha saltato in braccio e...', 'Ecco. Mi dispiace.'], ELIO);
    faceTo(p, 'up');
    Sound.sfx('sing');
    await say(['♪ La marea dorme, la marea va...', 'prima Levante, poi il Cuore, poi Ponente... ♪'], CORALLA);
    await say(['Oh, scusa. È una vecchia ninna nanna, la canticchio quando penso.'], CORALLA);
    clue('canto');
    await say(['Ascolta. Stanotte un fulmine è caduto sulla spiaggia, vicino al pontile.', 'A volte... i fulmini portano uova. Se trovi qualcosa, portamelo subito. Subito, d\'accordo?'], CORALLA);
    setGoal('Cerca sulla spiaggia il punto dove è caduto il fulmine'); save(true);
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
    await say(['È un Kibolt! Ti si arrampica addosso come se ti conoscesse da sempre.', 'Gli starter del Rito erano già stati presi... ma questa creatura ha scelto te.']);
    if (await ask('Vuoi dargli un nome?')) { const r = safePrompt('Nome del tuo compagno', 'Kibolt'); const n = (r || '').trim().slice(0, 12); if (n) m.nick = n; }
    f.bubble = '♥'; f.bubbleT = 1.5; Sound.sfx('heart'); await wait(500);
    await say([`${nm(m)}! Insieme! ...La Maestra Coralla aveva chiesto di portarle subito qualunque cosa trovassi.`], ME());
    setGoal(`Porta ${nm(m)} alla Casa delle Maree`); save(true);
  },
  async ritornoUovo() {
    const p = world.player, cor = npcById('coralla'), et = npcById('ettore0'), el = npcById('elio0'), k = lead();
    await walkTo(p, 7, 4, 0.16, true); faceTo(p, 'up');
    cor.bubble = '!'; await wait(600); cor.bubble = null;
    await say(['Questo... è un Kibolt! Un Wildling nato dal fulmine...', '(...proprio come dicevano le carte del Faro Zero...)'], CORALLA);
    await say(['Cosa? No, niente. Parlavo da sola.', 'Senti: lascialo a me. Un Wildling così raro ha bisogno di una studiosa, non di un ragazzino senza esperienza.'], CORALLA);
    await walkTo(cor, 7, 3, 0.25); faceTo(cor, 'down');
    await folHop('attack', '!'); Sound.sfx('thunder'); FX.flash = 0.8; tween(FX, 'flash', 0, 500);
    await say([`${nm(k)} si mette tra te e la Maestra e le sputa contro una scintilla!`]);
    await walkTo(cor, 7, 2, 0.3); faceTo(cor, 'down');
    await say(['Ahi! ...Va bene, va bene. Ha scelto te. Non si discute con un fulmine.', 'Tieni almeno queste. E... abbine cura. Più di quanto immagini.'], CORALLA);
    addItem('sfera', 5); Sound.sfx('item'); await say(['Ricevi 5 × Sfera Legame!']);
    faceTo(p, 'left'); await walkTo(et, 6, 4, 0.15); faceTo(et, 'right');
    await say(['Una creatura trovata per terra? Fammi vedere quanto vale!'], ETTORE);
    const res = await battle({ trainer: { name: 'Ettore', look: 'ettore', money: 150, lose: ['Tsk! Fortuna del principiante!'], team: [makeMon('tizzo', 5)] }, noLose: true });
    if (res !== 'win') await say(['Visto? Emberkin è il migliore! Ma... anche il tuo non è male.'], ETTORE);
    await say(['La prossima volta ti brucio! Emberkin, andiamo!'], ETTORE);
    await walkTo(et, 7, 7, 0.12, true); removeNpc('ettore0');
    faceTo(p, 'right'); faceTo(el, 'left');
    await say(['Ehm... complimenti. Anche Mossu vi ha fatto il tifo.', 'Io torno a casa. Ci... ci vediamo in giro, credo.'], ELIO);
    await walkTo(el, 8, 7, 0.16, true); removeNpc('elio0');
    G.flags.starter = true;
    await chapterCard(1);
    setGoal('Torna dalla Nonna e raccontale tutto'); save(true);
  },
  async parlaNonna() {
    if (!G.flags.notte) { await say(['Che tempesta! Hai visto quel fulmine? È caduto sulla spiaggia, vicino al pontile.', 'Domattina andiamo a vedere. Ora fila a letto: domani a mezzogiorno c\'è il Rito!', '(La casa è la porta qui accanto.)'], NONNA); return; }
    if (!G.flags.rito) { await say(['Corri alla Casa delle Maree, quella col tetto turchese! Il Rito sta per cominciare!'], NONNA); return; }
    if (!G.flags.uovo1) { await say(['Già finito? Senza di te?! All\'alba?', 'Allora va\' a vedere dov\'è caduto il fulmine, sulla spiaggia. Non si sa mai.'], NONNA); return; }
    if (!G.flags.starter) { await say(['Che creaturina luminosa! Portala alla Maestra, come ti ha chiesto.'], NONNA); return; }
    if (!G.flags.nonna1) {
      const m = lead(); G.flags.nonna1 = true; G.flags.uovo = true;
      await say([`Un Kibolt! E ${nm(m)} ti segue come un'ombra. Lo sapevo che il fulmine portava qualcosa di buono.`], NONNA);
      await say(['Il Rito all\'alba, dici? Strano. Da quando ero bambina si è sempre fatto a mezzogiorno, con tutto il villaggio sulla spiaggia.'], NONNA);
      clue('alba');
      await say(['Ma ascolta. Da tre lune il Faro di Levante è spento. E da allora sale la Quiete.', 'Una nebbia grigia che ruba alle creature il loro Canto: la voce, i colori, la voglia di giocare.', 'Le creature avvolte dalla Quiete diventano grigie e ostili. Se le sconfiggi, la nebbia si spezza e tornano sé stesse.'], NONNA);
      await say(['Tuo nonno Orlo era il custode del Faro. Tre lune fa è salito lassù... e non è più tornato.', 'Hanno visto delle figure incappucciate salire verso il Faro, oltre il Borgo Mulino.', `${nm(m)} è nato da un fulmine: il suo Canto è fortissimo. Forse è proprio quello che serve. Tieni, erano di tuo nonno.`], NONNA);
      addItem('sfera', 5); addItem('pozione', 3); addItem('biscotto', 2); Sound.sfx('item');
      await say(['Ricevi 5 × Sfera Legame, 3 × Tonico e 2 × Biscotto Salato!']);
      await say(['Con le Sfere puoi chiedere alle creature selvatiche di venire con te. Quelle grigie non ti sentono finché non spezzi la Quiete.', 'Nel menu trovi il Taccuino: segnaci tutto quello che scopri. Tuo nonno faceva così.'], NONNA);
      G.lastHeal = { map: 'approdo', x: 6, y: 6 };
      setGoal('Attraversa le Dune verso il Borgo Mulino'); save(true); return;
    }
    await fadeTo(1, 250); healAll(); Sound.sfx('heal'); G.lastHeal = { map: 'approdo', x: 6, y: 6 }; await fadeTo(0, 250);
    const lines = G.flags.fine ? ['Orlo è a casa. Tu sei a casa. Il mare canta.', 'Non avrei mai pensato di vivere abbastanza per vedere questo giorno.']
      : G.note >= 1 ? [`${G.note} Fari su 4 cantano di nuovo. Tuo nonno sarebbe fiero di te.`, 'Riposa un po\'. Il mare aspetta.'] : ['Ecco fatto, tutti in forma. La strada per il Borgo Mulino è a est, oltre le dune.'];
    await say(lines, NONNA);
  },
  async bloccoUscita() {
    if (G.flags.nonna1) return;
    Sound.sfx('bump');
    const why = !G.flags.notte ? 'È notte fonda e c\'è la tempesta: meglio tornare a casa.' : !G.flags.starter ? 'Senza una creatura è pericoloso avventurarsi oltre l\'Approdo.' : 'Prima di partire, passa a salutare la Nonna.';
    await say([why]); await stepBack('left');
  },
  async lavagna(tx, ty) {
    if (ty === 6) { await say(['Una lavagna. Col gesso c\'è scritta una canzone:', '«La marea dorme, la marea va: prima Levante, poi il Cuore, poi Ponente.» — C.']); clue('lavagna'); return; }
    if (tx === 4 || tx === 11) { await say(['Tra i libri sulle maree c\'è una cartella vuota. Sull\'etichetta: «Faro Zero».']); clue('cartella'); return; }
    await say(['Scaffali pieni di libri: maree, stelle, creature del mare profondo.']);
  },
  async piedistallo(tx) {
    const sp = tx === 4 ? 'Emberkin' : tx === 7 ? 'Mossu' : 'Plipp';
    await say([`Un piedistallo vuoto. Qui riposava ${sp}, prima del Rito.`, G.flags.fine ? 'Sopra c\'è un uovo nuovo, pronto per il prossimo Rito.' : 'Il vetro è ancora tiepido.']);
  },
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
    await say(['Tu! Il mio Plipp è esausto e quel Fumbo grigio non mi molla più!', 'Ti prego, fallo tornare in sé!'], MIRA);
    await walkTo(mira, p.x - 1, p.y === 8 ? 9 : 8, 0.12, true); faceTo(mira, 'right');
    await walkTo(gl, p.x + 1, p.y, 0.2); faceTo(gl, 'left');
    gl.mood = 'attack'; await wait(300);
    const res = await battle({ wild: makeMon('ombrino', 7, true), noRun: true });
    world.extra = [];
    if (res === 'lose') return;
    const m2 = makeEnt({ x: p.x + 1, y: p.y, dir: 'left', spr: charSprite('mira'), face: 'left' });
    world.extra.push(m2);
    await say(['Wow... il grigio è sparito! Era solo un Fumbo spaventato, in fondo.', `Io sono Mira, apprendista del custode del Faro. Di tuo nonno Orlo, ${G.name}! Lui mi ha insegnato tutto.`], MIRA);
    await say([`Quindi il fulmine ha portato a te ${nm(lead())}... che Canto potente! La sento fin qui.`, 'Prendi questo. È il Diapason del Canto del maestro: vibra quando lo avvicini alla Quiete.', 'Con un Canto forte come quello del tuo compagno potresti sciogliere i rovi grigi che bloccano il sentiero!'], MIRA);
    G.flags.eco = true; Sound.sfx('item');
    await say(['Ricevi il Diapason del Canto! Puoi sciogliere i rovi grigi esaminandoli.']);
    await say(['Io corro avanti al Borgo Mulino ad avvisare tutti. Ci vediamo là!'], MIRA);
    await walkTo(m2, p.x + 9, p.y, 0.12);
    world.extra = [];
    G.flags.mira1 = true; setGoal('Sciogli i rovi grigi e raggiungi il Borgo Mulino');
    Sound.play(musicFor()); save(true);
  },

  // ================= CAPITOLO 1: fine =================
  async boss() {
    const p = world.player, v = npcById('vesper'); if (!v) return;
    Sound.play(null);
    const lum = makeEnt({ x: 8, y: 3, dir: 'down', mon: 'lumaris', grey: true, face: 'left', scale: 2.4, seed: 7 });
    lum.px -= 8; world.extra.push(lum);
    faceTo(p, 'up'); await wait(300); faceTo(v, 'down');
    await say([`Shhh. Sei ${gx('arrivato', 'arrivata')} fin qui, piccolo Wildling rumoroso.`], VESPER);
    await say(['Sai cos\'è davvero il Faro? Non una luce. Una voce.', 'Lumora, la balena delle costellazioni, canta da secoli dentro questa lanterna. Il suo canto tiene acceso il Canto di ogni creatura della costa.'], VESPER);
    await say(['Una notte di tempesta ho perso tutto. Il mio compagno, la mia barca, la mia casa.', 'Il dolore era un rumore che non smetteva mai... finché una voce non mi ha insegnato la Quiete.', 'Niente Canto, niente dolore. Ho fatto addormentare Lumora. E il vecchio custode che provava a fermarmi... è sceso dove nessuno lo troverà.'], VESPER);
    await say(['Il nonno! Dov\'è mio nonno?!'], ME());
    await folHop('attack', '!');
    await say(['Vuoi svegliarla? Allora ascolta quanto è profondo il suo silenzio.'], VESPER);
    Sound.sfx('thunder'); FX.flash = 0.8; tween(FX, 'flash', 0, 600);
    lum.mood = 'attack'; await wait(500);
    const res = await battle({ wild: makeMon('lumaris', bossLv(14), true), boss: true, noRun: true, noJoin: true });
    world.extra = world.extra.filter(e => e !== lum);
    if (res === 'lose') { world.extra = []; return; }
    world.extra.push(lum); lum.grey = false; lum.mood = 'happy';
    await lightLamp('faro1');
    await say(['La lanterna si accende! Una luce dorata esplode dalla cima del Faro e corre sul mare.', 'Nella luce, la nebbia grigia si scioglie come neve al sole.']);
    faceTo(v, 'up'); await wait(600); faceTo(v, 'down');
    await say(['...Quella luce. Avevo dimenticato quanto fosse calda.', 'Non credere di aver vinto. Ci sono altri Fari, e altri silenzi. Ponente dorme già, sotto il mare.', 'Ci rivedremo, piccolo Wildling.'], VESPER);
    for (let i = 0; i < 24; i++) world.particles.push({ x: v.x * TS + 8, y: v.y * TS + 6, vx: (Math.random() - .5) * 50, vy: -10 - Math.random() * 40, g: 0, life: 1.2, col: pick(['#6a6680', '#9a96b0', '#4a4658']), s: 2 });
    Sound.sfx('whoosh'); world.npcs = world.npcs.filter(n => n !== v);
    await wait(700); Sound.sfx('sing');
    await say(['Piccolo Wildling... e tu, piccolo umano.', 'Ho dormito un sonno senza stelle. Il vostro rumore mi ha svegliata. Grazie.'], LUMORA);
    const k = G.party.find(m => m.sp === 'scintillo') || G.party.find(m => m.sp === 'fulgore');
    if (k) {
      await say([`Lumora intona un canto antico. La luce del Faro avvolge ${nm(k)}...`]);
      if (k.sp === 'scintillo') await evolveScene(k, 'fulgore', { intro: `Il Canto di ${nm(k)} risuona con la voce di Lumora!`, learn: 'ecoluce' });
      else await learnMove(k, 'ecoluce');
    }
    await giveNote(0);
    await say(['Dalla lanterna scivola un foglio ingiallito, scritto a mano...']); await diary(0);
    await say(['Il custode Orlo ha cantato con me fino all\'ultima notte. Poi è sceso, verso il buio sotto il golfo.', 'Quattro Fari custodiscono la costa. Ponente è sommerso, a ovest. Il pescatore Remo conosce la rotta: il mio canto calmerà le onde.'], LUMORA);
    await fadeTo(1, 700);
    world.extra = []; world.lampOn = false; healAll();
    loadMap('borgo', 14, 1, 'down'); world.banner = { text: 'Borgo Mulino', t: 2.6 };
    G.lastHeal = { map: 'borgo', x: 5, y: 13 };
    await fadeTo(0, 700);
    await say(['Il Borgo Mulino è tornato a colori. Le pale girano, la gente ride, le creature cantano.']);
    await chapterCard(2);
    setGoal('Torna all\'Approdo: Remo ti porterà al Porto di Ponente'); save(true);
  },

  // ================= BARCA DI REMO =================
  async barca() {
    if (!G.flags.faro1) { await say(['Tre lune che il Faro di Levante è spento...', 'Il mare è nero e cattivo. Nessuna barca esce più, nemmeno la mia.'], REMO); return; }
    if (!G.flags.barca1) { G.flags.barca1 = true; await say(['Hai acceso il Faro?! Stanotte ho sentito i pesci cantare di nuovo!', 'E il mare è calmo per la prima volta da mesi. È il canto di Lumora. Salta su, ti porto dove vuoi!'], REMO); }
    const dests = [{ id: 'approdo', label: 'Approdo Salino', x: 19, y: 11 }, { id: 'porto', label: 'Porto di Ponente', x: 10, y: 14 }].filter(d => d.id !== world.mapId);
    const i = await openUI(new Menu([...dests.map(d => ({ label: d.label })), { label: 'Resto qui' }], { title: 'Dove andiamo?', w: 130, x: () => W / 2 - 65, y: () => 30 }));
    if (i < 0 || i >= dests.length) return;
    const d = dests[i];
    await fadeTo(1, 400); Sound.sfx('whoosh');
    world.banner = null; await wait(500);
    loadMap(d.id, d.x, d.y, 'up'); world.banner = { text: world.map.name, t: 2.6 }; save(true);
    await fadeTo(0, 400);
    if (world.map.enter && EVENTS[world.map.enter]) await EVENTS[world.map.enter]();
  },

  // ================= CAPITOLO 2: Ponente =================
  async arrivoPorto() {
    if (G.flags.porto1) return; G.flags.porto1 = true;
    const p = world.player;
    await say(['Il Porto di Ponente è avvolto da una nebbia grigia e bassa. Le barche dondolano senza vele.']);
    const et = makeEnt({ x: p.x + 4, y: p.y - 1, dir: 'left', spr: charSprite('ettore'), face: 'left' }); world.extra.push(et);
    Sound.sfx('alert'); faceTo(p, 'right');
    await say(['Ancora tu?! Che ci fai qui?', 'Il Faro di Ponente lo riaccendo io, chiaro? Io e il mio Forjaxx! Ah già, Emberkin si è evoluto. Invidia, eh?'], ETTORE);
    await say(['Il Faro è oltre la palude, a est. Ci vediamo lassù... se ci arrivi!'], ETTORE);
    await walkTo(et, p.x + 14, p.y - 1, 0.11); world.extra = [];
    setGoal('Attraversa la Palude delle Lanterne fino al Faro di Ponente'); save(true);
  },
  async bloccoNord() { Sound.sfx('bump'); await say(['La guardia ti ferma: «Il Passo Brinato è chiuso. Finché il Faro di Ponente tace, la tormenta non si ferma.»']); await stepBack('down'); },
  async casaVela() {
    Sound.sfx('door');
    if (!G.flags.giftVela) { G.flags.giftVela = true; addItem('antidoto', 3); Sound.sfx('item'); await say(['Una velista ti offre un tè: «Vai nella palude? Prendi queste, là è pieno di creature velenose.»', 'Ricevi 3 × Erba Pura!']); }
    else await say(['La velista ricuce una vela enorme. «Quando il Faro tornerà, partirò per il giro della costa.»']);
  },
  async capitaneria() {
    Sound.sfx('door');
    await say(['La Capitaneria. Un vecchio capitano studia le carte delle maree.', '«Le valvole del Faro di Ponente? Le costruirono col canto delle maree: si aprono nell\'ordine giusto, o il mare ritorna.»', '«La Maestra delle Maree di Levante veniva spesso qui a studiarle. Gentile, quella donna. Sempre triste, però.»'], { who: 'Capitano Ferro', face: { look: 'sailor' } });
    clue('maestraPonente');
  },
  async incontroElio() {
    const p = world.player; Sound.play(null);
    const el = makeEnt({ x: p.x + 5, y: p.y, dir: 'left', spr: charSprite('elio'), face: 'left' });
    const sy = makeEnt({ x: p.x + 6, y: p.y, dir: 'left', mon: 'silvano', grey: true, face: 'left', seed: 2 });
    world.extra.push(el, sy); faceTo(p, 'right');
    await say(['N-non avvicinarti! Ti prego... torna indietro.'], ELIO);
    await say(['Elio? Il tuo Mossu... è diventato grigio!'], ME());
    await say(['Si è evoluto in Sylvarr, e il giorno dopo... il grigio. Non mi sente più. Non gioca più.', 'Ma lei ha detto che se aiuto i Silenti, lo guarirà. Me l\'ha promesso! Quindi non puoi passare!'], ELIO);
    const res = await battle({ trainer: { name: 'Elio', look: 'elio', money: 500, lose: ['No... no, no, no...'], team: [tmon('silvano', 18, null, true), tmon('ombrino', 17, null, true)] } });
    if (res !== 'win') { world.extra = []; return; }
    await say(['Per un attimo il Sylvarr di Elio torna verde... poi il grigio lo riavvolge. La sua Quiete è più profonda.']);
    await say(['Chi è «lei», Elio?'], ME());
    await say(['Non posso dirlo! Mi ha fatto giurare su Mossu!', 'Scusa... scusa!'], ELIO);
    await walkTo(el, p.x + 16, p.y, 0.11); world.extra = [];
    clue('lei'); G.flags.elio1 = true; Sound.play(musicFor()); save(true);
  },
  async valvola(tx) {
    const which = tx >= 15 ? 0 : tx >= 8 ? 1 : 2; // 0 Levante (est), 1 Cuore, 2 Ponente (ovest)
    const done = ['valv1', 'valv2', 'valv3'].filter(f => G.flags[f]).length;
    if (done >= 3) { await say(['La valvola è aperta. Il faro è asciutto.']); return; }
    Sound.sfx('select'); await say(['Giri la grande valvola rossa...']);
    if (which === done) {
      const row = [7, 5, 3][done]; G.flags['valv' + (done + 1)] = true;
      Sound.sfx('whoosh');
      for (let x = 1; x <= 18; x++) { setTile(x, row, 'F'); for (let i = 0; i < 3; i++) world.particles.push({ x: x * TS + 8, y: row * TS + 8, vx: (Math.random() - .5) * 30, vy: -20 - Math.random() * 30, g: 80, life: 0.6, col: '#a6d8ff', s: 1.5 }); }
      await say([done === 2 ? 'L\'ultimo livello d\'acqua si ritira gorgogliando! La scala per la cima è libera.' : 'Un livello d\'acqua si ritira gorgogliando nelle chiuse!']);
      if (done === 2) setGoal('Sali in cima al Faro di Ponente');
      save(true); return;
    }
    G.flags.valvErr = (G.flags.valvErr || 0) + 1;
    if (done === 0) await say(['La valvola gira a vuoto. Non succede niente.']);
    else {
      Sound.sfx('thunder'); FX.flash = 0.5; tween(FX, 'flash', 0, 400);
      for (const f of ['valv1', 'valv2', 'valv3']) G.flags[f] = false;
      for (const row of [3, 5, 7]) for (let x = 1; x <= 18; x++) setTile(x, row, '~');
      await say(['Un boato! L\'acqua torna a salire da tutte le chiuse... l\'ordine era sbagliato!']);
      const p = world.player; if ([3, 4, 5, 6, 7].includes(p.y)) { await fadeTo(1, 200); loadMap('faro2', 9, 9, 'up'); await fadeTo(0, 200); await say(['La corrente ti riporta all\'ingresso.']); }
    }
    if (G.flags.valvErr >= 2) { await say(['Ti torna in mente una ninna nanna: «...prima Levante, poi il Cuore, poi Ponente...»', 'Levante è a est. Ponente è a ovest. E il Cuore... nel mezzo?']); clue('valvole'); }
  },
  async bossPonente() {
    const p = world.player, br = npcById('bruma'); if (!br) return;
    Sound.play(null); const g = await lampMonEnt('leviabrand', 'marea');
    faceTo(p, 'up'); await wait(300);
    await say(['Shhh... hai aperto le chiuse. Hai fatto un gran rumore.', 'Io sono Bruma. Un tempo cantavo nel coro del porto. Poi la mia voce si è spenta.', 'La Maestra mi ha insegnato che il silenzio non fa male. Non ti lascerò svegliare il guardiano.'], BRUMA);
    clue('valvole');
    const res = await battle({ trainer: { name: 'Sorella Bruma', look: 'bruma', money: 900, lose: ['La mia... voce...?'], team: [tmon('penombra', 22, null, true), tmon('marea', 22, null, true), tmon('zampone', 23, null, true)] } });
    if (res !== 'win') { world.extra = []; return; }
    await say(['Il guardiano di Ponente si agita nella lanterna, avvolto dalla Quiete!']);
    g.mood = 'attack';
    const r2 = await bossFight('leviabrand', 'marea', 24);
    if (r2 === 'lose') { world.extra = []; return; }
    g.grey = false; g.mood = 'happy';
    await lightLamp('faro2');
    await say(['Il Faro di Ponente si riaccende! La luce corre sulle onde e la palude si riempie di lucciole.']);
    faceTo(br, 'down');
    await say(['...La sento. La mia voce. È ancora qui.', 'Ascolta, piccolo Wildling. Vesper non è il nostro capo. Anche lui obbedisce.', 'Ascolta una conchiglia. E la conchiglia parla con la voce di una donna.'], BRUMA);
    clue('bruma');
    await say(['Vesper è al Faro del Gelo, a nord del porto. Ora la tormenta si calmerà: il Passo Brinato è aperto.', 'Io... io torno a cantare. Se ricordo come si fa.'], BRUMA);
    removeNpc('bruma');
    await giveNote(1);
    await say(['Sul pavimento, dove stava Bruma, c\'è un foglio fradicio...']); await diary(1);
    world.extra = []; world.lampOn = false;
    await chapterCard(3);
    setGoal('Torna al Porto e prendi il Passo Brinato, a nord'); save(true);
  },

  // ================= CAPITOLO 3: Gelo =================
  async arrivoBrina() {
    if (G.flags.brina1) return; G.flags.brina1 = true;
    await say(['Villaggio Brinavetro. Le case di vetro colorato sono opache, coperte di brina grigia.', 'Lassù, a nord, il Faro del Gelo è un\'ombra muta nella tormenta.']);
    setGoal('Raggiungi il Faro del Gelo, a nord del villaggio');
  },
  async sfidaEttore() {
    const p = world.player, et = npcById('ettore2'); if (!et) return;
    Sound.sfx('alert'); et.bubble = '!'; await wait(500); et.bubble = null;
    await walkTo(et, p.x, p.y - 1, 0.14); faceTo(et, 'down'); faceTo(p, 'up');
    await say(['Il Faro di Ponente... l\'hai acceso TU?!', 'Non importa. Qui vinco io. Forjaxx, fagli vedere!'], ETTORE);
    const res = await battle({ trainer: { name: 'Ettore', look: 'ettore', money: 1000, lose: ['Perché?! Mi alleno più di te!'], team: [makeMon('fornacio', 26), makeMon('ventaglio', 24), makeMon('monolito', 24)] } });
    if (res !== 'win') return;
    G.flags.ettore2 = true;
    await say(['...Senti. Nel Faro del Gelo ci sono già andato.', 'Quell\'uomo in nero mi ha battuto in tre mosse. Tre! E sul ghiaccio non riuscivo nemmeno a stare in piedi.', 'Sul ghiaccio non puoi fermarti: scivoli fino a che non sbatti. Usa i massi. ...Non che mi importi di te, eh.'], ETTORE);
    addItem('superpoz', 3); Sound.sfx('item'); await say(['Ettore ti lancia 3 × Gran Tonico senza guardarti.']);
    await walkTo(et, p.x + 10, p.y - 1, 0.12); removeNpc('ettore2'); save(true);
  },
  async bloccoEst() { Sound.sfx('bump'); await say(['Una lastra di ghiaccio grigio chiude la Grotta del Canto. Si scioglierà quando il Faro del Gelo tornerà a cantare.']); await stepBack('left'); },
  async casaVetraio() { Sound.sfx('door'); if (!G.flags.giftVetro) { G.flags.giftVetro = true; addItem('sfera', 5); Sound.sfx('item'); await say(['Il vetraio ti regala delle sfere soffiate a mano: «Sono di vetro di Brinavetro, le migliori!»', 'Ricevi 5 × Sfera Legame!']); } else await say(['Il vetraio soffia una sfera di vetro azzurro, lentissimamente.']); },
  async casaBrina() { Sound.sfx('door'); await say(['Una famiglia intorno al fuoco. «Il nonno raccontava che i Fari sono quattro... ma che sotto il mare ce n\'è un quinto, senza luce.»']); },
  async bossGelo() {
    const p = world.player, v = npcById('vesper3'); if (!v) return;
    Sound.play(null); const g = await lampMonEnt('emperice', 'monolito');
    faceTo(p, 'up'); await wait(300);
    await say(['Ancora tu. Piccolo Wildling.', 'Bruma ha parlato, vero? Allora sai che non sono io a decidere.'], VESPER);
    await say(['Il mio compagno si chiamava Nimbo. È affondato con la mia barca, nella tempesta.', 'Una voce nella conchiglia mi disse che nel silenzio non avrei più sentito il suo nome. E aveva ragione.', 'Ma ora... ogni Faro che accendi, io lo sento di nuovo. Nimbo. Nimbo. Nimbo.'], VESPER);
    // se perdi contro il guardiano, al nuovo tentativo non devi rifare la lotta con Vesper
    const res = G.flags.vesper3win ? 'win' : await battle({ trainer: { name: 'Ser Vesper', look: 'vesper', money: 1400, lose: ['...Basta. Basta così.'], team: [tmon('penombra', 29), tmon('monolito', 28), tmon('ventaglio', 28), tmon('nocthaunt', 29, 'penombra')] } });
    if (res !== 'win') { world.extra = []; return; }
    G.flags.vesper3win = true; save(true);
    await say(['Il guardiano del Gelo spalanca gli occhi grigi dentro la lanterna!', 'La luce dei Fari già accesi scende su di te: la squadra si riprende!']);
    healAll(); for (const m of G.party) delete m.status; Sound.sfx('heal');
    g.mood = 'attack';
    const r2 = await bossFight('emperice', 'monolito', 28);
    if (r2 === 'lose') { world.extra = []; return; }
    g.grey = false; g.mood = 'happy';
    await lightLamp('faro3');
    await say(['Il Faro del Gelo si riaccende! La tormenta si apre e il cielo del nord diventa un\'aurora.']);
    faceTo(v, 'down');
    await say(['Prendila. Non la voglio più.'], VESPER);
    Sound.sfx('item'); G.flags.conchiglia = true;
    await say(['Ricevi la Conchiglia Sussurrante.', 'La avvicini all\'orecchio. Dentro, una voce lontana canticchia...', '«♪ La marea dorme, la marea va... ♪»']);
    clue('conchiglia');
    await say(['Questa canzone... l\'ho già sentita!'], ME());
    await say(['La voce vuole il drago del sole, nel Faro del Mezzogiorno, oltre la Grotta del Canto.', 'E vuole il tuo compagno. Dice che un Wildling nato dal fulmine è la chiave del Faro Zero.', 'Va\'. E... grazie. Nimbo avrebbe voluto sentire di nuovo il mare.'], VESPER);
    removeNpc('vesper3');
    await giveNote(2);
    await say(['Vesper ha lasciato cadere un foglio prima di andarsene...']); await diary(2);
    world.extra = []; world.lampOn = false;
    await chapterCard(4);
    setGoal('Attraversa la Grotta del Canto, a est di Brinavetro'); save(true);
  },

  // ================= CAPITOLO 4: Mezzogiorno =================
  async entraGrotta() {
    if (G.flags.grotta1) return; G.flags.grotta1 = true;
    const m = lead(), bright = m && ['Fiamma', 'Luce', 'Tuono'].includes(SPECIES[m.sp].t);
    await say(['Buio pesto. Si sente solo l\'eco dei tuoi passi... che torna indietro un po\' diversa.', bright ? `${nm(m)} si illumina di scintille: le pareti brillano tutto intorno!` : `${nm(m)} si stringe a te. Una creatura di Fuoco, Luce o Tuono in testa farebbe più luce.`]);
  },
  async incontroElio2() {
    const p = world.player; Sound.play(null);
    const el = makeEnt({ x: p.x, y: p.y + 2, dir: 'up', spr: charSprite('elio'), face: 'left' }); world.extra.push(el);
    faceTo(p, 'down');
    await say(['Ti aspettavo. Lei mi ha detto di fermarti... e di prendere il tuo Kibolt.', 'Se glielo porto, guarirà Mossu. Me l\'ha promesso. Di nuovo.'], ELIO);
    clue('kibolt');
    const res = await battle({ trainer: { name: 'Elio', look: 'elio', money: 1200, lose: ['Non funziona... non funziona mai...'], team: [tmon('silvano', 31, null, true), tmon('penombra', 30, null, true), tmon('monolito', 30, null, true)] } });
    if (res !== 'win') { world.extra = []; return; }
    await say(['Mossu è ancora grigio. Lei... mi ha mentito? Fin dall\'inizio?', 'Tutto è cominciato il giorno del Rito. Lei sapeva già tutto, quel giorno. Tutto.'], ELIO);
    clue('rito');
    await say(['Vieni con me in cima, Elio. Se il drago del sole si sveglia, forse la sua luce può aiutare Mossu.'], ME());
    await say(['...Va bene. Vai avanti tu. Io ti seguo.'], ELIO);
    world.extra = []; G.flags.elio2 = true; Sound.play(musicFor()); save(true);
  },
  async bossSole() {
    const p = world.player, k = lead();
    Sound.play(null); const g = await lampMonEnt('solvarion');
    faceTo(p, 'up'); await wait(400);
    await say(['Nella lanterna dorme un drago immenso, fatto di luce spenta. Il suo respiro è un vento caldo e grigio.', `${nm(k)} lo fissa. Le sue scintille diventano dorate. Lo conosce.`]);
    await folHop('attack', '!'); Sound.sfx('thunder'); FX.flash = 0.9; tween(FX, 'flash', 0, 600); g.mood = 'attack';
    const r = await bossFight('solvarion', null, 34);
    if (r === 'lose') { world.extra = []; return; }
    g.grey = false; g.mood = 'happy';
    await lightLamp('faro4');
    await say(['Il Faro del Mezzogiorno esplode di luce! Il deserto intero si colora d\'oro.']);
    Sound.sfx('sing');
    await say(['Piccola scintilla... sei nata dal mio tuono, in una notte di tempesta.', 'Ti ho mandata sulla spiaggia di Levante a cercare qualcuno che sapesse ascoltare. E l\'hai trovato.'], SOLV);
    const kb = G.party.find(m => m.sp === 'fulgore') || G.party.find(m => m.sp === 'scintillo');
    if (kb && kb.sp === 'fulgore') await evolveScene(kb, 'tempestra', { intro: `Il tuono di Solvarion entra nel cuore di ${nm(kb)}!` });
    else if (kb && kb.sp === 'scintillo') await evolveScene(kb, 'fulgore', { intro: `Il tuono di Solvarion entra nel cuore di ${nm(kb)}!` });
    // Elio
    const el = makeEnt({ x: 8, y: 9, dir: 'up', spr: charSprite('elio'), face: 'left' }); world.extra.push(el);
    const sy = makeEnt({ x: 7, y: 9, dir: 'up', mon: 'silvano', grey: true, face: 'right', seed: 2 }); world.extra.push(sy);
    await walkTo(el, 8, 8, 0.2); await walkTo(sy, 7, 8, 0.2);
    await say(['La luce del drago scende come pioggia d\'oro sul Sylvarr di Elio...']);
    FX.flash = 0.8; Sound.sfx('purify'); tween(FX, 'flash', 0, 900); sy.grey = false; sy.mood = 'happy'; sy.hop = 1; await wait(700);
    await say(['Mossu! Mi... mi vedi? Mi senti?!', 'Grazie. Grazie davvero. Non lascerò più che nessuno mi dica cosa è giusto.', 'Ti dico solo questo: la persona che cerchi ama le maree più di ogni altra cosa. E sa sempre quando la marea sale.'], ELIO);
    await giveNote(3);
    await say(['Nella luce della lanterna, una pagina scritta a mano scende volteggiando...']); await diary(3);
    await say(['Quattro Note. Ora il Quinto Canto può cominciare.', 'Il Faro Zero è sotto il golfo di Levante. Chi ha spento i Fari è già laggiù. Vi porto a casa.'], SOLV);
    await fadeTo(1, 900); world.extra = []; world.lampOn = false; healAll();
    G.flags.finale0 = true;
    loadMap('approdo', 22, 7, 'up'); world.banner = { text: 'Approdo Salino', t: 2.6 }; G.lastHeal = { map: 'approdo', x: 6, y: 6 };
    await fadeTo(0, 900);
    await say(['Solvarion vola sopra il golfo come una seconda alba, poi svanisce nel cielo.']);
    await chapterCard(5);
    setGoal('Parla con Mira: mettete insieme gli indizi'); save(true);
  },

  // ================= FINALE: la deduzione =================
  async deduzione() {
    await say([`${G.name}! Ho visto il drago del sole sopra il golfo! Allora è vero, hai riacceso tutti i Fari!`, 'Ma il maestro Orlo non è ancora tornato. Chi ha spento i Fari? Dov\'è il Faro Zero?', 'Apri il tuo Taccuino. Ragioniamo insieme, un pezzo alla volta.'], MIRA);
    const Q = [
      { q: 'Chi parlava nella Conchiglia Sussurrante?', opts: ['Ser Vesper', 'Sorella Bruma', 'Maestra Coralla', 'Il Capitano del Porto'], ok: 2,
        no: ['No, Vesper la ascoltava, la conchiglia. Era lui a ricevere gli ordini.', 'Bruma ci ha detto lei stessa che la voce guidava anche lei.', '', 'Il capitano non sapeva nemmeno cosa fosse la Quiete.'] },
      { q: 'Cosa lo dimostra?', opts: ['La ninna nanna delle maree', 'Il Rito anticipato all\'alba', 'Le valvole di Ponente', 'Tutte queste cose insieme'], ok: 3,
        no: ['È un indizio... ma da solo potrebbe essere un caso. Pensa a tutto quello che abbiamo trovato.', 'Strano, sì. Ma da solo non prova niente. Mettiamo insieme tutti gli indizi.', 'Le valvole obbedivano alla «Maestra»... ma serve di più. Tutto insieme!'] },
      { q: 'Dove comincia la via per il Faro Zero?', opts: ['Faro di Levante', 'Casa delle Maree', 'Bosco Sussurro', 'Pontile di Remo'], ok: 1,
        no: ['Il Faro di Levante l\'abbiamo girato da cima a fondo. Il diario dice: «dove arrivano le maree».', '', 'Il bosco è lontano dal mare. Il diario parla di maree...', 'Il pontile è dove partono le barche. Ma le maree... dove «arrivano» le maree?'] },
    ];
    for (const s of Q) {
      for (;;) {
        await say([s.q], MIRA);
        const i = await openUI(new Menu(s.opts.map(o => ({ label: o })), { title: s.q, w: 190, x: () => W / 2 - 95, y: () => 16, cancel: false }));
        if (i === s.ok) { Sound.sfx('select'); break; }
        Sound.sfx('bump'); await say([s.no[i]], MIRA);
      }
    }
    await say(['Coralla. La Maestra delle Maree.', 'La sua ninna nanna è la canzone della conchiglia e delle valvole. Ha spostato il Rito all\'alba per avere la spiaggia libera e trovare l\'uovo del fulmine per prima.', 'Voleva il tuo Kibolt perché è la chiave del Faro Zero. E il diario del maestro lo diceva: «C. conosce la via. Non fidarti del suo dolore».'], MIRA);
    await say(['E la via comincia «dove arrivano le maree»: nella Casa delle Maree!', 'Io resto qui a proteggere l\'Approdo con la Nonna. Tu va\'. Riporta a casa il maestro.'], MIRA);
    G.flags.finale1 = true; removeNpc('mira0');
    setGoal('Entra nella Casa delle Maree e trova la via per il Faro Zero'); save(true);
  },
  async entraAbisso() {
    if (G.flags.abisso1) return; G.flags.abisso1 = true;
    await say(['La scala scende per un tempo lunghissimo. Poi l\'aria diventa acqua, e l\'acqua diventa silenzio.', 'Sei sotto il golfo. Nel Faro Zero.']);
    setGoal('Apri il sigillo delle quattro Note e raggiungi il Cuore del Faro Zero');
  },
  async sigillo() {
    if (G.note < 4) { await say([`Un sigillo con quattro incavi a forma di conchiglia. Ne hai ${G.note}.`]); return; }
    await say(['Le quattro Note si sollevano dalla borsa e cantano insieme: Levante, Ponente, Gelo, Mezzogiorno...']);
    Sound.sfx('sing'); FX.flash = 1; FX.flashCol = '#fff3a0'; tween(FX, 'flash', 0, 900); await wait(500); FX.flashCol = '#ffffff';
    G.flags.sigillo = true; setTile(23, 4, 'F'); setTile(24, 4, 'F');
    await say(['Il sigillo si apre! Oltre, una scala scende verso una luce viola.']); save(true);
  },
  async finale() {
    const p = world.player, cor = npcById('coralla9'); if (!cor) return;
    Sound.play(null);
    const um = makeEnt({ x: 8, y: 3, dir: 'down', mon: artSp('umbrathys', 'penombra'), grey: true, face: 'left', scale: 2.6, seed: 9 }); um.px -= 8; world.extra.push(um);
    const orlo = makeEnt({ x: 14, y: 2, dir: 'down', spr: charSprite('orlo'), face: 'left', alpha: 0.5 }); world.extra.push(orlo);
    faceTo(p, 'up'); await wait(500);
    await say([`Sapevo che saresti ${gx('arrivato', 'arrivata')}. Il fulmine sceglie sempre chi non si arrende.`], CORALLA);
    faceTo(cor, 'down');
    await say(['Sì. Sono stata io. La voce nella conchiglia, la ninna nanna delle valvole, il Rito all\'alba.', 'A mezzogiorno tutto il villaggio sarebbe stato sulla spiaggia. Volevo le tre creature lontane e la spiaggia vuota, per cercare l\'uovo da sola.', 'Ma l\'uovo non si mostrava a me. Si è mostrato a te.'], CORALLA);
    await say(['E il nonno?! Dov\'è il nonno?'], ME());
    await say(['Lassù, in quella bolla di Quiete. Dorme. Non soffre.', 'Anni fa la Quiete mi portò via la mia compagna, Lunelle. Orlo e io trovammo questo posto insieme.', 'Umbrathys, incatenato dal canto dei Fari da secoli, soffriva. Io volevo liberarlo. Orlo voleva solo... cantargli più piano.', 'Così ho addormentato lui, e ho spento i Fari, uno dopo l\'altro. Se Umbrathys si sveglia libero, il suo silenzio coprirà il mondo. Niente più dolore. Mai più.'], CORALLA);
    await say(['Ma niente più nemmeno risate! Niente canzoni, niente voci, niente Canti!', `${nm(lead())} è nato da un fulmine per far rumore. E noi faremo rumore!`], ME());
    await folHop('attack', '!');
    await say(['Allora fammi vedere quanto è forte il tuo rumore.'], CORALLA);
    const res = G.flags.coralla9win ? 'win' : await battle({ trainer: { name: 'Maestra Coralla', look: 'coralla', money: 3000, lose: ['...Il tuo rumore è bellissimo. Come quello di Lunelle.'],
      team: [tmon('abyssangle', 34, 'penombra'), tmon('reefaria', 34, 'silvano'), tmon('crystalwyrm', 35, 'monolito'), tmon('lunaria', 35, 'fornacio'), tmon('leviabrand', 37, 'marea')] } });
    if (res !== 'win') { world.extra = []; return; }
    G.flags.coralla9win = true; save(true);
    await say(['Coralla cade in ginocchio. Ma dietro di lei, il Faro Zero trema.', 'Umbrathys, mezzo sveglio, spalanca gli occhi: dentro c\'è un silenzio senza fondo.'], CORALLA);
    Sound.sfx('thunder'); FX.flash = 1; FX.flashCol = '#3a2a6a'; tween(FX, 'flash', 0, 900); um.mood = 'attack'; await wait(600); FX.flashCol = '#ffffff';
    await say(['No... si sta svegliando nel dolore! Non così! Non volevo questo!'], CORALLA);
    await say(['Le quattro Note si accendono intorno alla tua squadra e la avvolgono di luce calda.', 'Tutte le tue creature si rimettono in piedi!']);
    healAll(); for (const m of G.party) delete m.status; Sound.sfx('heal');
    const r2 = await bossFight('umbrathys', 'penombra', 37);
    if (r2 === 'lose') { world.extra = []; return; }
    // ---- il Quinto Canto ----
    await say(['Umbrathys barcolla, stanco. Le quattro Note si sollevano e brillano intorno a te.']);
    Sound.sfx('sing'); await say(['Il canto dei Fari non è una catena. È una ninna nanna.', 'Ma una ninna nanna non si canta da soli.'], LUMORA);
    Sound.sfx('sing'); await say(['Canta con noi, drago del silenzio. Tu sei la pausa tra le nostre note.'], SOLV);
    await say([`${nm(lead())} alza la testa e lancia il suo verso più forte. Dietro di te, tutta la tua squadra canta.`, 'Levante. Ponente. Gelo. Mezzogiorno. E, per la prima volta, il silenzio canta con loro.']);
    await lightLamp('fine');
    um.grey = false; um.mood = 'happy'; orlo.alpha = 1;
    await say(['Il Quinto Canto riempie il Faro Zero. Umbrathys chiude gli occhi... sereno.', 'Sopra il golfo, i quattro Fari si accendono tutti insieme. La Quiete diventa una notte gentile.']);
    await walkTo(orlo, 9, 6, 0.3); faceTo(orlo, 'left'); faceTo(p, 'right');
    await say(['...Che bel rumore. Mi sono svegliato con il canto più bello che abbia mai sentito.', `${G.name}? Sei tu? Sei ${gx('diventato', 'diventata')}... così grande. E quello è il tuo compagno?`], ORLO);
    faceTo(orlo, 'up');
    await say(['Orlo... perdonami. Io...'], CORALLA);
    await say(['Il silenzio non è un nemico, Coralla. È la pausa tra due note.', 'Basta non farne una prigione. Né per lui, né per te. Torniamo a casa. Tutti.'], ORLO);
    await fadeTo(1, 1200);
    world.extra = []; healAll();
    G.flags.fine = true; G.lastHeal = { map: 'approdo', x: 6, y: 6 };
    await openUI(new Card(drawCredits));
    loadMap('approdo', 6, 6, 'down'); world.banner = { text: 'Approdo Salino · festa dei Fari', t: 2.6 };
    await fadeTo(0, 900);
    await say(['Quella sera l\'Approdo fa festa. Lanterne sul pontile, biscotti salati, creature che cantano fino all\'alba.', 'Nonna Ines non lascia la mano di Nonno Orlo nemmeno per un secondo.']);
    await say(['Dicono che nelle notti di mare calmo, sotto il golfo, si senta un quinto canto. Profondo e gentile.']);
    setGoal('Fatti portare da Remo all\'Isola del Canto'); save(true);
    await say(['Grazie per aver giocato! Puoi continuare a esplorare: nella Casa delle Maree, sulle cime dei Fari e sull\'Isola del Canto ti aspetta ancora qualcosa...']);
  },
  // ---------- dopo il finale ----------
  async coralleEpilogo() {
    if (G.flags.uovaRito) { await say(['Ogni mattina canto la ninna nanna a Umbrathys. Credo che gli piaccia.', 'E ogni pomeriggio Orlo mi corregge le note.'], CORALLA); return; }
    await say(['Ti devo delle scuse. E un Rito.', 'Queste sono le uova del prossimo anno. Una è tua: scegli tu, questa volta. Nessuno te la porterà via.'], CORALLA);
    const ch = [['tizzo', 'Emberkin (Fuoco)'], ['muschio', 'Mossu (Foglia)'], ['gocciola', 'Plipp (Acqua)']];
    const i = await openUI(new Menu(ch.map(c => ({ label: c[1] })), { title: 'Quale uovo scegli?', w: 150, x: () => W / 2 - 75, y: () => 30, cancel: false }));
    const m = makeMon(ch[i][0], 10); m.ami = 120; G.caught[m.sp] = G.seen[m.sp] = true;
    if (G.party.length < 6) G.party.push(m); else G.box.push(m);
    G.flags.uovaRito = true; Sound.sfx('catch');
    await say([`L'uovo si schiude: è un ${nm(m)}! Si unisce a te.`]);
  },
  async lanternaCima() {
    if (world.mapId === 'faro4top' && G.flags.fine && !G.caught.solvarion) {
      return legendLantern('solvarion', 'Solvarion', ['Solvarion riposa nella lanterna. Apre un occhio dorato: vuole metterti alla prova.']);
    }
    await say([quietLevel() === 0 ? 'La grande lanterna brilla calda. Dentro la luce qualcosa canta piano.' : 'La grande lanterna è fredda e opaca. Dentro, qualcosa di enorme respira.']);
  },
  async lanternaZero() {
    if (G.flags.fine && !G.caught.umbrathys) {
      return legendLantern('umbrathys', 'Umbrathys', ['Umbrathys si avvicina. Nei suoi occhi non c\'è più dolore. Forse vuole vedere il mondo di sopra... con te.']);
    }
    await say(['La lanterna del Faro Zero brilla di una luce viola, calma come il mare di notte.']);
  },
  async lanterna() { return EVENTS.lanternaCima(); },

  async centro() {
    Sound.sfx('door');
    const N = { who: 'Infermiera Opale', face: { look: 'nurse' } };
    const d = (world.map.doors || []).find(dd => dd.event === 'centro');
    await say([`${gx('Benvenuto', 'Benvenuta')} al Centro Cura di ${world.map.name}!`], N);
    for (;;) {
      const c = await openUI(new Menu([{ label: 'Cura la squadra' }, { label: 'Negozio' }, { label: 'Deposito' }, { label: 'Arrivederci' }], { title: 'Cosa desideri?', w: 120, x: () => W - 126, y: () => 10 }));
      if (c === 0) {
        await fadeTo(0.7, 250); for (let i = 0; i < 3; i++) { Sound.sfx('heal'); await wait(260); } healAll(); for (const m of G.party) delete m.status; delete G.flags.riposo_solvarion; delete G.flags.riposo_umbrathys; await fadeTo(0, 250);
        if (d) G.lastHeal = { map: world.mapId, x: d.x, y: d.y + 1 };
        await say(['Ecco fatto, tutti in piena forma! Tornate quando volete.'], N);
      } else if (c === 1) await shop();
      else if (c === 2) await depositMenu();
      else break;
    }
    await say(['A presto, e attenzione alla nebbia!'], N);
  },
});
// la porta della Casa delle Maree è un evento (chiusa di notte)
MAPS.approdo.doors = MAPS.approdo.doors.map(d => d.to === 'maree' ? { x: d.x, y: d.y, event: 'portaMaree' } : d);
MAPS.maree.enter = 'entraMaree';
MAPS.maree.triggers = [];
for (const id of ['faro2top', 'faro3top', 'faro4top']) MAPS[id].tileEvents = { Y: 'lanternaCima' };
MAPS.cima.tileEvents = { Y: 'lanternaCima' };

// =============================================================
//  TACCUINO: Note dei Fari, diario di Orlo, indizi
// =============================================================
class Notebook {
  constructor() { this.tab = 0; this.scroll = 0; this.tabs = ['Indizi', 'Diario', 'Note']; }
  lines() {
    const w = W - 40;
    if (this.tab === 0) {
      const ks = Object.keys(CLUE_TEXT).filter(k => G.clues[k]);
      if (!ks.length) return [['Ancora nessun indizio. Ascolta bene chi incontri!', COL.dim]];
      return ks.flatMap(k => wrap('• ' + CLUE_TEXT[k], w, 6.5, 600).map((l, i) => [i ? '   ' + l : l, COL.text]));
    }
    if (this.tab === 1) {
      const out = [];
      DIARY.forEach((d, i) => { if (G.flags['diario' + i]) { out.push([`Pagina ${i + 1}`, COL.gold]); for (const l of wrap(d, w, 6.5, 600)) out.push([l, COL.text]); } else out.push([`Pagina ${i + 1} — mancante`, COL.dim]); });
      return out;
    }
    const out = [[`Note dei Fari: ${G.note}/4`, COL.gold]];
    NOTE_NAMES.forEach((n, i) => out.push([(G.flags['nota' + i] ? '◆ ' : '◇ ') + 'Faro ' + (i ? 'del ' : 'di ') + n.replace('Ponente', 'Ponente'), G.flags['nota' + i] ? COL.text : COL.dim]));
    out.push(['', COL.dim], ['Capitolo attuale: ' + CHAPTERS[G.chapter || 0].join(' — '), COL.accent]);
    if (G.flags.conchiglia) out.push(['Oggetto: Conchiglia Sussurrante', COL.text]);
    if (G.flags.eco) out.push(['Oggetto: Diapason del Canto', COL.text]);
    return out;
  }
  update() {
    const old = this.tab;
    if (input.pressed.left) this.tab = (this.tab + 2) % 3;
    if (input.pressed.right) this.tab = (this.tab + 1) % 3;
    if (old !== this.tab) { this.scroll = 0; Sound.sfx('blip'); }
    const n = this.lines().length, vis = 15;
    if (input.pressed.down) this.scroll = Math.min(Math.max(0, n - vis), this.scroll + 3);
    if (input.pressed.up) this.scroll = Math.max(0, this.scroll - 3);
    if (input.tap) {
      const tw = (W - 20) / 3, i = Math.floor((input.tap.x - 10) / tw);
      if (input.tap.y < 30 && i >= 0 && i < 3) { this.tab = i; this.scroll = 0; Sound.sfx('blip'); return; }
      if (input.tap.y > H / 2) { this.scroll = Math.min(Math.max(0, n - vis), this.scroll + 6); if (this.scroll >= n - vis) { Sound.sfx('blip'); closeUI(this); } return; }
    }
    if (input.pressed.b || input.pressed.start || input.pressed.a) { Sound.sfx('blip'); closeUI(this); }
  }
  draw() {
    panel(0, 0, W, H, 'rgba(30,22,16,0.98)', 0);
    ctx.fillStyle = '#f1e6cc'; ctx.fillRect(6, 6, W - 12, H - 12);
    ctx.fillStyle = 'rgba(120,90,60,0.15)'; for (let y = 40; y < H - 8; y += 9) ctx.fillRect(14, y, W - 28, 0.5);
    const tw = (W - 20) / 3;
    this.tabs.forEach((t, i) => { rr(10 + i * tw, 10, tw - 4, 16, 5); ctx.fillStyle = i === this.tab ? '#8a5a32' : '#c8b08a'; ctx.fill(); txt(t, 10 + i * tw + tw / 2 - 2, 21, 7, i === this.tab ? '#fff' : '#5a3a20', 'center', 800); });
    const L = this.lines(), vis = 15;
    L.slice(this.scroll, this.scroll + vis).forEach(([l, c], i) => txt(l, 16, 39 + i * 9, 6.5, c === COL.text ? '#3a2a1a' : c === COL.dim ? '#9a8a70' : c === COL.gold ? '#a0502a' : '#2a6a8a', 'left', c === COL.gold ? 800 : 600));
    if (L.length > vis) txt(`${this.scroll + 1}-${Math.min(L.length, this.scroll + vis)} / ${L.length}  ▲▼`, W - 14, H - 9.5, 6.2, '#7a6040', 'right');
    txt('◀▶ sezioni · B chiudi', 14, H - 9.5, 6.2, '#7a6040', 'left');
  }
}

// =============================================================
//  NUOVA PARTITA, MENU, SCHEDA, TITOLI DI CODA
// =============================================================
async function newGame() {
  if (hasSave() && !(await ask('Sovrascrivere il salvataggio?', 'Sì, ricomincia', 'No'))) return;
  G = newState();
  await fadeTo(1, 300); mode = 'intro'; Sound.play('notte'); await fadeTo(0, 500);
  await say(['Sulla costa di Levante vivono creature selvagge che tutti chiamano Wildling.', 'Ogni Wildling ha un Canto: la sua voce, il suo colore, il suo cuore.', 'Per secoli, quattro Fari hanno cantato per custodire i Canti di tutte le creature del mare e della terra.', 'Ma da tre lune i Fari tacciono, uno dopo l\'altro. E dal mare sale una nebbia grigia che spegne i Canti.', 'La gente la chiama... la Quiete.']);
  await say(['Prima di cominciare... raccontami di te.']);
  await openUI(new HeroCreator());
  const girl = heroBody(heroLook()) === 'girl';
  await say(['E come ti chiami?']);
  const names = girl ? ['Ari', 'Noa', 'Luna', 'Sole'] : ['Ari', 'Kai', 'Leo', 'Sole'];
  const i = await openUI(new Menu([...names.map(n => ({ label: n })), { label: 'Scrivi…' }], { title: 'Il tuo nome', x: () => W / 2 - 50, y: () => 20, w: 100, cancel: false }));
  let name = names[i];
  if (i === 4) { const r = safePrompt('Come ti chiami?', names[0]); name = ((r || '').trim().slice(0, 10)) || names[0]; }
  G.name = name; refreshHero();
  await chooseDifficulty(true);
  await say([`${name}. Domani compi dodici anni, e a mezzogiorno si celebra il Rito dei Wildling.`, 'Ogni ragazzo dell\'Approdo riceve la sua prima creatura dalla Maestra Coralla. Ce ne sono tre: una di Fuoco, una di Foglia e una d\'Acqua.', 'Ma stanotte, sull\'Approdo Salino, si scatena una tempesta. E un fulmine sta per cambiare tutto.']);
  await chapterCard(0);
  await fadeTo(1, 500);
  G.flags.intro = true;
  startWorld('approdo', 5, 5, 'right'); world.banner = { text: 'Approdo Salino · notte', t: 2.6 };
  save(true); await fadeTo(0, 600);
  Sound.sfx('thunder'); FX.flash = 1; tween(FX, 'flash', 0, 600); await wait(700);
  const nonna = npcById('nonna'); if (nonna) faceTo(nonna, 'left');
  await say([`${name}! L'hai visto anche tu? Quel fulmine è caduto sulla spiaggia, vicino al pontile!`, 'E c\'era una luce... dorata, come quella del Faro di una volta.', 'Ma con questa tempesta non si esce. A letto, su! Domani è il tuo grande giorno.'], NONNA);
  setGoal('Torna a casa e vai a dormire (la porta rossa)');
}
async function startMenu() {
  Sound.sfx('select');
  for (;;) {
    const items = [{ label: 'Squadra', disabled: !G.party.length }, { label: 'Archivio' }, { label: 'Borsa' }, { label: 'Taccuino' }, { label: 'Scheda' }, { label: 'Opzioni' }, { label: 'Salva' }, { label: 'Chiudi' }];
    const i = await openUI(new Menu(items, { x: () => W - 92, y: () => 4, w: 86, sel: lastStart, rowH: 13.5 }));
    if (i >= 0) lastStart = i;
    if (i === 0) await partyField();
    else if (i === 1) await openUI(new DexScreen());
    else if (i === 2) await bagField();
    else if (i === 3) await openUI(new Notebook());
    else if (i === 4) await openUI(new Card(drawTrainerCard));
    else if (i === 5) await optionsMenu();
    else if (i === 6) save();
    else return;
  }
}
function drawTrainerCard() {
  const x = 12, y = 10, w = W - 24, h = H - 20;
  panel(x, y, w, h, 'rgba(24,18,56,0.98)', 10);
  const g = ctx.createLinearGradient(x, y, x + w, y); g.addColorStop(0, 'rgba(110,231,255,.25)'); g.addColorStop(1, 'rgba(255,143,177,.25)');
  rr(x, y, w, 24, 10); ctx.fillStyle = g; ctx.fill();
  txt('SCHEDA DELL\'ALLENATORE', x + 10, y + 16, 7, COL.text, 'left', 900);
  const hx = x + w - 46;
  const gl = ctx.createRadialGradient(hx, y + 100, 4, hx, y + 100, 60); gl.addColorStop(0, 'rgba(255,209,102,0.25)'); gl.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = gl; ctx.fillRect(hx - 60, y + 30, 120, 130);
  if (!drawHero(ctx, 'front', hx, y + h - 6, h - 32)) { ctx.imageSmoothingEnabled = false; ctx.drawImage(world.player.spr.down[0], hx - 22, y + 34, 44, 44); }
  if (G.party[0]) monIcon(G.party[0].sp, hx - 52, y + h - 8, 30, { mood: 'happy' });
  txt(G.name, x + 10, y + 40, 11, COL.text, 'left', 900);
  const tt = Math.floor(G.time / 60), seen = DEX_ORDER.filter(k => G.seen[k]).length, caught = DEX_ORDER.filter(k => G.caught[k]).length;
  const fari = NOTE_NAMES.map((n, i) => G.flags['nota' + i] ? '★' : '☆').join('');
  [['Monete', G.money + ' ✦'], ['Archivio', `${caught} presi · ${seen} visti`], ['Creature liberate', String(G.purified || 0)], ['Tempo di gioco', `${Math.floor(tt / 60)}h ${String(tt % 60).padStart(2, '0')}m`], ['Fari riaccesi', fari + (G.flags.fine ? ' + Faro Zero' : '')], ['Capitolo', CHAPTERS[G.chapter || 0][1]]]
    .forEach(([k, v], i) => { txt(k, x + 10, y + 58 + i * 15, 7, COL.dim); txt(v, x + w - 104, y + 58 + i * 15, 7.5, COL.text, 'right', 800); });
}
function drawCredits() {
  const t = world.t;
  ctx.fillStyle = '#0a0820'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t + i)); ctx.fillStyle = i % 4 ? '#ffffff' : '#ffd166'; ctx.fillRect((i * 67) % W, (i * 37) % H, 1, 1); }
  ctx.globalAlpha = 1;
  drawHero(ctx, 'win', W - 40, H - 8, 110);
  txtO('FINE', W / 2 - 20, 28, 16, COL.gold, 'center', 900, COL.ink, 3);
  txt('— Wildbound: Il Canto dei Fari —', W / 2 - 20, 40, 7.5, COL.accent, 'center', 800);
  const caught = DEX_ORDER.filter(k => G.caught[k]).length;
  const lines = [`${G.name} e ${nm(G.party[0])} hanno riacceso i quattro Fari e cantato il Quinto Canto.`, `Creature liberate dalla Quiete: ${G.purified || 0} · Archivio: ${caught}/${DEX_ORDER.length}`, 'Il silenzio non è un nemico: è la pausa tra due note.'];
  let y = 56; for (const l of lines) { for (const w of wrap(l, W - 110, 7.5)) { txt(w, W / 2 - 20, y, 7.5, COL.text, 'center', 600); y += 11; } }
  const ks = G.party.map(m => m.sp), cw = (W - 100) / Math.max(1, ks.length);
  ks.forEach((k, i) => monIcon(k, 14 + cw * (i + 0.5), 150 + Math.sin(t * 3 + i) * 1.5, 22, { seed: i, mood: 'happy' }));
  if (Math.floor(t * 1.5) % 2 === 0) txt('Premi A', W / 2 - 20, H - 6, 6, COL.dim, 'center');
}

// Leggendari nelle lanterne: una sfida alla volta. Se lo sconfiggi senza catturarlo
// si ritira e torna solo dopo che hai riposato a un Centro Cura; l'esperienza si
// guadagna solo la prima volta (niente punto di esperienza infinita).
async function legendLantern(sp, name, intro) {
  const kRest = 'riposo_' + sp, kWon = 'vinto_' + sp;
  if (G.flags[kRest]) { await say([`La lanterna è calma. ${name} si è ritirato nella luce a riposare.`, 'Forse tornerà quando anche tu ti sarai riposato in un Centro Cura.']); return; }
  await say(intro);
  const res = await battle({ wild: makeMon(sp, 50), noExp: !!G.flags[kWon] });
  if (res === 'win') {
    G.flags[kWon] = true; G.flags[kRest] = true;
    await say([`${name} si dissolve in una scia di luce e si ritira nella lanterna.`, 'Tornerà a metterti alla prova dopo che ti sarai riposato.']); save(true);
  }
}
