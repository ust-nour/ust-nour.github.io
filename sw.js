/* The app shell, kept on the device so the platform opens without a network
 * round trip and survives a weak connection. Only same-origin GETs are cached;
 * anything else (Google sign-in, Realtime Database, Drive) goes straight to the
 * network, because a cached answer there would be a lie about live data. */
const SHELL = 'ust-shell-v1';
const SHELL_FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL).then((cache) => cache.addAll(SHELL_FILES)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== SHELL).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigations: network first, so a deploy is picked up immediately, with the
  // cached shell as the fallback when the phone is offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(SHELL).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html').then((hit) => hit ?? Response.error())),
    );
    return;
  }

  // The catalogue is published as a file and changes when an admin saves, so it
  // is never cached here: a cached copy would pin an old catalogue on the device
  // while the database had moved on. The app keeps its own copy in local storage
  // and checks the database's revision marker before trusting it.
  if (url.pathname.endsWith('/catalog.json') || url.pathname.includes('/catalog/')) {
    event.respondWith(fetch(request).catch(() => Response.error()));
    return;
  }

  // Hashed assets never change, so the cache answers first and the network
  // fills the cache for next time.
  event.respondWith(
    caches.match(request).then((hit) => {
      if (hit) return hit;
      return fetch(request).then((response) => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(SHELL).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    }),
  );
});
