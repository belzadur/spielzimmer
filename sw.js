// Offline-Betrieb: Dateien beim ersten Besuch speichern, danach vom Gerät laden
// und im Hintergrund auf neue Versionen prüfen.
const CACHE = 'spielzimmer-v12';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'schrift/schrift.css', 'schrift/atkinson-400-latin.woff2', 'schrift/atkinson-400-latin-ext.woff2', 'schrift/atkinson-700-latin.woff2', 'schrift/atkinson-700-latin-ext.woff2'].concat(["stimme/thorsten/bisbald.mp3", "stimme/thorsten/acht.mp3", "stimme/thorsten/achtzehn.mp3", "stimme/thorsten/amsel.mp3", "stimme/thorsten/ananas.mp3", "stimme/thorsten/apfel.mp3", "stimme/thorsten/auto.mp3", "stimme/thorsten/banane.mp3", "stimme/thorsten/birne.mp3", "stimme/thorsten/blaumeise.mp3", "stimme/thorsten/brille.mp3", "stimme/thorsten/buch.mp3", "stimme/thorsten/drei.mp3", "stimme/thorsten/dreizehn.mp3", "stimme/thorsten/eins.mp3", "stimme/thorsten/elf.mp3", "stimme/thorsten/ente.mp3", "stimme/thorsten/erdbeere.mp3", "stimme/thorsten/eule.mp3", "stimme/thorsten/flamingo.mp3", "stimme/thorsten/fuenf.mp3", "stimme/thorsten/fuenfzehn.mp3", "stimme/thorsten/gluehbirne.mp3", "stimme/thorsten/haus.mp3", "stimme/thorsten/huhn.mp3", "stimme/thorsten/hut.mp3", "stimme/thorsten/karotte.mp3", "stimme/thorsten/kirschen.mp3", "stimme/thorsten/lob1.mp3", "stimme/thorsten/lob2.mp3", "stimme/thorsten/lob3.mp3", "stimme/thorsten/lob4.mp3", "stimme/thorsten/neun.mp3", "stimme/thorsten/neunzehn.mp3", "stimme/thorsten/orange.mp3", "stimme/thorsten/papagei.mp3", "stimme/thorsten/pflaume.mp3", "stimme/thorsten/pinguin.mp3", "stimme/thorsten/regenschirm.mp3", "stimme/thorsten/rotkehlchen.mp3", "stimme/thorsten/schluessel.mp3", "stimme/thorsten/schuh.mp3", "stimme/thorsten/sechs.mp3", "stimme/thorsten/sechzehn.mp3", "stimme/thorsten/sieben.mp3", "stimme/thorsten/siebzehn.mp3", "stimme/thorsten/storch.mp3", "stimme/thorsten/tasse.mp3", "stimme/thorsten/taube.mp3", "stimme/thorsten/telefon.mp3", "stimme/thorsten/uhr.mp3", "stimme/thorsten/vier.mp3", "stimme/thorsten/vierzehn.mp3", "stimme/thorsten/wassermelone.mp3", "stimme/thorsten/weintraube.mp3", "stimme/thorsten/wellensittich.mp3", "stimme/thorsten/zehn.mp3", "stimme/thorsten/zitrone.mp3", "stimme/thorsten/zwanzig.mp3", "stimme/thorsten/zwei.mp3", "stimme/thorsten/zwoelf.mp3"]);
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Die Testversion unter /test/ nie zwischenspeichern, sonst überschreibt sie die Hauptversion
  const u = new URL(e.request.url);
  if (u.pathname.includes('/test/')) return;
  // Fremde Adressen (z. B. der Besucherzähler) nicht anfassen und nicht speichern
  if (u.origin !== self.location.origin) return;
  // Seite selbst: immer zuerst die neueste Version holen, nur offline die gespeicherte
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(r => { caches.open(CACHE).then(c => c.put('index.html', r.clone())); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request);
    const net = fetch(e.request).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
