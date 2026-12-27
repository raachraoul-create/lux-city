import {lineOne} from './transit-route-v1154.js';
import {allowedFraction,canOccupyPlayerSpace,approachBlocked} from './traffic-safety-v11573.js?b=20261227v118';
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';let q=setInterval(()=>{if(!window.LuxWorld||!window.LuxTraffic560)return;clearInterval(q);const W=LuxWorld,S=W.scene,M=(c,r=.55,m=.18)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),A=(g,m,x,y,z,p=S)=>{let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};function bus(){let g=new T.Group();A(new T.BoxGeometry(2.55,2.55,7.4),M(0xe5d44b,.42,.18),0,1.45,0,g);A(new T.BoxGeometry(2.45,.85,6.3),M(0x2a424f,.12,.25),0,2.05,-.05,g);for(let z of[-2.4,-.8,.8,2.4])for(let sx of[-1,1]){let w=A(new T.CylinderGeometry(.42,.42,.25,18),M(0x111111,.72,.03),sx*1.28,.45,z,g);w.rotation.z=Math.PI/2}for(let z of[-2.3,-.8,.7,2.2])for(let sx of[-1,1])A(new T.BoxGeometry(.045,.75,1.1),M(0x54788a,.08,.2),sx*1.285,1.8,z,g);A(new T.BoxGeometry(1.6,.36,.04),M(0x151515,.2,.2),0,2.35,-3.72,g);let cv=document.createElement('canvas');cv.width=300;cv.height=70;let c=cv.getContext('2d');c.fillStyle='#111';c.fillRect(0,0,300,70);c.fillStyle='#f4df42';c.font='bold 34px Arial';c.textAlign='center';c.fillText('LINIE 1 · LUX CITY',150,47);let sign=new T.Mesh(new T.PlaneGeometry(1.7,.42),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv)}));sign.position.set(0,2.35,-3.75);g.add(sign);let doorGroup=new T.Group();for(let z of[-.62,.62])A(new T.BoxGeometry(.055,1.72,1.02),M(0xd8c842,.42,.16),1.315,1.35,z,doorGroup);g.add(doorGroup);g.userData={r:4.2,halfW:1.3,halfL:3.8,bus470:true,city440:true,city450:true,busDoor530:doorGroup,busStopOpen:false};S.add(g);W.cars.push(g);return g}const b=bus(),street=window.LuxRoadNetwork1200.roadPaths.find(r=>r.name==='hauptstrasse');
const {route,stops}=lineOne(street);let idx=0,hold=0,speed=4.1;
if(route.length)b.position.set(route[0].x,0,route[0].z);
function nextStop(){
 for(let i=1;i<=route.length;i++){const stop=route[(idx+i)%route.length].stop;if(stop)return stop}
 return stops[0]||null;
}
W.registerTick(dt=>{
 const h=window.LuxLife?.state?.hour??12,inService=h>=5&&h<24;b.visible=inService&&(b.visible!==false||canOccupyPlayerSpace(W,b,b.position.x,b.position.z));
 b.userData.busStopOpen=inService&&hold>0;
 if(!b.visible||!route.length)return;
 if(!Number.isFinite(b.position.x+b.position.z))b.position.set(route[idx].x,0,route[idx].z);
 const dg=b.userData.busDoor530;
 if(dg)for(let i=0;i<dg.children.length;i++){
  const sign=i===0?-1:1,leaf=dg.children[i];leaf.position.z+=(sign*(b.userData.busStopOpen?1.15:.62)-leaf.position.z)*Math.min(1,dt*6);
 }
 if(hold>0){hold=Math.max(0,hold-dt);return}
 b.userData.currentStop=null;
 const ni=(idx+1)%route.length,p=route[ni],dx=p.x-b.position.x,dz=p.z-b.position.z,d=Math.hypot(dx,dz);
 if(d<.58){
  if(p.stop&&allowedFraction(W,b,p.x,p.z,p.stop.heading+Math.PI)<.999)return;idx=ni;if(p.stop){b.position.set(p.x,0,p.z);b.rotation.y=p.stop.heading+Math.PI;hold=4.4;b.userData.currentStop=p.stop;b.userData.busStopOpen=true}return
 }
 const ux=dx/d,uz=dz/d,T=window.LuxTraffic570;
 const blocked=W.cars.some(o=>o!==b&&o.visible!==false&&o.userData?.route&&(()=>{
   const x=o.position.x-b.position.x,z=o.position.z-b.position.z,f=x*ux+z*uz,l=Math.abs(-x*uz+z*ux);
   return f>0&&f<7.5&&l<2.1
 })());
 const crossing=T?.crosswalks?.some(c=>Math.hypot(c.x-b.position.x,c.z-b.position.z)<11&&W.npcs.some(p=>p.visible!==false&&T.isPedestrianOnCrossing?.(c,p)));
 const aid=window.LuxEmergencyTraffic118,clearing=aid?.clearingJunction(window.LuxRoadNetwork1200,window.LuxEmergency501?.fleet,b);
 const sp=(!clearing&&blocked)||crossing||approachBlocked(W,b,ux,uz,speed)||(!clearing&&T?.mustStopForSignal?.(b,ux,uz))?0:clearing?Math.min(speed,2.8):speed,step=Math.min(d,sp*dt);
 const nx=b.position.x+ux*step,nz=b.position.z+uz*step,C=window.LuxCollision500||window.LuxCollision471;
 const yaw=Math.atan2(dx,dz)+Math.PI,f=allowedFraction(W,b,nx,nz,yaw);if(step>0&&f>0&&!C?.blockedStatic(nx,nz,1.35)){b.position.x+=(nx-b.position.x)*f;b.position.z+=(nz-b.position.z)*f}
 if(canOccupyPlayerSpace(W,b,b.position.x,b.position.z,yaw))b.rotation.y=yaw;b.userData.speedNow=f<.999?0:sp;
});
function bike(x,z,rot=0){let g=new T.Group(),dark=M(0x30363a,.42,.5);for(let zz of[-.7,.7]){let w=new T.Mesh(new T.TorusGeometry(.38,.045,8,20),M(0x161616,.7));w.rotation.y=Math.PI/2;w.position.set(0,.42,zz);g.add(w)}A(new T.CylinderGeometry(.035,.035,1.0,8),dark,0,.62,0,g).rotation.x=Math.PI/3;A(new T.CylinderGeometry(.035,.035,.9,8),dark,0,.65,.1,g).rotation.x=-Math.PI/3;A(new T.BoxGeometry(.48,.06,.12),dark,0,.9,.12,g);g.position.set(x,0,z);g.rotation.y=rot;S.add(g)}for(let i=0;i<4;i++)bike(-149+i*.65,68,Math.PI/2);for(let i=0;i<3;i++)bike(-83+i*.65,43,Math.PI/2);let van=new T.Group();A(new T.BoxGeometry(2.25,1.8,5.1),M(0xe9e9e5,.45,.18),0,1.05,0,van);A(new T.BoxGeometry(2.05,.75,1.6),M(0x557384,.1,.22),0,1.92,-1.45,van);for(let sx of[-1,1])for(let z of[-1.5,1.5]){let w=A(new T.CylinderGeometry(.36,.36,.22,16),M(0x111111,.75),sx*1.12,.38,z,van);w.rotation.z=Math.PI/2}van.position.set(-83,0,-205);van.rotation.y=Math.PI/2;S.add(van);W.obstacles.push({x:-83,z:-205,r:2.8});window.LuxCityActivity470=window.LuxCityActivity471=window.LuxCityActivity500=window.LuxCityActivity530=window.LuxCityActivity560=window.LuxCityActivity570={version:'5.7.1',bus:b,route,stops,nextStop}},450);