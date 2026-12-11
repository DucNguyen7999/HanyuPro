const CN='hpb-17af30a819',CORE=['./','index.html','data.json','hw.js','fb.js?v=60b93980','logo.svg','manifest.webmanifest','apple-touch-icon.png?v=4c6208c8','icon-192.png?v=4f4211d9','icon-512.png?v=097f694b'];
// (2.0) chỉ dùng cache của chính bản này (không lẫn cache bản chính/beta), tải mới bỏ qua cache HTTP khi cài
const mine=req=>caches.open(CN).then(c=>c.match(req)),mineAny=req=>caches.open(CN).then(c=>c.match(req,{ignoreSearch:true}));
const SC=new URL('./',location).pathname;
self.addEventListener('install',e=>{e.waitUntil(caches.open(CN).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('hpb-')&&k!==CN).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const fresh=req=>fetch(req).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CN).then(c=>c.put(req,cp))}return r}).catch(()=>mineAny(req).then(r=>r||mine('index.html')));
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
  if(u.origin===location.origin){
    if(!u.pathname.startsWith(SC)||u.pathname.startsWith(SC+'beta/'))return;
    if(req.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname)){e.respondWith(fresh(req));return}
    if(/(version|theme)\.json$/.test(u.pathname)){e.respondWith(fetch(req).catch(()=>mineAny(req)));return}
    e.respondWith(mine(req).then(r=>r||fetch(req).then(n=>{if(n&&n.ok){const cp=n.clone();caches.open(CN).then(c=>c.put(req,cp))}return n})));return}
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(mine(req).then(r=>{const f=fetch(req).then(n=>{caches.open(CN).then(c=>c.put(req,n.clone()));return n}).catch(()=>r);return r||f}))}});
