// Shared helpers for the KR Motorsport pages. Data comes from KR Live (live/data/).
window.KR=(()=>{
 const TEAMS={
  oknj:{name:'OKNJ & Mini Team',lead:'WSK Super Master, WSK Open, WSK Final Cup, ACI Italian Championship and the Trofeos.',
   classes:['OKN','OKNJ','MINI U10','MINI GR3'],not:['cotfa']},
  academy:{name:'Academy Team',lead:'Champions of the Future Academy: Mini 60, OK-N Junior and OK-N.',
   classes:['OKN','OKNJ','MINI 60'],only:['cotfa']},
  ok:{name:'OK & OKJ Team',lead:'FIA Karting, Champions of the Future and the Winter Series.',classes:['OK','OKJ']}};
 const COL={OKN:'#e10600',OKNJ:'#ff8a00',OK:'#1e6fff',OKJ:'#12b886','MINI U10':'#e64980','MINI GR3':'#9c36b5','MINI 60':'#e64980',KZ2:'#6b6e75'};
 // colour of each championship, as in the team calendar
 const SER={'wsk-sms':'#1f8a1f','wsk-open':'#7cc21f','wsk-final':'#0f5a2a','wsk-super':'#13a08a','cotf-winter':'#1fb3ea','cotf':'#0a74d6',
  cotfa:'#2846e0','fia-euro':'#ffb000','fia-world':'#e3171b','fia-wc':'#e3171b',aci:'#ff6a00',trofeo:'#8a22d6'};
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const get=async(root,u)=>{const k=root+u;if(window.KR_DATA&&KR_DATA[k]!=null)return JSON.parse(KR_DATA[k]);
  const r=await fetch(k+'?v='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error(k);return r.json()};
 const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome'}).format(Date.now());
 const D=d=>new Date(d+'T12:00:00Z');
 const fmt=(d,o)=>D(d).toLocaleDateString('en-GB',Object.assign({timeZone:'UTC'},o));
 const range=(a,b)=>{if(a===b)return fmt(a,{day:'numeric',month:'short'});const sm=a.slice(0,7)===b.slice(0,7);return sm?`${+a.slice(8)}–${+b.slice(8)} ${fmt(b,{month:'short'})}`:`${fmt(a,{day:'numeric',month:'short'})} – ${fmt(b,{day:'numeric',month:'short'})}`};
 const status=c=>{const t=today();return c.end<t?'done':c.start<=t?'now':'next'};
 const title=c=>c.test?(c.name==='Test'?'Test · '+c.track:c.name):c.name+(c.round?' · '+c.round:'');
 const chips=(cls,only)=>(cls||[]).filter(k=>!only||only.includes(k)||k==='MINI').map(k=>`<span class="chip" style="--c:${k==='MINI'?'#e64980':COL[k]||'#6b6e75'}">${k==='MINI'?'Mini':esc(k)}</span>`).join('');
 const teamOf=(c,t)=>{if(c.test)return c.team===t;const T=TEAMS[t];if(T.only)return T.only.includes(c.series);if(T.not&&T.not.includes(c.series))return false;return (c.classes||[]).some(k=>T.classes.includes(k))};
 // tests from the team calendar, shaped like races
 const tests=async root=>{try{return ((await get(root,'info/tests.json')).tests||[]).map(t=>Object.assign({series:'test',round:'',test:true},t))}catch(e){return []}};
 const byDate=(a,b)=>a.start<b.start?-1:a.start>b.start?1:0;
 SER.test='#fdc619';
 return {TEAMS,COL,SER,esc,get,today,fmt,range,status,title,chips,teamOf,tests,byDate};
})();
