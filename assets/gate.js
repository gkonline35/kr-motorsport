// Team access: approved phones only.
// The first time someone opens a Team page, this phone asks for access (name + phone type).
// The team manager approves or blocks it in the KR Channels sheet (Devices tab) or in Team > Phones.
// Approved phones stay in; the approval is checked again on every visit (blocked = locked at once).
// Note: this locks the app screens. Files on the public website (race data, travel copies) can still be fetched directly.
(()=>{
 const cs=document.currentScript,ds=(cs&&cs.dataset)||{};
 if(ds.hash){krLegacyLock(ds);return}
 if(new URLSearchParams(location.search).get('mode')==='driver'&&/\/(races|race)\//.test(location.pathname))return;
 const LS={get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
 const rnd=n=>{const a=new Uint8Array(n);crypto.getRandomValues(a);return Array.from(a,b=>'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'[b&63]).join('')};
 let dev=LS.get('kr-device');if(!dev||!dev.id||!dev.key){dev={id:rnd(24),key:rnd(32)};LS.set('kr-device',dev)}
 window.KR_DEV={id:dev.id,key:dev.key};
 const GRACE=14*864e5;   // an approved phone keeps working offline for 14 days
 const ok0=LS.get('kr-dev-ok');const okNow=ok0&&Date.now()<ok0.until;
 window.KR_ME=okNow?{name:ok0.name,admin:!!ok0.admin}:null;
 if(window.KR_CH_DEMO){window.KR_ME={name:'Preview',admin:true};return}   // claude.ai preview only
 const ROOT=((cs&&cs.src)||'').replace(/assets\/gate\.js.*/,'')||ds.home||'../';
 let URL_=null;
 async function url(){if(URL_!==null)return URL_;
  try{const k=ROOT+'info/form.json';const pre=window.KR_DATA&&(window.KR_DATA['../info/form.json']||window.KR_DATA['info/form.json']);
   const j=pre?(typeof pre==='string'?JSON.parse(pre):pre):await (await fetch(k+'?v='+Date.now(),{cache:'no-store'})).json();URL_=j.channelsUrl||''}catch(e){URL_=null;throw e}
  return URL_}
 async function me(){const u=await url();if(!u)return{status:'notready'};
  const r=await fetch(u+'?a=me&dev='+encodeURIComponent(dev.id)+'&key='+encodeURIComponent(dev.key)+'&_='+Date.now());return r.json()}
 async function request(name){const u=await url();
  const r=await fetch(u,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({a:'request',dev:dev.id,key:dev.key,name,phone:phoneName()})});return r.json()}
 function phoneName(){const ua=navigator.userAgent||'';
  const d=/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)?'iPad':/iPhone/.test(ua)?'iPhone':/Android/.test(ua)?'Android':/Macintosh/.test(ua)?'Mac':/Windows/.test(ua)?'Windows PC':/CrOS/.test(ua)?'Chromebook':/Linux/.test(ua)?'Linux':'Device';
  const b=/EdgA?\//.test(ua)?'Edge':/CriOS|Chrome\//.test(ua)?'Chrome':/FxiOS|Firefox\//.test(ua)?'Firefox':/Safari\//.test(ua)?'Safari':'';
  const app=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone?'app':b;return d+(app?' · '+app:'')}
 const approve=r=>{LS.set('kr-dev-ok',{until:Date.now()+GRACE,name:r.name||'',admin:!!r.admin});
  // writing: phones ticked "Writer" in the phone list can write in every channel, no code needed
  {const w=LS.get('kr-writer');if(r.writer)LS.set('kr-writer',{code:'',dev:true,name:r.name||'',channels:['team','announce','oknj','ok']});else if(w&&w.dev)LS.del('kr-writer')}window.KR_ME={name:r.name||'',admin:!!r.admin};window.dispatchEvent(new Event('kr-me'))};
 if(okNow){   // let them in straight away; check again in the background
  me().then(r=>{if(!r||!r.ok&&r.status!=='notready')return;if(r.status==='approved')approve(r);else if(r.status!=='notready'){LS.del('kr-dev-ok');{const w=LS.get('kr-writer');if(w&&w.dev)LS.del('kr-writer')}try{Object.keys(localStorage).filter(k=>k.indexOf('kr-ch-cache-')===0).forEach(k=>localStorage.removeItem(k))}catch(e){}location.reload()}}).catch(()=>{});
  return}
 // ---- locked: show the access screen
 const root=document.documentElement;root.classList.add('kr-locked');
 const st=document.createElement('style');
 st.textContent=`html.kr-locked body>*:not(#krGate){display:none!important}
#krGate{position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;padding:20px;background:#161617;color:#f4f4f2;font-family:Inter,system-ui,sans-serif;overflow:auto}
#krGate::before{content:"";position:absolute;top:0;left:0;width:26px;height:28px;background:linear-gradient(90deg,#cd1719 0 33.4%,#f18628 0 66.7%,#fdc619 0)}
#krGate .bx{width:100%;max-width:380px;display:flex;flex-direction:column;gap:14px}
#krGate .e{font-weight:700;font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#cd1719;margin:0}#krGate .e b{font-weight:800}#krGate .e i{font-style:normal;font-weight:300}
#krGate h1{margin:0;font-weight:800;text-transform:uppercase;letter-spacing:-.02em;font-size:40px;line-height:1;position:relative;padding-bottom:14px}
#krGate h1::after{content:"";position:absolute;left:0;bottom:0;width:64px;height:4px;background:linear-gradient(90deg,#cd1719 0 33.4%,#f18628 0 66.7%,#fdc619 0)}
#krGate p{margin:0;font-size:15px;line-height:1.5;color:#c9cbd0}#krGate p b{color:#f4f4f2}
#krGate label{font-size:14px;color:#8e9198}
#krGate input{font:500 18px Inter,system-ui,sans-serif;padding:12px 14px;background:#1d1e21;color:#f4f4f2;border:1px solid #2c2e33;border-radius:2px;width:100%;box-sizing:border-box}
#krGate input:focus,#krGate button:focus-visible,#krGate a:focus-visible{outline:2px solid #fdc619;outline-offset:2px}
#krGate button{min-height:48px;font:700 13px Inter,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;background:#f4f4f2;color:#161617;border:0;border-radius:2px;cursor:pointer}
#krGate button.gh{background:none;color:#f4f4f2;border:1px solid #2c2e33}
#krGate button[disabled]{opacity:.5}
#krGate .err{min-height:20px;color:#ff6b6b;font-size:14px}
#krGate .wait{display:flex;align-items:center;gap:10px;color:#fdc619;font-weight:700;font-size:13px;letter-spacing:.12em;text-transform:uppercase}
#krGate .wait i{width:10px;height:10px;border-radius:50%;background:#fdc619;animation:krp 1.4s infinite}@keyframes krp{50%{opacity:.25}}
#krGate a{color:#8e9198;font-size:13px;text-decoration:none;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
#krGate a:hover{color:#f4f4f2}`;
 document.head.appendChild(st);
 const home=ds.home||'../',back=ds.back||'← Home';
 const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 let g,timer=null;
 const view=html=>{if(!g)return;g.innerHTML=`<div class="bx" role="region" aria-live="polite"><p class="e"><b>KR</b> <i>Motorsport</i></p><h1>Team</h1>${html}<a href="${home}">${back}</a></div>`};
 const S={
  checking:()=>view(`<p>Checking this phone…</p>`),
  none:()=>{view(`<p>This part of the app is for the KR Motorsport team. Ask for access once: the team manager approves this phone and from then on it opens straight away.</p>
   <form id="krReq" autocomplete="on"><label for="krName">Your name</label><input id="krName" autocomplete="name" maxlength="60" required>
   <p class="err" id="krErr" role="alert"></p><button type="submit">Request access</button></form>`);
   const f=g.querySelector('#krReq'),inp=g.querySelector('#krName');inp.value=(LS.get('kr-device')||{}).name||'';inp.focus();
   f.onsubmit=async e=>{e.preventDefault();const n=inp.value.trim();if(n.length<2){g.querySelector('#krErr').textContent='Please type your name.';return}
    const b=f.querySelector('button');b.disabled=true;
    try{const r=await request(n);if(r.ok){dev.name=n;LS.set('kr-device',dev);show(r.status==='approved'?'approved':r.status)}
     else{b.disabled=false;g.querySelector('#krErr').textContent=r.error==='too many'?'Too many open requests. Ask the team manager.':'Not sent. Try again.'}}
    catch(x){b.disabled=false;g.querySelector('#krErr').textContent='No connection. Try again.'}}},
  pending:()=>{view(`<div class="wait"><i></i>Waiting for approval</div><p>Request sent${dev.name?' as <b>'+esc(dev.name)+'</b>':''} from this ${esc(phoneName())}. The team manager will approve it. This screen opens by itself once approved.</p><p id="krNote"></p><button class="gh" type="button" id="krAgain">Check again</button>`);
   g.querySelector('#krAgain').onclick=()=>check();
   {// offer a notification for when the phone is approved (or not)
    const n=g.querySelector('#krNote'),P=window.KRPUSH;
    if(P&&P.supported()&&P.permission()==='default'){n.innerHTML='<button class="gh" type="button" id="krNotify">🔔 Notify me when I’m approved</button>';
     g.querySelector('#krNotify').onclick=async()=>{const b=g.querySelector('#krNotify');b.disabled=true;b.textContent='…';
      try{const r=await P.enable();n.textContent=r.ok?'✓ You’ll get a notification when the team manager decides.':'Notifications are off for this app.'}catch(e){n.textContent='Could not turn on notifications. Try again later.'}}}
    else if(P&&P.supported()&&P.permission()==='granted'){P.enable().catch(()=>{});n.textContent='🔔 You’ll get a notification when the team manager decides.'}
    else if(P&&P.ios&&!P.standalone())n.textContent='Tip: add this app to your Home Screen (Share → Add to Home Screen) to get a notification when you’re approved.';}clearTimeout(timer);timer=setTimeout(check,20000)},
  blocked:()=>view(`<p>This phone doesn't have access to the team area. If you think this is a mistake, ask the team manager.</p>`),
  notready:()=>view(`<p>Team access isn't set up yet. Please try again later.</p>`),
  error:()=>{view(`<p>Can't check this phone right now: no connection.</p><button type="button" id="krAgain">Try again</button>`);g.querySelector('#krAgain').onclick=()=>check()},
  // approved: reload once so the page loads its team data with this phone's access
  approved:()=>{clearTimeout(timer);location.reload()}
 };
 const show=s=>(S[s]||S.error)();
 async function check(){try{const r=await me();if(r.status==='approved'){approve(r);show('approved')}else show(r.status||'error')}catch(e){show('error')}}
 const build=()=>{g=document.createElement('div');g.id='krGate';document.body.appendChild(g);show('checking');check()};
 if(document.body)build();else document.addEventListener('DOMContentLoaded',build);
})();

// A page's own passcode (KR Restricted): data-hash, data-key, data-title, data-label, data-session.
function krLegacyLock(ds){
 // A page can use its own lock: data-key, data-hash, data-title, data-label, data-session ("1" = ask again in each new browser session)
 const KEY=ds.key||'kr-team-pass',DAYS=30;
 const HASH=ds.hash||'fdc422fd'; // hash of the passcode (see h() below); fdc422fd = 1234
 const TITLE=ds.title||'Team',LABEL=ds.label||'Enter the team passcode';
 const store=ds.session==='1'?sessionStorage:localStorage;
 const h=s=>{let x=0x811c9dc5;for(const c of String(s)){x^=c.charCodeAt(0);x=Math.imul(x,0x01000193)>>>0}return x.toString(16).padStart(8,'0')};
 if(new URLSearchParams(location.search).get('mode')==='driver'&&/\/(races|race)\//.test(location.pathname))return;
 let ok=false;try{const v=JSON.parse(store.getItem(KEY)||'null');ok=v&&v.h===HASH&&Date.now()<v.until;
  // each visit keeps it unlocked for another DAYS days, so regular users never have to type it again
  if(ok)store.setItem(KEY,JSON.stringify({h:HASH,until:Date.now()+DAYS*864e5}))}catch(e){}
 if(ok)return;
 const root=document.documentElement;root.classList.add('kr-locked');
 const st=document.createElement('style');
 st.textContent=`html.kr-locked body>*:not(#krGate){display:none!important}
#krGate{position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;padding:20px;background:#161617;color:#f4f4f2;font-family:Inter,system-ui,sans-serif}
#krGate::before{content:"";position:absolute;top:0;left:0;width:26px;height:28px;background:linear-gradient(90deg,#cd1719 0 33.4%,#f18628 0 66.7%,#fdc619 0)}
#krGate form{width:100%;max-width:360px;display:flex;flex-direction:column;gap:14px}
#krGate .e{font-weight:700;font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#cd1719;margin:0}#krGate .e b{font-weight:800}#krGate .e i{font-style:normal;font-weight:300}
#krGate h1{margin:0;font-weight:800;text-transform:uppercase;letter-spacing:-.02em;font-size:40px;line-height:1;position:relative;padding-bottom:14px}
#krGate h1::after{content:"";position:absolute;left:0;bottom:0;width:64px;height:4px;background:linear-gradient(90deg,#cd1719 0 33.4%,#f18628 0 66.7%,#fdc619 0)}
#krGate label{font-size:14px;color:#8e9198}
#krGate input{font:700 28px Inter,system-ui,sans-serif;letter-spacing:.4em;text-align:center;padding:12px;background:#1d1e21;color:#f4f4f2;border:1px solid #2c2e33;border-radius:2px;width:100%}
#krGate input:focus{outline:2px solid #fdc619;outline-offset:2px}
#krGate button{min-height:48px;font:700 13px Inter,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;background:#f4f4f2;color:#161617;border:0;border-radius:2px;cursor:pointer}
#krGate .err{min-height:20px;margin:0;color:#ff6b6b;font-size:14px}
#krGate a{color:#8e9198;font-size:13px;text-decoration:none;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
#krGate a:hover{color:#f4f4f2}
#krGate.shake form{animation:krs .35s}@keyframes krs{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}`;
 document.head.appendChild(st);
 const home=ds.home||'../',back=ds.back||'← Home';
 const build=()=>{
  const g=document.createElement('div');g.id='krGate';
  g.innerHTML=`<form autocomplete="off"><p class="e"><b>KR</b> <i>Motorsport</i></p><h1>${TITLE}</h1>
   <label for="krPass">${LABEL}</label>
   <input id="krPass" type="password" inputmode="numeric" autocomplete="off" aria-describedby="krErr">
   <p class="err" id="krErr" role="alert"></p>
   <button type="submit">Enter</button><a href="${home}">${back}</a></form>`;
  document.body.appendChild(g);
  const inp=g.querySelector('input');inp.focus();
  g.querySelector('form').addEventListener('submit',e=>{e.preventDefault();
   if(h(inp.value.trim())===HASH){try{store.setItem(KEY,JSON.stringify({h:HASH,until:Date.now()+DAYS*864e5}))}catch(x){}
    root.classList.remove('kr-locked');g.remove();window.dispatchEvent(new Event('resize'))}
   else{g.querySelector('#krErr').textContent='Wrong passcode';inp.value='';g.classList.remove('shake');void g.offsetWidth;g.classList.add('shake');inp.focus()}});
 };
 if(document.body)build();else document.addEventListener('DOMContentLoaded',build);
}
