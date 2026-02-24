const CACHE_NAME = 'mantash-v2'; // Incremented version to bust previous cache
const ASSETS = [
    '/',
    '/index.html',
    '/manifest.json',
    '/logo.jpg',
    '/icon-192.png',
    '/icon-512.png'
];

// Install Event: Cache essential assets
self.addEventListener('install', (event) => {
    self.skipWaiting(); // Force active immediately
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
    );
});

// Activate Event: Cleanup old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

// Fetch Event: Network-First for HTML/Navigation, Cache-First for assets
self.addEventListener('fetch', (event) => {
    const isNavigation = event.request.mode === 'navigate';
    const isHtml = event.request.url.endsWith('.html') || event.request.url === self.location.origin + '/';

    if (isNavigation || isHtml) {
        // Network-First strategy for main pages to ensure updates are seen
        event.respondWith(
            fetch(event.request)
                .then((response) => {
                    return caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, response.clone());
                        return response;
                    });
                })
                .catch(() => caches.match(event.request))
        );
    } else {
        // Cache-First for static assets
        event.respondWith(
            caches.match(event.request).then((response) => {
                return response || fetch(event.request).then((networkResponse) => {
                    return caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, networkResponse.clone());
                        return networkResponse;
                    });
                });
            })
        );
    }
});
