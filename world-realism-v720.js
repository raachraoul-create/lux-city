import {legacyCanopy,treeLobes} from './legacy-canopy-v11580.js';
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {transitShelters} from './transit-shelter-v11533.js';
import {roadsideLamp} from './roadside-lamps-v11531.js';
let q=setInterval(()=>{if(!window.LuxWorld?.roads?.length)return;clearInterval(q);const W=LuxWorld,S=W.scene,M=(c,r=.76,m=.03,e=0,ei=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:ei}),details=[];
function A(g,m,x,y,z,p=S){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=false;o.receiveShadow=true;p.add(o);return o}function detail(g){g.userData.luxDetail720=true;details.push(g);return g}
let lampMat=M(0x454b4f,.40,.52),bulbMat=M(0xffe1a2,.25,.04,0xffc55e,.18),lampLights=[],streetLamps=[];function lamp(x,z,rot,road){let g=detail(new T.Group());A(new T.CylinderGeometry(.055,.075,3.65,8),lampMat,0,1.82,0,g);let arm=A(new T.BoxGeometry(.62,.06,.08),lampMat,.25,3.55,0,g);arm.rotation.z=-.08;A(new T.BoxGeometry(.34,.10,.24),lampMat,.55,3.48,0,g);A(new T.SphereGeometry(.075,8,6),bulbMat,.55,3.42,0,g);g.position.set(x,0,z);g.rotation.y=rot;S.add(g);streetLamps.push({group:g,road});if((lampLights.length%5)===0){let l=new T.PointLight(0xffd58a,.30,13);l.position.set(x,3.35,z);S.add(l);lampLights.push(l)}else lampLights.push(null)}
for(let z=-292;z<=292;z+=48){lamp(-12.6,z,0,'hauptstrasse');lamp(12.6,z,Math.PI,'hauptstrasse')}for(let x=-158;x<=158;x+=48){lamp(x,148,Math.PI/2,'nordallee');lamp(x,-148,-Math.PI/2,'suedallee')}
const treeMobile=matchMedia('(pointer:coarse)').matches||innerWidth<900,foliage=legacyCanopy(T,W,treeMobile);
function tree(x,z,s=1){if(W.onRoad?.(x,z,8))return;let g=detail(new T.Group());g.name='LuxLegacyTree80';g.userData.luxLegacyTree80=true;A(new T.CylinderGeometry(.12*s,.18*s,1.9*s,8),M(0x68472f,.95),0,.95*s,0,g);treeLobes(T,foliage,g,[[0,2.25*s,0,1.72*s,1.72*s,1.72*s,0x628647],[.46*s,2.45*s,.12*s,1.26*s,1.26*s,1.26*s,0x547b42]]);g.position.set(x,0,z);S.add(g)}
for(let z=-270;z<=270;z+=42){tree(-25,z,.85+(Math.abs(z)%4)*.04);tree(25,z,.88)}
function bench(x,z,rot=0){let g=detail(new T.Group());for(let k=-1;k<=1;k++){A(new T.BoxGeometry(2.2,.08,.10),M(0x765338,.82),0,.55+k*.17,0,g);A(new T.BoxGeometry(2.2,.08,.10),M(0x765338,.82),0,.93+k*.17,.28,g)}for(let xx of[-.82,.82])A(new T.BoxGeometry(.09,.62,.09),M(0x383e42,.42,.52),xx,.31,0,g);g.position.set(x,0,z);g.rotation.y=rot;S.add(g)}
for(let p of[[-17,44,0],[17,-44,Math.PI],[-17,184,0],[17,-184,Math.PI],[-153,82,Math.PI/2]])bench(...p);
for(let z=-238;z<=238;z+=82)for(let x of[-13.5,13.5]){let g=detail(new T.Group());A(new T.BoxGeometry(.58,.82,.58),M(0x4b5559,.52,.28),0,.41,0,g);A(new T.BoxGeometry(.62,.07,.62),M(0x2f363a,.40,.36),0,.84,0,g);g.position.set(x,0,z);S.add(g)}
function shelter(x,z,rot=0){let g=detail(new T.Group());A(new T.BoxGeometry(3.9,.12,1.65),M(0x444b50,.40,.5),0,2.30,0,g);for(let xx of[-1.75,1.75])A(new T.BoxGeometry(.08,2.25,.08),M(0x42484c,.4,.6),xx,1.12,0,g);A(new T.BoxGeometry(3.6,1.82,.05),new T.MeshStandardMaterial({color:0x9bc3d2,transparent:true,opacity:.30,roughness:.14}),0,1.22,.72,g);A(new T.BoxGeometry(2.2,.11,.46),M(0x6f513a,.8),0,.60,0,g);g.position.set(x,0,z);g.rotation.y=rot;S.add(g);return g}const shelters=[shelter(-16,-106,0),shelter(16,106,Math.PI)];
for(let [x,z,c] of[[-285,-285,0x8f9251],[285,-285,0xa28d57],[-285,285,0x7d8b50],[285,285,0x9a8550]]){A(new T.BoxGeometry(145,.035,90),M(c,.98),x,.02,z);for(let zz=-34;zz<=34;zz+=10)A(new T.BoxGeometry(135,.01,.10),M(c===0x8f9251?0xa89b58:0x706742,.98),x,.041,z+zz)}
let metal=M(0x4c5256,.48,.48),drains=[];for(let r of W.roads){let hx=r.l/2,hz=r.w/2,vertical=hz>hx;if(vertical){for(let z=r.z-hz+22;z<r.z+hz-18;z+=42)for(let side of[-1,1])drains.push([r.x+side*(hx-.5),z,0])}else{for(let x=r.x-hx+22;x<r.x+hx-18;x+=42)for(let side of[-1,1])drains.push([x,r.z+side*(hz-.5),Math.PI/2])}}
let dummy=new T.Object3D(),dg=new T.BoxGeometry(.42,.018,.14),im=new T.InstancedMesh(dg,metal,drains.length);drains.forEach((d,i)=>{dummy.position.set(d[0],.152,d[1]);dummy.rotation.set(0,d[2],0);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix)});S.add(im);
function alignStreetLamps(){
 const network=window.LuxRoadNetwork1100;
 if(!network?.roadPaths)return false;
 const scenery=details.slice(streetLamps.length);
 transitShelters(network)?.forEach((p,i)=>{
   if(!p||p.footprint.some(([x,z])=>window.LuxCollision500?.blockedHouse?.(x,z,.5)))return;
   const g=shelters[i];g.position.set(p.x,0,p.z);g.rotation.y=p.yaw;
 });
 streetLamps.forEach(({group,road},i)=>{
   const {x,z}=group.position,p=roadsideLamp(network,road,x,z);
   if(!p||scenery.some(g=>Math.hypot(g.position.x-p.x,g.position.z-p.z)<2)||window.LuxCollision500?.blockedHouse?.(p.x,p.z,.8))return;
   group.position.set(p.x,0,p.z);group.rotation.y=p.yaw;group.userData.luxRoadsideLamp=true;group.visible=true;
   const light=lampLights[i];
   if(light)light.position.set(p.x+Math.cos(p.yaw)*.55,3.35,p.z-Math.sin(p.yaw)*.55);
 });
 return true;
}
if(!alignStreetLamps()){
 let attempts=0;
 const wait=setInterval(()=>{if(alignStreetLamps()||++attempts===40)clearInterval(wait)},250);
}
window.LuxWorldRealism720=window.LuxWorldRealism730={version:'7.3.0',details,streetLamps:streetLamps.map(v=>v.group),shelters,lamps:lampLights,lampBulbMaterial:bulbMat}},300);