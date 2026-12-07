/* THE MIDNIGHT ARCHIVES — SERVICE WORKER */

const CACHE_NAME = "midnight-archives-v2-2";
const CACHE_PREFIX = "midnight-archives-";

const APP_FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./supabase.js",
  "./manifest.json",
  "./Fonts/RayFonnt-V2.ttf",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png"
];

/* INSTALL */

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(APP_FILES);
    })
  );
});

/* ACTIVATE */

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys
          .filter(key =>
            key.startsWith(CACHE_PREFIX) &&
            key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

/* FETCH */

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET") return;
  // Never cache cloud API or authentication requests

if (
  url.hostname.endsWith(".supabase.co") ||
  request.headers.has("Authorization") ||
  request.headers.has("apikey")
) return;

// Never cache navigation URLs with query parameters

if (
  request.mode === "navigate" &&
  url.search
) return;

  const isLocal =
    url.origin === self.location.origin &&
    url.href.startsWith(self.registration.scope);

  const isDependency = [
    "esm.sh",
    "fonts.googleapis.com",
    "fonts.gstatic.com"
  ].includes(url.hostname);

  if (!isLocal && !isDependency) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      try {
        const response = await fetch(request);

        if (response.ok || response.type === "opaque") {
          await cache.put(request, response.clone());
        }

        return response;

      } catch (error) {
        const cached = await cache.match(request);

        if (cached) return cached;

        if (request.mode === "navigate") {
          const fallback = await cache.match("./index.html");
          if (fallback) return fallback;
        }

        return Response.error();
      }
    })()
  );
});
