// Team passcode. Keeps the Team pages closed until the passcode is typed once on a device.
// Note: this is a lock on the pages, not real security. The files are still on a public website.
(()=>{
 const ds=(document.currentScript&&document.currentScript.dataset)||{};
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
#krGate::before{content:"";position:absolute;top:0;left:0;width:26px;height:28px;background:linear-gradient(90deg,#b92630 0 33.4%,#f36527 0 66.7%,#59aee4 0)}
#krGate form{width:100%;max-width:360px;display:flex;flex-direction:column;gap:14px}
#krGate .e{font-weight:700;font-size:12.5px;letter-spacing:.22em;text-transform:uppercase;color:#f36527;margin:0}
#krGate h1{margin:0;font-weight:800;text-transform:uppercase;letter-spacing:-.02em;font-size:40px;line-height:1;position:relative;padding-bottom:14px}
#krGate h1::after{content:"";position:absolute;left:0;bottom:0;width:64px;height:4px;background:linear-gradient(90deg,#b92630 0 33.4%,#f36527 0 66.7%,#59aee4 0)}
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
  g.innerHTML=`<form autocomplete="off"><p class="e">KR Motorsport</p><h1>${TITLE}</h1>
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
})();
