const CACHE_NAME = 'alphabet-cards-v1';
const ASSETS_TO_CACHE = [
    'index.html',
    'styles.css',
    'app.js',
    'manifest.json',
    'assets/icons/icon-512x512.png',
    // We will cache images dynamically as they are loaded
];

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
ALPHABET.forEach(letter => {
    ASSETS_TO_CACHE.push(`assets/alphabet/${letter}.png`);
});

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(ASSETS_TO_CACHE))
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => response || fetch(event.request))
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)));
        })
    );
});
