const C='masari-v2',F=['./','index.html','logic.js','app.js','manifest.json','icon-192.png','icon-512.png'];
oninstall=e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))};
onactivate=e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim()));
onfetch=e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
