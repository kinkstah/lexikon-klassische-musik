// Offline-Speicher des Musiklexikons. Neue Version: CACHE erhöhen, dann holen sich installierte Apps die neue Fassung.
const CACHE='musiklexikon-1.2';
const DATEIEN=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png','./icons/favicon-64.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(DATEIEN)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('musiklexikon-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'){
    // Seite: erst aus dem Netz (damit Neuerungen ankommen), ohne Netz aus dem Speicher
    e.respondWith(fetch(r).then(a=>{const k=a.clone();caches.open(CACHE).then(c=>c.put('./index.html',k));return a}).catch(()=>caches.match('./index.html',{ignoreSearch:true})));return}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(t=>t||fetch(r).then(a=>{if(a.ok){const k=a.clone();caches.open(CACHE).then(c=>c.put(r,k))}return a})));
});
