/* Offline support. Every page you open is kept in this browser and shown again when there is no internet.
   The home page can also save the whole site: it then asks for the files listed in offline.json.
   With a connection you always get the newest pages: the copy is only a fallback. */
"use strict";
const CACHE = "science-1", ROOT = new URL("./", self.location).href;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(names => Promise.all(names.filter(n => n.startsWith("science-") && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())
));

const LOST = '<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Offline | Science</title>' +
  '<body style="font:18px/1.6 Georgia,serif;max-width:32rem;margin:18vh auto;padding:0 1.5rem;background:#101722;color:#e6ebf1"><h1 style="font-weight:400">You are offline</h1>' +
  '<p>This page has not been saved on this device yet. Pages you opened before still work.</p><p><a style="color:#8ba6ee" href="' + ROOT + '">Go to the contents</a></p>';

async function keep(request, response) {
  if (response.ok && response.type === "basic") {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone()).catch(() => {}); // a full disk must not break the page
  }
  return response;
}

self.addEventListener("fetch", e => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== "GET" || !url.href.startsWith(ROOT) || request.headers.has("range")) return;
  const page = request.mode === "navigate";
  // The settings after "?" do not change the file, so one copy serves them all.
  const key = url.origin + url.pathname.replace(/\/index\.html$/, "/");
  if (page || /\.(js|css|json|html|webmanifest)$/.test(url.pathname)) { // newest first, copy as a fallback
    e.respondWith(fetch(request).then(r => keep(key, r)).catch(async () =>
      (await caches.match(key)) || (page ? new Response(LOST, { headers: { "Content-Type": "text/html; charset=utf-8" } }) : Response.error())));
  } else { // pictures, fonts and data: the copy at once, refreshed in the background
    e.respondWith(caches.match(key).then(old => {
      const fresh = fetch(request).then(r => keep(key, r));
      if (old) { fresh.catch(() => {}); return old; }
      return fresh;
    }));
  }
});

// The home page asks to save everything and is told how far it has come.
self.addEventListener("message", e => {
  if (e.data !== "save") return;
  e.waitUntil((async () => {
    const tell = m => e.source.postMessage(m);
    try {
      const files = await (await fetch(ROOT + "offline.json", { cache: "no-cache" })).json(), cache = await caches.open(CACHE);
      let done = 0, failed = 0;
      const next = files.slice();
      await Promise.all([1, 2, 3, 4].map(async () => {
        while (next.length) {
          const url = ROOT + next.shift().replace(/(^|\/)index\.html$/, "$1");
          try { const r = await fetch(url, { cache: "no-cache" }); if (!r.ok) throw r; await cache.put(url, r); } catch (x) { failed++; }
          tell({ done: ++done, of: files.length, failed });
        }
      }));
    } catch (x) { tell({ failed: 1, of: 0, done: 0 }); }
  })());
});
