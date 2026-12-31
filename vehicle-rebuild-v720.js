import {sharedActor149} from './population-expansion-v115149.js';
import {batchStaticDetails} from './static-detail-batch-v1156.js';
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {createCarBody,npcWheelFit155,npcMirrorFit155,npcRoofFit155} from './vehicle-shell-v1200.js?b=20261231v155';
let q=setInterval(()=>{if(!window.LuxWorld?.cars?.length||!window.LuxTraffic570)return;clearInterval(q);const W=LuxWorld,M=(c,r=.30,m=.28,e=0,ei=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:ei});
function A(g,m,x,y,z,p){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=false;o.receiveShadow=true;p.add(o);return o}
function shell(width,profile,color,wb,r,style,fit){return createCarBody(width,profile,color,wb,r,style,null,fit)}
function wheel(parent,side,z,fit,front=false,spokes=5){
 const r=fit.radius,h=fit.halfTyre,g=new T.Group();g.name='TrafficWheel155';g.position.set(side*fit.track,fit.centerY,z);parent.add(g);
 // Revolved, closed pneumatic tyre section with broad tread and curved
 // shoulders, rather than a thin loose torus around an external rim.
 // A dark recessed backing is part of the same mesh so the distant LOD
 // cannot expose the road through the centre when its decorative rim hides.
 const profile=[[0,-.08],[.67,-.08],[.68,-.84],[.72,-1],[.86,-.97],[.95,-.77],[1,-.38],[1,.38],[.95,.77],[.86,.97],[.72,1],[.68,.84],[.67,.08],[0,.08]].map(([a,b])=>new T.Vector2(r*a,h*b));
 const tire=A(new T.LatheGeometry(profile,24),M(0x141619,.89,.02),0,0,0,g);tire.name='Tyre155';tire.rotation.z=Math.PI/2;
 const face=side*h*.81,disc=A(new T.CylinderGeometry(r*.69,r*.69,.020,22),M(0x585f65,.38,.62),face,0,0,g);disc.rotation.z=Math.PI/2;
 const hub=A(new T.CylinderGeometry(r*.15,r*.15,.022,18),M(0x9ca5ab,.24,.70),side*h*.86,0,0,g);hub.rotation.z=Math.PI/2;
 const spokeMat=M(0xbfc6cd,.24,.72);for(let k=0;k<spokes;k++){let sp=A(new T.BoxGeometry(.012,r*.70,.036),spokeMat,side*h*.87,0,0,g);sp.rotation.x=k*Math.PI/spokes}
 g.userData.batch135=batchStaticDetails(T,g);g.userData.front=front;g.userData.fitment155=fit;return g;
}
function mirrors(parent,width,length,style,paint,dark){
 const m=npcMirrorFit155(width,length,style),glass=M(0x78919c,.13,.58),group=new T.Group();group.name='TrafficMirrors155';parent.add(group);
 for(const side of [-1,1]){
  const a=new T.Vector3(side*m.anchor[0],m.anchor[1],m.anchor[2]),b=new T.Vector3(side*m.housing[0],m.housing[1],m.housing[2]),axis=b.clone().sub(a),center=a.clone().add(b).multiplyScalar(.5);
  const stem=A(new T.CylinderGeometry(.026,.038,axis.length()+.045,8),dark,center.x,center.y,center.z,group);stem.name='MirrorMount155';stem.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
  const housing=A(new T.SphereGeometry(.10,12,8),paint,b.x,b.y,b.z,group);housing.name='MirrorHousing155';housing.scale.set(.92,.56,1.18);
  const reflector=A(new T.SphereGeometry(.10,10,6),glass,b.x,b.y,b.z+.091,group);reflector.name='MirrorReflector155';reflector.scale.set(.72,.45,.16);
 }
 group.userData.batchedMeshCount155=batchStaticDetails(T,group);return group;
}
const colors=[0x355774,0x8b3936,0xe1e1dc,0x32373a,0x6d7e62,0xb58b42,0x4b4e5b,0x6f6961,0x1f6c70,0xa85a2b,0x6b3d78,0xc8c2b5,0x213f63,0x7a1f32,0x9aa5ad,0x486044,0xd7d1c2,0x1b5475,0x92372d,0x245f52,0xb56a2a,0x594b82,0x8c969b,0x443733],cfg={
sedan:{w:1.84,l:4.66,r:.35,wb:1.48,p:[[-2.33,.42],[-2.26,.62],[-1.92,.76],[-1.55,.84],[-1.12,.95],[-.75,1.36],[-.35,1.47],[.58,1.45],[.95,1.18],[1.35,.98],[1.88,.82],[2.28,.66],[2.33,.44]]},
hatch:{w:1.78,l:4.18,r:.34,wb:1.32,p:[[-2.08,.42],[-2.01,.63],[-1.63,.78],[-1.24,.87],[-.91,1.33],[-.45,1.47],[.57,1.46],[1.06,1.31],[1.52,.99],[1.92,.75],[2.08,.47]]},
suv:{w:1.94,l:4.56,r:.39,wb:1.45,p:[[-2.28,.48],[-2.18,.76],[-1.68,.92],[-1.25,1.04],[-.98,1.50],[-.55,1.63],[.86,1.61],[1.27,1.43],[1.69,1.10],[2.10,.89],[2.28,.55]]},
van:{w:2.03,l:5.05,r:.41,wb:1.62,p:[[-2.52,.48],[-2.43,.84],[-1.88,1.00],[-1.49,1.82],[-1.05,2.00],[1.46,2.02],[1.86,1.95],[2.30,1.75],[2.52,.72]]},coupe:{w:1.88,l:4.62,r:.36,wb:1.48,p:[[-2.31,.40],[-2.22,.61],[-1.72,.78],[-1.10,.91],[-.65,1.30],[-.15,1.42],[.52,1.37],[1.02,1.12],[1.45,.91],[2.05,.73],[2.31,.45]]},wagon:{w:1.88,l:4.78,r:.36,wb:1.52,p:[[-2.39,.43],[-2.28,.67],[-1.79,.83],[-1.22,.94],[-.82,1.43],[-.35,1.54],[1.33,1.52],[1.75,1.30],[2.20,.91],[2.39,.48]]},pickup:{w:2.02,l:5.18,r:.41,wb:1.68,p:[[-2.59,.49],[-2.47,.82],[-1.92,.98],[-1.35,1.02],[-1.04,1.66],[-.62,1.82],[.38,1.80],[.72,1.10],[2.30,1.08],[2.59,.62]]},sport:{w:1.91,l:4.73,r:.37,wb:1.54,p:[[-2.36,.37],[-2.28,.57],[-1.83,.70],[-1.20,.80],[-.70,1.18],[-.24,1.31],[.46,1.28],[.90,1.06],[1.38,.86],[2.08,.68],[2.36,.42]]},crossover:{w:1.91,l:4.42,r:.38,wb:1.42,p:[[-2.21,.46],[-2.12,.72],[-1.64,.87],[-1.12,.98],[-.82,1.45],[-.35,1.57],[.77,1.55],[1.22,1.38],[1.66,1.07],[2.06,.86],[2.21,.52]]}};
function build(v,i){if(v.userData?.bus470)return;if(v.userData?.garbage510||v.userData?.delivery510||v.userData?.emergency500)return;for(let ch of [...v.children])pRemove(v,ch);let cls=['sedan','hatch','suv','coupe','wagon','sport','pickup','crossover','suv','van','sport','wagon'][i%12],c=cfg[cls],body=colors[i%colors.length],fuel=i%6===0?'electric':i%3===0?'diesel':'petrol',dark=M(0x161b1f,.22,.52),glass=M(0x253943,.07,.40),trim=M(0xb8bdc0,.22,.62),plate=M(0xf1ead1,.48,.06),amber=M(0xff9e22,.16,.08,0xff8a10,.14);
v.userData.vehicleClass=cls;v.userData.vehicleModel=['City','Compact','Cross','Coupe','Estate','GT','Trail','Active','Grand','Cargo','RS','Touring'][i%12];v.userData.bodyColor=body;v.userData.fuelType=fuel;v.userData.halfW=c.w*.5;v.userData.halfL=c.l*.5;const frontFit=npcWheelFit155(c.w,c.l,c.wb,c.r,true),rearFit=npcWheelFit155(c.w,c.l,c.wb,c.r,false);let bodyMesh=shell(c.w,c.p,body,c.wb,c.r,cls,rearFit);v.add(bodyMesh);let front=-c.l/2+.07,rear=c.l/2-.07,glassY=cls==='van'?1.50:(cls==='suv'||cls==='crossover')?1.36:(cls==='sport'||cls==='coupe')?1.12:1.20;
const staticTrim=new T.Group();staticTrim.name='TrafficStaticTrim720';v.add(staticTrim);
// Fitted mounts overlap the actual A-pillars; the body already provides
// flush door shutlines and handles, so no freestanding duplicate trim.
mirrors(v,c.w,c.l,cls,bodyMesh.userData.bodyPaint,dark);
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
  A(new T.BoxGeometry(.045,.10,Math.max(.7,c.wb*2-c.r*2.15-.13)),dark,sx*c.w*.48,.47,0,staticTrim);
  // Roof rails are added once below, on the actual curved roof.
 }
}
let wheels=[];for(let sx of[-1,1]){let spokes=[5,7,9][i%3];wheels.push(wheel(v,sx,-c.wb,frontFit,true,spokes),wheel(v,sx,c.wb,rearFit,false,spokes));}
// The sculpted BodyMetal already cuts real wheel arches; detached torus
// overlays are deliberately removed.
if(fuel!=='electric'){let ex=A(new T.CylinderGeometry(.035,.045,.25,10),M(0x777d80,.28,.62),c.w*.24,.34,rear-.025,v);ex.rotation.x=Math.PI/2}else{const flap=A(new T.BoxGeometry(.15,.115,.007),M(body,.25,.25),-c.w*.47,.73,c.l*.19,v);flap.rotation.y=Math.PI/2}
if(['suv','van','crossover','wagon'].includes(cls)){
 const [a,b]=npcRoofFit155(c.w,c.l,cls),beamY=Math.max(a[1],b[1])+.052;
 for(const side of [-1,1]){
  A(new T.BoxGeometry(.052,.042,Math.abs(b[2]-a[2])+.11),dark,side*a[0],beamY,(a[2]+b[2])/2,staticTrim);
  for(const p of [a,b]){const lo=p[1]-.015,hi=beamY+.012;A(new T.BoxGeometry(.073,hi-lo,.102),dark,side*p[0],(lo+hi)/2,p[2],staticTrim)}
 }
}if(cls==='sport'||cls==='coupe'){A(new T.BoxGeometry(c.w*.58,.055,.30),dark,0,.91,rear+.12,staticTrim);A(new T.BoxGeometry(.05,.20,.05),dark,-c.w*.23,.81,rear+.04,staticTrim);A(new T.BoxGeometry(.05,.20,.05),dark,c.w*.23,.81,rear+.04,staticTrim)}
// Hide legacy floating fascia, leave wheels, mirrors and rails.
for(const o of staticTrim.children){if(o.geometry?.type==='BoxGeometry'&&Math.abs(o.position.z)>c.l*.35)o.visible=false}
for(const o of v.children){if(o.isMesh&&Math.abs(o.position.z)>c.l*.42&&o.geometry?.type==='BoxGeometry')o.visible=false}
staticTrim.userData.batchedMeshCount=batchStaticDetails(T,staticTrim);
v.userData.wheels720=wheels;v.userData.tailLights=tails;v.userData.detail720=true}
function pRemove(p,ch){p.remove(ch);ch.geometry?.dispose?.();Array.isArray(ch.material)?ch.material.forEach(m=>m.dispose?.()):ch.material?.dispose?.()}
W.cars.forEach((v,i)=>{if(!v.userData.extraTraffic149)build(v,i)});const sources149=W.cars.filter(v=>v.userData.detail720&&!v.userData.extraTraffic149);let reused149=0,sharedMeshes149=0;for(const [i,v]of W.cars.entries()){if(!v.userData.extraTraffic149)continue;const source=sources149[(i*7+3)%sources149.length];if(!source){build(v,i);continue;}const {root,refs,sharedMeshes}=sharedActor149(T,source,()=>true),u=source.userData;for(const n of [...root.children])v.add(n);for(const k of ['vehicleClass','vehicleModel','bodyColor','fuelType','halfW','halfL','detail720'])v.userData[k]=u[k];v.userData.wheels720=u.wheels720.map(w=>{const target=refs.get(w);target.userData.fitment155={...w.userData.fitment155};return target});const sourceBody=source.getObjectByName('VehicleBody1200');const targetBody=refs.get(sourceBody);if(targetBody&&sourceBody.userData.signalMount155)targetBody.userData.signalMount155={...sourceBody.userData.signalMount155};if(targetBody&&sourceBody.userData.wiperAnchor)targetBody.userData.wiperAnchor={...sourceBody.userData.wiperAnchor};v.userData.tailLights=u.tailLights.map(w=>refs.get(w));v.userData.sharedGeometry149=sharedMeshes;reused149++;sharedMeshes149+=sharedMeshes;}let prev=new WeakMap();W.registerTick(dt=>{for(let v of W.cars){if(v.visible===false)continue;let pr=prev.get(v)||{x:v.position.x,z:v.position.z,y:v.rotation.y},sp=Math.hypot(v.position.x-pr.x,v.position.z-pr.z)/Math.max(dt,.001),dy=v.rotation.y-pr.y;while(dy>Math.PI)dy-=Math.PI*2;while(dy<-Math.PI)dy+=Math.PI*2;let road=pr.road155??.09,roadAge=(pr.roadAge155??1)+dt;if(roadAge>=.35){roadAge=0;const actual=W.roadSurfaceHeight152?.(v.position.x,v.position.z);road=Number.isFinite(actual)&&actual>=.075&&actual<=.135?actual:.09;}prev.set(v,{x:v.position.x,z:v.position.z,y:v.rotation.y,road155:road,roadAge155:roadAge});for(let w of v.userData.wheels720||[]){const fit=w.userData.fitment155;if(fit)w.position.y=fit.radius+road-(window.LuxVehicleGround786?.aiY??.055)+.006;w.rotation.x-=sp*dt*2.45;if(w.userData.front)w.rotation.y+=(Math.max(-.40,Math.min(.40,dy/Math.max(dt,.001)*.10))-w.rotation.y)*Math.min(1,dt*8)}let braking=(v.userData.speedNow??0)<.30;for(let l of v.userData.tailLights||[])l.material.emissiveIntensity=braking?1.65:.16;const stop=v.getObjectByName("VehicleBody1200")?.userData.tailMaterial;if(stop)stop.emissiveIntensity=braking?1.65:.20}});window.LuxVehicleRebuild720=window.LuxVehicleRebuild730=window.LuxVehicleRebuild740=window.LuxVehicleRebuild750={version:'7.7.0',active:true,reused149,sharedMeshes149}},360);