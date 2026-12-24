'use strict';
// =============================================================
//  ROSTER COMPLETO — 100 linee evolutive (97 + 3 leggendari)
//  Ogni creatura ha un ELEMENTO (t: Tuono, Fiamma, ...) e un TIPO
//  (cls: Bestia, Volatile, ...). Tutto originale.
// =============================================================

// ---------- nuovi elementi ----------
Object.assign(TYPE_COLORS, { Ghiaccio: '#bfeeff', Veleno: '#c77ae0', Luce: '#fff0a0' });
Object.assign(CHART.Fiamma, { Ghiaccio: 2 });
Object.assign(CHART.Roccia, { Ghiaccio: 2 });
Object.assign(CHART.Onda, { Ghiaccio: .5 });
Object.assign(CHART.Foglia, { Veleno: .5 });
Object.assign(CHART.Ombra, { Luce: 2 });
Object.assign(CHART.Tuono, { Ghiaccio: 1 });
CHART.Ghiaccio = { Foglia: 2, Vento: 2, Fiamma: .5, Onda: .5, Ghiaccio: .5, Roccia: .5 };
CHART.Veleno = { Foglia: 2, Luce: 2, Roccia: .5, Ombra: .5, Veleno: .5 };
CHART.Luce = { Ombra: 2, Veleno: 2, Fiamma: .5, Luce: .5 };

// tipo (categoria del corpo)
const CLASS_COLORS = {
  Bestia: '#e0b48a', Volatile: '#a8d8ff', Acquatico: '#6ab8e8', Insetto: '#b8d860', Pianta: '#7ed08a',
  Spirito: '#b09ae8', Golem: '#b8a890', Drago: '#ff9a7a', Folletto: '#ffb8e0', Rettile: '#9ad0a0',
};

// ---------- nuove mosse (stati: psn = avvelenato, slp = addormentato) ----------
Object.assign(MOVES, {
  iperzampata: { n: 'Iperzampata', t: 'Normale', p: 95, a: 85 },
  ninnananna: { n: 'Ninnananna', t: 'Normale', p: 0, a: 75, status: 'slp', d: 'Fa addormentare il nemico.' },
  carica: { n: 'Carica Statica', t: 'Tuono', p: 0, a: 100, eff: { target: 'self', stat: 'atk', d: 1 }, d: 'Aumenta il proprio Attacco.' },
  saetta: { n: 'Saetta', t: 'Tuono', p: 85, a: 90 },
  tempestafoglie: { n: 'Tempesta di Foglie', t: 'Foglia', p: 100, a: 85 },
  supernova: { n: 'Supernova', t: 'Fiamma', p: 100, a: 85 },
  maremoto: { n: 'Maremoto', t: 'Onda', p: 100, a: 85 },
  ciclone: { n: 'Ciclone', t: 'Vento', p: 100, a: 85 },
  terremoto: { n: 'Scossa Tellurica', t: 'Roccia', p: 100, a: 85 },
  incubo: { n: 'Incubo', t: 'Ombra', p: 0, a: 70, status: 'slp', d: 'Trascina il nemico in un sonno agitato.' },
  abisso: { n: 'Abisso', t: 'Ombra', p: 100, a: 85 },
  brina: { n: 'Brina', t: 'Ghiaccio', p: 40, a: 100 },
  specchiogelo: { n: 'Specchio di Gelo', t: 'Ghiaccio', p: 0, a: 100, eff: { target: 'self', stat: 'def', d: 1 }, d: 'Aumenta la propria Difesa.' },
  gelo: { n: 'Morso di Gelo', t: 'Ghiaccio', p: 65, a: 95 },
  bufera: { n: 'Bufera', t: 'Ghiaccio', p: 85, a: 90 },
  eraglaciale: { n: 'Era Glaciale', t: 'Ghiaccio', p: 100, a: 85 },
  acido: { n: 'Spruzzo Acido', t: 'Veleno', p: 40, a: 100, status: 'psn', chance: 20 },
  tossina: { n: 'Veleno Lento', t: 'Veleno', p: 0, a: 90, status: 'psn', d: 'Avvelena il nemico.' },
  fanghiglia: { n: 'Fanghiglia', t: 'Veleno', p: 65, a: 95, status: 'psn', chance: 30 },
  velenodente: { n: 'Dente Velenoso', t: 'Veleno', p: 85, a: 90, status: 'psn', chance: 20 },
  miasma: { n: 'Miasma', t: 'Veleno', p: 100, a: 85, status: 'psn', chance: 20 },
  raggio: { n: 'Raggio', t: 'Luce', p: 40, a: 100 },
  bagliore: { n: 'Bagliore', t: 'Luce', p: 0, a: 100, eff: { target: 'foe', stat: 'atk', d: -1 }, d: "Abbaglia: abbassa l'Attacco del nemico." },
  aurora: { n: 'Aurora', t: 'Luce', p: 65, a: 95 },
  prisma: { n: 'Prisma', t: 'Luce', p: 85, a: 90 },
  alba: { n: "Colpo d'Alba", t: 'Luce', p: 100, a: 85 },
});
// il Polline ora fa davvero addormentare
Object.assign(MOVES.polline, { eff: undefined, status: 'slp', a: 70, d: 'Fa addormentare il nemico.' });

// mosse per elemento: debole, stato, media, forte, suprema
const POOL = {
  Normale: ['graffio', 'ringhio', 'sgranocchio', 'capocciata', 'iperzampata'],
  Tuono: ['scossa', 'carica', 'lampo', 'saetta', 'codafulmine'],
  Foglia: ['semebomba', 'polline', 'radici', 'boscofuria', 'tempestafoglie'],
  Fiamma: ['braci', 'fumata', 'vampata', 'fornace', 'supernova'],
  Onda: ['bolla', 'rugiada', 'getto', 'ondanomala', 'maremoto'],
  Vento: ['raffica', 'cinguettio', 'picchiata', 'ventaglio', 'ciclone'],
  Roccia: ['sassata', 'indurisci', 'frana', 'macigno', 'terremoto'],
  Ombra: ['bu', 'risatina', 'ombrapugno', 'eclissi', 'abisso'],
  Ghiaccio: ['brina', 'specchiogelo', 'gelo', 'bufera', 'eraglaciale'],
  Veleno: ['acido', 'tossina', 'fanghiglia', 'velenodente', 'miasma'],
  Luce: ['raggio', 'bagliore', 'aurora', 'prisma', 'alba'],
};
const CLASS_BASE = { // [ps, att, dif, vel]
  Bestia: [50, 60, 45, 60], Volatile: [45, 55, 40, 70], Acquatico: [55, 50, 55, 50], Insetto: [40, 55, 45, 65], Pianta: [55, 45, 60, 45],
  Spirito: [45, 60, 45, 60], Golem: [55, 55, 75, 25], Drago: [55, 65, 55, 55], Folletto: [50, 45, 50, 60], Rettile: [50, 55, 55, 50],
};
const CLASS_EXTRA = { Folletto: 'ninnananna', Spirito: 'incubo', Insetto: 'polline', Pianta: 'polline', Bestia: 'scatto', Volatile: 'scatto', Golem: 'indurisci', Rettile: 'pisolino', Acquatico: 'rugiada', Drago: 'ringhio' };
const ENTER = {
  roam: '{N} si guarda intorno, curioso.', shy: '{N} esita... poi si fa coraggio!', bold: '{N} si fa avanti senza paura!',
  lazy: '{N} sbadiglia, ma accetta la sfida.', chase: '{N} ti fissa. Non ti lascerà andare!',
};
const TALK = {
  roam: ['{N} annusa ogni angolo della strada.', '{N} ti trotterella intorno.', '{N} osserva una farfalla, rapito.'],
  shy: ['{N} cammina nascosto dietro di te.', '{N} ti sfiora la mano, poi distoglie lo sguardo.', '{N} sobbalza a ogni rumore, ma resta con te.'],
  bold: ['{N} cammina impettito davanti a tutti.', '{N} sfida con lo sguardo un sasso.', '{N} è pronto per la prossima lotta!'],
  lazy: ['{N} sonnecchia mentre cammina.', '{N} si stiracchia al sole.', '{N} sbadiglia contagiandoti.'],
  chase: ['{N} ti segue come un\'ombra.', '{N} non ti perde di vista un secondo.', '{N} ti tira verso la prossima avventura.'],
};

// ---------- le 91 nuove linee ----------
// [elemento, tipo, comportamento, livelli di evoluzione, nomi, carattere, descrizioni (IT), aspetto (EN, per le illustrazioni)]
const LINES = [
  // ===== TUONO =====
  ['Tuono', 'Insetto', 'roam', [15, 32], ['Zappik', 'Voltbeet', 'Arcarabus'], ['Vispo', 'Testardo', 'Solenne'],
    ['Un coleottero grande come una noce. Le antenne sfrigolano quando è contento.', 'Il suo guscio di rame accumula fulmini nelle notti di temporale.', 'Il suo corno attira i lampi. Gli anziani dicono che protegge i villaggi dalle tempeste.'],
    ['tiny round yellow beetle with spark-tipped antennae and big shiny eyes', 'sturdy beetle with polished copper shell crackling with blue electricity', 'huge majestic stag beetle with a lightning-bolt horn and glowing electric wings']],
  ['Tuono', 'Volatile', 'roam', [16, 33], ['Buzzwing', 'Hertzel', 'Thundrel'], ['Iperattivo', 'Vanitoso', 'Fulmineo'],
    ['Un colibrì elettrico che sbatte le ali duemila volte al secondo.', 'Le sue piume vibrano come corde: il ronzio si sente da lontano.', 'Attraversa il cielo come una saetta, lasciando una scia di tuono.'],
    ['tiny hummingbird made of yellow and teal feathers with sparks around its wings', 'sleek hummingbird with long lightning-shaped tail feathers', 'large regal thunderbird with zigzag crest and blazing electric wingtips']],
  ['Tuono', 'Rettile', 'lazy', [22, 40], ['Wattle', 'Thundrake', 'Fulgurex'], ['Pigro', 'Orgoglioso', 'Maestoso'],
    ['Un geco giallo con la coda a batteria. Si ricarica dormendo al sole.', 'La cresta a zigzag si accende quando si arrabbia.', 'Un rettile colossale: la sua coda scarica fulmini che illuminano la notte.'],
    ['small chubby yellow gecko with a glowing battery-like striped tail', 'slim agile lizard with a zigzag crest and storm-blue tail', 'massive dinosaur-like lizard king with lightning crest and crackling storm tail']],
  ['Tuono', 'Acquatico', 'shy', [22], ['Pulsquid', 'Voltacula'], ['Timido', 'Enigmatico'],
    ['Un calamaretto che si illumina a intermittenza quando ha paura.', 'Danza nelle acque profonde e stordisce le prede con lampi azzurri.'],
    ['small round purple squid with glowing yellow electric spots and shy eyes', 'elegant jellyfish-squid with long glowing tentacles crackling with electricity']],
  ['Tuono', 'Golem', 'roam', [26], ['Coilby', 'Teslor'], ['Meticoloso', 'Impassibile'],
    ['Una creatura di rame avvolta su se stessa come una molla.', 'Le sue spire generano un campo che fa rizzare i capelli a chiunque passi.'],
    ['small round copper golem shaped like a coiled spring with one glowing eye', 'tall copper tower golem with spiraling coils and floating orbs of lightning']],
  ['Tuono', 'Bestia', 'bold', [28], ['Glimmox', 'Voltaurus'], ['Testone', 'Inarrestabile'],
    ['Un vitellino con le corna a forma di spina elettrica.', 'Quando carica a testa bassa, il terreno si riempie di scintille.'],
    ['chubby blue calf with plug-shaped yellow horns and fluffy cheeks', 'muscular storm bull with huge glowing horns and lightning-patterned fur']],
  ['Tuono', 'Volatile', 'chase', [24], ['Sparrot', 'Galvacaw'], ['Chiacchierone', 'Teatrale'],
    ['Un pappagallino che imita il rumore dei tuoni per spaventare gli altri.', 'Le sue grida si sentono a chilometri, seguite da un lampo.'],
    ['small round yellow parrot with a blue zigzag crest and sparkly cheeks', 'large flamboyant macaw with electric-blue and gold plumage crackling with sparks']],
  ['Tuono', 'Bestia', 'roam', [26], ['Plugpup', 'Voltmastiff'], ['Affettuoso', 'Fedele'],
    ['Un cucciolo con la coda a spina. Scodinzola facendo scintille.', 'Un mastino protettivo: la sua corazza elettrica respinge chiunque minacci il branco.'],
    ['cute yellow puppy with a plug-shaped tail and floppy ears with black tips', 'big loyal mastiff with armored yellow fur, cable-like tail and glowing blue eyes']],
  ['Tuono', 'Folletto', 'lazy', [20], ['Fizzlet', 'Staticloud'], ['Sognatore', 'Svagato'],
    ['Un batuffolo di elettricità statica. Se lo accarezzi, ti si rizzano i capelli.', 'Una nuvola soffice che piove scintille quando è felice.'],
    ['fluffy round yellow static puffball with tiny arms and sparkly eyes', 'big soft grey-yellow cloud creature raining tiny sparks, sleepy smile']],

  // ===== FIAMMA =====
  ['Fiamma', 'Folletto', 'shy', [16, 34], ['Cindle', 'Waxwick', 'Pyrelume'], ['Timido', 'Gentile', 'Saggio'],
    ['Uno spiritello di cera con una fiammella in testa. Ha paura del vento.', 'Le sue lacrime di cera si induriscono in piccole gemme.', 'Il suo lume guida i viandanti smarriti. Non si spegne mai.'],
    ['tiny white wax candle sprite with a little flame on its head and shy eyes', 'candelabra-like spirit with three flames and dripping wax robe', 'tall elegant lantern spirit of gold wax with a crown of blue and orange flames']],
  ['Fiamma', 'Drago', 'bold', [24, 42], ['Ignitt', 'Scorchwyrm', 'Solfurnax'], ['Esuberante', 'Ribelle', 'Imperioso'],
    ['Un draghetto che starnutisce scintille. Vuole sembrare terribile.', 'Le sue scaglie diventano roventi quando vola controvento.', 'Si dice che il suo respiro abbia forgiato le scogliere dell\'isola.'],
    ['baby red dragon with stubby wings, ember tail and a cheeky toothy grin', 'slender serpentine fire dragon with molten scales and smoky wings', 'colossal armored fire dragon with volcanic plates, magma veins and flaming horns']],
  ['Fiamma', 'Rettile', 'lazy', [25], ['Salamite', 'Calderix'], ['Placido', 'Brontolone'],
    ['Una salamandra che vive nelle fessure calde delle rocce.', 'Il suo dorso è una caldaia: ci si può cuocere il pane.'],
    ['small orange salamander with glowing ember spots and a sleepy face', 'big lumbering salamander with a cauldron-like shell bubbling with lava']],
  ['Fiamma', 'Bestia', 'bold', [22], ['Fumpup', 'Ashfang'], ['Giocherellone', 'Fiero'],
    ['Un cucciolo con le orecchie che fumano quando si emoziona.', 'Un segugio dalla pelliccia di cenere. Le sue zanne brillano come tizzoni.'],
    ['cute red puppy with smoking ear tips and a tiny flame tail', 'sleek charcoal grey hound with ember-glowing fangs and fiery mane']],
  ['Fiamma', 'Insetto', 'roam', [20], ['Kilnbug', 'Smeltmoth'], ['Laborioso', 'Elegante'],
    ['Una lucciola con l\'addome a forma di fornacetta.', 'Le sue ali spargono polvere d\'oro incandescente.'],
    ['small firefly with a tiny clay kiln-shaped glowing abdomen', 'large majestic moth with molten orange-gold wings shedding sparks']],
  ['Fiamma', 'Acquatico', 'lazy', [27], ['Lavaclam', 'Basaltusk'], ['Riservato', 'Possente'],
    ['Una vongola che vive vicino alle sorgenti calde. Dentro custodisce una perla di lava.', 'Un tricheco di basalto. Le sue zanne sono pietra fusa raffreddata.'],
    ['small dark clam with a glowing lava pearl peeking out and cute eyes', 'big walrus made of black basalt rock with glowing magma tusks']],
  ['Fiamma', 'Pianta', 'chase', [21], ['Chilibun', 'Habanyro'], ['Pepato', 'Esplosivo'],
    ['Un peperoncino con le gambette. Guai a morderlo.', 'Quando si arrabbia, diventa così piccante da far piangere l\'aria.'],
    ['tiny red chili pepper creature with a green leaf hat and angry eyebrows', 'tall fiery habanero warrior plant with flame leaves and fists']],
  ['Fiamma', 'Bestia', 'roam', [26], ['Cindrimp', 'Pyrangutan'], ['Burlone', 'Saggio'],
    ['Una scimmietta con la coda a torcia. Ruba le castagne arrosto.', 'Un grande orango che medita accanto ai falò.'],
    ['playful little monkey with a torch-shaped flaming tail', 'big wise orangutan with fiery orange fur and burning forearms']],

  // ===== ONDA =====
  ['Onda', 'Acquatico', 'roam', [16, 36], ['Finnip', 'Finlance', 'Leviabrand'], ['Allegro', 'Audace', 'Regale'],
    ['Un pesciolino con le pinne a forma di orecchie. Salta fuori dall\'acqua per salutare.', 'Le sue pinne affilate fendono le onde come una lancia.', 'Il sovrano delle correnti: quando nuota, il mare si apre davanti a lui.'],
    ['tiny cute blue fish with ear-like fins and sparkly eyes', 'sleek swordfish-like creature with blade fins and silver stripes', 'huge regal sea serpent with crown fins and a long spear-like horn']],
  ['Onda', 'Volatile', 'roam', [18, 34], ['Drizzlot', 'Nimbuswan', 'Monsoonix'], ['Malinconico', 'Elegante', 'Solenne'],
    ['Un uccellino che porta sempre con sé una piccola nuvola di pioggia.', 'Un cigno che danza sotto la pioggia. Le gocce suonano come campanelli.', 'Quando apre le ali, inizia la stagione delle piogge.'],
    ['small round blue bird with a tiny raincloud above its head', 'graceful swan with cloud-like feathers and droplet ornaments', 'majestic storm bird with enormous rain-cloud wings and lightning-blue eyes']],
  ['Onda', 'Bestia', 'roam', [20, 38], ['Splotter', 'Torrentter', 'Tsunotter'], ['Giocoso', 'Sicuro', 'Protettivo'],
    ['Una lontra che gioca con i sassi. Ne ha uno preferito.', 'Nuota controcorrente per allenarsi. Non si stanca mai.', 'Con un colpo di coda solleva onde alte come una casa.'],
    ['cute little blue otter holding a smooth pebble', 'athletic otter with flowing water-patterned fur and a strong tail', 'large heroic otter warrior with a tidal wave crest and shell armor']],
  ['Onda', 'Acquatico', 'shy', [18], ['Shellby', 'Conchord'], ['Riservato', 'Musicale'],
    ['Un paguro timido che cambia conchiglia ogni volta che si spaventa.', 'La sua conchiglia a spirale suona melodie quando ci soffia il vento.'],
    ['tiny shy hermit crab with a pastel pink spiral shell', 'large hermit crab living in a giant trumpet-shaped seashell']],
  ['Onda', 'Folletto', 'lazy', [18], ['Puddlop', 'Toadrift'], ['Placido', 'Filosofo'],
    ['Una ranocchia gelatinosa che vive nelle pozzanghere.', 'Galleggia per ore a pancia in su, pensando a chissà cosa.'],
    ['cute translucent blue jelly frog blob with big eyes', 'chubby wise floating toad with lily pad hat and droopy eyes']],
  ['Onda', 'Pianta', 'shy', [28], ['Coralette', 'Reefaria'], ['Delicata', 'Materna'],
    ['Una fatina di corallo. Brilla di rosa al tramonto.', 'Intorno a lei nascono barriere coralline piene di vita.'],
    ['tiny pink coral fairy with branch-like antennae and bubble wings', 'tall elegant coral reef spirit with flowing sea anemone hair']],
  ['Onda', 'Bestia', 'lazy', [25], ['Kelpup', 'Kelpsire'], ['Coccolone', 'Imponente'],
    ['Un cucciolo di foca avvolto nelle alghe.', 'Un grande leone marino con una criniera di alghe.'],
    ['cute grey seal pup wrapped in green kelp with big round eyes', 'large sea lion with a flowing kelp mane and noble expression']],
  ['Onda', 'Acquatico', 'chase', [30], ['Anglim', 'Abyssangle'], ['Curioso', 'Inquietante'],
    ['Un pesce degli abissi con una lucina in testa. È più curioso che pericoloso.', 'La sua esca luminosa attira i naviganti verso le profondità.'],
    ['small round dark blue anglerfish with a cute glowing lure and tiny teeth', 'huge menacing deep sea anglerfish with bioluminescent patterns and giant lantern lure']],

  // ===== FOGLIA =====
  ['Foglia', 'Pianta', 'lazy', [16, 36], ['Sproutle', 'Groveshell', 'Arborpax'], ['Tranquillo', 'Paziente', 'Antico'],
    ['Una chiocciolina con un germoglio sul guscio.', 'Sul suo guscio cresce un piccolo boschetto.', 'Una chiocciola gigante: sul guscio porta un ciliegio millenario.'],
    ['tiny green snail with a sprout growing from its mossy shell', 'round snail with a small grove of bushes on its mossy shell', 'big snail carrying a pink blossoming tree on its mossy shell']],
  ['Foglia', 'Bestia', 'shy', [17, 35], ['Leafkit', 'Verdivix', 'Silvanox'], ['Furbetto', 'Agile', 'Nobile'],
    ['Una volpina con le orecchie a foglia.', 'Si mimetizza tra i cespugli e ti osserva divertita.', 'La custode del bosco: la sua coda è un ramo fiorito.'],
    ['cute small fox kit with leaf-shaped ears and a leafy tail', 'agile green fox with vine patterns and leafy mane', 'elegant tall forest fox guardian with a blossoming branch tail and flower crown']],
  ['Foglia', 'Bestia', 'roam', [16, 36], ['Acornib', 'Oakernut', 'Oakenguard'], ['Previdente', 'Coraggioso', 'Protettivo'],
    ['Uno scoiattolino con il cappello di ghianda.', 'Nasconde scorte di ghiande in tutta l\'isola. Ne dimentica metà.', 'Un guerriero di quercia dal bastone di radici.'],
    ['tiny squirrel wearing an acorn cap hat', 'sturdy squirrel with bark armor and acorn shield', 'large oak tree squirrel warrior with bark armor and root staff']],
  ['Foglia', 'Folletto', 'shy', [20], ['Petalyn', 'Bloomira'], ['Sognatrice', 'Radiosa'],
    ['Una fatina che dorme dentro le corolle dei fiori.', 'Dove danza, i prati si riempiono di fiori.'],
    ['tiny flower fairy with petal skirt and dewdrop eyes', 'graceful flower spirit dancer with a huge blooming petal dress']],
  ['Foglia', 'Insetto', 'chase', [24], ['Thornet', 'Briarvesp'], ['Nervoso', 'Territoriale'],
    ['Un calabrone verde con il pungiglione di spina.', 'Difende i rovi della foresta con sciami di spine.'],
    ['small green hornet with a thorn stinger and leaf wings', 'large armored briar wasp with thorny carapace and bramble wings']],
  ['Foglia', 'Pianta', 'lazy', [28], ['Cactiny', 'Saguardian'], ['Pungente', 'Paziente'],
    ['Un cactus piccolino. Abbracciarlo è una pessima idea.', 'Un enorme cactus che veglia sui sentieri del deserto.'],
    ['tiny round cactus with a pink flower on its head and small arms', 'tall saguaro cactus guardian with arms raised and flowers on top']],
  ['Foglia', 'Acquatico', 'lazy', [26], ['Lilypadra', 'Lotusage'], ['Sereno', 'Meditativo'],
    ['Una ranocchia che vive su una ninfea e non la lascia mai.', 'Medita su un fiore di loto gigante. Non lo hai mai visto muoversi.'],
    ['small green frog sitting on a lily pad wearing it like a hat', 'serene meditating frog sage on a giant lotus flower']],
  ['Foglia', 'Bestia', 'lazy', [27], ['Bambuddy', 'Bamboshi'], ['Pacioccone', 'Calmo'],
    ['Un cucciolo che mastica bambù tutto il giorno.', 'Un grande custode dei boschi di bambù. Si muove senza far rumore.'],
    ['cute round green and white bear cub chewing bamboo with leaf ears', 'large calm bamboo guardian bear with bamboo armor plates']],

  // ===== VENTO =====
  ['Vento', 'Volatile', 'roam', [15, 34], ['Fluffinch', 'Gustwing', 'Cyclornis'], ['Allegro', 'Spavaldo', 'Libero'],
    ['Un fringuello così soffice che il vento lo porta dove vuole.', 'Vola nelle raffiche più forti per divertimento.', 'Il suo battito d\'ali genera trombe d\'aria.'],
    ['tiny super fluffy white finch with teal wing tips', 'sleek swift bird with long streamer tail feathers', 'majestic large bird of prey with swirling wind patterns on giant wings']],
  ['Vento', 'Volatile', 'lazy', [18, 36], ['Owlbit', 'Hoolark', 'Tempowl'], ['Assonnato', 'Saggio', 'Venerabile'],
    ['Un gufetto che si addormenta a metà frase.', 'Conosce ogni corrente d\'aria dell\'isola.', 'Un gufo enorme: quando apre gli occhi, il vento cambia direzione.'],
    ['tiny round sleepy owlet with big swirl eyes and fluffy feathers', 'wise owl with spectacle-like markings and windy feathers', 'gigantic ancient storm owl with cloud-like plumage and glowing eyes']],
  ['Vento', 'Insetto', 'roam', [22], ['Kitefly', 'Zephyrfly'], ['Vivace', 'Etereo'],
    ['Una libellula con le ali a forma di aquilone.', 'Vola così veloce che le sue ali fischiano.'],
    ['small dragonfly with colorful kite-shaped wings', 'large elegant dragonfly with translucent glowing teal wings']],
  ['Vento', 'Pianta', 'shy', [20], ['Dandefloat', 'Puffpetal'], ['Leggero', 'Malinconico'],
    ['Un soffione che vola via al minimo soffio.', 'Sparge semi luminosi che diventano nuovi Dandefloat.'],
    ['tiny dandelion seed puff creature with small face', 'large fluffy dandelion spirit with floating glowing seeds']],
  ['Vento', 'Folletto', 'chase', [24], ['Breezle', 'Galewisp'], ['Dispettoso', 'Imprevedibile'],
    ['Un folletto d\'aria che ruba i cappelli.', 'Uno spirito del vento che gioca a fare mulinelli.'],
    ['small mischievous swirl wind sprite with big grin', 'tall wind spirit made of swirling ribbons of air and leaves']],
  ['Vento', 'Bestia', 'shy', [23], ['Sailsquirr', 'Skysail'], ['Timido', 'Avventuroso'],
    ['Uno scoiattolo volante che plana tra gli alberi.', 'Le sue membrane sono vele: attraversa le valli in un solo volo.'],
    ['cute flying squirrel with big sail-like membranes', 'large flying squirrel with sail membranes like ship sails and a scarf']],
  ['Vento', 'Bestia', 'lazy', [26], ['Cumulamb', 'Nimbram'], ['Sognatore', 'Imponente'],
    ['Un agnellino con il vello di nuvola. Galleggia quando è felice.', 'Un ariete tra le nuvole. Le sue corna richiamano il vento.'],
    ['fluffy lamb with cloud-like wool floating slightly off the ground', 'majestic ram with storm cloud wool and spiral wind horns']],
  ['Vento', 'Rettile', 'bold', [30], ['Swiftail', 'Aerodrax'], ['Impaziente', 'Indomito'],
    ['Una lucertola che plana usando le pieghe della pelle.', 'Un rettile alato che domina i cieli delle scogliere.'],
    ['small gliding lizard with skin flaps and long tail', 'large wyvern-like reptile with feathered wind wings']],

  // ===== ROCCIA =====
  ['Roccia', 'Golem', 'roam', [18, 38], ['Gravlet', 'Bouldrab', 'Montacrab'], ['Cocciuto', 'Robusto', 'Colossale'],
    ['Un granchietto con un sassolino come guscio.', 'Le sue chele schiacciano le pietre come noci.', 'Un granchio grande come una collina. Sulla schiena crescono alberi.'],
    ['tiny crab with a pebble shell and small claws', 'big crab with boulder shell and huge stone claws', 'colossal mountain crab with a rocky peak on its back and trees growing']],
  ['Roccia', 'Drago', 'shy', [20, 40], ['Shardlet', 'Gemscale', 'Crystalwyrm'], ['Timido', 'Vanitoso', 'Maestoso'],
    ['Un draghetto di gemme che si nasconde nelle grotte.', 'Le sue scaglie sono cristalli che riflettono la luce in arcobaleni.', 'Un drago di cristallo: il suo ruggito fa vibrare le montagne.'],
    ['tiny cute dragon with gem crystal scales and big eyes', 'elegant dragon with faceted crystal scales in purple and blue', 'huge majestic crystal dragon with giant gem wings and glowing core']],
  ['Roccia', 'Bestia', 'bold', [22, 40], ['Cobblehorn', 'Terrahorn', 'Titanhorn'], ['Testardo', 'Determinato', 'Inamovibile'],
    ['Un rinoceronte cucciolo con un corno di ciottolo.', 'Carica a testa bassa e sfonda i muri di pietra.', 'Un colosso corazzato: nemmeno una frana lo ferma.'],
    ['cute baby rhino with a cobblestone horn and stone patches', 'tough rhino with rocky armor plates and big stone horn', 'titanic armored rhino with mountain-like horn and boulder armor']],
  ['Roccia', 'Golem', 'shy', [26], ['Crystit', 'Geodrim'], ['Riservato', 'Riflessivo'],
    ['Un piccolo cristallo con gli occhi. Brilla quando è felice.', 'Una geode vivente: dentro custodisce un cuore di ametista.'],
    ['tiny crystal creature with cute eyes and stubby legs', 'large geode golem cracked open revealing amethyst crystals inside']],
  ['Roccia', 'Bestia', 'roam', [28], ['Fossipup', 'Fossaur'], ['Nostalgico', 'Antico'],
    ['Un cucciolo con lo scheletro di pietra. Scava in cerca di ossa.', 'Un dinosauro fossile tornato in vita dal Canto.'],
    ['cute puppy with fossil bone patterns and stone skull helmet', 'large dinosaur made of fossil stone with ancient bone plates']],
  ['Roccia', 'Bestia', 'lazy', [24], ['Rubblemole', 'Quarrymaw'], ['Distratto', 'Vorace'],
    ['Una talpa che scava gallerie e poi si perde.', 'Con le sue fauci mangia la roccia come fosse pane.'],
    ['cute mole with stone claws and tiny goggles', 'large digging beast with drill-like stone jaw and rocky shell']],
  ['Roccia', 'Acquatico', 'shy', [27], ['Ammonix', 'Spiraltide'], ['Antico', 'Misterioso'],
    ['Un\'ammonite sopravvissuta da tempi lontanissimi.', 'La sua conchiglia a spirale contiene la memoria del mare antico.'],
    ['small ammonite fossil creature with spiral stone shell and tentacles', 'large ancient ammonite with glowing spiral shell and long tentacles']],
  ['Roccia', 'Rettile', 'roam', [25], ['Duneskink', 'Mesaurus'], ['Vivace', 'Austero'],
    ['Una lucertola delle dune che nuota nella sabbia.', 'Un rettile dalla pelle di arenaria, immobile come una montagna.'],
    ['small sandy skink lizard with sandstone stripes', 'large monitor lizard with mesa-like rocky plates on its back']],

  // ===== OMBRA =====
  ['Ombra', 'Spirito', 'chase', [18, 36], ['Wispette', 'Hauntelle', 'Nocthaunt'], ['Dispettosa', 'Teatrale', 'Inquietante'],
    ['Un fantasmino che si diverte a spegnere le candele.', 'Recita storie di paura e poi ride da sola.', 'La regina della notte: quando passa, le stelle si nascondono.'],
    ['tiny cute ghost with a bow and mischievous smile', 'elegant ghost lady with flowing ribbon tail and theater mask', 'tall dark spectral queen with starry cloak and glowing violet eyes']],
  ['Ombra', 'Insetto', 'shy', [19, 35], ['Nightmoth', 'Umbramoth', 'Eclipsera'], ['Timida', 'Malinconica', 'Solenne'],
    ['Una falena nera che vola solo nelle notti senza luna.', 'Le sue ali hanno disegni che sembrano occhi.', 'Quando apre le ali, il sole si oscura per un istante.'],
    ['small fuzzy black moth with tiny purple eye spots on wings', 'large dark moth with eye-pattern wings and fluffy collar', 'majestic eclipse moth with huge wings showing a black sun pattern']],
  ['Ombra', 'Volatile', 'lazy', [22], ['Nyxbat', 'Duskwing'], ['Notturno', 'Scaltro'],
    ['Un pipistrellino che dorme a testa in giù tutto il giorno.', 'Caccia al crepuscolo, sfiorando le onde.'],
    ['tiny round purple bat with big ears hanging upside down', 'sleek large dusk bat with violet membrane wings and sharp eyes']],
  ['Ombra', 'Folletto', 'roam', [24], ['Inkpot', 'Smudgeon'], ['Pasticcione', 'Artista'],
    ['Una macchia d\'inchiostro con gli occhi. Lascia impronte ovunque.', 'Dipinge sui muri disegni che si muovono di notte.'],
    ['cute black ink blob creature with big eyes and dripping drops', 'larger ink creature holding a brush, splashes of ink forming shapes']],
  ['Ombra', 'Bestia', 'shy', [26], ['Shadecat', 'Gloomlynx'], ['Indipendente', 'Fiero'],
    ['Un gattino nero che appare e scompare nelle ombre.', 'Una lince d\'ombra dagli occhi d\'oro.'],
    ['cute black kitten with purple shadow wisps and yellow eyes', 'sleek shadow lynx with smoky fur tufts and golden eyes']],
  ['Ombra', 'Spirito', 'chase', [28], ['Masquie', 'Noxmask'], ['Enigmatico', 'Teatrale'],
    ['Uno spirito che indossa una maschera sorridente.', 'Ha cento maschere. Nessuno ha mai visto il suo vero volto.'],
    ['small spirit wearing a white smiling mask with a dark body', 'tall dark spirit with many floating masks around it']],
  ['Ombra', 'Volatile', 'bold', [25], ['Grimcrow', 'Ravenoir'], ['Sfacciato', 'Elegante'],
    ['Un corvetto che colleziona oggetti luccicanti.', 'Un corvo dalle piume d\'inchiostro, signore dei tetti.'],
    ['small scruffy black crow with a shiny trinket in its beak', 'elegant tall raven with tuxedo-like feather pattern and top hat crest']],
  ['Ombra', 'Pianta', 'lazy', [27], ['Shroomshade', 'Mycognar'], ['Taciturno', 'Cupo'],
    ['Un funghetto viola che cresce nelle zone senza sole.', 'Un fungo enorme che brilla di luce viola nella notte.'],
    ['tiny purple mushroom creature with glowing spots', 'large dark mushroom beast with bioluminescent violet cap']],

  // ===== NORMALE =====
  ['Normale', 'Bestia', 'roam', [16, 34], ['Snuffle', 'Truffhog', 'Boarlord'], ['Goloso', 'Testardo', 'Possente'],
    ['Un maialino che fiuta tutto. Trova sempre qualcosa da mangiare.', 'Il suo naso trova tartufi sotto un metro di terra.', 'Un cinghiale regale con le zanne d\'avorio.'],
    ['cute round pink piglet sniffing with big snout', 'stocky boar with a scarf and truffle bag', 'huge noble boar lord with ivory tusks and fur cape']],
  ['Normale', 'Folletto', 'chase', [18, 32], ['Mimbo', 'Mimbaloo', 'Mimbaron'], ['Imitatore', 'Buffone', 'Istrione'],
    ['Una pallina gelatinosa che imita le facce degli altri.', 'Cambia forma per far ridere i bambini.', 'Un grande attore: può imitare qualsiasi creatura.'],
    ['cute small cream-colored jelly blob making a funny face', 'bouncy jelly creature wearing a jester hat', 'large charismatic jelly creature with a cape and showman pose']],
  ['Normale', 'Bestia', 'shy', [18], ['Tuftail', 'Plumetail'], ['Timido', 'Elegante'],
    ['Un roditore con una coda soffice più grande di lui.', 'La sua coda sembra un pennacchio regale.'],
    ['tiny rodent with a giant fluffy tail', 'elegant rodent with a long plume-like tail']],
  ['Normale', 'Volatile', 'roam', [22], ['Quackle', 'Mallardo'], ['Rumoroso', 'Elegante'],
    ['Un anatroccolo che ride invece di starnazzare.', 'Un germano che si pavoneggia sul molo.'],
    ['cute yellow duckling laughing', 'elegant duck with green head feathers and a bow tie']],
  ['Normale', 'Bestia', 'lazy', [24], ['Loafin', 'Mufflop'], ['Pigro', 'Coccolone'],
    ['Un gatto a forma di pagnotta. Profuma di pane caldo.', 'Si accoccola sui forni del villaggio per tutto l\'inverno.'],
    ['cute bread loaf shaped cat with crusty fur', 'large fluffy cat shaped like a giant loaf with baker hat']],
  ['Normale', 'Bestia', 'bold', [25], ['Pawdle', 'Pawdrian'], ['Vanitoso', 'Raffinato'],
    ['Un barboncino con il pelo a nuvoletta.', 'Si fa la toeletta ogni mattina e cammina come un nobile.'],
    ['small poodle puppy with cloud-like fur puffs', 'elegant tall poodle with fancy groomed fur and monocle']],
  ['Normale', 'Volatile', 'bold', [26], ['Gobblet', 'Gobbleroar'], ['Chiassoso', 'Spaccone'],
    ['Un tacchinotto che fa la ruota per sembrare grande.', 'La sua ruota di piume spaventa anche gli orsi.'],
    ['small round turkey chick with tiny tail fan', 'huge turkey with spectacular wide tail fan and fierce face']],
  ['Normale', 'Rettile', 'lazy', [28], ['Snoozzard', 'Lazodon'], ['Dormiglione', 'Imperturbabile'],
    ['Una lucertola che dorme ovunque. Davvero ovunque.', 'Un grande rettile che si muove una volta al giorno.'],
    ['small sleepy gecko with droopy eyes and a leaf folded on its head', 'big lazy reptile with a blanket-like shell and sleepy smile']],

  // ===== GHIACCIO =====
  ['Ghiaccio', 'Volatile', 'roam', [17, 36], ['Snowpip', 'Glacipen', 'Emperice'], ['Curioso', 'Disciplinato', 'Regale'],
    ['Un pulcino di pinguino che scivola sulla pancia.', 'Marcia in fila con i compagni, impettito.', 'Un imperatore dei ghiacci con un mantello di neve.'],
    ['cute fluffy grey penguin chick with snowflake on its head', 'proud penguin with icy blue markings and a scarf', 'tall regal emperor penguin with ice crystal crown and snow cape']],
  ['Ghiaccio', 'Bestia', 'lazy', [20, 40], ['Icicub', 'Frostursa', 'Ursaglace'], ['Pacioccone', 'Coraggioso', 'Maestoso'],
    ['Un orsetto polare che rotola nella neve.', 'Pesca nei laghi ghiacciati con un solo colpo di zampa.', 'Un orso immenso: sulla sua schiena c\'è un ghiacciaio.'],
    ['cute white polar bear cub with icy blue paws', 'strong polar bear with ice crystal shoulder armor', 'colossal polar bear with glacier on its back and ice crystal claws']],
  ['Ghiaccio', 'Bestia', 'shy', [18, 35], ['Rimefox', 'Frostail', 'Aurorvix'], ['Diffidente', 'Elegante', 'Mistica'],
    ['Una volpe artica che si confonde con la brina.', 'La sua coda lascia una scia di cristalli.', 'Una volpe leggendaria: la sua coda disegna aurore nel cielo.'],
    ['small white arctic fox kit with frosty fur tips', 'elegant fox with flowing icy crystal tail', 'majestic mystical fox with aurora-colored flowing tails']],
  ['Ghiaccio', 'Insetto', 'roam', [24], ['Flurrfly', 'Crystamoth'], ['Delicato', 'Sereno'],
    ['Una falena fatta di fiocchi di neve.', 'Le sue ali sono cristalli di ghiaccio perfetti.'],
    ['tiny moth made of snowflakes with fluffy white body', 'large elegant moth with ice crystal wings and frost antennae']],
  ['Ghiaccio', 'Bestia', 'bold', [30], ['Yetiny', 'Yetitan'], ['Giocherellone', 'Possente'],
    ['Uno yeti piccolissimo. Ama le palle di neve.', 'Un gigante delle montagne. I suoi passi provocano valanghe.'],
    ['tiny fluffy white yeti with blue face and big smile', 'massive towering yeti with icy horns and snow armor']],
  ['Ghiaccio', 'Acquatico', 'lazy', [26], ['Glazeal', 'Floezeal'], ['Placido', 'Protettivo'],
    ['Una foca che dorme sui lastroni di ghiaccio.', 'Porta i cuccioli sulla schiena attraverso il mare gelato.'],
    ['cute white seal with icy blue spots sleeping', 'large seal with an ice floe on its back']],
  ['Ghiaccio', 'Folletto', 'chase', [25], ['Sleetsprite', 'Blizzaria'], ['Capricciosa', 'Tempestosa'],
    ['Un folletto di nevischio che fa scherzi gelati.', 'Quando si arrabbia, scatena una bufera.'],
    ['tiny icy sprite with snowflake hair and mischievous grin', 'tall blizzard fairy with swirling snow dress and ice wings']],
  ['Ghiaccio', 'Rettile', 'shy', [23], ['Permafrog', 'Cryotoad'], ['Freddoloso', 'Impassibile'],
    ['Una rana che si congela d\'inverno e si risveglia in primavera.', 'Un rospo di ghiaccio con la pelle di cristallo.'],
    ['small frozen blue frog with frost patterns', 'large crystal ice toad with glittering skin']],

  // ===== VELENO =====
  ['Veleno', 'Insetto', 'chase', [17, 34], ['Toxilli', 'Virulex', 'Scolomaw'], ['Irritabile', 'Aggressivo', 'Spietato'],
    ['Un millepiedi viola che si arrotola quando ha paura.', 'Le sue zampe secernono un veleno che addormenta i muscoli.', 'Un enorme centopiedi corazzato: le sue fauci gocciolano veleno.'],
    ['small cute purple millipede curled up with yellow spots', 'long armored purple centipede with toxic green stripes', 'giant menacing armored centipede with venomous mandibles and spikes']],
  ['Veleno', 'Insetto', 'bold', [18, 33], ['Wasplet', 'Vespire', 'Vespressa'], ['Impertinente', 'Fiera', 'Regale'],
    ['Una vespina con un pungiglione minuscolo. Ronza fortissimo.', 'Guida gli sciami di vespe in volo.', 'La regina dell\'alveare viola, con la corona di cera.'],
    ['tiny chubby purple and yellow wasp with a small stinger', 'sleek wasp warrior with sharp stinger and armored body', 'majestic wasp queen with wax crown and royal violet wings']],
  ['Veleno', 'Pianta', 'lazy', [18, 36], ['Fungloom', 'Sporemaw', 'Mycelord'], ['Assonnato', 'Vorace', 'Antico'],
    ['Un fungo che rilascia spore quando sbadiglia.', 'Inghiotte tutto ciò che si addormenta vicino a lui.', 'Il signore del sottobosco: le sue radici si estendono per chilometri.'],
    ['small purple spotted mushroom creature yawning releasing spores', 'large mushroom with big toothy mouth and toxic spores', 'huge ancient mushroom lord with mycelium roots and glowing purple cap']],
  ['Veleno', 'Rettile', 'shy', [25], ['Blightnewt', 'Venomire'], ['Schivo', 'Minaccioso'],
    ['Un tritone dai colori vivaci: avverte che è velenoso.', 'Vive nelle paludi e le rende pericolose.'],
    ['small brightly colored purple and orange newt', 'large swamp newt with toxic spines and glowing patterns']],
  ['Veleno', 'Acquatico', 'roam', [27], ['Stingrae', 'Toxirae'], ['Calmo', 'Letale'],
    ['Una piccola razza dalla coda pungente.', 'Plana sul fondale come un\'ombra viola.'],
    ['small purple stingray with a tiny barbed tail', 'large elegant stingray with toxic glowing patterns']],
  ['Veleno', 'Folletto', 'roam', [22], ['Bogblob', 'Gunkulus'], ['Appiccicoso', 'Affettuoso'],
    ['Una pallina di fango viola che vuole abbracciare tutti.', 'Più cresce, più diventa affettuoso. E appiccicoso.'],
    ['small purple goo blob with happy face', 'large purple goo creature with many little arms and cheerful face']],
  ['Veleno', 'Pianta', 'chase', [28], ['Viperoot', 'Belladrake'], ['Subdolo', 'Ammaliante'],
    ['Una radice a forma di serpente che si nasconde nel terreno.', 'Un fiore velenoso dalle foglie a forma di ali.'],
    ['small snake-shaped root creature with leaf tongue', 'elegant poisonous belladonna flower dragon with petal wings']],
  ['Veleno', 'Bestia', 'bold', [24], ['Skunkle', 'Mephitar'], ['Sfrontato', 'Orgoglioso'],
    ['Una moffetta che si vanta del suo odore.', 'Nessuno osa avvicinarsi al suo territorio.'],
    ['cute black and purple baby skunk with fluffy tail', 'large proud skunk with huge purple striped tail']],

  // ===== LUCE =====
  ['Luce', 'Insetto', 'roam', [16, 34], ['Glowbug', 'Glimmerwing', 'Solaphyre'], ['Allegro', 'Generoso', 'Radioso'],
    ['Una lucciola che si illumina quando è felice.', 'Le sue ali spargono polvere luminosa.', 'Una farfalla solare: la sua luce cura le piante.'],
    ['tiny cute firefly with a glowing yellow abdomen', 'butterfly with glowing gold and white wings', 'majestic solar butterfly with radiant sun-patterned wings']],
  ['Luce', 'Acquatico', 'roam', [18, 36], ['Starfin', 'Astrafin', 'Novastar'], ['Sognatore', 'Brillante', 'Cosmico'],
    ['Una stella marina che di notte brilla come una stella vera.', 'Nuota verso la superficie per guardare il cielo.', 'Si dice che sia caduta dal cielo e abbia scelto il mare.'],
    ['small cute glowing yellow starfish with a happy face', 'graceful star-shaped fish with glowing fins', 'large cosmic starfish creature with galaxy patterns and radiant light']],
  ['Luce', 'Bestia', 'roam', [20, 38], ['Halopup', 'Seraphound', 'Celestihound'], ['Gioioso', 'Leale', 'Divino'],
    ['Un cucciolo con un piccolo alone dorato.', 'Un segugio dalle ali di luce che protegge i viandanti.', 'Un guardiano celeste: la sua luce scaccia ogni ombra.'],
    ['cute white puppy with a small golden halo above its head', 'elegant white hound with light wings and golden halo', 'majestic celestial hound with radiant wings and golden armor']],
  ['Luce', 'Bestia', 'shy', [26], ['Prismouse', 'Prismalion'], ['Timido', 'Coraggioso'],
    ['Un topolino di cristallo che scompone la luce in arcobaleni.', 'Un leone di prisma. Il suo ruggito è un lampo di colori.'],
    ['small crystal mouse with rainbow refractions', 'majestic lion with a crystal prism mane casting rainbows']],
  ['Luce', 'Bestia', 'roam', [22], ['Sunbun', 'Heliohop'], ['Solare', 'Energico'],
    ['Un coniglietto che dorme solo quando è nuvoloso.', 'Salta così in alto che sembra toccare il sole.'],
    ['cute yellow bunny with sun-ray ears', 'tall agile rabbit with radiant golden fur and sun emblem']],
  ['Luce', 'Folletto', 'shy', [25], ['Lunelle', 'Lunaria'], ['Sognatrice', 'Serena'],
    ['Una fatina che appare solo con la luna piena.', 'Danza sui laghi illuminati dalla luna.'],
    ['tiny moon fairy with crescent moon hairpin', 'elegant moon goddess fairy with flowing silver dress']],
  ['Luce', 'Volatile', 'roam', [27], ['Dawnling', 'Auroriole'], ['Mattiniero', 'Solenne'],
    ['Un uccellino che canta solo all\'alba.', 'Le sue piume hanno i colori dell\'aurora.'],
    ['small round bird with pink and gold feathers', 'elegant large bird with aurora-colored flowing feathers']],
  ['Luce', 'Bestia', 'shy', [30], ['Lumicorn', 'Radicorn'], ['Puro', 'Nobile'],
    ['Un puledro con un corno di luce.', 'Un unicorno radiante: dove passa fioriscono gigli.'],
    ['cute white foal with a small glowing horn', 'majestic radiant unicorn with golden glowing horn and flowing mane']],
];

// ---------- 2 nuovi leggendari (con Lumora fanno 3) ----------
const LEGENDS = [
  ['solvarion', 'Solvarion', 'Luce', 'Drago', 'Custode del Sole',
    'Il drago che accese il primo Faro. Dorme nel cuore del Monte Ardente.', 'majestic golden sun dragon with radiant halo and feathered wings'],
  ['umbrathys', 'Umbrathys', 'Ombra', 'Drago', 'Custode della Notte',
    'Signore delle maree notturne. Si dice che la Quiete sia nata dal suo sonno.', 'majestic dark violet night dragon with starry wings and moon crown'],
];

// ---------- costruzione delle specie ----------
// tipo (categoria) delle creature già esistenti
Object.assign(SPECIES.scintillo, { cls: 'Bestia' }); Object.assign(SPECIES.fulgore, { cls: 'Bestia' }); Object.assign(SPECIES.tempestra, { cls: 'Bestia' });
Object.assign(SPECIES.muschio, { cls: 'Pianta' }); Object.assign(SPECIES.silvano, { cls: 'Bestia' });
Object.assign(SPECIES.tizzo, { cls: 'Volatile' }); Object.assign(SPECIES.fornacio, { cls: 'Bestia' });
Object.assign(SPECIES.gocciola, { cls: 'Folletto' }); Object.assign(SPECIES.marea, { cls: 'Acquatico' });
Object.assign(SPECIES.svolazzo, { cls: 'Volatile' }); Object.assign(SPECIES.ventaglio, { cls: 'Volatile' });
Object.assign(SPECIES.ciottolo, { cls: 'Golem' }); Object.assign(SPECIES.monolito, { cls: 'Golem' });
Object.assign(SPECIES.ombrino, { cls: 'Spirito' }); Object.assign(SPECIES.penombra, { cls: 'Spirito' });
Object.assign(SPECIES.zampetto, { cls: 'Bestia' }); Object.assign(SPECIES.zampone, { cls: 'Bestia' });
Object.assign(SPECIES.lumaris, { cls: 'Drago', legend: true });

const ROSTER_LINES = []; // chiavi della prima forma di ogni linea, in ordine
(function buildRoster() {
  const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  ROSTER_LINES.push('scintillo', 'muschio', 'tizzo', 'gocciola', 'svolazzo', 'ciottolo', 'ombrino', 'zampetto', 'lumaris');
  for (const [t, cls, behave, evos, names, pers, desc, vis] of LINES) {
    const keys = names.map(n => n.toLowerCase());
    const n3 = names.length === 3, P = POOL[t], extra = CLASS_EXTRA[cls];
    const ev1 = evos[0], ev2 = evos[1] || 99;
    // set di mosse comune a tutta la linea (per livello)
    const learn = [[1, P[0]], [1, cls === 'Golem' ? 'capocciata' : 'graffio'], [5, P[1]], [8, extra], [11, 'sgranocchio'], [14, P[2]],
      [Math.max(18, ev1 + 4), P[3]], [n3 ? Math.max(32, ev2 + 2) : Math.max(30, ev1 + 14), P[4]]];
    const uniq = []; for (const e of learn) if (!uniq.some(u => u[1] === e[1])) uniq.push(e);
    names.forEach((nm, i) => {
      const k = keys[i], stage = i + 1, h = hash(k);
      const mult = stage === 1 ? 1 : stage === 2 ? (n3 ? 1.32 : 1.45) : 1.75;
      const b = CLASS_BASE[cls].map((v, j) => Math.round(v * mult * (0.9 + ((h >> (j * 4)) & 15) / 75)));
      // a ogni evoluzione: chi ha già le mosse le tiene, chi nasce ex novo prende quelle fino al proprio livello
      SPECIES[k] = {
        n: nm, t, cls, stage, h: stage === 1 ? 30 + (h % 7) : stage === 2 ? (n3 ? 48 : 54) + (h % 6) : 62 + (h % 5),
        b, rate: stage === 1 ? 150 + (h % 60) : stage === 2 ? 55 + (h % 20) : 20 + (h % 10), xp: stage === 1 ? 60 + (h % 12) : stage === 2 ? 140 + (h % 15) : 220 + (h % 20),
        evo: i === 0 ? [ev1, keys[1]] : i === 1 && n3 ? [ev2, keys[2]] : undefined,
        behave: stage === 1 ? behave : behave === 'shy' ? 'roam' : behave,
        learn: uniq, pers: pers[i], enter: ENTER[stage === 1 ? behave : 'bold'], talk: TALK[behave], desc: desc[i], vis: vis[i], line: keys[0],
      };
      if (i === 0) ROSTER_LINES.push(k);
    });
  }
  for (const [k, nm, t, cls, pers, desc, vis] of LEGENDS) {
    SPECIES[k] = { n: nm, t, cls, stage: 1, h: 64, b: [120, 90, 85, 80], rate: 3, xp: 300, behave: 'lazy', legend: true, line: k,
      learn: [[1, POOL[t][2]], [1, POOL[t][3]], [1, POOL[t][4]], [1, 'indurisci']], pers, enter: `L'aria trema: ${nm} apre gli occhi.`, talk: TALK.lazy, desc, vis };
    ROSTER_LINES.push(k);
  }
  // linee esistenti: riferimento alla prima forma
  const OLD = { scintillo: 'scintillo', fulgore: 'scintillo', tempestra: 'scintillo', muschio: 'muschio', silvano: 'muschio', tizzo: 'tizzo', fornacio: 'tizzo',
    gocciola: 'gocciola', marea: 'gocciola', svolazzo: 'svolazzo', ventaglio: 'svolazzo', ciottolo: 'ciottolo', monolito: 'ciottolo',
    ombrino: 'ombrino', penombra: 'ombrino', zampetto: 'zampetto', zampone: 'zampetto', lumaris: 'lumaris' };
  for (const [k, l] of Object.entries(OLD)) SPECIES[k].line = l;
  // Archivio: ordinato per elemento, poi per linea
  const ELEM = ['Tuono', 'Fiamma', 'Onda', 'Foglia', 'Vento', 'Roccia', 'Ombra', 'Normale', 'Ghiaccio', 'Veleno', 'Luce'];
  const lineOf = {}; for (const [k, D] of Object.entries(SPECIES)) (lineOf[D.line] = lineOf[D.line] || []).push(k);
  const ordered = [];
  for (const e of ELEM) for (const L of ROSTER_LINES) if (SPECIES[L].t === e && !SPECIES[L].legend) ordered.push(...lineOf[L].sort((a, b) => SPECIES[a].stage - SPECIES[b].stage));
  for (const L of ROSTER_LINES) if (SPECIES[L].legend) ordered.push(L);
  DEX_ORDER.length = 0; DEX_ORDER.push(...ordered);
})();

// nuove creature nelle zone del Capitolo 1 (compaiono appena esiste la loro illustrazione)
const EXTRA_WILD = {
  dune: [['finnip', 3, 5, 8], ['shellby', 3, 5, 12], ['quackle', 3, 5, 14], ['duneskink', 4, 5, 10], ['starfin', 4, 5, 6, 'n']],
  bosco: [['leafkit', 6, 8, 9], ['acornib', 6, 8, 9], ['snuffle', 6, 8, 10], ['petalyn', 6, 8, 8], ['fungloom', 6, 8, 8], ['glowbug', 6, 8, 8, 'n'], ['nightmoth', 7, 9, 8, 'n'], ['wispette', 7, 9, 6, 'n']],
};

// ---------- mosse di fine gioco per le linee originali (prima si fermavano verso il Lv 19) ----------
for (const [k, lv, mv] of [['zampone', 24, 'iperzampata'], ['penombra', 32, 'abisso'], ['fornacio', 32, 'supernova'], ['monolito', 32, 'terremoto'],
  ['ventaglio', 32, 'ciclone'], ['marea', 32, 'maremoto'], ['silvano', 32, 'tempestafoglie'], ['tempestra', 36, 'saetta']]) {
  const L = SPECIES[k] && SPECIES[k].learn; if (L && MOVES[mv] && !L.some(e => e[1] === mv)) { L.push([lv, mv]); L.sort((a, b) => a[0] - b[0]); }
}
