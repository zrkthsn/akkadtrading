const CACHE_NAME = 'mantash-v5'; // Bumped to force cache clear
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

// Fetch Event: Network-First for everything to ensure updates are seen immediately
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    // 1. NEVER cache API calls or external services
    if (url.hostname.includes('supabase.co') || url.hostname.includes('vercel-analytics.com')) {
        return; // Let matching requests go to network as usual
    }

    // 2. Only handle requests from our own origin
    if (url.origin !== self.location.origin) {
        return;
    }

    // 3. Network-First for ALL requests (pages + static assets like JS/CSS)
    // Always try the network first so deployments are picked up immediately.
    // Cache is only used as an offline fallback.
    event.respondWith(
        fetch(event.request)
            .then((response) => {
                // Cache the fresh response for offline fallback
                return caches.open(CACHE_NAME).then((cache) => {
                    cache.put(event.request, response.clone());
                    return response;
                });
            })
            .catch(() => caches.match(event.request))
    );
});
