// Un Service Worker simple, con prioridad en la caché (offline-first)
const CACHE_NAME = 'plant-app-cache-v5'; // Bump cache version to force update
// Lista de recursos esenciales del "App Shell" para cachear durante la instalación.
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  '/favicon.png'
];

// Evento de instalación: cachea el App Shell.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker: Cacheando el App Shell');
        return cache.addAll(ASSETS_TO_CACHE);
      })
      .then(() => {
        // Forza al Service Worker en espera a convertirse en el activo.
        return self.skipWaiting();
      })
  );
});

// Evento de activación: limpia cachés antiguas.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Eliminando caché antigua:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
        // Indica al Service Worker activo que tome el control de la página inmediatamente.
        return self.clients.claim();
    })
  );
});

// Evento de fetch: sirve desde la caché o busca en la red.
self.addEventListener('fetch', (event) => {
  // Solo manejamos peticiones GET.
  if (event.request.method !== 'GET') {
    return;
  }

  // Estrategia "Network First" para peticiones de navegación (HTML).
  // Esto asegura que el usuario siempre reciba el HTML más reciente si hay conexión.
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .catch(() => caches.match('/index.html')) // Fallback a la caché si la red falla.
    );
    return;
  }

  // Estrategia "Cache First" para todos los demás recursos (CSS, JS, imágenes).
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Si encontramos una coincidencia en la caché, la devolvemos.
        if (response) {
          return response;
        }

        // Si no hay coincidencia, la buscamos en la red.
        return fetch(event.request)
          .then((networkResponse) => {
            // Clonamos la respuesta porque es un stream y solo se puede consumir una vez.
            const responseToCache = networkResponse.clone();
            
            // Abrimos la caché y guardamos la nueva respuesta para futuras peticiones.
            caches.open(CACHE_NAME)
              .then((cache) => {
                // No cacheamos las llamadas a la API de Gemini para obtener siempre datos frescos.
                if (!event.request.url.includes('generativelanguage')) {
                    cache.put(event.request, responseToCache);
                }
              });

            return networkResponse;
          })
          .catch(() => {
            // Si la red falla y no hay nada en caché, la petición fallará.
            // Aquí se podría agregar un fallback para imágenes si fuera necesario.
          });
      })
  );
});