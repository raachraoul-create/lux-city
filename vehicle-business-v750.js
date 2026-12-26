import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {repairQuote,repairVehicle,damageLabel} from './vehicle-damage-v11571.js';
let q=setInterval(()=>{if(!window.LuxWorld||!window.LuxVehicles||!window.LuxPlayerCar750||!window.LuxSystems330||!window.LuxLife)return;clearInterval(q);
const W=LuxWorld,S=W.scene,V=LuxVehicles,pc=LuxPlayerCar750,M=(c,r=.7,m=.05,e=0,ei=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:ei}),dealer={x:-38,z:300,rot:Math.PI/2,door:{x:-29.6,z:300}},workshop={x:38,z:288,rot:-Math.PI/2,door:{x:29.6,z:288},bay:{x:24.5,z:288,rot:-Math.PI/2}},groups=[];
function A(g,m,x,y,z,p){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=false;o.receiveShadow=true;p.add(o);return o}
function sign(text,w=8,bg='#17212a'){let c=document.createElement('canvas');c.width=640;c.height=120;let x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,640,120);x.fillStyle='#f3b545';x.font='bold 40px Arial';x.textAlign='center';x.fillText(text,320,74);return new T.Mesh(new T.PlaneGeometry(w,1.5),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),side:T.DoubleSide}))}
function staticCar(p,x,z,col=0xe7e6e1){let g=new T.Group();A(new T.BoxGeometry(1.85,.52,4.0),M(col,.24,.30),0,.58,0,g);A(new T.BoxGeometry(1.55,.58,1.75),M(0x29404b,.10,.36),0,1.08,-.12,g);for(let sx of[-1,1])for(let zz of[-1.32,1.32]){let w=A(new T.CylinderGeometry(.31,.31,.18,18),M(0x111315,.82),sx*.96,.34,zz,g);w.rotation.z=Math.PI/2}g.position.set(x,0,z);p.add(g);return g}
function addCollision(cx,cz,w,d,rot,frontGap=3.2){let c=Math.cos(rot),s=Math.sin(rot);for(let lx=-w/2;lx<=w/2;lx+=2){for(let lz of[-d/2,d/2]){if(lz===d/2&&Math.abs(lx)<frontGap/2)continue;W.obstacles.push({x:cx+lx*c+lz*s,z:cz-lx*s+lz*c,r:1.0})}}for(let lz=-d/2+2;lz<d/2-1;lz+=2)for(let lx of[-w/2,w/2])W.obstacles.push({x:cx+lx*c+lz*s,z:cz-lx*s+lz*c,r:1.0})}
function buildDealer(){let g=new T.Group(),w=20,d=14,h=6.2,wall=M(0xd8d7d1,.76),dark=M(0x2b3237,.40,.38),glass=new T.MeshStandardMaterial({color:0x84b3c4,transparent:true,opacity:.38,roughness:.10,metalness:.18});A(new T.BoxGeometry(w,.18,d),M(0x5f6365,.88),0,.09,0,g);A(new T.BoxGeometry(w,.35,d),dark,0,h+.18,0,g);A(new T.BoxGeometry(.30,h,d),wall,-w/2,h/2,0,g);A(new T.BoxGeometry(.30,h,d),wall,w/2,h/2,0,g);A(new T.BoxGeometry(w,h,.30),wall,0,h/2,-d/2,g);for(let x of[-7,-3.5,3.5,7])A(new T.BoxGeometry(3.1,4.3,.08),glass,x,2.25,d/2+.03,g);A(new T.BoxGeometry(2.1,3.3,.10),M(0x39464d,.32,.32),0,1.65,d/2+.08,g);let sg=sign('LUX CITY AUTO',9.5);sg.position.set(0,5.25,d/2+.16);g.add(sg);staticCar(g,-5,0,0xe6e5df);staticCar(g,0,-.4,0x315f83);staticCar(g,5,.3,0x7b3c39);for(let x of[-6,0,6])A(new T.CylinderGeometry(.06,.06,5.4,8),dark,x,2.7,d/2+.25,g);g.position.set(dealer.x,0,dealer.z);g.rotation.y=dealer.rot;S.add(g);groups.push(g);addCollision(dealer.x,dealer.z,w,d,dealer.rot,2.8);let len=22.5,drv=A(new T.BoxGeometry(len,.05,6.0),M(0x3c4245,.94),-18.25,.04,dealer.z,S);drv.userData.businessAccess=true}
function buildWorkshop(){let g=new T.Group(),w=20,d=14,h=6.0,wall=M(0xc8c7c1,.80),dark=M(0x30373b,.42,.38),door=M(0x515a60,.42,.34);A(new T.BoxGeometry(w,.18,d),M(0x5b5e60,.90),0,.09,0,g);A(new T.BoxGeometry(w,.34,d),dark,0,h+.17,0,g);A(new T.BoxGeometry(.30,h,d),wall,-w/2,h/2,0,g);A(new T.BoxGeometry(.30,h,d),wall,w/2,h/2,0,g);A(new T.BoxGeometry(w,h,.30),wall,0,h/2,-d/2,g);for(let x of[-6,0,6]){A(new T.BoxGeometry(4.5,3.8,.11),door,x,1.92,d/2+.04,g);for(let y of[.8,1.55,2.30,3.05])A(new T.BoxGeometry(4.25,.055,.04),M(0x1c2226,.32,.40),x,y,d/2+.11,g)}let sg=sign('LUX CITY WERKSTATT',10);sg.position.set(0,5.22,d/2+.16);g.add(sg);for(let x of[-5,0,5]){A(new T.BoxGeometry(2.5,.12,.35),M(0x4c555a,.38,.46),x,.25,-1.0,g);A(new T.BoxGeometry(.18,1.0,.18),M(0x4c555a,.38,.46),x-1.0,.55,-1.0,g);A(new T.BoxGeometry(.18,1.0,.18),M(0x4c555a,.38,.46),x+1.0,.55,-1.0,g)}A(new T.BoxGeometry(6,.9,1.1),M(0x6f583f,.76),0,.45,-5.4,g);for(let x of[-7,-5.6,-4.2])A(new T.TorusGeometry(.43,.13,10,22),M(0x111315,.82),x,.55,-5.0,g).rotation.y=Math.PI/2;g.position.set(workshop.x,0,workshop.z);g.rotation.y=workshop.rot;S.add(g);groups.push(g);addCollision(workshop.x,workshop.z,w,d,workshop.rot,5.0);A(new T.BoxGeometry(22.5,.05,6.0),M(0x3c4245,.94),18.25,.04,workshop.z,S)}
buildDealer();buildWorkshop();LuxSystems330.doors.dealer=dealer.door;LuxSystems330.doors.workshop=workshop.door;
function hour(){return (+LuxLife.state.hour||0)+(+LuxLife.state.minute||0)/60}function dealerOpen(){let h=hour();return h>=8&&h<19}function workshopOpen(){let h=hour();return h>=7&&h<19}
function nearDealer(){return !pc.driving&&Math.hypot(W.player.position.x-dealer.door.x,W.player.position.z-dealer.door.z)<4.4}
function nearWorkshop(){let foot=!pc.driving&&Math.hypot(W.player.position.x-workshop.door.x,W.player.position.z-workshop.door.z)<4.4,car=pc.driving&&Math.hypot(pc.car.position.x-workshop.bay.x,pc.car.position.z-workshop.bay.z)<5.2;return foot||car}
let repairing=false;
async function repair(full=true){
 if(repairing)return false;let v=V.activeVehicle;if(!v)return alert('Kein Fahrzeug ausgewählt.');
 if(!workshopOpen())return alert('Werkstatt geschlossen · 07:00–19:00');
 if(Math.hypot(pc.car.position.x-workshop.bay.x,pc.car.position.z-workshop.bay.z)>12||Math.abs(pc.speed||0)>1.2)return alert('Stelle dein ausgewähltes Fahrzeug in der Servicebucht ab.');
 const quote=repairQuote(v,full);if(!quote.allowed)return alert(quote.reason);
 if((LuxLife.state.cash||0)<quote.cost)return alert('Nicht genug Privatgeld.');
 repairing=true;try{const previous=v.breakdown;LuxLife.addExpense(quote.cost);repairVehicle(v,full);window.LuxVehicleMaintenance78?.afterRepair(v,full,previous);V.save?.();await (window.LuxVehicleLife750||window.LuxVehicleLife740||window.LuxVehicleLife710)?.push?.(v);openWorkshop();return true}finally{repairing=false}
}
function serviceAccess(){
 if(!workshopOpen()){alert('Werkstatt geschlossen · 07:00–19:00');return false}
 if(!nearWorkshop()||Math.hypot(pc.car.position.x-workshop.bay.x,pc.car.position.z-workshop.bay.z)>12||Math.abs(pc.speed||0)>1.2){alert('Stelle dein ausgewähltes Fahrzeug in der Servicebucht ab.');return false}
 return true;
}
async function maintain(kind){
 if(repairing)return false;const v=V.activeVehicle,M=window.LuxVehicleMaintenance78;if(!M||!v||!serviceAccess())return false;
 const q=M.quote(v,kind);if(!q.allowed){alert(q.reason);return false}
 if((LuxLife.state.cash||0)<q.cost){alert('Nicht genug Privatgeld.');return false}
 repairing=true;try{
  // Atomic local service and single expense; existing owner-scoped save queue.
  if(!M.service(v,kind))return false;
  LuxLife.addExpense(q.cost);V.save?.();await (window.LuxVehicleLife750||window.LuxVehicleLife740)?.push?.(v);openWorkshop();return true
 }finally{repairing=false}
}
function openWorkshop(){
 if(!nearWorkshop())return alert('Geh zur Werkstatt oder fahr auf die Servicebucht.');
 if(!workshopOpen())return alert('Werkstatt geschlossen · 07:00–19:00');
 const v=V.activeVehicle,m=document.getElementById('modal'),b=document.getElementById('modalBody'),M=window.LuxVehicleMaintenance78;
 if(!m||!b)return;m.hidden=false;m.style.display='block';
 if(!v){b.innerHTML='<h2>🔧 Lux City Werkstatt</h2><p>Kein Fahrzeug ausgewählt.</p>';return}
 const mt=M?.status(v),small=repairQuote(v,false),full=repairQuote(v,true),routine=M?.quote(v,'routine'),tires=M?.quote(v,'tires');
 const button=(id,label,q)=>'<button id="'+id+'" '+(q?.allowed?'':'disabled')+' style="margin:3px 4px 3px 0">'+label+' · '+(q?.allowed?q.cost+' €':'—')+'</button>';
 b.innerHTML='<h2>🔧 Lux City Werkstatt</h2><p><b>'+v.name+'</b><br>Kilometer: '+Math.round(v.mileageKm??0).toLocaleString('de-DE')+' km · Zustand: '+Math.round(v.condition??100)+'%<br>Karosserie: '+damageLabel(v)+' · '+((v.fuelType||'petrol')==='electric'?'Akku ':'Tank ')+Math.round(v.energy??100)+'%'+(v.breakdown?'<br><b style="color:#ff9f7d">⚠ Panne: '+String(v.breakdown.reason||'Fahrzeugfehler')+'</b>':'')+'</p>'+
 (mt?'<section style="padding:12px;border:1px solid #ffffff44;border-radius:10px;background:#1f2930"><h3 style="margin:0 0 8px">Wartung & Reifen</h3><div style="font-size:13px">Reifenprofil (Spielwert) <b id="tirePercent78" style="color:'+(mt.tireDue?'#ffbf77':'#a8e4a4')+'">'+Math.round(mt.tirePct)+'%</b></div><div style="height:8px;margin:6px 0;border-radius:5px;background:#364149"><div style="height:100%;width:'+Math.max(0,Math.min(100,mt.tirePct))+'%;background:'+(mt.tireDue?'#da9a45':'#659e69')+';border-radius:5px"></div></div><b id="serviceStatus78">'+mt.serviceText+'</b><br><small>'+mt.profile.category+' · '+(mt.profile.ev?'Elektro':'Verbrenner')+' · Pannenrisiko '+M.riskText(v)+' · getrennt vom Unfallschaden</small><br>'+button('routineService78','INSPEKTION',routine)+button('newTires78','REIFENSATZ WECHSELN',tires)+'</section>':'')+
 '<h3>Fahrzeugzustand / Unfallschaden</h3>'+button('serviceSmall750','KLEINSERVICE',small)+button('serviceFull750','VOLLSTÄNDIG REPARIEREN',full)+'<p style="font-size:11px;color:#b8c5cc">Spielsimulation: Wartungsintervalle, Reifenwerte und Preise sind modellierte Richtwerte.</p>';
 const s=document.getElementById('serviceSmall750'),f=document.getElementById('serviceFull750'),r=document.getElementById('routineService78'),t=document.getElementById('newTires78');
 if(s)s.onclick=()=>repair(false);if(f)f.onclick=()=>repair(true);if(r)r.onclick=()=>maintain('routine');if(t)t.onclick=()=>maintain('tires')
}
function openDealer(){if(!nearDealer())return alert('Geh zum Eingang des Fahrzeughändlers.');if(!dealerOpen())return alert('Fahrzeughandel geschlossen · 08:00–19:00');V.openDealer?.()}
let prompt=document.createElement('div');prompt.id='vehicleBusinessPrompt750';prompt.style='position:fixed;left:50%;bottom:126px;transform:translateX(-50%);z-index:31;background:#0b111de8;color:#fff;padding:8px 12px;border-radius:9px;border:1px solid #ffffff33;font:bold 12px Arial;display:none;pointer-events:none';document.body.appendChild(prompt);
function nearActive(){if(nearDealer())return'dealer';if(nearWorkshop())return'workshop';return null}
addEventListener('keydown',e=>{if((e.code==='KeyE'||String(e.key).toLowerCase()==='e')&&!e.repeat){let n=nearActive();if(!n)return;e.preventDefault();e.stopImmediatePropagation();if(n==='dealer')openDealer();else if(Math.abs(pc.speed||0)<1.2)openWorkshop();else alert('Halte das Auto zuerst an.')}},{capture:true});
setInterval(()=>{let n=nearActive();prompt.style.display=n?'block':'none';if(n==='dealer')prompt.textContent=dealerOpen()?'E · FAHRZEUGHÄNDLER':'FAHRZEUGHÄNDLER GESCHLOSSEN';else if(n==='workshop')prompt.textContent=workshopOpen()?(pc.driving&&Math.abs(pc.speed||0)>=1.2?'AUTO ANHALTEN':'E · WERKSTATT'):'WERKSTATT GESCHLOSSEN'},140);
window.LuxVehicleBusiness750=window.LuxVehicleBusiness760=window.LuxVehicleBusiness800={version:'8.0.0',dealer,workshop,groups,nearDealer,nearWorkshop,nearActive,openDealer,openWorkshop,repair,maintain,dealerOpen,workshopOpen}},420);