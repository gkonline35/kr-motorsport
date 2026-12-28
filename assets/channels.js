// KR Channels: talks to the Google script that keeps the messages (info/form.json → channelsUrl).
// Reading Team / OKNJ / OK needs the Team passcode on this phone; Announcements are open to all.
// Writing needs a personal writer code (Writers tab of the KR Channels sheet).
(function(){
 const LS={get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
 const CH={
  team:{name:'Team',staff:true,color:'#f36527',who:'Staff only'},
  announce:{name:'Announcements',staff:false,color:'#59aee4',who:'Drivers & parents read'},
  oknj:{name:'OKNJ & Mini',staff:true,color:'#f36527',who:'OKNJ & Mini staff'},
  ok:{name:'OK & OKJ',staff:true,color:'#59aee4',who:'OK & OKJ staff'}
 };
 const ORDER=['team','announce','oknj','ok'];
 let URL_=null;

 // Preview only: window.KR_CH_DEMO is set by the preview builder, never on the live site
 let DEMO_;const demo=()=>DEMO_!==undefined?DEMO_:(DEMO_=(()=>{if(!window.KR_CH_DEMO)return null;const now=Date.now(),H=3600e3;
  const W={'0000':['Glenn',['team','announce','oknj','ok']],'1111':['Marco',['team','oknj']]};
  let M;try{M=JSON.parse(sessionStorage.getItem('kr-ch-demo'))}catch(e){}
  M=M||[{id:1,t:now-26*H,c:'announce',n:'Dino Chiesa',x:'Team kit fitting · Sat 9 January\nOveralls and team wear fitting at Cartura, 10:00–16:00.',l:'',team:'',auto:false,pin:true},
   {id:2,t:now-3*H,c:'team',n:'Dino Chiesa',x:'Truck leaves Cartura Thursday 06:00.',l:'',team:'',auto:false,pin:false},
   {id:3,t:now-2*H,c:'team',n:'Marco',x:"I'll bring the spare chassis in the Ducato.",l:'',team:'',auto:false,pin:false},
   {id:4,t:now-5*H,c:'oknj',n:'Dino Chiesa',x:'Mini engines go back to IAME on Monday.',l:'',team:'',auto:false,pin:false},
   {id:5,t:now-H,c:'announce',n:'KR Motorsport',x:'WSK Super Master Rd1 · La Conca\nTimetable, entry list and qualifying groups are online.',l:'../race/?id=2027-wsk-sms-r1-la-conca',team:'OKNJ & Mini',auto:true,pin:false}];
  const save=()=>{try{sessionStorage.setItem('kr-ch-demo',JSON.stringify(M))}catch(e){}};
  const read=c=>CH[c]&&(!CH[c].staff||pass());
  return{get(p){if(p.a==='summary'){const o={};for(const c of ORDER){if(!read(c))continue;const m=M.filter(x=>x.c===c);o[c]={name:CH[c].name,last:m[m.length-1]||null,count:m.length}}return{ok:true,channels:o}}
    if(!read(p.c))return{ok:false,error:'not allowed'};return{ok:true,channel:p.c,messages:M.filter(x=>x.c===p.c&&x.t>(+p.since||0))}},
   post(b){const w=W[String(b.code||'').trim()];if(!w)return{ok:false,error:'wrong code'};if(b.a==='login')return{ok:true,name:w[0],channels:w[1]};
    if(!w[1].includes(b.c))return{ok:false,error:'not allowed'};const m={id:Date.now(),t:Date.now(),c:b.c,n:w[0],x:String(b.text||'').slice(0,1000),l:'',team:b.team||'',auto:false,pin:false};M.push(m);save();return{ok:true,message:m}}}})());
 async function url(root){
  if(demo())return 'demo';
  if(URL_!==null)return URL_;
  try{const k=(root||'../')+'info/form.json';const pre=window.KR_DATA&&window.KR_DATA[k];
   const c=pre!=null?(typeof pre==='string'?JSON.parse(pre):pre):await (await fetch(k,{cache:'no-store'})).json();
   URL_=(c.channelsUrl||'').trim()}catch(e){URL_=''}
  return URL_;
 }
 function pass(){const v=LS.get('kr-team-pass');return v&&Date.now()<v.until?v.h:''}

 // Automatic updates: the organiser-updates task already writes info/news.json; race news from the Channels launch on shows in Announcements
 const NEWS_FROM='2026-12-23';
 async function news(root){
  try{const k=(root||'../')+'info/news.json';const pre=window.KR_DATA&&window.KR_DATA[k];
   const j=pre!=null?(typeof pre==='string'?JSON.parse(pre):pre):await (await fetch(k+'?v='+Date.now(),{cache:'no-store'})).json();
   return (j.news||[]).filter(n=>n&&n.date>=NEWS_FROM&&/race\/\?id=/.test(n.link||'')).map(n=>{
    const parts=String(n.text||'').split(' · ');const t=new Date(n.date+'T12:00:00').getTime();
    return{id:'news-'+n.date+'-'+n.text,t,c:'announce',n:'KR Motorsport',x:parts[0]+(parts.length>1?'\n'+parts.slice(1).join(' · '):''),l:(root||'../')+n.link,team:'',auto:true,pin:false,news:true}})}catch(e){return[]}
 }
 async function get(root,params){
  const d=await get0(root,params);
  if(d&&d.ok){const nw=await news(root);
   if(params.a==='summary'&&d.channels&&d.channels.announce){const a=d.channels.announce;for(const m of nw){if(!a.last||m.t>a.last.t)a.last=m}a.count=(a.count||0)+nw.length}
   if(params.a==='list'&&params.c==='announce')d.messages=(d.messages||[]).concat(nw).sort((x,y)=>x.t-y.t)}
  return d;
 }
 async function get0(root,params){
  const u=await url(root);if(!u)throw new Error('not connected');
  if(demo())return demo().get(Object.assign({pass:pass()},params));
  // no fetch cache option here: on iPhone (Safari) it adds extra headers that Google's server refuses; a changing _ parameter avoids old copies instead
  // Google reserves the URL parameter name "c" on its script web apps, so the channel goes as "ch"
  const p2=Object.assign({},params);if(p2.c!=null){p2.ch=p2.c;delete p2.c}
  const q=new URLSearchParams(Object.assign({pass:pass()},p2,{_:Date.now()}));
  const r=await fetch(u+'?'+q);return r.json();
 }
 async function post(root,body){
  const u=await url(root);if(!u)throw new Error('not connected');
  if(demo())return demo().post(body);
  const r=await fetch(u,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)});return r.json();
 }
 const writer=()=>LS.get('kr-writer');
 async function login(root,code){const r=await post(root,{a:'login',code});if(r.ok)LS.set('kr-writer',{code,name:r.name,channels:r.channels});return r}
 function logout(){LS.del('kr-writer')}
 const canWrite=c=>{const w=writer();return !!(w&&w.channels&&w.channels.includes(c))};
 const seen=c=>Number(LS.get('kr-seen-'+c)||0);
 const markSeen=(c,t)=>{if(t>seen(c))LS.set('kr-seen-'+c,t)};
 function when(t){const d=new Date(t),n=new Date();
  const hm=d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
  if(d.toDateString()===n.toDateString())return hm;
  const y=new Date(n);y.setDate(n.getDate()-1);if(d.toDateString()===y.toDateString())return 'Yesterday';
  return d.toLocaleDateString('en-GB',{day:'numeric',month:'short'});}
 function day(t){const d=new Date(t),n=new Date();if(d.toDateString()===n.toDateString())return 'Today';
  const y=new Date(n);y.setDate(n.getDate()-1);if(d.toDateString()===y.toDateString())return 'Yesterday';
  return d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});}
 window.KRCH={CH,ORDER,url,get,post,writer,login,logout,canWrite,seen,markSeen,when,day,pass};
})();
