// KR Motorsport app: works offline with the last pages and data you opened.
// Pages and data: always try the internet first (so timetables and groups are fresh), use the saved copy when offline.
// Pages, data, styles and scripts: internet first. Fonts, pictures and icons: saved copy, refreshed in the background.
const CACHE='kr-v4';
const CORE=['./','index.html','team/','driver/','races/','race/','calendar/','invoice/','lineup/','suit/','newdriver/',
 'assets/kr.css','assets/kr.js','assets/gate.js','assets/pwa.js','manifest.webmanifest',
 'img/logo-korus.png','img/logo-kr-global.png','icons/icon-192.png','info/news.json','info/tests.json','live/data/calendar.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==location.origin)return; // other websites (timing, Google, iframes) are never stored
 const fresh=r.mode==='navigate'||/\.(html|json|css|js|webmanifest)$/.test(u.pathname)||u.pathname.endsWith('/');
 if(fresh){
  // no-cache: always ask the website whether the page changed (the phone's browser would otherwise reuse it for up to 10 minutes)
  e.respondWith(fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(k=>k.put(r,c))}return res})
   .catch(()=>caches.match(r,{ignoreSearch:r.mode==='navigate'}).then(m=>m||caches.match('./'))));
 }else{
  e.respondWith(caches.match(r).then(m=>{const net=fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(k=>k.put(r,c))}return res}).catch(()=>m);return m||net}));
 }
});
