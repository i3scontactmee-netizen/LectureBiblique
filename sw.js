const V='bible-v1',SHELL=['./','index.html','manifest.json','icon-192.png','icon-512.png','meditation-2027.js','i18n.js','header.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const q=e.request;if(q.method!=='GET')return;if(new URL(q.url).pathname.startsWith('/api/'))return;
 const keep=r=>{if(r.ok){const c=r.clone();caches.open(V).then(k=>k.put(q,c))}return r};
 if(q.url.startsWith('https://bible.helloao.org/'))e.respondWith(caches.match(q).then(h=>h||fetch(q).then(keep)));
 else e.respondWith(fetch(q).then(keep).catch(()=>caches.match(q)));
});
