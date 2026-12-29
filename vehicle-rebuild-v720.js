import {sharedActor149} from './population-expansion-v115149.js';
import {batchStaticDetails} from './static-detail-batch-v1156.js';
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {createCarBody} from './vehicle-shell-v1200.js?b=20261223v62';
let q=setInterval(()=>{if(!window.LuxWorld?.cars?.length||!window.LuxTraffic570)return;clearInterval(q);const W=LuxWorld,M=(c,r=.30,m=.28,e=0,ei=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:ei});
function A(g,m,x,y,z,p){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=false;o.receiveShadow=true;p.add(o);return o}
function shell(width,profile,color,wb,r,style){return createCarBody(width,profile,color,wb,r,style)}
function wheel(parent,x,z,r,front=false,spokes=5){let g=new T.Group();g.position.set(x,r+.04,z);parent.add(g);let tire=A(new T.TorusGeometry(r*.75,r*.23,10,28),M(0x0f1113,.80,.02),0,0,0,g);tire.rotation.y=Math.PI/2;let disc=A(new T.CylinderGeometry(r*.47,r*.47,.032,22),M(0x8d9295,.30,.58),0,0,0,g);disc.rotation.z=Math.PI/2;let hub=A(new T.CylinderGeometry(r*.16,r*.16,.05,18),M(0xc4c8ca,.20,.75),0,0,0,g);hub.rotation.z=Math.PI/2;const spokeMat=M(0xbec3c6,.20,.70);for(let k=0;k<spokes;k++){let sp=A(new T.BoxGeometry(.020,r*.58,.038),spokeMat,0,0,0,g);sp.rotation.x=k*Math.PI/spokes}g.userData.batch135=batchStaticDetails(T,g);g.userData.front=front;return g}
const colors=[0x355774,0x8b3936,0xe1e1dc,0x32373a,0x6d7e62,0xb58b42,0x4b4e5b,0x6f6961,0x1f6c70,0xa85a2b,0x6b3d78,0xc8c2b5,0x213f63,0x7a1f32,0x9aa5ad,0x486044,0xd7d1c2,0x1b5475,0x92372d,0x245f52,0xb56a2a,0x594b82,0x8c969b,0x443733],cfg={
sedan:{w:1.84,l:4.66,r:.35,wb:1.48,p:[[-2.33,.42],[-2.26,.62],[-1.92,.76],[-1.55,.84],[-1.12,.95],[-.75,1.36],[-.35,1.47],[.58,1.45],[.95,1.18],[1.35,.98],[1.88,.82],[2.28,.66],[2.33,.44]]},
hatch:{w:1.78,l:4.18,r:.34,wb:1.32,p:[[-2.08,.42],[-2.01,.63],[-1.63,.78],[-1.24,.87],[-.91,1.33],[-.45,1.47],[.57,1.46],[1.06,1.31],[1.52,.99],[1.92,.75],[2.08,.47]]},
suv:{w:1.94,l:4.56,r:.39,wb:1.45,p:[[-2.28,.48],[-2.18,.76],[-1.68,.92],[-1.25,1.04],[-.98,1.50],[-.55,1.63],[.86,1.61],[1.27,1.43],[1.69,1.10],[2.10,.89],[2.28,.55]]},
van:{w:2.03,l:5.05,r:.41,wb:1.62,p:[[-2.52,.48],[-2.43,.84],[-1.88,1.00],[-1.49,1.82],[-1.05,2.00],[1.46,2.02],[1.86,1.95],[2.30,1.75],[2.52,.72]]},coupe:{w:1.88,l:4.62,r:.36,wb:1.48,p:[[-2.31,.40],[-2.22,.61],[-1.72,.78],[-1.10,.91],[-.65,1.30],[-.15,1.42],[.52,1.37],[1.02,1.12],[1.45,.91],[2.05,.73],[2.31,.45]]},wagon:{w:1.88,l:4.78,r:.36,wb:1.52,p:[[-2.39,.43],[-2.28,.67],[-1.79,.83],[-1.22,.94],[-.82,1.43],[-.35,1.54],[1.33,1.52],[1.75,1.30],[2.20,.91],[2.39,.48]]},pickup:{w:2.02,l:5.18,r:.41,wb:1.68,p:[[-2.59,.49],[-2.47,.82],[-1.92,.98],[-1.35,1.02],[-1.04,1.66],[-.62,1.82],[.38,1.80],[.72,1.10],[2.30,1.08],[2.59,.62]]},sport:{w:1.91,l:4.73,r:.37,wb:1.54,p:[[-2.36,.37],[-2.28,.57],[-1.83,.70],[-1.20,.80],[-.70,1.18],[-.24,1.31],[.46,1.28],[.90,1.06],[1.38,.86],[2.08,.68],[2.36,.42]]},crossover:{w:1.91,l:4.42,r:.38,wb:1.42,p:[[-2.21,.46],[-2.12,.72],[-1.64,.87],[-1.12,.98],[-.82,1.45],[-.35,1.57],[.77,1.55],[1.22,1.38],[1.66,1.07],[2.06,.86],[2.21,.52]]}};
function build(v,i){if(v.userData?.bus470)return;if(v.userData?.garbage510||v.userData?.delivery510||v.userData?.emergency500)return;for(let ch of [...v.children])pRemove(v,ch);let cls=['sedan','hatch','suv','coupe','wagon','sport','pickup','crossover','suv','van','sport','wagon'][i%12],c=cfg[cls],body=colors[i%colors.length],fuel=i%6===0?'electric':i%3===0?'diesel':'petrol',dark=M(0x161b1f,.22,.52),glass=M(0x253943,.07,.40),trim=M(0xb8bdc0,.22,.62),plate=M(0xf1ead1,.48,.06),amber=M(0xff9e22,.16,.08,0xff8a10,.14);
v.userData.vehicleClass=cls;v.userData.vehicleModel=['City','Compact','Cross','Coupe','Estate','GT','Trail','Active','Grand','Cargo','RS','Touring'][i%12];v.userData.bodyColor=body;v.userData.fuelType=fuel;v.userData.halfW=c.w*.5;v.userData.halfL=c.l*.5;let bodyMesh=shell(c.w,c.p,body,c.wb,c.r,cls);v.add(bodyMesh);let front=-c.l/2+.07,rear=c.l/2-.07,glassY=cls==='van'?1.50:(cls==='suv'||cls==='crossover')?1.36:(cls==='sport'||cls==='coupe')?1.12:1.20;
const staticTrim=new T.Group();staticTrim.name='TrafficStaticTrim720';v.add(staticTrim);
for(const sx of[-1,1]){
 const mirror=A(new T.SphereGeometry(.13,12,8),dark,sx*(c.w/2+.075),glassY-.12,-c.l*.17,staticTrim);mirror.scale.set(1,.55,1.35);
 for(const zz of[-c.l*.10,c.l*.11])A(new T.BoxGeometry(.026,.035,.18),trim,sx*(c.w/2-.018),.88,zz,staticTrim);
 A(new T.BoxGeometry(.016,.40,.016),dark,sx*(c.w/2-.006),.67,c.l*.02,staticTrim);
}
let tails=[],frontSignature=i%4,grilleWidth=(cls==='sport'||cls==='coupe'?.69:cls==='van'?.65:cls==='suv'||cls==='pickup'?.56:.46)*c.w;
const bumperHeight=(cls==='suv'||cls==='pickup'||cls==='van')?.62:.55;
const grilleM=fuel==='electric'?M(body,.23,.34):dark;
let grille=A(new T.BoxGeometry(grilleWidth,frontSignature===2?.32:.21,.038),grilleM,0,bumperHeight,front-.045,staticTrim);
if(fuel!=='electric'){
 const lines=frontSignature===1?3:frontSignature===2?6:4;
 for(let k=0;k<lines;k++){
   const xx=(k-(lines-1)/2)*(grilleWidth/(lines+.4));
   A(new T.BoxGeometry(.023,.15,.025),trim,xx,bumperHeight,front-.075,staticTrim)
 }
}
const lampStyle=frontSignature===0?'blade':frontSignature===1?'block':frontSignature===2?'split':'stripe';
for(let sx of[-1,1]){
 let headW=c.w*(lampStyle==='blade'?.25:lampStyle==='split'?.15:.19);
 let headY=cls==='suv'||cls==='van'?.94:cls==='sport'?.67:.77;
 let hl=A(new T.BoxGeometry(headW,lampStyle==='block'?.17:.095,.045),M(0xe7f3f8,.14,.12,0xb4dbff,.2),sx*c.w*.30,headY,front-.06,v);
 hl.rotation.z=sx*(lampStyle==='blade'?.17:lampStyle==='stripe'?.09:0);
 if(lampStyle==='split')A(new T.BoxGeometry(headW*.72,.06,.042),M(0xffcc83,.18,.1,0xffb25b,.22),sx*c.w*.30,headY-.16,front-.065,v);
 const ry=cls==='suv'||cls==='van'?.84:.72;
 const tail=A(new T.BoxGeometry(c.w*(lampStyle==='stripe'?.21:.18),lampStyle==='block'?.19:.11,.042),M(0x991e2a,.18,.12,0xff1726,.25),sx*c.w*.31,ry,rear+.06,v);
 tails.push(tail);
 A(new T.BoxGeometry(.067,.05,.032),amber,sx*c.w*.34,.62,front-.07,v)
}
if(fuel==='electric'||cls==='sport'){
 const strip=A(new T.BoxGeometry(c.w*.59,.029,.034),M(0x8b1e25,.22,.12,0xff2734,.14),0,cls==='sport'?.72:.75,rear+.064,v);
 tails.push(strip)
}
A(new T.BoxGeometry(.70,.135,.032),plate,0,.43,front-.08,staticTrim);
A(new T.BoxGeometry(.70,.135,.032),plate,0,.43,rear+.08,staticTrim);
A(new T.BoxGeometry(c.w*.74,.085,.048),dark,0,.45,rear+.04,staticTrim);
if(['suv','crossover','pickup'].includes(cls)){
 for(const sx of[-1,1]){
  A(new T.BoxGeometry(.045,.13,c.l*.61),dark,sx*c.w*.48,.47,0,staticTrim);
  A(new T.BoxGeometry(.055,.05,c.l*.30),trim,sx*c.w*.39,cls==='suv'?1.75:1.62,0,staticTrim)
 }
}
let wheels=[];for(let sx of[-1,1]){let spokes=[5,7,9][i%3];wheels.push(wheel(v,sx*(c.w/2+.032),-c.wb,c.r,true,spokes),wheel(v,sx*(c.w/2+.032),c.wb,c.r,false,spokes));for(let zz of[-c.wb,c.wb]){let arch=A(new T.TorusGeometry(c.r*.97,.032,6,22,Math.PI),M(body,.23,.32),sx*(c.w/2+.015),c.r+.08,zz,v);arch.rotation.y=Math.PI/2;arch.rotation.z=0}}
if(fuel!=='electric'){let ex=A(new T.CylinderGeometry(.035,.045,.25,10),M(0x777d80,.28,.62),c.w*.24,.34,rear-.025,v);ex.rotation.x=Math.PI/2}else{const flap=A(new T.BoxGeometry(.15,.115,.007),M(body,.25,.25),-c.w*.47,.73,c.l*.19,v);flap.rotation.y=Math.PI/2}
if(cls==='suv'||cls==='van'||cls==='crossover'||cls==='wagon')for(let x of[-c.w*.31,c.w*.31])A(new T.BoxGeometry(.050,.060,c.l*.42),dark,x,cls==='van'?2.04:(cls==='suv'||cls==='crossover'?1.67:1.58),0,staticTrim);if(cls==='sport'||cls==='coupe'){A(new T.BoxGeometry(c.w*.58,.055,.30),dark,0,.91,rear+.12,staticTrim);A(new T.BoxGeometry(.05,.20,.05),dark,-c.w*.23,.81,rear+.04,staticTrim);A(new T.BoxGeometry(.05,.20,.05),dark,c.w*.23,.81,rear+.04,staticTrim)}
// Hide legacy floating fascia, leave wheels, mirrors and rails.
for(const o of staticTrim.children){if(o.geometry?.type==='BoxGeometry'&&Math.abs(o.position.z)>c.l*.35)o.visible=false}
for(const o of v.children){if(o.isMesh&&Math.abs(o.position.z)>c.l*.42&&o.geometry?.type==='BoxGeometry')o.visible=false}
staticTrim.userData.batchedMeshCount=batchStaticDetails(T,staticTrim);
v.userData.wheels720=wheels;v.userData.tailLights=tails;v.userData.detail720=true}
function pRemove(p,ch){p.remove(ch);ch.geometry?.dispose?.();Array.isArray(ch.material)?ch.material.forEach(m=>m.dispose?.()):ch.material?.dispose?.()}
W.cars.forEach((v,i)=>{if(!v.userData.extraTraffic149)build(v,i)});const sources149=W.cars.filter(v=>v.userData.detail720&&!v.userData.extraTraffic149);let reused149=0,sharedMeshes149=0;for(const [i,v]of W.cars.entries()){if(!v.userData.extraTraffic149)continue;const source=sources149[(i*7+3)%sources149.length];if(!source){build(v,i);continue;}const {root,refs,sharedMeshes}=sharedActor149(T,source,()=>true),u=source.userData;for(const n of [...root.children])v.add(n);for(const k of ['vehicleClass','vehicleModel','bodyColor','fuelType','halfW','halfL','detail720'])v.userData[k]=u[k];v.userData.wheels720=u.wheels720.map(w=>refs.get(w));v.userData.tailLights=u.tailLights.map(w=>refs.get(w));v.userData.sharedGeometry149=sharedMeshes;reused149++;sharedMeshes149+=sharedMeshes;}let prev=new WeakMap();W.registerTick(dt=>{for(let v of W.cars){if(v.visible===false)continue;let pr=prev.get(v)||{x:v.position.x,z:v.position.z,y:v.rotation.y},sp=Math.hypot(v.position.x-pr.x,v.position.z-pr.z)/Math.max(dt,.001),dy=v.rotation.y-pr.y;while(dy>Math.PI)dy-=Math.PI*2;while(dy<-Math.PI)dy+=Math.PI*2;prev.set(v,{x:v.position.x,z:v.position.z,y:v.rotation.y});for(let w of v.userData.wheels720||[]){w.rotation.x-=sp*dt*2.45;if(w.userData.front)w.rotation.y+=(Math.max(-.40,Math.min(.40,dy/Math.max(dt,.001)*.10))-w.rotation.y)*Math.min(1,dt*8)}let braking=(v.userData.speedNow??0)<.30;for(let l of v.userData.tailLights||[])l.material.emissiveIntensity=braking?1.65:.16;const stop=v.getObjectByName("VehicleBody1200")?.userData.tailMaterial;if(stop)stop.emissiveIntensity=braking?1.65:.20}});window.LuxVehicleRebuild720=window.LuxVehicleRebuild730=window.LuxVehicleRebuild740=window.LuxVehicleRebuild750={version:'7.7.0',active:true,reused149,sharedMeshes149}},360);