# Wildbound — Legami Selvaggi

Un RPG originale di creature da collezionare, ispirato ai classici portatili anni '90
ma pensato come se uscisse oggi: si gioca su iPhone (e su qualsiasi browser), funziona
offline e si installa sulla schermata Home come un'app.

Tutti i contenuti (creature, mappe, personaggi, grafica e musica) sono originali e
generati dal codice: non ci sono immagini o audio esterni.

## Cosa c'è nel gioco

- **12 creature** con 8 tipi (Normale, Fiamma, Onda, Foglia, Tuono, Roccia, Vento, Ombra) ed evoluzioni
- **Compagno che ti segue**: la prima creatura della squadra cammina dietro di te; parlaci per vedere quanto ti vuole bene
- **Lotte a turni** con efficacia dei tipi, colpi critici, mosse di stato, cattura con le Sfere Legame
- **Esp. Condiviso**: tutta la squadra cresce (stile moderno)
- **Ciclo giorno/notte reale**: di notte nel Bosco Sussurro compaiono creature diverse e lucciole
- 5 zone: Borgo Alba, Sentiero 1, Bosco Sussurro, Porto Corallo, Tempio della Pietra
- Allenatori, rivale, Guardiana del Tempio, negozio, Centro Cura, Deposito, Archivio
- Salvataggio automatico, musica chiptune sintetizzata, controlli touch e tastiera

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
- `js/data.js` — creature, mosse, oggetti, mappe e personaggi (facile da modificare)
- `js/game.js` — motore: grafica, mondo, lotte, menu, audio, salvataggi
- `sw.js`, `manifest.webmanifest`, `icons/` — app installabile e offline
- `tools/make_icons.py` — rigenera le icone

## Idee per continuare

Nuove zone (le Isole Vela!), altre creature in `js/data.js`, stati alterati (sonno, paralisi),
scambi tra giocatori, versione nativa con Capacitor per l'App Store.
