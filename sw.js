// Service worker: o jogo abre e funciona sem internet.
// Service worker: the game opens and works without internet.
//
// Estratégia: rede primeiro (sempre a versão mais nova quando online), com o cache como reserva
// quando a rede falha ou demora mais que NETWORK_TIMEOUT. Não precisa de etapa de build.
// Strategy: network first (always the newest version when online), with the cache as the fallback
// when the network fails or takes longer than NETWORK_TIMEOUT. No build step needed.
//
// Versão nova sem etapa de build: a página manda 'check' (ao abrir e ao voltar do segundo plano) e
// o worker compara os arquivos de CORE na rede com a cópia do cache. Mudou algum = versão nova.
// Ninguém precisa subir número de versão a cada deploy. CACHE só muda se o formato do cache mudar.
// New version without a build step: the page sends 'check' (on open and on return to the
// foreground) and the worker compares the CORE files on the network with the cached copy. Any
// change = new version. Nobody bumps a version number on deploy. CACHE only changes with its format.
const CACHE = 'palavras-v1';
const NETWORK_TIMEOUT = 3000;
const CORE = ['./', 'style.css', 'app.js', 'words.js'];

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

// ---------- versão / version ----------
// A versão é um hash dos arquivos de CORE. 'check' baixa CORE da rede, guarda no cache e responde o
// hash da rede; 'version' responde o hash do que está no cache (usado quando está offline).
// The version is a hash of the CORE files. 'check' downloads CORE from the network, stores it in the
// cache and answers the network hash; 'version' answers the hash of what is cached (used offline).
async function hashOf(responses) {
  const parts = await Promise.all(responses.map((r) => r.arrayBuffer()));
  const all = new Uint8Array(parts.reduce((n, p) => n + p.byteLength, 0));
  let at = 0;
  for (const p of parts) { all.set(new Uint8Array(p), at); at += p.byteLength; }
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', all));
  return [...digest.slice(0, 6)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

let checking = null; // uma verificação por vez / one check at a time

async function checkNetwork() {
  const cache = await caches.open(CACHE);
  const fresh = await Promise.all(CORE.map(async (p) => {
    const res = await fetch(new Request(p, { cache: 'no-cache' }));
    if (!res.ok) throw new Error(`${p} ${res.status}`);
    return res;
  }));
  await Promise.all(fresh.map((res, i) => cache.put(CORE[i], res.clone())));
  return hashOf(fresh);
}

async function cachedVersion() {
  const cache = await caches.open(CACHE);
  const hits = await Promise.all(CORE.map((p) => cache.match(p)));
  return hits.every(Boolean) ? hashOf(hits) : null;
}

self.addEventListener('message', (event) => {
  const port = event.ports[0];
  if (!port) return;
  const type = event.data && event.data.type;
  let job;
  if (type === 'check') job = checking || (checking = checkNetwork().finally(() => { checking = null; }));
  else if (type === 'version') job = cachedVersion();
  else return;
  event.waitUntil(job.then((version) => port.postMessage({ version }), () => port.postMessage({ error: true })));
});
