import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {createCarBody} from './vehicle-shell-v1200.js?b=20261223v62';
import {applyVehicleImpact,conditionSpeedFactor,damageLabel,readDamage} from './vehicle-damage-v11571.js?b=parts71b';
import {updateDamageVisual} from './vehicle-damage-visual-v11571.js?b=parts71b';
let q=setInterval(()=>{if(!window.LuxWorld)return;clearInterval(q);const W=LuxWorld,M=(c,r=.28,m=.28,e=0,ei=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:ei}),car=new T.Group(),visual=new T.Group(),A=(g,m,x,y,z,p=visual)=>{let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
// The legacy meshes face -Z; physics, saved steering heading and lights use +Z.
visual.name='PlayerVehicleVisual';visual.rotation.y=Math.PI;car.add(visual);
function shell(){const p=[[-2.38,.48],[-2.25,.70],[-1.70,.86],[-1.18,.94],[-.72,1.37],[-.28,1.48],[.55,1.45],[1.10,1.12],[1.72,.88],[2.25,.73],[2.38,.48]];const body=createCarBody(1.88,p,0xf4f4f1,1.48,.36,'sedan');body.userData.playerPaint=true;visual.add(body)}
function wheel(x,z,front){let g=new T.Group();g.position.set(x,.39,z);visual.add(g);let tire=A(new T.TorusGeometry(.275,.085,10,26),M(0x101214,.78,.02),0,0,0,g);tire.rotation.y=Math.PI/2;let disc=A(new T.CylinderGeometry(.18,.18,.035,22),M(0x888d90,.3,.55),0,0,0,g);disc.rotation.z=Math.PI/2;A(new T.CylinderGeometry(.065,.065,.05,16),M(0xc2c6c9,.2,.76),0,0,0,g).rotation.z=Math.PI/2;for(let k=0;k<5;k++){let sp=A(new T.BoxGeometry(.025,.29,.035),M(0xbfc4c7,.2,.72),0,0,0,g);sp.rotation.x=k*Math.PI/5}g.userData.front=front;return g}
shell();let visual720=new T.Group();visual.add(visual720);let addV=(g,m,x,y,z)=>A(g,m,x,y,z,visual720);
addV(new T.BoxGeometry(1.55,.09,.06),M(0x1c2226,.20,.48),0,.50,-2.38);for(let x of[-.45,-.15,.15,.45])addV(new T.BoxGeometry(.018,.08,.035),M(0xb8bec2,.18,.62),x,.51,-2.42);
for(let sx of[-1,1]){addV(new T.BoxGeometry(.19,.035,.025),M(0xbec3c6,.20,.65),sx*.97,.92,-.44);addV(new T.BoxGeometry(.19,.035,.025),M(0xbec3c6,.20,.65),sx*.97,.92,.52)}
let chargeFlap=addV(new T.BoxGeometry(.30,.19,.018),M(0x2b4d63,.16,.48),-.89,.74,.92),exhaust=addV(new T.CylinderGeometry(.038,.048,.28,10),M(0x777d80,.28,.62),.50,.34,2.29);exhaust.rotation.x=Math.PI/2;chargeFlap.rotation.y=Math.PI/2;chargeFlap.scale.set(.55,.74,.45);chargeFlap.userData.playerPaint=true;
let glass=M(0x1f313b,.06,.42),dark=M(0x171b1e,.22,.5),trim=M(0xbfc3c5,.2,.62),plate=M(0xf1ead1,.46,.08),wheels=[];for(let sx of[-1,1]){A(new T.BoxGeometry(.16,.10,.25),dark,sx*1.06,1.08,-.55);for(let zz of[-.46,.56])A(new T.BoxGeometry(.22,.045,.035),trim,sx*.97,.90,zz);wheels.push(wheel(sx*.99,-1.48,true),wheel(sx*.99,1.48,false))}
let rears=[];for(let x of[-.58,.58]){A(new T.BoxGeometry(.46,.10,.045),M(0xf8fbff,.08,.12,0xffffff,.62),x,.72,-2.36);rears.push(A(new T.BoxGeometry(.46,.11,.045),M(0xc61d27,.12,.06,0xff1018,.38),x,.70,2.36));A(new T.BoxGeometry(.075,.055,.035),M(0xffa02a,.18,.1,0xff8a10,.12),x,.64,-2.38)}
A(new T.BoxGeometry(1.22,.11,.055),dark,0,.51,-2.36);A(new T.BoxGeometry(1.45,.12,.055),dark,0,.50,2.36);A(new T.BoxGeometry(.72,.15,.035),plate,0,.43,-2.41);A(new T.BoxGeometry(.72,.15,.035),plate,0,.43,2.41);for(let sx of[-1,1])for(let zz of[-1.48,1.48]){let arch=A(new T.TorusGeometry(.36,.034,6,20,Math.PI),M(0xf4f4f1,.18,.34),sx*.955,.43,zz);arch.userData.playerPaint=true;arch.rotation.y=Math.PI/2;arch.rotation.z=0}
// New body already contains lamps, handles, and grille. Retain animated wheel
// and actual powertrain details, hide legacy overlapping exterior cubes.
for(const o of visual.children){if(o.isMesh&&!wheels.includes(o)&&o!==chargeFlap&&o!==exhaust)o.visible=false}
visual720.traverse(o=>{if(o.isMesh&&o!==chargeFlap&&o!==exhaust)o.visible=false});
car.userData.wheels710=wheels;car.userData.playerCar=true;car.userData.halfW=1.06;car.userData.halfL=2.45;car.position.set(12,0,28);W.scene.add(car);let driving=false,speed=0,steer=0,currentType='compact',maxSpeed=24;
function activeVehicle(){return window.LuxVehicles?.activeVehicle||null}
let visualBodyStyle='sedan';
function updateVisualBody(style,hex){
 if(!['sedan','hatch','suv','crossover','coupe','sport','wagon','pickup','van'].includes(style))style='sedan';
 const old=car.getObjectByName('VehicleBody1200');
 if(old&&visualBodyStyle===style){old.userData.bodyPaint?.color?.setHex(hex);return}
 const paint=old?.userData.bodyPaint||null;
 const profile=[[-2.38,.48],[-2.25,.70],[-1.70,.86],[-1.18,.94],[-.72,1.37],[-.28,1.48],[.55,1.45],[1.10,1.12],[1.72,.88],[2.25,.73],[2.38,.48]];
 const next=createCarBody(1.88,profile,hex,1.48,.36,style,paint);next.userData.playerPaint=true;
 if(old){old.removeFromParent();old.traverse(o=>{o.geometry?.dispose?.();if(o.material&&o.material!==paint){if(Array.isArray(o.material))o.material.filter(m=>m!==paint).forEach(m=>m.dispose?.());else o.material.dispose?.()}})}
 visual.add(next);visualBodyStyle=style
}
function fuelType(){let v=activeVehicle();return v?.fuelType||v?.fuel_type||'electric'}function syncPowertrain(){let ft=fuelType();if(typeof chargeFlap!=='undefined')chargeFlap.visible=ft==='electric';if(typeof exhaust!=='undefined')exhaust.visible=ft!=='electric'}function applyVehicle(type){currentType=type||'compact';let v=activeVehicle(),style=v?.bodyStyle||currentType,cfg={compact:[.96,.96,.96,24],van:[1.05,1.15,1.10,19],suv:[1.08,1.10,1.05,22]}[currentType]||[1,1,1,24];if(style==='sport')cfg=[1.00,.88,1.04,27];else if(style==='wagon')cfg=[1.00,1.00,1.07,23];else if(style==='crossover')cfg=[1.06,1.08,1.03,22];else if(style==='hatch')cfg=[.93,.96,.91,24];car.scale.set(cfg[0],cfg[1],cfg[2]);maxSpeed=cfg[3];updateVisualBody(style,Number(v?.colorHex??0xf4f4f1));syncPowertrain();applyPaint();window.dispatchEvent(new CustomEvent('luxcity:vehicle-style',{detail:{style,colorHex:Number(v?.colorHex??0xf4f4f1)}}))}
function applyPaint(){let v=activeVehicle(),hex=Number(v?.colorHex??0xf4f4f1),style=v?.bodyStyle||v?.type||'sedan';car.userData.bodyStyle=style;car.traverse(o=>{if(o.userData?.playerPaint){const m=o.userData.bodyPaint||o.material;if(m?.color)m.color.setHex(hex)}})}function canDrive(){let v=activeVehicle();return !v||(Number(v.energy??100)>0&&!v.breakdown)}
function setPose(x,z,rot=car.rotation.y){if(!Number.isFinite(x)||!Number.isFinite(z))return false;speed=0;steer=0;car.position.set(x,0,z);car.rotation.set(0,Number.isFinite(rot)?rot:0,0);if(driving){W.player.position.copy(car.position);W.yaw=car.rotation.y}return true}
function restoreParked(v=activeVehicle()){
 if(!v||driving)return false;
 const rawX=v.parkedX??v.parked_x,rawZ=v.parkedZ??v.parked_z;
 let x=rawX==null||rawX===''?NaN:Number(rawX),z=rawZ==null||rawZ===''?NaN:Number(rawZ),rot=Number(v.parkedRot??v.parked_rot);
 if(!Number.isFinite(x)||!Number.isFinite(z)){
  const id=window.LuxCivic404?.state?.home?.id,slot=window.LuxParking740?.slots?.find(s=>s.id==='home-'+id);
  if(!slot)return false;
  x=slot.x;z=slot.z;rot=slot.rot;
 }
 const heading=Number.isFinite(rot)?rot:0,spot=safeRingParking(x,z,heading);
 return spot?setPose(spot.x,spot.z,heading):false
}
function entryDistance(){return driving||car.visible===false||window.LuxHomes520?.inside||window.LuxInteriors530?.inside?Infinity:Math.hypot(W.player.position.x-car.position.x,W.player.position.z-car.position.z)}
function parkAt(slot){if(!slot||!driving)return false;setPose(slot.x,slot.z,slot.rot||0);let v=activeVehicle();if(v){v.parkedX=slot.x;v.parkedZ=slot.z;v.parkedRot=slot.rot||0;v.parkingType=slot.type||'parking';v.parkingLabel=slot.label||'Stellplatz';window.LuxVehicles?.save?.()}driving=false;W.player.visible=true;let y=car.rotation.y;W.player.position.set(car.position.x-Math.cos(y)*2.0,0,car.position.z+Math.sin(y)*2.0);W.yaw=y;return true}
function enter(){if(window.LuxHomes520?.inside)return;let d=Math.hypot(W.player.position.x-car.position.x,W.player.position.z-car.position.z);if(!driving){if(entryDistance()>3.6)return;if(!canDrive())return alert(activeVehicle()?.breakdown?'Fahrzeug nicht fahrbereit · Werkstatt oder Abschleppdienst.':(fuelType()==='electric'?'Akku':'Tank')+' ist leer.');driving=true;W.player.visible=false;speed=0}else{driving=false;speed=0;steer=0;W.player.visible=true;let y=car.rotation.y;W.player.position.set(car.position.x-Math.cos(y)*2.15,0,car.position.z+Math.sin(y)*2.15);W.yaw=y}}
addEventListener('keydown',e=>{if((e.code==='KeyE'||String(e.key).toLowerCase()==='e')&&!e.repeat&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)){if(window.LuxFuelStation710?.nearActive?.()||window.LuxParking740?.nearActive?.())return;if(driving||entryDistance()<=3.6){e.preventDefault?.();e.stopImmediatePropagation?.();enter()}}});let prompt=document.createElement('div');prompt.id='carPrompt710';prompt.style='position:fixed;left:50%;bottom:60px;transform:translateX(-50%);z-index:26;background:#0b111de8;color:#fff;padding:8px 12px;border-radius:9px;border:1px solid #ffffff33;font:bold 13px Arial;display:none;pointer-events:none';document.body.appendChild(prompt);
let h=document.getElementById('hud'),btn;if(h){btn=document.createElement('button');btn.id='car710';btn.textContent='AUTO / E';btn.onclick=enter;h.appendChild(btn)}
setInterval(()=>{let d=Math.hypot(W.player.position.x-car.position.x,W.player.position.z-car.position.z),near=entryDistance()<=3.6;if(btn)btn.style.display=(driving||near)?'':'none';prompt.style.display=near?'block':'none';if(near)prompt.textContent='E · EINSTEIGEN · '+(fuelType()==='electric'?'ELEKTRO':fuelType()==='diesel'?'DIESEL':'BENZIN')+(activeVehicle()?.bodyDamage71?' · '+damageLabel(activeVehicle()):'')+(window.LuxVehicleMaintenance78?.status(activeVehicle()||{}).warning?' · '+window.LuxVehicleMaintenance78.status(activeVehicle()||{}).warning:'')},160);
let impactAt=0,stuckFrames=0;
function collision(){return window.LuxCollision500||window.LuxCollision471}
function ringDepth(x,z,yaw=car.rotation.y){
 const C=collision(),depth=C?.solidVehicleDepth||C?.ringVehicleDepth;return depth?.(x,z,yaw,car.userData.halfW*Math.abs(car.scale.x)+.05,car.userData.halfL*Math.abs(car.scale.z)+.05)||0
}
function ringMotionBlocked(x,z,yaw,startDepth=0){const d=ringDepth(x,z,yaw);return d>1e-6&&(startDepth<=1e-6||d>=startDepth-.00001)}
function safeRingParking(x,z,rot){
 if(!ringDepth(x,z,rot))return{x,z};
 const C=collision();if(!C)return null;
 // Only an old pose overlapping a newly solid exterior wall is relocated,
 // locally, to nearest clear ground. It is not persisted during loading.
 for(let rad=.5;rad<=14;rad+=.5)for(let k=0;k<16;k++){
  const a=k*Math.PI/8,xx=x+Math.sin(a)*rad,zz=z+Math.cos(a)*rad;
  if(!ringDepth(xx,zz,rot)&&!C.blockedStatic(xx,zz,1))return{x:xx,z:zz}
 }
 return null
}
// House-site fences enclose private gardens. Match the visible front gap
// and allow old saved cars inside a lot to leave without resetting their save.
function gardenInterior(x,z,h,r){
  const c=Math.cos(h.rot||0),s=Math.sin(h.rot||0),dx=x-h.x,dz=z-h.z;
  const lx=c*dx-s*dz,lz=s*dx+c*dz,halfW=(h.w+5)/2,halfD=(h.d+6)/2;
  if(Math.abs(lx)>halfW+r||Math.abs(lz)>halfD+r)return false;
  return !(lz>=h.d/2&&Math.abs(lx)<=Math.max(.5,1.6-r));
}
function gardenGuard(ox,oz,r){
  const sites=(W.houseSites||[]).filter(h=>Math.abs(h.x-ox)<20&&Math.abs(h.z-oz)<20&&!gardenInterior(ox,oz,h,0));
  return (x,z)=>sites.some(h=>gardenInterior(x,z,h,r))&&!W.onRoad?.(x,z,-.65);
}
function freeAt(x,z,r=.80){let C=collision();return !ringDepth(x,z)&&!gardenGuard(car.position.x,car.position.z,r)(x,z)&&(C?!C.blocked(x,z,r,{cars:true,npcs:true}):!W.hit(x,z))}
function recover(dir){
  let y=car.rotation.y,base=dir<0?Math.PI:0;
  for(let dist of[.38,.62,.92,1.22])for(let fan of[0,.20,-.20,.38,-.38]){
    let a=y+base+fan,x=car.position.x+Math.sin(a)*dist,z=car.position.z+Math.cos(a)*dist;
    if(freeAt(x,z,.72)){car.position.x=x;car.position.z=z;speed=dir<0?-.7:.7;stuckFrames=0;return true}
  }
  return false
}
function safeDriverExit(){
  let y=car.rotation.y,C=collision(),spots=[
    [car.position.x-Math.cos(y)*2.25,car.position.z+Math.sin(y)*2.25],
    [car.position.x+Math.cos(y)*2.25,car.position.z-Math.sin(y)*2.25],
    [car.position.x-Math.sin(y)*2.7,car.position.z-Math.cos(y)*2.7]
  ];
  for(let p of spots)if(!C||!C.blocked(p[0],p[1],.42,{cars:true,npcs:true})){W.player.position.set(p[0],0,p[1]);return}
  W.player.position.set(car.position.x-Math.cos(y)*2.25,0,car.position.z+Math.sin(y)*2.25)
}
let originalEnter=enter;
enter=function(){
  if(window.LuxHomes520?.inside)return;
  car.userData.brakeLight=false;let was=driving,d=Math.hypot(W.player.position.x-car.position.x,W.player.position.z-car.position.z);
  if(!driving){if(entryDistance()>3.6)return;if(!canDrive())return alert(activeVehicle()?.breakdown?'Fahrzeug nicht fahrbereit · Werkstatt oder Abschleppdienst.':(fuelType()==='electric'?'Akku':'Tank')+' ist leer.');driving=true;W.player.visible=false;speed=0;steer=0;W.yaw=car.rotation.y}
  else{driving=false;speed=0;steer=0;W.player.visible=true;safeDriverExit();W.yaw=car.rotation.y}
};
if(btn)btn.onclick=enter;
W.registerTick(dt=>{
  syncPowertrain();const active=activeVehicle();updateDamageVisual(T,car,car.getObjectByName('VehicleBody1200'),active);if(!driving)return;
  let k=W.keys,th=((k.w||k.arrowup)||0)-((k.s||k.arrowdown)||0),turn=((k.d||k.arrowright)||0)-((k.a||k.arrowleft)||0),v=activeVehicle(),energy=Number(v?.energy??100);
  if(energy<=0)th=Math.min(0,th);
  if(v?.breakdown){th=0;speed*=Math.pow(.78,dt*60);if(Math.abs(speed)<.04)speed=0}
  let ft=fuelType(),acc=ft==='electric'?13.6:ft==='diesel'?10.7:11.7,revAcc=ft==='electric'?10.5:8.4,brake=17.5,drag=ft==='electric'?.986:.981;
  const conditionFactor=Math.min(conditionSpeedFactor(v),window.LuxVehicleMaintenance78?.tireFactor(v)||1);acc*=conditionFactor;revAcc*=conditionFactor;
  if(th>0){if(speed<-.35)speed+=brake*dt;else speed+=acc*dt}
  else if(th<0){if(speed>.35)speed-=brake*dt;else speed-=revAcc*dt}
  else speed*=Math.pow(drag,dt*60);
  if(Math.abs(speed)<.025&&th===0)speed=0;
  speed=Math.max(-8*conditionFactor,Math.min(maxSpeed*conditionFactor,speed));
  steer+=(turn-steer)*Math.min(1,dt*7.8);
  let steerScale=.48+.52*Math.min(1,Math.abs(speed)/8);
  // In the driving view, looking along +Z, screen-right is local -X.
  let yawStep=-steer*speed*.038*steerScale*dt;
  const beforeTurn=ringDepth(car.position.x,car.position.z);
  if(ringMotionBlocked(car.position.x,car.position.z,car.rotation.y+yawStep,beforeTurn))yawStep=0;
  car.rotation.y+=yawStep;W.yaw+=yawStep;
  let ox=car.position.x,oz=car.position.z,nx=ox+Math.sin(car.rotation.y)*speed*dt,nz=oz+Math.cos(car.rotation.y)*speed*dt,C=collision(),
      garden=gardenGuard(ox,oz,.8),ringStart=ringDepth(ox,oz),
      boundary=(x,z)=>garden(x,z)||ringMotionBlocked(x,z,car.rotation.y,ringStart),
      res=C?.swept(ox,oz,nx,nz,1.00,{cars:true,npcs:true,extraBlocked:boundary})||
        ((boundary(nx,nz)||W.hit(nx,nz))?{x:ox,z:oz,hit:true}:{x:nx,z:nz,hit:false});
  car.position.x=res.x;car.position.z=res.z;
  let moved=Math.hypot(car.position.x-ox,car.position.z-oz);
  if(res.hit){
    stuckFrames++;
    if(Date.now()-impactAt>500){
      impactAt=Date.now();const impactSpeed=Math.abs(speed),reverse=speed<0,damage=applyVehicleImpact(v,impactSpeed,reverse);
      if(damage){const life=window.LuxVehicleLife750;if(life?.push)Promise.resolve(life.push(v)).catch(()=>{});else window.LuxVehicles?.save?.();updateDamageVisual(T,car,car.getObjectByName('VehicleBody1200'),v)}
      window.dispatchEvent(new CustomEvent('luxcity:car-impact',{detail:{speed:impactSpeed,reverse,damage}}));
    }
    speed*=.18;
    if(th<0&&stuckFrames>=2)recover(-1);
    else if(th>0&&stuckFrames>=5)recover(1)
  }else if(moved>.01)stuckFrames=0;
  let braking=(th<0&&speed>.10)||(th>0&&speed<-.10)||res.hit;car.userData.brakeLight=braking;
  for(let l of rears)l.material.emissiveIntensity=braking?2.2:.38;const stop=car.getObjectByName("VehicleBody1200")?.userData.tailMaterial;if(stop)stop.emissiveIntensity=(braking?1.7:.25)*(1-readDamage(v).rear*.60);
  for(let w of wheels){w.rotation.x-=speed*dt*2.45;if(w.userData.front)w.rotation.y+=(-steer*.46-w.rotation.y)*Math.min(1,dt*9)}
  W.player.position.copy(car.position)
});
let checkedRingFootprints=null,checkedRingCourts=null,checkedPremiumFootprints=null,checkedLocalStreet=null,checkedInfill=null,ringParkingAttempts=0;
const checkRingParking=setInterval(()=>{
 const list=W.ringBuildingFootprints,courts=W.ringCourtBoxes,premium=W.premiumHouseFootprints,local=W.localStreetBoxes,infill=W.localInfillBoxes;
 if(++ringParkingAttempts>70){clearInterval(checkRingParking);return;}
 if(!list?.length||!collision()?.ringVehicleDepth||driving||checkedRingFootprints===list&&checkedRingCourts===courts&&checkedPremiumFootprints===premium&&checkedLocalStreet===local&&checkedInfill===infill)return;
 checkedRingFootprints=list;checkedRingCourts=courts;checkedPremiumFootprints=premium;checkedLocalStreet=local;checkedInfill=infill;const p=car.position,heading=car.rotation.y;
 const spot=safeRingParking(p.x,p.z,heading);if(spot&&(spot.x!==p.x||spot.z!==p.z))setPose(spot.x,spot.z,heading);
 if(courts&&premium?.length&&Array.isArray(local)&&Array.isArray(infill)&&window.LuxMixedUse97&&window.LuxShopCourts105)clearInterval(checkRingParking);
},300);
setTimeout(()=>{let v=activeVehicle();if(v){applyVehicle(v.type);restoreParked(v)}},700);window.LuxPlayerCar400=window.LuxPlayerCar450=window.LuxPlayerCar471=window.LuxPlayerCar600=window.LuxPlayerCar710=window.LuxPlayerCar720=window.LuxPlayerCar740=window.LuxPlayerCar750=window.LuxPlayerCar840=window.LuxPlayerCar850={car,visual,enter,entryDistance,applyVehicle,setPose,restoreParked,parkAt,get driving(){return driving},get vehicleType(){return currentType},get fuelType(){return fuelType()},get speed(){return speed}}},200);