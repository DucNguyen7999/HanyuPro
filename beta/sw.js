const CN='hpb-860652a65e',CORE=['./','index.html','data.json','hw.js','fb.js','logo.svg','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CN).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('hpb-')&&k!==CN).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const fresh=req=>fetch(req).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CN).then(c=>c.put(req,cp))}return r}).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('index.html')));
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
  if(u.origin===location.origin){
    if(req.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname)){e.respondWith(fresh(req));return}
    if(/(version|theme)\.json$/.test(u.pathname)){e.respondWith(fetch(req).catch(()=>caches.match(req,{ignoreSearch:true})));return}
    e.respondWith(caches.match(req).then(r=>r||fetch(req).then(n=>{if(n&&n.ok){const cp=n.clone();caches.open(CN).then(c=>c.put(req,cp))}return n})));return}
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.match(req).then(r=>{const f=fetch(req).then(n=>{caches.open(CN).then(c=>c.put(req,n.clone()));return n}).catch(()=>r);return r||f}))}});
