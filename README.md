# Wildbound — Legami Selvaggi

Un RPG originale di creature da collezionare, ispirato ai classici portatili anni '90
ma pensato come se uscisse oggi: si gioca su iPhone (e su qualsiasi browser), funziona
offline e si installa sulla schermata Home come un'app.

Tutti i contenuti (creature, mappe, personaggi, grafica e musica) sono originali e
creati per questo gioco: la musica e gli scenari nascono dal codice, le illustrazioni sono nella cartella `assets/`.

## Cosa c'è nel gioco

- **La storia**: una tempesta, un uovo caduto con un fulmine e un Kibolt che sceglie te. Da tre lune i Fari della costa tacciono e sale la Quiete, una nebbia grigia che spegne il Canto delle creature. Riaccendi i **4 Fari** (Levante, Ponente, Gelo, Mezzogiorno), scopri chi li ha spenti e scendi nel **Faro Zero** per il finale. Dopo i titoli di coda ci sono i leggendari da sfidare e un nuovo Rito.
- **227 creature** in 100 linee evolutive, 11 elementi (Normale, Fiamma, Onda, Foglia, Tuono, Roccia, Vento, Ombra, Ghiaccio, Veleno, Luce) e 3 leggendari. Circa 180 hanno già la loro illustrazione e solo quelle compaiono in natura; le altre sono "in arrivo" nell'Archivio
- **21 mappe**: Approdo Salino, Dune, Bosco Sussurro, Borgo Mulino, Porto di Ponente, Palude delle Lanterne, Passo Brinato, Villaggio Brinavetro, Grotta del Canto, Gola del Sole, i Fari e il Faro Zero
- **Missioni principali e secondarie** (la vela di Remo, la chiave del Faro, la Lente di Brina, la carovana perduta, le lettere del nonno, il torneo del molo…) e un **Taccuino** con indizi per la deduzione finale
- **Lotte a turni con tempismo**: premi A quando il cerchio tocca l'anello per un colpo più forte, para quando attacca il nemico (si può disattivare nelle Opzioni). Stati alterati (sonno, veleno), colpi critici, cattura con le Sfere Legame, creature grigie da liberare dalla Quiete
- **Il Canto**: i colpi a tempo lasciano note sul rigo (le note restano tra una lotta e l'altra). Con tre note la squadra canta: Duetto, Assolo o Armonia. Le creature grigie rubano una nota se non pari il colpo
- **Compagno che ti segue**, Esp. Condiviso, ciclo giorno/notte reale, enigmi (valvole, ghiaccio, buio)
- **Porta il salvataggio** (Opzioni del titolo): un codice da copiare su un altro dispositivo o da tenere come copia di sicurezza; nessun server
- Personaggio personalizzabile, salvataggio automatico, musica chiptune sintetizzata, controlli touch e tastiera

## Controlli

| Azione | iPhone | Tastiera |
|---|---|---|
| Muoversi | croce direzionale | frecce / WASD |
| Conferma / parla | A (o tocca il menu sullo schermo) | Z / Spazio |
| Indietro / corri (tieni premuto) | B | X / Esc |
| Menu | MENU | Invio / M |

## Pubblicarlo su GitHub Pages (gratis)

1. Crea un nuovo repository su GitHub (ad esempio `wildbound`), pubblico.
2. Carica tutti i file di questa cartella (dal sito: *Add file → Upload files*, oppure con git):

   ```bash
   git init
   git add .
   git commit -m "Wildbound"
   git branch -M main
   git remote add origin https://github.com/TUO-UTENTE/wildbound.git
   git push -u origin main
   ```

3. Su GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**,
   scegli `main` e la cartella `/ (root)`, poi **Save**.
4. Dopo un minuto il gioco è online su `https://TUO-UTENTE.github.io/wildbound/`.

## Installarlo su iPhone

1. Apri l'indirizzo con **Safari**.
2. Tocca **Condividi → Aggiungi alla schermata Home**.
3. Avvialo dall'icona: si apre a schermo intero, senza barre del browser, e funziona anche offline.

Nota: con l'interruttore silenzioso attivo iOS può silenziare l'audio.

## Provarlo sul computer

```bash
python3 -m http.server 8000
```

Poi apri `http://localhost:8000`. Per vedere la notte di giorno: `http://localhost:8000/?ora=night`
(anche `?ora=dusk` o `?ora=day`).

## Struttura

- `index.html`, `style.css` — pagina e controlli touch
- `js/data.js`, `js/roster.js` — creature, mosse, oggetti, tabella dei tipi
- `js/data.js`, `js/maps2.js` — mappe, personaggi, allenatori, creature selvatiche
- `js/story.js`, `js/story2.js`, `js/quests.js` — storia, eventi e missioni
- `js/core.js`, `js/world.js`, `js/battle.js`, `js/ui.js`, `js/art.js` — motore: grafica, mondo, lotte, menu, audio, salvataggi
- `assets/` — illustrazioni di creature, eroe e personaggi (`tools/flux_lotto*.tsv` sono le descrizioni usate per crearle)
- `sw.js`, `manifest.webmanifest`, `icons/` — app installabile e offline
- `tools/make_icons.py` — rigenera le icone

## Collaudo automatico

Un bot gioca tutta la storia dall'inizio al finale in formato iPhone orizzontale, usando gli stessi
tasti del giocatore, e segnala errori, blocchi e passi che non sbloccano la storia
(la squadra ha statistiche potenziate: si collauda la storia, non la difficoltà).

```bash
python3 -m http.server 8123            # in un terminale
node tools/playtest.js                 # in un altro (serve Playwright)
node tools/validate.js                 # controllo veloce di mappe e collegamenti
```

## Idee per continuare

Illustrazioni per le creature che non le hanno ancora (e per i leggendari, che ora usano una variante
ricolorata provvisoria), nuove zone dopo il finale, scambi tra giocatori, versione nativa con
Capacitor per l'App Store.

## Pubblicare

`bash tools/build-site.sh` prepara `dist/` con il codice offuscato e un controllo finale (niente sorgenti, segreti o nomi interni). È il comando di build di Cloudflare Pages, con `dist` come cartella di uscita.

Per collaudare la versione offuscata: `bash tools/build-site.sh --prova`, poi servire `dist-prova/` e lanciare `node tools/playtest.js URL --mappa=nomi-prova.json`.
