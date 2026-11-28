// Service worker: o jogo abre e funciona sem internet.
// Service worker: the game opens and works without internet.
//
// Estratégia: rede primeiro (sempre a versão mais nova quando online), com o cache como reserva
// quando a rede falha ou demora mais que NETWORK_TIMEOUT. Não precisa de etapa de build.
// Strategy: network first (always the newest version when online), with the cache as the fallback
// when the network fails or takes longer than NETWORK_TIMEOUT. No build step needed.
//
// Suba VERSION a cada deploy: é o que faz o app instalado (que no iOS volta do segundo plano sem
// recarregar) perceber a versão nova e recarregar sozinho (ver registerServiceWorker em app.js).
// Bump VERSION on every deploy: it is what lets the installed app (which on iOS resumes from the
// background without reloading) notice the new version and reload itself (see registerServiceWorker
// in app.js).
const VERSION = 'v1';
const CACHE = `palavras-${VERSION}`;
const NETWORK_TIMEOUT = 3000;

const SHELL = [
  './',
  'index.html',
  'style.css',
  'app.js',
  'words.js',
  'manifest.webmanifest',
  'favicon.ico',
  'favicon.svg',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-192.png',
  'icons/maskable-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(SHELL.map((p) => new Request(p, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('palavras-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  // 'no-cache' revalida com o servidor (304 barato) em vez de usar o cache HTTP do GitHub Pages (10 min)
  // 'no-cache' revalidates with the server (cheap 304) instead of using GitHub Pages' HTTP cache (10 min)
  const network = fetch(req, { cache: 'no-cache' }).then(async (res) => {
    if (res.ok) {
      const cache = await caches.open(CACHE);
      await cache.put(req, res.clone());
    }
    return res;
  });
  event.waitUntil(network.catch(() => {})); // termina de atualizar o cache mesmo se o cache respondeu antes
                                            // finishes updating the cache even when the cache answered first

  const cached = () => caches.match(req, { ignoreSearch: req.mode === 'navigate' })
    .then((hit) => hit || (req.mode === 'navigate' ? caches.match('./') : undefined));

  const timeout = new Promise((resolve) => setTimeout(resolve, NETWORK_TIMEOUT));
  event.respondWith(
    Promise.race([network, timeout.then(() => cached().then((hit) => hit || network))])
      .catch(() => cached().then((hit) => hit || Response.error())),
  );
});
