importScripts('logic.js');
const C='masari-v3',F=['./','index.html','logic.js','app.js','manifest.json','icon-192.png','icon-512.png'];
oninstall=e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))};
onactivate=e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim()));
onfetch=e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
async function run(){if(Notification.permission!=='granted')return;
 const idb=await new Promise((s,j)=>{const r=indexedDB.open('goals',1);r.onsuccess=()=>s(r.result);r.onerror=j});
 const db=await new Promise(s=>{const q=idb.transaction('s').objectStore('s').get('db');q.onsuccess=()=>s(q.result)});if(!db)return;
 const h=remind(db);if(!h.length)return;
 await new Promise(s=>{const t=idb.transaction('s','readwrite');t.objectStore('s').put(db,'db');t.oncomplete=s});
 await Promise.all(h.map(x=>registration.showNotification('مساري',{body:x.body,tag:x.tag,icon:'icon-192.png',badge:'icon-192.png',dir:'rtl',lang:'ar'})))}
onperiodicsync=e=>{if(e.tag==='remind')e.waitUntil(run())};
onnotificationclick=e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(c=>c.length?c[0].focus():clients.openWindow('./')))};
