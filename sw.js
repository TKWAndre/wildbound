// Service worker: il gioco funziona anche offline dopo il primo avvio.
// Strategia "rete prima, poi cache": gli aggiornamenti arrivano subito.
const CACHE = 'wildbound-v33';
const ASSETS = ['./', 'index.html', 'style.css', 'js/data.js', 'js/roster.js', 'js/artlist.js', 'js/art.js', 'js/core.js', 'js/ui.js', 'js/hero.js', 'js/people.js', 'js/world.js', 'js/world2.js', 'js/tiles3.js', 'js/maps2.js', 'js/battle.js', 'js/story.js', 'js/story2.js', 'js/quests.js', 'js/isola.js', 'js/title3.js', 'manifest.webmanifest', 'assets/mons/acornib.png', 'assets/mons/astrafin.png', 'assets/mons/ciottolo.png', 'assets/mons/ciottolo_attack.png', 'assets/mons/conchord.png', 'assets/mons/duneskink.png', 'assets/mons/eclipsera.png', 'assets/mons/finnip.png', 'assets/mons/fornacio.png', 'assets/mons/fornacio_attack.png', 'assets/mons/fulgore.png', 'assets/mons/fulgore_attack.png', 'assets/mons/fulgore_back.png', 'assets/mons/fungloom.png', 'assets/mons/glimmerwing.png', 'assets/mons/glowbug.png', 'assets/mons/gocciola.png', 'assets/mons/gocciola_attack.png', 'assets/mons/leafkit.png', 'assets/mons/lumaris.png', 'assets/mons/lumaris_attack.png', 'assets/mons/mallardo.png', 'assets/mons/marea.png', 'assets/mons/marea_attack.png', 'assets/mons/monolito.png', 'assets/mons/monolito_attack.png', 'assets/mons/muschio.png', 'assets/mons/muschio_attack.png', 'assets/mons/muschio_back.png', 'assets/mons/nightmoth.png', 'assets/mons/novastar.png', 'assets/mons/oakenguard.png', 'assets/mons/oakernut.png', 'assets/mons/ombrino.png', 'assets/mons/ombrino_attack.png', 'assets/mons/penombra.png', 'assets/mons/penombra_attack.png', 'assets/mons/petalyn.png', 'assets/mons/quackle.png', 'assets/mons/scintillo.png', 'assets/mons/scintillo_attack.png', 'assets/mons/scintillo_back.png', 'assets/mons/shellby.png', 'assets/mons/silvano.png', 'assets/mons/silvano_attack.png', 'assets/mons/silvanox.png', 'assets/mons/snuffle.png', 'assets/mons/solaphyre.png', 'assets/mons/starfin.png', 'assets/mons/svolazzo.png', 'assets/mons/svolazzo_attack.png', 'assets/mons/tempestra.png', 'assets/mons/tempestra_attack.png', 'assets/mons/tizzo.png', 'assets/mons/tizzo_attack.png', 'assets/mons/tizzo_back.png', 'assets/mons/truffhog.png', 'assets/mons/umbramoth.png', 'assets/mons/ventaglio.png', 'assets/mons/ventaglio_attack.png', 'assets/mons/verdivix.png', 'assets/mons/wispette.png', 'assets/mons/zampetto.png', 'assets/mons/zampetto_attack.png', 'assets/mons/zampone.png', 'assets/mons/zampone_attack.png', 'assets/hero/boy_back.png', 'assets/hero/boy_front.png', 'assets/hero/boy_side.png', 'assets/hero/boy_win.png', 'assets/hero/girl_back.png', 'assets/hero/girl_front.png', 'assets/hero/girl_side.png', 'assets/hero/girl_win.png', 'assets/npc/coralla_face.png', 'assets/npc/coralla_full.png', 'assets/npc/ettore_face.png', 'assets/npc/old_f_full.png', 'assets/npc/silente_full.png', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
