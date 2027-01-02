// KR Motorsport app: works offline with the last pages and data you opened.
// Pages, styles and scripts: internet first (so changes show at once); the saved copy if the internet is slow (2 s) or gone.
// Data (timetables, groups, travel, news): internet first, the saved copy if the internet is slow or gone.
// Fonts, pictures and icons: saved copy, refreshed in the background.
const CACHE='kr-v7';
const CORE=['./','index.html','team/','driver/','races/','race/','calendar/','invoice/','lineup/','suit/','newdriver/',
 'assets/kr.css','assets/kr.js','assets/gate.js','assets/pwa.js','manifest.webmanifest',
 'img/logo-korus.png','img/logo-kr-global.png','icons/icon-192.png','info/news.json','info/tests.json','live/data/calendar.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==location.origin)return; // other websites (timing, Google, iframes) are never stored
 const save=res=>{if(res&&res.ok){const c=res.clone();caches.open(CACHE).then(k=>k.put(r,c))}return res};
 const fromNet=()=>fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(save);
 if(/\.json$/.test(u.pathname)){
  // data (timetables, groups, travel, news): internet first so it is always fresh; the saved copy if the internet is slow (4 s) or gone
  e.respondWith(new Promise(ok=>{let done=false;const saved=()=>caches.match(r,{ignoreSearch:true});
   const t=setTimeout(()=>saved().then(m=>{if(m&&!done){done=true;ok(m)}}),4000);
   fromNet().then(res=>{clearTimeout(t);if(!done){done=true;ok(res)}}).catch(()=>{clearTimeout(t);saved().then(m=>{if(!done){done=true;ok(m||Response.error())}})})}));
  return;
 }
 if(r.mode==='navigate'||/\.(html|css|js|webmanifest)$/.test(u.pathname)||u.pathname.endsWith('/')){
  // pages, styles, scripts: internet first so a change shows on the first open; the saved copy if the internet is slow (2 s) or gone
  const saved=()=>caches.match(r,{ignoreSearch:r.mode==='navigate'}).then(m=>m||(r.mode==='navigate'?caches.match('./'):undefined));
  e.respondWith(new Promise(ok=>{let done=false;const net=fromNet();
   const t=setTimeout(()=>saved().then(m=>{if(m&&!done){done=true;ok(m)}}),2000);
   net.then(res=>{clearTimeout(t);if(!done){done=true;ok(res)}}).catch(()=>{clearTimeout(t);saved().then(m=>{if(!done){done=true;ok(m||Response.error())}})});
   e.waitUntil(net.catch(()=>{}))}));   // even when the saved copy was shown, the newest version is still saved for next time
  return;
 }
 // fonts, pictures, icons: saved copy, refreshed in the background
 e.respondWith(caches.match(r).then(m=>{const net=fetch(r).then(save).catch(()=>m);return m||net}));
});

// ---- notifications (Firebase Cloud Messaging, data messages sent by the KR Channels script)
self.addEventListener('push',e=>{
 let d={};try{const j=e.data?e.data.json():{};d=j.data||j.notification||j}catch(x){try{d={body:e.data.text()}}catch(y){}}
 const title=d.title||'KR Motorsport',link=d.link||'./';
 e.waitUntil(self.registration.showNotification(title,{body:d.body||'',icon:'icons/icon-192.png',badge:'icons/icon-192.png',tag:d.tag||'kr',renotify:true,data:{link}}));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();const link=(e.notification.data&&e.notification.data.link)||'./';
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{
  for(const w of ws){if('navigate' in w&&'focus' in w)return w.focus().then(()=>w.navigate(link)).catch(()=>clients.openWindow(link))}
  return clients.openWindow(link)}));
});
