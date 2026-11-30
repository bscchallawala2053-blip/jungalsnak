// ============ SERVICE WORKER ============
// Jungle Snake Game - Service Worker for Offline Support

const CACHE_NAME = 'jungle-snake-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/launchericon-192x192.png',
  '/launchericon-512x512.png'
];

// ============ INSTALL EVENT ============
// Pehli baar service worker install hone par cache banega
self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function(cache) {
        console.log('✅ Opened cache:', CACHE_NAME);
        return cache.addAll(urlsToCache);
      })
      .catch(function(error) {
        console.log('❌ Cache failed:', error);
      })
  );
  self.skipWaiting();
});

// ============ ACTIVATE EVENT ============
// Purana cache delete karega jab naya version aaye
self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(cacheNames) {
      return Promise.all(
        cacheNames.map(function(cacheName) {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ Deleted old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// ============ FETCH EVENT ============
// Network pehle try karega, phir cache se serve karega
self.addEventListener('fetch', function(event) {
  event.respondWith(
    fetch(event.request)
      .then(function(response) {
        // Network se response aaya - cache mein save karo
        if (response && response.status === 200 && response.type === 'basic') {
          var responseToCache = response.clone();
          caches.open(CACHE_NAME)
            .then(function(cache) {
              cache.put(event.request, responseToCache);
            });
        }
        return response;
      })
      .catch(function() {
        // Network fail hua - cache se serve karo
        return caches.match(event.request)
          .then(function(response) {
            if (response) {
              return response;
            }
            // Cache mein bhi nahi hai - index.html return karo
            return caches.match('/index.html');
          });
      })
  );
});

// ============ PUSH NOTIFICATION (Optional) ============
self.addEventListener('push', function(event) {
  const options = {
    body: event.data ? event.data.text() : 'New update available!',
    icon: '/launchericon-192x192.png',
    badge: '/launchericon-192x192.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      { action: 'play', title: 'Play Game' },
      { action: 'close', title: 'Close' }
    ]
  };
  event.waitUntil(
    self.registration.showNotification('Jungle Snake', options)
  );
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  if (event.action === 'play') {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

console.log('🐍 Jungle Snake Service Worker Loaded!');
