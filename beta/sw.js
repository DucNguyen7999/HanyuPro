const CN='hpb-2e93a4f81f',CORE=['./','index.html','data.json','hw.js','fb.js?v=60b93980','logo.svg','manifest.webmanifest','apple-touch-icon.png?v=4c6208c8','icon-192.png?v=4f4211d9','icon-512.png?v=097f694b'];
// (2.0) chỉ dùng cache của chính bản này (không lẫn cache bản chính/beta), tải mới bỏ qua cache HTTP khi cài
// (2.4.1) nét chữ: cache riêng SN (đổi tên chỉ khi dữ liệu nét đổi) nên không phải tải lại mỗi bản mới
const SP=CN.startsWith('hpb-')?'hpbs-':'hps-',SN=SP+'1b207b1f34',SF=["strokes/s0.json", "strokes/s1.json", "strokes/s10.json", "strokes/s11.json", "strokes/s12.json", "strokes/s13.json", "strokes/s14.json", "strokes/s15.json", "strokes/s2.json", "strokes/s3.json", "strokes/s4.json", "strokes/s5.json", "strokes/s6.json", "strokes/s7.json", "strokes/s8.json", "strokes/s9.json"],NT=3000;
const mine=req=>caches.open(CN).then(c=>c.match(req)),mineAny=req=>caches.open(CN).then(c=>c.match(req,{ignoreSearch:true}));
const SC=new URL('./',location).pathname;
self.addEventListener('install',e=>{e.waitUntil(caches.open(CN).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>(k.startsWith('hpb-')&&k!==CN)||(k.startsWith(SP)&&k!==SN)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// (2.4.1) trang: hỏi mạng trước nhưng chỉ chờ tối đa NT ms; quá thì mở bản đã lưu, bản mới vẫn tải tiếp và lưu cho lần sau
const fresh=(req,e)=>{let st=Promise.resolve();
  const net=fetch(req).then(r=>{if(r&&r.ok){const cp=r.clone();st=caches.open(CN).then(c=>c.put(req,cp))}return r});
  e.waitUntil(net.then(()=>st,()=>{}));
  const fb=()=>mineAny(req).then(r=>r||mine('index.html'));
  return new Promise(res=>{let done=0;const ok=r=>{if(!done&&r){done=1;clearTimeout(t);res(r)}};
    const t=setTimeout(()=>fb().then(ok),NT);
    net.then(ok,()=>fb().then(c=>{ok(c||Response.error())}))})};
const isS=p=>/\/strokes\/s\d+\.json$/.test(p);
const sGet=u=>caches.open(SN).then(c=>c.match(u,{ignoreSearch:true}).then(r=>r||fetch(u,{cache:'reload'}).then(n=>{if(n&&n.ok){const cp=n.clone();return c.put(u,cp).then(()=>n,()=>n)}return n})));
// (2.4.1) trang nhắc 'hp-strokes' khi có mạng: tải lần lượt các tệp nét còn thiếu
self.addEventListener('message',e=>{if(e.data!=='hp-strokes')return;
  e.waitUntil(SF.reduce((pr,f)=>pr.then(()=>sGet(new URL(f,location).href).then(r=>r&&r.ok?1:0,()=>0)),Promise.resolve(1)).then(()=>caches.open(SN)).then(c=>c.keys()).then(k=>{if(k.length>=SF.length&&e.source)e.source.postMessage('hp-off-ready')}).catch(()=>{}))});
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
  if(u.origin===location.origin){
    if(!u.pathname.startsWith(SC)||u.pathname.startsWith(SC+'beta/'))return;
    if(req.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname)){e.respondWith(fresh(req,e));return}
    if(/(version|theme)\.json$/.test(u.pathname)){e.respondWith(fetch(req).catch(()=>mineAny(req).then(r=>r||Response.error())));return}
    if(isS(u.pathname)){e.respondWith(sGet(u.href));return}
    e.respondWith(mine(req).then(r=>r||fetch(req).then(n=>{if(n&&n.ok){const cp=n.clone();caches.open(CN).then(c=>c.put(req,cp))}return n}).catch(()=>mineAny(req).then(r=>r||Response.error()))));return}
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(mine(req).then(r=>{const f=fetch(req).then(n=>{caches.open(CN).then(c=>c.put(req,n.clone()));return n}).catch(()=>r);return r||f}))}});
