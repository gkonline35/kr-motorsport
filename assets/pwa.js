// Registers the offline helper and shows the "Install the app" box when there is one on the page.
(()=>{
 const root=(document.currentScript&&document.currentScript.dataset.root)||'./';
 const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 if('serviceWorker' in navigator&&location.protocol==='https:'){
  addEventListener('load',()=>{navigator.serviceWorker.register(root+'sw.js',{scope:root}).catch(()=>{})});
 }
 const box=document.getElementById('install');if(!box)return;
 if(standalone){box.hidden=true;return}
 box.hidden=false;
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const btn=box.querySelector('[data-install]'),tip=box.querySelector('[data-tip]');
 tip.innerHTML=ios
  ?'On iPhone or iPad: open this page in <b>Safari</b>, tap <b>Share</b> <span aria-hidden="true">⬆︎</span> then <b>Add to Home Screen</b>.'
  :'On Android: tap <b>Install</b> below, or open the browser menu <b>⋮</b> and choose <b>Install app</b> / <b>Add to Home screen</b>.';
 let ev=null;
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;btn.hidden=false});
 btn.addEventListener('click',async()=>{if(!ev)return;ev.prompt();await ev.userChoice;ev=null;btn.hidden=true});
 addEventListener('appinstalled',()=>{box.hidden=true});
})();
