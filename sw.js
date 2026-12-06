/* sw.js — Service worker para Mi POS Híbrido (Fase 35.6)
 *
 * Complementa el HTML Fase 35.6, que registra './sw.js' y enlaza
 * 'manifest.webmanifest'. Sin este archivo el POS no se instala
 * como app ni funciona offline.
 *
 * Qué hace:
 * - Precachea el HTML Fase 35.6, el manifiesto y los iconos (mismo origen).
 * - Navegación / HTML: network-first con fallback a caché (así una
 *   versión nueva del POS no queda atrapada en caché vieja).
 * - Archivos estáticos del mismo origen: cache-first.
 * - NUNCA cachea Firebase / Firestore / Google APIs ni peticiones
 *   que no sean GET del mismo origen: la sincronización y la
 *   autenticación siempre van a la red.
 * - Al activar una versión nueva, borra las cachés viejas
 *   (pos-hibrido-v1, v2, ...). Los datos del POS NO viven en la
 *   caché del service worker: viven en localStorage / IndexedDB,
 *   así que cambiar de caché no borra ventas ni inventario.
 *
 * Instalación: copia este archivo, manifest.webmanifest, icon-192.png
 * e icon-512.png en la MISMA carpeta que el archivo HTML Fase 35 y
 * sírvelos por http(s) (no file://). Luego recarga el POS.
 * Para actualizar el POS, cambia CACHE_NAME a pos-hibrido-v35-6, etc.
 * y actualiza también ANDROID29_CACHE_NAME en android-logic.js.
 */
const CACHE_NAME = 'pos-hibrido-v35-6';
const HTML_FILE = './POS_HIBRIDO_DESARROLLO_FASE35.html';
const PRECACHE = [
  HTML_FILE,
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './lubita.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

function isFirebaseOrExternal(url) {
  return url.hostname.includes('firebase') ||
    url.hostname.includes('googleapis.com') ||
    url.hostname.includes('gstatic.com') ||
    url.hostname.includes('firestore.googleapis.com');
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Solo mismo origen y nunca Firebase: la nube siempre va a la red.
  if (url.origin !== self.location.origin || isFirebaseOrExternal(url)) return;

  if (req.mode === 'navigate' || req.headers.get('accept')?.includes('text/html')) {
    // Network-first para el HTML, con fallback offline a la copia cacheada.
    event.respondWith(
      fetch(req)
        .then((res) => {
          // Solo cachear respuestas válidas: un 404/500 no debe
          // sustituir la copia buena que ya estaba en caché.
          if (!res || !res.ok) return res;
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(HTML_FILE, copy));
          return res;
        })
        .catch(() => caches.match(HTML_FILE))
    );
    return;
  }

  // Estáticos del mismo origen (manifiesto, iconos): cache-first.
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req).then((res) => {
      if (!res || !res.ok) return res;
      const copy = res.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
      return res;
    }))
  );
});
