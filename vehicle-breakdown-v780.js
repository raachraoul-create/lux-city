(()=>{let q=setInterval(()=>{let W=window.LuxWorld,V=window.LuxVehicles,pc=window.LuxPlayerCar840,B=window.LuxVehicleBusiness760||window.LuxVehicleBusiness750,L=window.LuxLife;if(!W||!V||!pc?.car||!B?.workshop||!L)return;clearInterval(q);init(W,V,pc,B,L)},350);
function init(W,V,pc,B,L){
 let lastNotice=0,towing=false;
 const box=document.createElement('div');box.id='breakdown780';box.style='position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:72;background:#491919ed;color:#fff;border:1px solid #ff8a6f66;border-radius:12px;padding:9px 11px;font:800 11px Arial;display:none;box-shadow:0 8px 25px #0008';box.innerHTML='<span id="breakdownText780">⚠ Fahrzeugpanne</span> <button id="tow780" style="margin-left:8px;padding:6px 8px;background:#f0a51a;color:#111">ABSCHLEPPDIENST</button>';document.body.appendChild(box);
 function active(){return V.activeVehicle}
 function towCost(){
   let d=Math.hypot(pc.car.position.x-B.workshop.bay.x,pc.car.position.z-B.workshop.bay.z);
   return d<12?0:Math.max(90,Math.min(480,Math.round(70+d*.42)))
 }
 async function save(v){V.save?.();await (window.LuxVehicleLife750||window.LuxVehicleLife740)?.push?.(v)}
 function trigger(v,reason,details=null){
   if(!v||v.breakdown)return false;
   v.breakdown={reason:reason||'Fahrzeugfehler',at:Date.now(),x:pc.car.position.x,z:pc.car.position.z,...(details?{source:details.source,component:details.component}:{})};
   V.save?.();save(v);lastNotice=Date.now();render();return true
 }
 async function tow(){
   let v=active();if(!v?.breakdown||towing)return;
   let cost=towCost();if((L.state.cash||0)<cost)return alert('Nicht genug Privatgeld für den Abschleppdienst · '+cost.toLocaleString('de-DE')+' €');
   if(!cost){B.openWorkshop?.();return}
   towing=true;try{if(pc.driving)pc.enter();
   L.addExpense(cost);
   pc.setPose(B.workshop.bay.x,B.workshop.bay.z,B.workshop.bay.rot||0);
   v.parkedX=B.workshop.bay.x;v.parkedZ=B.workshop.bay.z;v.parkedRot=B.workshop.bay.rot||0;v.parkingType='workshop';v.parkingLabel='Werkstatt · Servicebucht';
   await save(v);render();setTimeout(()=>B.openWorkshop?.(),120)}finally{towing=false}
 }
 function render(){
   let v=active(),on=!!v?.breakdown;box.style.display=on?'block':'none';
   if(on){document.getElementById('breakdownText780').textContent='⚠ '+v.breakdown.reason+' · Abschleppen '+towCost().toLocaleString('de-DE')+' €'}
 }
 document.getElementById('tow780').onclick=tow;
 addEventListener('luxcity:vehicle-wear-check',e=>{
   const v=e.detail?.vehicle,f=e.detail?.failure;
   if(!v||v!==active()||v.breakdown||!f?.reason)return;
   trigger(v,f.reason,{source:'wear78',component:f.component}); });
 addEventListener('luxcity:car-impact',e=>{
   let v=active();if(!v||v.breakdown)return;let c=Number(v.condition??100),sp=Number(e.detail?.speed||0);
   if(e.detail?.damage&&c<18&&sp>=18&&Math.random()<(c<8?.18:.06))trigger(v,'Unfallschaden · Fahrzeug nicht fahrbereit',{source:'impact',component:'body'})
 });
 setInterval(render,400);
 window.LuxVehicleBreakdown780={version:'11.5.78',trigger,tow,towCost,get active(){return active()?.breakdown||null}}
}})();
