/* Fictional driving simulation. All prices/rates are game tuning, not advice
   or reliability promises for a real make. Existing local/cloud vehicle record
   gets an optional field; no extra server table/column or account scope. */
(()=>{
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const num=(v,d=0)=>v!=null&&Number.isFinite(Number(v))?Number(v):d;
 const round=(v,n=2)=>Number(v.toFixed(n));
 const kmText=n=>Math.max(0,Math.round(n)).toLocaleString('de-DE')+' km';
 function profile(v={}){
  v=v||{};
  const fuel=v.fuelType||v.fuel_type||(v.type==='van'?'diesel':'petrol'),ev=fuel==='electric';
  const model=!v.bodyStyle&&v.name?Object.values(window.LuxVehicles?.cars||{}).find(m=>m.name===v.name):null;
  const style=v.bodyStyle||model?.bodyStyle||v.type||'compact';
  const sport=['sport','coupe','supercar'].includes(style)||/sport|muscle|supercar/.test(v.catalogKey||'');
  const van=style==='van'||v.type==='van',suv=['suv','crossover','pickup','offroad'].includes(style)||v.type==='suv';
  const old=v.catalogKey==='starter_old';
  const category=sport?'Sportklasse':van?'Nutzfahrzeug':suv?'SUV / Crossover':'Alltagsklasse';
  const scale=sport?1.27:van?1.13:suv?1.08:1;
  const interval=ev?(sport?20000:24000):sport?10000:van?15000:fuel==='diesel'?20000:15000;
  const tireLife=(sport?30000:suv?40000:van?42000:45000)*(ev?.90:1);
  // A modest gradual percentage-point loss per real simulated kilometre.
  const wearPerKm=(ev?.00028:fuel==='diesel'?.00038:.00045)*scale;
  const riskFactor=(sport?1.17:van?1.12:suv?1.07:1)*(old?1.15:1);
  const routinePrice=(ev?90:fuel==='diesel'?155:130)+(sport?45:van?25:suv?20:0);
  const tirePrice=sport?360:suv?300:van?280:220;
  return {fuel,ev,category,interval,tireLife,wearPerKm,riskFactor,routinePrice,tirePrice};
 }
 function read(v={}){
  v=v||{};
  const p=profile(v),m=v.maintenance78,c=clamp(num(v.condition,100),0,100);
  // Unknown tyre history is deliberately conservative, not odometer-as-tyre-age.
  // Never downgrade an old save's original condition or force a fresh failure.
  if(!m||m.v!==1){const age=clamp((100-c)/100,0,1);return {v:1,tirePct:round(clamp(100-age*72,45,100),4),serviceKm:round(p.interval*Math.min(.72,age*1.35),3),conditionCarry:0,hazardKm:0}}
  return {v:1,tirePct:clamp(num(m.tirePct,100),0,100),serviceKm:clamp(num(m.serviceKm,0),0,p.interval*20),conditionCarry:clamp(num(m.conditionCarry,0),0,.00999999),hazardKm:clamp(num(m.hazardKm,0),0,.99999999)};
 }
 function ensure(v){if(!v)return null;const m=read(v);v.maintenance78=m;return m}
 function status(v={}){
  const p=profile(v),m=read(v),remaining=Math.max(0,p.interval-m.serviceKm),
   due=m.serviceKm>=p.interval,soon=remaining<=p.interval*.12,tireDue=m.tirePct<=20,tireCritical=m.tirePct<=8;
  return {profile:p,tirePct:m.tirePct,remaining,due,soon,tireDue,tireCritical,serviceKm:m.serviceKm,serviceText:due?'Service überfällig':soon?'Service bald fällig':'Service in '+kmText(remaining),
   warning:[due?'SERVICE FÄLLIG':soon?'SERVICE BALD':'',tireCritical?'REIFEN KRITISCH':tireDue?'REIFEN WECHSELN':''].filter(Boolean).join(' · ')};
 }
 function annualRate(v={}){
  v=v||{};
  const p=profile(v),s=status(v),age=clamp(num(v.mileageKm)/12000,0,20);
  // ADAC 2026: 2-year EV 2.1 / ICE 5.8, 5-year EV 10.3 / ICE 17.4 per
  // 1000 registered vehicles. 10-year all vehicles 31. Age via fictive
  // 12,000 km/year and extra rates are explicit simulation approximations.
  const [a,b,c]=p.ev?[2.1,10.3,20]:[5.8,17.4,31];
  const base=age<2?a*(.65+.175*age):age<5?a+(b-a)*(age-2)/3:age<10?b+(c-b)*(age-5)/5:c*(1+.035*(age-10));
  const overdue=clamp((s.serviceKm-p.interval)/p.interval,0,1.5);
  const worn=clamp((20-s.tirePct)/20,0,1);
  return clamp(base/1000*p.riskFactor*(1+.75*overdue)*(1+.40*worn),.0003,.12);
 }
 function hazardProbability(v,km){return -Math.expm1(-annualRate(v)*Math.max(0,num(km))/12000)}
 function breakdownReason(v,roll=Math.random()){
  const p=profile(v),s=status(v),r=clamp(num(roll,.5),0,.99999);
  const tireChance=s.tireDue?.24:.12;
  if(r<tireChance)return {component:'tyre',reason:'Reifenproblem · Druckverlust'};
  if(r<tireChance+.43)return {component:'battery12',reason:'12-V-System ausgefallen'};
  if(p.ev)return r<.86?{component:'electronics',reason:'Antriebselektronik gestört'}:{component:'cooling',reason:'Thermomanagement gestört'};
  if(r<.82)return {component:'engine',reason:p.fuel==='diesel'?'Einspritzung gestört':'Motorelektronik gestört'};
  return {component:'cooling',reason:'Kühlung gestört'};
 }
 function drivingStress({speed=0,acceleration=0,turnRate=0}={}){
  const s=Math.abs(num(speed)),a=Math.abs(num(acceleration)),corner=Math.abs(num(turnRate))*s;
  // Bounded game-only style multiplier: acceleration, heavy braking, high speed
  // and lateral load increase tyre wear, never per-key or per-frame wear.
  return clamp(1+.24*clamp((a-2.5)/8,0,1)+.26*clamp((corner-2)/7,0,1)+.20*clamp((s-16)/15,0,1),1,1.70);
 }
 function advance(v,drive={},rng=Math.random){
  if(!v)return null;const distance=clamp(num(drive.km),0,100000);if(!distance)return null;
  const p=profile(v),m=ensure(v),stress=drivingStress(drive);
  v.mileageKm=Math.max(0,num(v.mileageKm))+distance;
  m.tirePct=clamp(m.tirePct-distance*100/p.tireLife*stress,0,100);
  m.serviceKm=Math.min(p.interval*20,m.serviceKm+distance);
  const overdue=clamp((m.serviceKm-p.interval)/p.interval,0,1.5);
  m.conditionCarry+=distance*p.wearPerKm*(1+(stress-1)*.35)*(1+.40*overdue);
  const points=Math.floor((m.conditionCarry+1e-10)*100)/100;
  if(points>0){v.condition=round(clamp(num(v.condition,100)-points,0,100));m.conditionCarry=Math.max(0,m.conditionCarry-points)}
  m.hazardKm+=distance;let checkKm=Math.floor(m.hazardKm+1e-9);m.hazardKm=Math.max(0,m.hazardKm-checkKm);
  // Only actual travelled distance; no random time/frame checks, no parked
  // failures. One draw per completed kilometre, or aggregate for long tests.
  const chance=checkKm?hazardProbability(v,checkKm):0;
  let failure=null;if(checkKm&&!v.breakdown&&rng()<chance)failure=breakdownReason(v,rng());
  return {checkKm,chance,failure,stress};
 }
 function tireFactor(v){const t=read(v).tirePct;return t>=20?1:.86+.14*t/20}
 function quote(v,kind){
  if(!v)return {allowed:false,cost:0,reason:'Kein Fahrzeug.'};
  if(v.breakdown)return {allowed:false,cost:0,reason:'Zuerst die Panne in der Werkstatt beheben.'};
  const p=profile(v),m=read(v);
  if(kind==='routine')return m.serviceKm<100?{allowed:false,cost:0,reason:'Inspektion bereits frisch.'}:{allowed:true,cost:p.routinePrice};
  if(kind==='tires')return m.tirePct>=99.5?{allowed:false,cost:0,reason:'Reifen sind praktisch neu.'}:{allowed:true,cost:p.tirePrice};
  return {allowed:false,cost:0,reason:'Unbekannter Service.'};
 }
 function service(v,kind){
  const q=quote(v,kind);if(!q.allowed)return false;const m=ensure(v);
  if(kind==='routine')m.serviceKm=0;else m.tirePct=100;
  return true;
 }
 function afterRepair(v,full,previous){
  // The collision/body repair price still comes from 11.5.71. Repairing a
  // natural mechanical fault includes an inspection, but cannot create
  // new tyres; tyre puncture repair leaves tread wear intact.
  if(full&&previous?.source==='wear78'&&previous.component!=='tyre'){const m=ensure(v);m.serviceKm=0}
 }
 function compact(v){const s=status(v);return 'Reifen '+Math.round(s.tirePct)+'% · '+s.serviceText}
 function riskText(v){return (hazardProbability(v,12000)*100).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+'% / 12.000 km (Spielwert)'}
 function dealer(v){const p=profile(v);return (p.ev?'Weniger Antriebswartung':p.fuel==='diesel'?'Dieselwartung':'Benzinwartung')+' · '+p.category+' · Inspektion alle '+kmText(p.interval)+' · Pannenrisiko '+riskText(v)}
 window.LuxVehicleMaintenance78={version:'11.5.78',profile,read,ensure,status,advance,drivingStress,annualRate,hazardProbability,breakdownReason,tireFactor,quote,service,afterRepair,compact,dealer,riskText};
})();
