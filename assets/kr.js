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
 const VENUE={'La Conca':'International Circuit La Conca, Muro Leccese','La Conca, Muro Leccese':'International Circuit La Conca, Muro Leccese','Muro Leccese':'International Circuit La Conca, Muro Leccese',
  'Sarno':'Circuito Internazionale Napoli, Sarno','Viterbo':'Circuito Internazionale di Viterbo','Leopard Circuit, Viterbo':'Circuito Internazionale di Viterbo',
  'Franciacorta':'Franciacorta Karting Track, Castrezzato','Lonato':'South Garda Karting, Lonato del Garda','Triscina':'Circuito Internazionale Triscina, Castelvetrano',
  'Cremona':'Cremona Circuit, San Martino del Lago','Ugento':'Pista Salentina, Ugento','Campillos':'KartCenter Campillos','Zuera':'Circuito Internacional de Zuera',
  'Valencia':'Kartódromo Internacional Lucas Guerrero, Chiva','Portimão':'Kartódromo Internacional do Algarve, Portimão','Silverstone':'Silverstone Karting',
  'Genk':'Karting Genk','Třinec':'Steel Ring, Třinec','Kristianstad':'Kristianstad Karting','Wackersdorf':'Prokart Raceland Wackersdorf',
  'Bahrain':'Bahrain International Kart Circuit, Sakhir','Coloane, Macau':'Macau Coloane Karting Circuit'};
 // town / country of each circuit and the closest airports (approx. km by road)
 const PLACE={'La Conca':['Muro Leccese (LE), Italy',[['Brindisi','BDS',80],['Bari','BRI',190]]],
  'Sarno':['Sarno (SA), Italy',[['Salerno','QSR',40],['Naples','NAP',45]]],
  'Viterbo':['Viterbo, Italy',[['Rome Fiumicino','FCO',100],['Rome Ciampino','CIA',110],['Perugia','PEG',130]]],
  'Franciacorta':['Castrezzato (BS), Italy',[['Brescia','VBS',25],['Bergamo','BGY',40],['Milan Linate','LIN',75],['Verona','VRN',90],['Parma','PMF',110],['Milan Malpensa','MXP',120]]],
  'Lonato':['Lonato del Garda (BS), Italy',[['Brescia','VBS',20],['Verona','VRN',35],['Bergamo','BGY',80],['Parma','PMF',110],['Milan Linate','LIN',120],['Venice','VCE',160],['Treviso','TSF',160],['Milan Malpensa','MXP',160],['Bologna','BLQ',170]]],
  'Triscina':['Castelvetrano (TP), Italy',[['Trapani','TPS',55],['Palermo','PMO',100]]],
  'Cremona':['San Martino del Lago (CR), Italy',[['Parma','PMF',50],['Brescia','VBS',60],['Verona','VRN',90],['Bergamo','BGY',95],['Milan Linate','LIN',100],['Bologna','BLQ',130],['Milan Malpensa','MXP',150]]],
  'Ugento':['Ugento (LE), Italy',[['Brindisi','BDS',100]]],
  'Campillos':['Campillos (Málaga), Spain',[['Málaga','AGP',75],['Seville','SVQ',115],['Granada','GRX',130],['Jerez','XRY',160],['Gibraltar','GIB',160]]],
  'Zuera':['Zuera (Zaragoza), Spain',[['Zaragoza','ZAZ',35],['Pamplona','PNA',180]]],
  'Valencia':['Chiva (Valencia), Spain',[['Valencia','VLC',25],['Castellón','CDT',100],['Alicante','ALC',170]]],
  'Portimão':['Portimão, Portugal',[['Faro','FAO',75]]],
  'Silverstone':['Silverstone, United Kingdom',[['Birmingham','BHX',65],['London Luton','LTN',75],['East Midlands','EMA',90],['London Heathrow','LHR',100],['London City','LCY',115],['London Stansted','STN',120],['London Gatwick','LGW',150],['Bristol','BRS',170]]],
  'Genk':['Genk, Belgium',[['Maastricht','MST',40],['Liège','LGG',60],['Eindhoven','EIN',70],['Brussels','BRU',90],['Antwerp','ANR',90],['Weeze','NRN',110],['Düsseldorf','DUS',120],['Charleroi','CRL',130],['Cologne Bonn','CGN',130]]],
  'Třinec':['Třinec, Czech Republic',[['Ostrava','OSR',50],['Katowice','KTW',100],['Kraków','KRK',130]]],
  'Kristianstad':['Kristianstad, Sweden',[['Ronneby','RNB',70],['Ängelholm','AGH',80],['Malmö','MMX',100],['Växjö','VXO',120],['Copenhagen','CPH',130],['Halmstad','HAD',140],['Kalmar','KLR',170]]],
  'Wackersdorf':['Wackersdorf, Germany',[['Nuremberg','NUE',95],['Munich','MUC',190]]],
  'Bahrain':['Sakhir, Bahrain',[['Bahrain','BAH',30],['Dammam','DMM',110]]],
  'Coloane, Macau':['Coloane, Macau',[['Macau','MFM',10],['Zhuhai','ZUH',40],['Hong Kong','HKG',60],['Shenzhen','SZX',130],['Guangzhou','CAN',190]]]};
 // only airports within 200 km of the track
 Object.values(PLACE).forEach(v=>{v[1]=v[1].filter(x=>x[2]<=200).sort((a,b)=>a[2]-b[2])});
 ['La Conca, Muro Leccese','Muro Leccese'].forEach(k=>PLACE[k]=PLACE['La Conca']);PLACE['Leopard Circuit, Viterbo']=PLACE['Viterbo'];
 const venueOf=c=>VENUE[c.track]||(c.track&&c.track!=='TBA'?c.track:null);
 const placeOf=c=>PLACE[c.track]||null;
 const mapsDir=(to,from)=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(to)+(from?'&origin='+encodeURIComponent(from):'');
 const hotelsNear=c=>{const v=VENUE[c.track]||(c.track&&c.track!=='TBA'?c.track:null);return v?'https://www.google.com/maps/search/'+encodeURIComponent('hotels near '+v):null};
 return {TEAMS,COL,SER,esc,get,today,fmt,range,status,title,chips,teamOf,tests,byDate,hotelsNear,venueOf,placeOf,mapsDir};
})();
