// Push notifications (Firebase Cloud Messaging). Shows a small "Turn on notifications" box on the Team and Driver homepages.
// The phone's notification address (token) is saved in the KR Channels sheet, tab Push. Team channels only reach approved phones;
// Announcements reach every phone that turned notifications on. Only the first line of a message is shown on the lock screen.
// On iPhone / iPad notifications only work in the installed app (Home Screen), iOS 16.4 or newer.
(function(){
 const CFG={apiKey:'AIzaSyCltToAFxjVS7sXU_0FK8JD8vxrc9IdpoU',authDomain:'kr-motorsport-push.firebaseapp.com',projectId:'kr-motorsport-push',
  storageBucket:'kr-motorsport-push.firebasestorage.app',messagingSenderId:'201357512911',appId:'1:201357512911:web:a991131b707fd6f38167ba'};
 const VAPID='BNzv8z1L_VUaQa-GnrWvMRIPIGzbnDxPVDTkUTpyIL96Pl66kS8BGBD189gp5qu6PghjSNxXd2QViIcwAxrVyh0';
 const SDK='https://www.gstatic.com/firebasejs/10.12.2/';
 const LS={get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
 const ua=navigator.userAgent||'';
 const ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
 const standalone=()=>(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
 const supported=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&location.protocol==='https:';
 const kind=()=>LS.get('kr-dev-ok')?'team':'driver';
 const load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('sdk'));document.head.appendChild(s)});
 let fb=null;
 const messaging=()=>fb||(fb=(async()=>{if(!window.firebase)await load(SDK+'firebase-app-compat.js');if(!firebase.messaging)await load(SDK+'firebase-messaging-compat.js');
  if(!firebase.apps.length)firebase.initializeApp(CFG);return firebase.messaging()})().catch(e=>{fb=null;throw e}));
 async function register(){
  const reg=await navigator.serviceWorker.ready;const m=await messaging();
  const token=await m.getToken({vapidKey:VAPID,serviceWorkerRegistration:reg});if(!token)throw new Error('no token');
  const old=LS.get('kr-push'),k=kind();
  if(!old||old.token!==token||old.kind!==k||Date.now()-old.t>7*864e5){
   const r=await window.KRCH.post('../',{a:'push',token,kind:k});if(!r||!r.ok)throw new Error((r&&r.error)||'save');
   LS.set('kr-push',{token,kind:k,t:Date.now()});
  }
  return token;
 }
 function box(){
  let b=document.getElementById('pushBox');if(b)return b;
  const anchor=document.getElementById('chTile')||document.getElementById('anTile');if(!anchor)return null;
  b=document.createElement('div');b.id='pushBox';b.className='pushbox';b.setAttribute('role','region');b.setAttribute('aria-label','Notifications');
  anchor.parentNode.insertBefore(b,anchor);
  const st=document.createElement('style');
  st.textContent='.pushbox{grid-column:1/-1;display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:14px 16px;border:1px solid var(--line,#2c2e33);border-left:4px solid var(--kr-orange,#f36527);background:var(--panel,#1f2024);font-size:14.5px;line-height:1.4}'+
   '.pushbox p{margin:0;flex:1 1 220px}.pushbox b{color:var(--ink,#f4f4f2)}.pushbox button{font:inherit;font-weight:800;font-size:12.5px;letter-spacing:.12em;text-transform:uppercase;min-height:42px;padding:0 16px;border:0;border-radius:2px;background:var(--kr-orange,#f36527);color:#161617;cursor:pointer}'+
   '.pushbox button.x{background:none;color:var(--mute,#9a9ca3);min-height:32px;padding:0 6px;font-size:18px;letter-spacing:0}';
  document.head.appendChild(st);return b;
 }
 function show(){
  const b=box();if(!b)return;
  const later=LS.get('kr-push-later');
  if(window.KR_CH_DEMO){b.innerHTML='<p>🔔 <b>Get a notification</b> when there is a new message for you.</p><button type="button" id="pOn">Turn on</button>';
   document.getElementById('pOn').onclick=()=>{b.innerHTML='<p>✓ Notifications work on the real app (not in this preview).</p>'};return}
  if(!supported()){
   if(ios&&!standalone()&&!later){b.innerHTML='<p>🔔 To get notifications on iPhone, add this app to your Home Screen first: <b>Share</b> ⬆︎ → <b>Add to Home Screen</b>, then open it from there.</p><button type="button" class="x" id="pX" aria-label="Hide">✕</button>';
    document.getElementById('pX').onclick=()=>{LS.set('kr-push-later',Date.now());b.remove()};return}
   b.remove();return}
  const p=Notification.permission;
  if(p==='granted'){b.remove();register().catch(()=>{});return}   // already on: keep the address up to date, quietly
  if(p==='denied'){b.innerHTML='<p>🔕 Notifications are off for this app. To turn them on: phone <b>Settings</b> → <b>Notifications</b> → <b>KR Motorsport</b>.</p><button type="button" class="x" id="pX" aria-label="Hide">✕</button>';
   document.getElementById('pX').onclick=()=>{LS.set('kr-push-later',Date.now());b.remove()};if(later)b.remove();return}
  if(later&&Date.now()-later<14*864e5){b.remove();return}
  b.innerHTML='<p>🔔 <b>Get a notification</b> when there is a new message for you.</p><button type="button" id="pOn">Turn on</button><button type="button" class="x" id="pX" aria-label="Not now">✕</button>';
  document.getElementById('pX').onclick=()=>{LS.set('kr-push-later',Date.now());b.remove()};
  document.getElementById('pOn').onclick=async()=>{
   const on=document.getElementById('pOn');on.disabled=true;on.textContent='…';
   try{const r=await Notification.requestPermission();
    if(r!=='granted'){show();return}
    await register();b.innerHTML='<p>✓ Notifications are on.</p>';setTimeout(()=>b.remove(),4000)}
   catch(e){b.innerHTML='<p>Could not turn on notifications. Check your connection and try again later.</p><button type="button" id="pOn">Try again</button>';
    document.getElementById('pOn').onclick=()=>{LS.set('kr-push-later',0);show()}}};
 }
 // used by the "waiting for approval" screen: ask for notifications so the phone hears when it is approved
 window.KRPUSH={supported:()=>supported(),permission:()=>window.Notification?Notification.permission:'default',ios:ios,standalone:standalone,
  async enable(){const r=await Notification.requestPermission();if(r!=='granted')return{ok:false,error:r};await register();return{ok:true}}};
 const go=()=>{try{show()}catch(e){}};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
 window.addEventListener('kr-me',()=>{if(window.Notification&&Notification.permission==='granted')register().catch(()=>{})});
})();
