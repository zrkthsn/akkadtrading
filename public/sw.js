const CACHE_NAME = 'mantash-v3'; // Incremented to bust v2 cache
const ASSETS = [
    '/',
    '/index.html',
    '/manifest.json',
    '/logo.jpg',
    '/icon-192.png',
    '/icon-512.png',
    '/favicon.png'
];

// Install Event: Cache essential assets
self.addEventListener('install', (event) => {
    self.skipWaiting(); // Force active immediately
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
    );
});

// Activate Event: Cleanup old caches and take control
self.addEventListener('activate', (event) => {
    event.waitUntil(
        Promise.all([
            caches.keys().then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        if (cacheName !== CACHE_NAME) {
                            return caches.delete(cacheName);
                        }
                    })
                );
            }),
            self.clients.claim() // Take control of all clients immediately
        ])
    );
});

// Fetch Event: Optimized strategies
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    // 1. NEVER cache API calls or external services
    if (url.hostname.includes('supabase.co') || url.hostname.includes('vercel-analytics.com')) {
        return; // Let matching requests go to network as usual
    }

    const isNavigation = event.request.mode === 'navigate';
    const isHtml = url.pathname.endsWith('.html') || url.pathname === '/';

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
        // Cache-First for static assets (but only if they are on our origin)
        if (url.origin === self.location.origin) {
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
    }
});
