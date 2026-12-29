// MeteoLux ANA publishes actual ELLX observations (CC0), not a forecast feed.
export const METAR_URL='https://metapi.ana.lu/api/v1/metweb/metar/ELLX';
export const MAX_LIVE_AGE=75*60*1000,MAX_CACHE_AGE=120*60*1000;
const MINUTE=60000;
function timeOf(day,hour,minute,now){
 if(day<1||day>31||hour>23||minute>59)return null;
 const clock=new Date(now), candidates=[];
 for(const shift of [-1,0,1]){
  const t=new Date(Date.UTC(clock.getUTCFullYear(),clock.getUTCMonth()+shift,day,hour,minute));
  if(t.getUTCDate()===day&&t.getUTCHours()===hour&&t.getUTCMinutes()===minute&&t.getTime()<=now+5*MINUTE)candidates.push(t.getTime());
 }
 return candidates.length?Math.max(...candidates):null;
}
const trend=/^(?:TEMPO|BECMG|NOSIG|RMK|PROB[0-9]{2}|FM[0-9]{4,6})$/;
const metWeather=/^[+-]?(?:VC)?(?:MI|PR|BC|DR|BL|SH|TS|FZ)?(?:DZ|RA|SN|SG|IC|PL|GR|GS|UP|BR|FG|FU|VA|DU|SA|HZ|PY|PO|SQ|FC|SS|DS){1,3}$/;
const cloudCover={FEW:25,SCT:50,BKN:75,OVC:100,VV:100};
export function parseMetar(raw,now=Date.now()){
 if(typeof raw!=='string'||raw.length>1000)return null;
 const tokens=raw.trim().toUpperCase().replace(/=+$/,'').split(/\s+/);if(['METAR','SPECI'].includes(tokens[0]))tokens.shift();
 if(tokens.shift()!=='ELLX')return null;const date=(tokens.shift()||'').match(/^(\d{2})(\d{2})(\d{2})Z$/);if(!date)return null;
 const observedAt=timeOf(...date.slice(1).map(Number),now);if(observedAt===null||now-observedAt>MAX_CACHE_AGE)return null;
 const end=tokens.findIndex(t=>trend.test(t));const obs=end<0?tokens:tokens.slice(0,end);if(obs.includes('NIL')||obs.includes('CNL'))return null;
 let cover=null,temperature=null,wind=null,visibility=null,cavok=false;const present=[];
 for(const t of obs){
  if(t==='CAVOK'){cover=0;visibility=10000;cavok=true;continue}
  if(['NSC','NCD','SKC','CLR'].includes(t)){cover=Math.max(cover??0,0);continue}
  const cloud=t.match(/^(FEW|SCT|BKN|OVC|VV)(?:\d{3}|\/\/\/)(?:CB|TCU|\/\/\/)?$/);if(cloud){cover=Math.max(cover??0,cloudCover[cloud[1]]);continue}
  const w=t.match(/^(?:\d{3}|VRB)(\d{2,3})(?:G\d{2,3})?(KT|MPS|KMH)$/);if(w){wind=+w[1]*(w[2]==='KT'?1.852:w[2]==='MPS'?3.6:1);continue}
  const temp=t.match(/^(M?\d{2})\/(?:M?\d{2}|\/\/)$/);if(temp){temperature=Number(temp[1].replace('M','-'));continue}
  if(/^\d{4}$/.test(t)&&visibility===null){visibility=t==='9999'?10000:+t;continue}
  if((metWeather.test(t)&&!t.includes('VC'))||t==='TS')present.push(t);
 }
 const snow=present.find(t=>/SN|SG/.test(t));const rain=present.find(t=>/RA|DZ/.test(t));const hail=present.find(t=>/GR|GS|PL/.test(t));const fog=present.find(t=>/FG|BR/.test(t));const other=present.find(t=>/UP|IC|FU|VA|DU|SA|HZ|PO|SQ|FC|SS|DS/.test(t));
 let state,label;if(snow){state='snow';label=snow.startsWith('+')?'Starker Schneefall':snow.startsWith('-')?'Leichter Schneefall':'Schneefall';if(rain)label='Schneeregen';}else if(rain){state='rain';label=rain.includes('FZ')?'Gefrierender Regen':rain.includes('DZ')?'Nieselregen':rain.startsWith('+')?'Starker Regen':rain.startsWith('-')?'Leichter Regen':'Regen';}else if(hail){state='rain';label='Hagel oder Eiskörner';}else if(fog){state='fog';label=fog.includes('FG')?'Nebel':'Dunst';}else if(other){state='unknown';label='Andere gemeldete Wettererscheinung';}else if(present.includes('TS')){state='cloudy';label='Gewitter, kein Niederschlag gemeldet';}else if(cover!==null){state=cover>=50?'cloudy':'clear';label=cover>=75?'Stark bewölkt':cover>=50?'Bewölkt':cover>0?'Leicht bewölkt':cavok?'Keine signifikante Wettererscheinung':'Klar';}else{return null;}
 // Visual model retains former semantic weather codes; precipitation mm is unknown in METAR.
 const current={temperature_2m:temperature,wind_speed_10m:wind,cloud_cover:cover??null,precipitation:null,rain:null,showers:null,snowfall:null,weather_code:state==='snow'?73:state==='rain'?61:state==='fog'?45:state==='cloudy'?3:state==='clear'?0:null,visibility};
 return {source:'MeteoLux · Luxemburg-Findel',station:'ELLX',observedAt,raw:raw.trim(),state,label,current};
}
export function newestMetar(payload,now=Date.now()){
 if(!Array.isArray(payload?.result))return null;
 return payload.result.slice(0,20).map(raw=>parseMetar(raw,now)).filter(Boolean).sort((a,b)=>b.observedAt-a.observedAt)[0]??null;
}
export function weatherStatus(report,now=Date.now(),networkOkay=false){
 if(!report||!Number.isFinite(report.observedAt)||report.observedAt>now+5*MINUTE||now-report.observedAt>MAX_CACHE_AGE)return'unavailable';
 if(now-report.observedAt>MAX_LIVE_AGE)return'stale';
 return networkOkay?'live':'cached';
}
