const C='masari-v1',F=['./','index.html','logic.js','app.js','manifest.json','icon-192.png','icon-512.png'];
oninstall=e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)));
onfetch=e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
