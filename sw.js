/* KIN Healthy Heart Adventure - offline helper ("service worker") for the home-screen app.
   - Keeps a copy of the game page and its icons so the game still opens if the school Wi-Fi drops.
   - Always tries the internet first, so a new game version shows up as soon as it is online.
   - NEVER touches the grown-ups' dashboard (the dashboard/ folder): it always comes fresh from the internet.
   - NEVER touches database requests: anything that is not a plain GET to this same website
     (for example the Google Apps Script database) goes straight to the internet, untouched.
   To force every tablet to refresh its copy, change the number in CACHE below. */
const CACHE = "kin-adventure-11";
const FILES = ["./", "./index.html", "./manifest.webmanifest",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./icons/apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;   // database and other sites: hands off
  if (new URL(req.url).pathname.includes("/dashboard/")) return;   // grown-ups' dashboard: never kept offline, never swapped for the game
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("./index.html")))
  );
});
