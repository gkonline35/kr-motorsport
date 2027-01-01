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
  const DV=[{ref:2,name:'Glenn',phone:'iPhone · app',requested:now-5*864e5,status:'Approved',admin:true,writer:true,seen:now-60e3,me:true},{ref:3,name:'Dino Chiesa',phone:'iPhone · app',requested:now-4*864e5,status:'Approved',admin:true,seen:now-3*H},{ref:4,name:'Marco Rossi',phone:'Android · Chrome',requested:now-2*H,status:'Pending',admin:false,seen:0},{ref:5,name:'Old tablet',phone:'iPad · Safari',requested:now-40*864e5,status:'Blocked',admin:false,seen:0}];
  const DF={};const save=()=>{try{sessionStorage.setItem('kr-ch-demo',JSON.stringify(M.filter(x=>!x.f)))}catch(e){}};
  const read=c=>CH[c]&&(!CH[c].staff||!!window.KR_ME);
  return{get(p){if(p.a==='summary'){const o={};for(const c of ORDER){if(!read(c))continue;const m=M.filter(x=>x.c===c);o[c]={name:CH[c].name,last:m[m.length-1]||null,count:m.length,unread:m.filter(x=>x.t>seen(c)).length}}return{ok:true,channels:o}}
    if(p.a==='file')return this.file(p.id);
    if(!read(p.c))return{ok:false,error:'not allowed'};return{ok:true,channel:p.c,messages:M.filter(x=>x.c===p.c&&x.t>(+p.since||0))}},
   post(b){
    if(b.a==='devices')return{ok:true,devices:DV};
    if(b.a==='setdev'){const x=DV.find(d=>d.ref===b.target);if(x){if(b.writer!=null)x.writer=!!b.writer;else x.status=b.status}return{ok:true}}
    if(b.a==='request')return{ok:true,status:'pending'};
    const w=W['0000'];if(b.a==='login')return{ok:true,name:w[0],channels:w[1]};
    if(!w[1].includes(b.c))return{ok:false,error:'not allowed'};
    let f=null;if(b.a==='upload'){const id='demo'+Date.now();DF[id]={name:b.name,type:b.type,data:b.data};f={id,name:b.name,type:b.type,size:Math.round(String(b.data).length*3/4)}}
    else if(!String(b.text||'').trim())return{ok:false,error:'empty'};
    const m={id:Date.now(),t:Date.now(),c:b.c,n:w[0],x:String(b.text||'').slice(0,1000),l:'',team:b.team||'',auto:false,pin:false,f};M.push(m);save();return{ok:true,message:m}},
   file(id){const m=M.find(x=>x.f&&x.f.id===id);if(!m||!read(m.c)||!DF[id])return{ok:false,error:'not allowed'};return Object.assign({ok:true},DF[id])}}})());
 async function url(root){
  if(demo())return 'demo';
  if(URL_!==null)return URL_;
  try{const k=(root||'../')+'info/form.json';const pre=window.KR_DATA&&window.KR_DATA[k];
   const c=pre!=null?(typeof pre==='string'?JSON.parse(pre):pre):await (await fetch(k,{cache:'no-store'})).json();
   URL_=(c.channelsUrl||'').trim()}catch(e){URL_=''}
  return URL_;
 }
 // this phone's identity (made by gate.js); the server only gives staff channels to approved phones
 function devParams(){const d=window.KR_DEV||LS.get('kr-device');return d&&d.id?{dev:d.id,key:d.key}:{}}
 const pass=()=>!!window.KR_ME;

 // Automatic updates: the organiser-updates task already writes info/news.json; race news from the Channels launch on shows in Announcements
 const NEWS_FROM='2026-12-23';
 // team-only news (hotel, rooming list, travel): never in Announcements or on the start screen
 const teamOnly=n=>n.team===true||/\b(hotel|rooming|travel|flight|booking)\b/i.test(String(n.text||''));
 async function news(root){
  try{const k=(root||'../')+'info/news.json';const pre=window.KR_DATA&&window.KR_DATA[k];
   const j=pre!=null?(typeof pre==='string'?JSON.parse(pre):pre):await (await fetch(k+'?v='+Date.now(),{cache:'no-store'})).json();
   return (j.news||[]).filter(n=>n&&!teamOnly(n)&&n.date>=NEWS_FROM&&/race\/\?id=/.test(n.link||'')).map(n=>{
    const parts=String(n.text||'').split(' · ');const t=new Date(n.date+'T12:00:00').getTime();
    return{id:'news-'+n.date+'-'+n.text,t,c:'announce',n:'KR Motorsport',x:parts[0]+(parts.length>1?'\n'+parts.slice(1).join(' · '):''),l:(root||'../')+n.link,team:'',auto:true,pin:false,news:true}})}catch(e){return[]}
 }
 async function get(root,params){
  const d=await get0(root,params);
  if(d&&d.ok){const nw=await news(root);
   if(params.a==='summary'&&d.channels&&d.channels.announce){const a=d.channels.announce;for(const m of nw){if(!a.last||m.t>a.last.t)a.last=m}a.count=(a.count||0)+nw.length;a.unread=(a.unread||0)+nw.filter(m=>m.t>seen('announce')).length}
   if(params.a==='list'&&params.c==='announce')d.messages=(d.messages||[]).concat(nw).sort((x,y)=>x.t-y.t)}
  return d;
 }
 async function get0(root,params){
  const u=await url(root);if(!u)throw new Error('not connected');
  if(demo())return demo().get(Object.assign({},params));
  // no fetch cache option here: on iPhone (Safari) it adds extra headers that Google's server refuses; a changing _ parameter avoids old copies instead
  // Google reserves the URL parameter name "c" on its script web apps, so the channel goes as "ch"
  const p2=Object.assign({},params);if(p2.c!=null){p2.ch=p2.c;delete p2.c}
  const q=new URLSearchParams(Object.assign(devParams(),p2,{_:Date.now()}));
  const r=await fetch(u+'?'+q);return r.json();
 }
 async function post(root,body){
  const u=await url(root);if(!u)throw new Error('not connected');
  if(demo())return demo().post(body);
  const r=await fetch(u,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({},devParams(),body))});return r.json();
 }

 // Files: a writer picks a PDF / photo / Excel / Word file; photos are made smaller first (max 2000 px, JPEG)
 const MAX_FILE=10*1024*1024;
 const TYPES={'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/heic':'heic','image/gif':'gif',
  'application/vnd.ms-excel':'xls','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'xlsx',
  'application/msword':'doc','application/vnd.openxmlformats-officedocument.wordprocessingml.document':'docx'};
 const EXT={pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',heic:'image/heic',gif:'image/gif',
  xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
 const typeOf=f=>{const t=(f.type||'').toLowerCase();if(TYPES[t])return t;const e=(String(f.name||'').split('.').pop()||'').toLowerCase();return EXT[e]||t};
 const b64=blob=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=()=>no(r.error);r.readAsDataURL(blob)});
 async function shrink(file){
  // photos: draw on a canvas at max 2000 px and save as JPEG (keeps them well under the limit and quick to load)
  try{const url=URL.createObjectURL(file);const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url});
   const sc=Math.min(1,2000/Math.max(img.naturalWidth,img.naturalHeight));const w=Math.max(1,Math.round(img.naturalWidth*sc)),h=Math.max(1,Math.round(img.naturalHeight*sc));
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(img,0,0,w,h);URL.revokeObjectURL(url);
   const out=await new Promise(ok=>cv.toBlob(ok,'image/jpeg',0.85));if(!out)return null;
   const base=String(file.name||'Photo').replace(/\.[^.]+$/,'')||'Photo';return{blob:out,name:(/^image\.?$/i.test(base)?'Photo':base)+'.jpg',type:'image/jpeg'}}catch(e){return null}
 }
 async function prepare(file){
  let type=typeOf(file);if(!TYPES[type])throw new Error('file type');
  let blob=file,name=file.name||'File';
  if(/^image\/(jpeg|png|webp|heic)$/.test(type)){const s=await shrink(file);if(s){blob=s.blob;name=s.name;type=s.type}}
  if(blob.size>MAX_FILE)throw new Error('too big');
  return{blob,name,type,size:blob.size};
 }
 async function upload(root,{code,c,text,team,file}){
  const f=await prepare(file);
  return post(root,{a:'upload',code,c,text:text||'',team:team||'',name:f.name,type:f.type,data:await b64(f.blob)});
 }
 const FC=new Map();   // files already opened on this phone (kept while the page is open)
 async function file(root,id){
  if(FC.has(id))return FC.get(id);
  const d=await get(root,{a:'file',id});if(!d.ok)throw new Error(d.error||'not allowed');
  const bin=atob(d.data),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  const r={name:d.name,type:d.type,blob:new Blob([u8],{type:d.type})};r.url=URL.createObjectURL(r.blob);FC.set(id,r);return r;
 }
 // ---- speed: keep the last answers on the phone and show them at once; the fresh answer follows (Google needs ~2 s)
 const CK='kr-ch-cache-';
 const cache={get(k){try{return JSON.parse(localStorage.getItem(CK+k)||'null')}catch(e){return null}},
  set(k,v){try{localStorage.setItem(CK+k,JSON.stringify(v))}catch(e){}},
  clear(){try{Object.keys(localStorage).filter(k=>k.indexOf(CK)===0).forEach(k=>localStorage.removeItem(k))}catch(e){}}};
 async function summary(root,cb){
  const old=cache.get('summary');if(old&&old.ok){try{cb(old,true)}catch(e){}}
  const d=await get(root,{a:'summary',s:JSON.stringify(Object.fromEntries(ORDER.map(c=>[c,seen(c)])))});if(d&&d.ok)cache.set('summary',d);cb(d,false);
 }
 const fileCached=id=>FC.has(id)?FC.get(id).url:null;
 const preview=m=>m?(String(m.x||'').split('\n')[0]||(m.f?'📎 '+m.f.name:'')):'';
 const size=n=>n>=1048576?(n/1048576).toFixed(1).replace('.0','')+' MB':Math.max(1,Math.round(n/1024))+' KB';
 // writing is per phone: an admin ticks Writer on the Phones page; old writer codes no longer count
 const writer=()=>{if(window.KR_CH_DEMO)return{code:'',dev:true,name:'Glenn',channels:['team','announce','oknj','ok']};const w=LS.get('kr-writer');if(w&&!w.dev){LS.del('kr-writer');return null}return w};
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
 window.KRCH={CH,ORDER,url,get,post,writer,login,logout,canWrite,seen,markSeen,when,day,pass,upload,file,fileCached,preview,size,prepare,MAX_FILE,cache,summary};
})();
