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
 // closest airports, approx. km by road, any country (shown up to 350 km)
 const PLACE={'La Conca':['Muro Leccese (LE), Italy',[['Brindisi','BDS',80],['Bari','BRI',190]]],
  'Sarno':['Sarno (SA), Italy',[['Salerno','QSR',40],['Naples','NAP',45],['Rome Ciampino','CIA',230],['Rome Fiumicino','FCO',260],['Bari','BRI',280],['Pescara','PSR',300]]],
  'Viterbo':['Viterbo, Italy',[['Rome Fiumicino','FCO',100],['Rome Ciampino','CIA',110],['Perugia','PEG',130],['Florence','FLR',210],['Pescara','PSR',280],['Pisa','PSA',290],['Ancona','AOI',300],['Bologna','BLQ',300],['Naples','NAP',320]]],
  'Franciacorta':['Castrezzato (BS), Italy',[['Brescia','VBS',25],['Bergamo','BGY',40],['Milan Linate','LIN',75],['Verona','VRN',90],['Parma','PMF',110],['Milan Malpensa','MXP',120],['Lugano (CH)','LUG',130],['Venice','VCE',200],['Treviso','TSF',200],['Bologna','BLQ',210],['Genoa','GOA',220],['Turin','TRN',230],['Bolzano','BZO',230],['Zurich (CH)','ZRH',300],['Innsbruck (AT)','INN',330]]],
  'Lonato':['Lonato del Garda (BS), Italy',[['Brescia','VBS',20],['Verona','VRN',35],['Bergamo','BGY',80],['Parma','PMF',110],['Milan Linate','LIN',120],['Venice','VCE',160],['Treviso','TSF',160],['Milan Malpensa','MXP',160],['Bologna','BLQ',170],['Lugano (CH)','LUG',180],['Bolzano','BZO',190],['Genoa','GOA',250],['Turin','TRN',270],['Trieste','TRS',290],['Innsbruck (AT)','INN',290]]],
  'Triscina':['Castelvetrano (TP), Italy',[['Trapani','TPS',55],['Palermo','PMO',100],['Comiso','CIY',220],['Catania','CTA',280]]],
  'Cremona':['San Martino del Lago (CR), Italy',[['Parma','PMF',50],['Brescia','VBS',60],['Verona','VRN',90],['Bergamo','BGY',95],['Milan Linate','LIN',100],['Bologna','BLQ',130],['Milan Malpensa','MXP',150],['Lugano (CH)','LUG',170],['Genoa','GOA',190],['Venice','VCE',200],['Treviso','TSF',210],['Turin','TRN',230],['Florence','FLR',230],['Pisa','PSA',230],['Bolzano','BZO',240]]],
  'Ugento':['Ugento (LE), Italy',[['Brindisi','BDS',100],['Bari','BRI',210]]],
  'Campillos':['Campillos (Málaga), Spain',[['Málaga','AGP',75],['Seville','SVQ',115],['Granada','GRX',130],['Jerez','XRY',160],['Gibraltar (GI)','GIB',160],['Almería','LEI',260],['Faro (PT)','FAO',315]]],
  'Zuera':['Zuera (Zaragoza), Spain',[['Zaragoza','ZAZ',35],['Lleida','ILD',150],['Pamplona','PNA',180],['Logroño','RJL',190],['Pau (FR)','PUF',230],['Vitoria','VIT',250],['Reus','REU',250],['San Sebastián','EAS',260],['Tarbes-Lourdes (FR)','LDE',270],['Biarritz (FR)','BIQ',280],['Barcelona','BCN',300],['Bilbao','BIO',300]]],
  'Valencia':['Chiva (Valencia), Spain',[['Valencia','VLC',25],['Castellón','CDT',100],['Alicante','ALC',170],['Murcia','RMU',250],['Reus','REU',280],['Madrid','MAD',330]]],
  'Portimão':['Portimão, Portugal',[['Faro','FAO',75],['Beja','BYJ',130],['Lisbon','LIS',210],['Seville (ES)','SVQ',270]]],
  'Silverstone':['Silverstone, United Kingdom',[['Birmingham','BHX',65],['London Luton','LTN',75],['East Midlands','EMA',90],['London Heathrow','LHR',100],['London City','LCY',115],['London Stansted','STN',120],['London Gatwick','LGW',150],['Southampton','SOU',160],['London Southend','SEN',160],['Bristol','BRS',170],['Manchester','MAN',200],['Liverpool','LPL',210],['Cardiff','CWL',220],['Norwich','NWI',220],['Leeds Bradford','LBA',230],['Exeter','EXT',300]]],
  'Genk':['Genk, Belgium',[['Maastricht (NL)','MST',40],['Liège','LGG',60],['Eindhoven (NL)','EIN',70],['Brussels','BRU',90],['Antwerp','ANR',90],['Weeze (DE)','NRN',110],['Düsseldorf (DE)','DUS',120],['Charleroi','CRL',130],['Cologne Bonn (DE)','CGN',130],['Rotterdam (NL)','RTM',190],['Dortmund (DE)','DTM',190],['Amsterdam (NL)','AMS',200],['Luxembourg (LU)','LUX',220],['Lille (FR)','LIL',230],['Frankfurt Hahn (DE)','HHN',250],['Frankfurt (DE)','FRA',300]]],
  'Třinec':['Třinec, Czech Republic',[['Ostrava','OSR',50],['Žilina (SK)','ILZ',70],['Katowice (PL)','KTW',100],['Kraków (PL)','KRK',130],['Poprad (SK)','TAT',170],['Brno','BRQ',200],['Wrocław (PL)','WRO',250],['Bratislava (SK)','BTS',300],['Vienna (AT)','VIE',330]]],
  'Kristianstad':['Kristianstad, Sweden',[['Ronneby','RNB',70],['Ängelholm','AGH',80],['Malmö','MMX',100],['Växjö','VXO',120],['Copenhagen (DK)','CPH',130],['Halmstad','HAD',140],['Kalmar','KLR',170],['Jönköping','JKG',230],['Gothenburg','GOT',290],['Linköping','LPI',330]]],
  'Wackersdorf':['Wackersdorf, Germany',[['Nuremberg','NUE',95],['Karlovy Vary (CZ)','KLV',160],['Munich','MUC',190],['Prague (CZ)','PRG',230],['Linz (AT)','LNZ',240],['Salzburg (AT)','SZG',280],['Erfurt','ERF',280],['Memmingen','FMM',290],['Dresden','DRS',300],['Leipzig','LEJ',300],['Stuttgart','STR',310]]],
  'Bahrain':['Sakhir, Bahrain',[['Bahrain','BAH',30],['Dammam (SA)','DMM',110],['Al-Ahsa (SA)','HOF',170]]],
  'Coloane, Macau':['Coloane, Macau',[['Macau','MFM',10],['Zhuhai (CN)','ZUH',40],['Hong Kong (HK)','HKG',60],['Shenzhen (CN)','SZX',130],['Guangzhou (CN)','CAN',190]]]};
 Object.values(PLACE).forEach(v=>{v[1]=v[1].filter(x=>x[2]<=350).sort((a,b)=>a[2]-b[2])});
 ['La Conca, Muro Leccese','Muro Leccese'].forEach(k=>PLACE[k]=PLACE['La Conca']);PLACE['Leopard Circuit, Viterbo']=PLACE['Viterbo'];
 const venueOf=c=>VENUE[c.track]||(c.track&&c.track!=='TBA'?c.track:null);
 const placeOf=c=>PLACE[c.track]||null;
 const mapsDir=(to,from)=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(to)+(from?'&origin='+encodeURIComponent(from):'');
 const hotelsNear=c=>{const v=VENUE[c.track]||(c.track&&c.track!=='TBA'?c.track:null);return v?'https://www.google.com/maps/search/'+encodeURIComponent('hotels near '+v):null};
 return {TEAMS,COL,SER,esc,get,today,fmt,range,status,title,chips,teamOf,tests,byDate,hotelsNear,venueOf,placeOf,mapsDir};
})();
