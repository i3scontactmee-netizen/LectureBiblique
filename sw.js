/* Service worker : l'application (fichiers du site) est enregistrée dans l'appareil et fonctionne sans Internet.
   Le texte biblique est enregistré à part (IndexedDB), par la page. Seules les requêtes /api/ (Challenge) passent toujours par le réseau. */
const V='bible-v18',SHELL=['./','index.html','manifest.json','icon-192.png','icon-512.png','meditation-2027.js','i18n.js','compat.js','extras.js','design.js','projet.js','sync.js','design.css','icon-maskable.png','apple-icon.png','header.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const q=e.request,u=new URL(q.url);
 if(q.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/'))return;
 e.respondWith(caches.match(q,{ignoreSearch:true}).then(hit=>{
  const net=fetch(q).then(r=>{if(r.ok&&r.status===200){const c=r.clone();caches.open(V).then(k=>k.put(q,c))}return r}).catch(()=>hit||(q.mode==='navigate'?caches.match('index.html'):undefined));
  return hit||net}))});
