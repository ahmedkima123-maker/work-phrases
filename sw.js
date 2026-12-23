'use strict';
/* Work phrases: shell precache + on-demand audio cache. */
var VERSION = 'v1';
var SHELL_CACHE = 'wrk-shell-' + VERSION;
var AUDIO_CACHE = 'wrk-audio-v1';

var SHELL = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './data.js',
  './manifest.webmanifest',
  './fonts/plex-arabic-400.woff2',
  './fonts/plex-arabic-600.woff2',
  './fonts/plex-latin-400.woff2',
  './fonts/plex-latin-600.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './icons/favicon-32.png',
  './icons/apple-touch-icon-180.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) {
      return cache.addAll(SHELL.map(function (path) { return new Request(path, { cache: 'reload' }); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        if (name !== SHELL_CACHE && name !== AUDIO_CACHE) return caches.delete(name);
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (event) {
  if (event.data === 'skip-waiting') self.skipWaiting();
});

function isAudio(url) {
  return url.pathname.indexOf('/audio/') !== -1 && url.pathname.slice(-4) === '.mp3';
}

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;

  var url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (isAudio(url)) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(function (cache) {
        return cache.match(request).then(function (hit) {
          if (hit) return hit;
          return fetch(request).then(function (response) {
            if (response && response.ok) cache.put(request, response.clone());
            return response;
          }).catch(function () {
            return new Response('', { status: 504, statusText: 'audio-not-cached' });
          });
        });
      })
    );
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      caches.open(SHELL_CACHE).then(function (cache) {
        return cache.match('./index.html').then(function (hit) {
          var network = fetch(request).then(function (response) {
            if (response && response.ok) cache.put('./index.html', response.clone());
            return response;
          }).catch(function () { return hit; });
          return hit || network;
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.open(SHELL_CACHE).then(function (cache) {
      return cache.match(request).then(function (hit) {
        if (hit) return hit;
        return fetch(request).then(function (response) {
          if (response && response.ok) cache.put(request, response.clone());
          return response;
        }).catch(function () {
          return new Response('', { status: 504, statusText: 'offline' });
        });
      });
    })
  );
});
