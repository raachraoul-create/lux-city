import {crossingLayout,isOnCrossing} from './road-geometry-v1153.js';
import {allowedFraction,canOccupyPlayerSpace,approachBlocked,approachJunctionBlocked169} from './traffic-safety-v11573.js?b=20270102v169';
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';const wait=setInterval(()=>{if(window.LuxWorld&&window.LuxCityServices&&window.LuxRoadNetwork1090){clearInterval(wait);init()}},180);function init(){const W=LuxWorld,S=W.scene,M=(c,r=.72,m=.03)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),add=(g,m,x,y,z,p=S)=>{let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=false;o.receiveShadow=true;p.add(o);return o};
// Gehwege enden vor Kreuzungen statt quer über die Fahrbahn zu laufen.
const walkMat=M(0xb8b8b2,.88,.01);function vWalk(x,z1,z2){let l=z2-z1;add(new T.BoxGeometry(3,.11,l),walkMat,x,.075,(z1+z2)/2)}function hWalk(z,x1,x2){let l=x2-x1;add(new T.BoxGeometry(l,.11,3),walkMat,(x1+x2)/2,.075,z)}
// Gehwege werden seit v11 direkt vom kurvigen Straßensystem erzeugt.
const roads=window.LuxRoadNetwork1200,intersections=roads.junctions,signalIntersections=roads.signalCrossroads.map(j=>j.point),pedestrianIntersections=signalIntersections,signals=[],traffic={nsGreen:true,ewGreen:false,nsAmber:false,ewAmber:false,phaseName:'NS Grün'};
function signal(x,z,axis,rot){let g=new T.Group(),metal=M(0x50565a,.40,.52),black=M(0x101315,.30,.34);
add(new T.CylinderGeometry(.032,.045,3.05,10),metal,0,1.525,0,g);add(new T.BoxGeometry(.055,.055,.30),metal,0,2.72,.12,g);
let back=add(new T.BoxGeometry(.30,.94,.20),black,0,2.72,.28,g),lamp=(y,col,em)=>{let hood=add(new T.CylinderGeometry(.092,.092,.055,18),M(0x080a0b,.26,.38),0,y,.405,g);hood.rotation.x=Math.PI/2;let l=add(new T.CircleGeometry(.067,18),new T.MeshStandardMaterial({color:col,emissive:em,emissiveIntensity:.035,side:T.DoubleSide}),0,y,.437,g);return l};
let red=lamp(2.98,0x511214,0xff2020),amber=lamp(2.72,0x55410f,0xffa315),green=lamp(2.46,0x123a1a,0x24d94f);
g.position.set(x,0,z);g.rotation.y=rot;g.scale.setScalar(1.16);S.add(g);signals.push({axis,red,amber,green,group:g})}
// Paint once, on each real approach. Width, verge and orientation all use the same road frame.
const crosswalks=[];
const zebraMat=M(0xe7e4dc,.82,.01),rampMat=M(0xd0a343,.85,.01);
for(const join of roads.signalCrossroads){
 for(const [name,index] of [['hauptstrasse',join.ns],[join.ewName,join.ew]]){
  const road=roads.roadPaths.find(r=>r.name===name);
  if(!road)continue;
  for(const side of [-1,1]){
   const c=crossingLayout(road,index,side);
   if(!c)continue;
   crosswalks.push(c);
   signal(c.signal.x,c.signal.z,c.axis==='x'?'ns':'ew',c.signal.yaw);
   for(const p of c.stripes){
    const o=add(new T.PlaneGeometry(p.width,p.length),zebraMat,p.x,.15,p.z);
    // Rotate around world Y after pointing the paint plane upward.
    o.rotation.set(-Math.PI/2,p.yaw,0,'YXZ');
   }
   for(const p of c.ramps){const o=add(new T.BoxGeometry(1.08,.025,1.05),rampMat,p.x,.123,p.z);o.rotation.y=p.yaw}
   const o=add(new T.BoxGeometry((c.width-.25)*.5,.008,.23),zebraMat,c.x+c.dx*(c.halfLength+1.15)+c.nx*c.width*.25,.151,c.z+c.dz*(c.halfLength+1.15)+c.nz*c.width*.25);
   o.rotation.y=c.yaw;
  }
 }
}
function lights(){let ms=Date.now()%22000,ns=ms<8000,nsAmber=ms>=8000&&ms<10000,all1=ms>=10000&&ms<11000,ew=ms>=11000&&ms<19000,ewAmber=ms>=19000&&ms<21000;traffic.nsGreen=ns;traffic.ewGreen=ew;traffic.nsAmber=nsAmber;traffic.ewAmber=ewAmber;traffic.phaseName=ns?'NS Grün':nsAmber?'NS Gelb':all1?'Alles Rot':ew?'OW Grün':ewAmber?'OW Gelb':'Alles Rot';for(let s of signals){let go=s.axis==='ns'?ns:ew,amb=s.axis==='ns'?nsAmber:ewAmber,redOn=!go&&!amb;s.red.material.emissiveIntensity=redOn?2.6:.04;s.red.material.color.setHex(redOn?0xff2020:0x571313);s.amber.material.emissiveIntensity=amb?2.2:.04;s.amber.material.color.setHex(amb?0xffae18:0x5b4511);s.green.material.emissiveIntensity=go?2.1:.04;s.green.material.color.setHex(go?0x28da52:0x123e1b)}}lights();setInterval(lights,500);
function dense(points,step=6){let out=[];for(let i=0;i<points.length;i++){let a=points[i],b=points[(i+1)%points.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/step));for(let k=0;k<n;k++){let t=k/n;out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return out}
const routeDefs=window.LuxRoadNetwork1200?.trafficRoutes||[],carRoutes=routeDefs.map(r=>r.points);
W.cars.forEach((v,i)=>{if(v.userData.emergency500||v.userData.bus470||v.userData.garbage510)return;if(v.userData.delivery510)return;let rd=routeDefs[i%Math.max(1,routeDefs.length)],rt=rd?.points;if(!rt?.length)return;let idx=(i*17)%rt.length;v.userData.city440=true;v.userData.city450=true;v.userData.city500=true;v.userData.city560=true;v.userData.densityIndex=i;v.userData.route=rt;v.userData.routeIndex=idx;v.userData.routeKind1200=rd.kind;v.userData.baseSpeed=(rd.speed||5)+(i%4)*.12;v.userData.speedNow=v.userData.baseSpeed;v.position.set(rt[idx][0],0,rt[idx][1]);let n=rt[(idx+1)%rt.length];v.rotation.y=Math.atan2(n[0]-v.position.x,n[1]-v.position.z)+Math.PI});
const walkRoutes=[dense([[-11,-280],[-11,-220],[11,-220],[11,-92],[-11,-92],[-11,92],[11,92],[11,218],[-11,218],[-11,280]],6),dense([[11,280],[11,218],[-11,218],[-11,92],[11,92],[11,-92],[-11,-92],[-11,-220],[11,-220],[11,-280]],6),dense([[-132,-215],[-132,215]],8),dense([[132,215],[132,-215]],8),dense([[-165,142],[165,142]],8),dense([[165,-142],[-165,-142]],8)];
W.npcs.forEach((p,i)=>{if(p.userData.customer740)return;let rt=walkRoutes[i%walkRoutes.length],idx=(i*11)%rt.length;p.userData.city440=true;p.userData.city450=true;p.userData.city500=true;p.userData.city560=true;p.userData.densityIndex=i;p.userData.route=rt;p.userData.routeIndex=idx;p.userData.walkSpeed=1.02+(i%5)*.08;p.userData.pause=0;p.userData.pauseEvery=5+(i%4);p.userData.steps=0;p.userData.activity=i%4;p.position.set(rt[idx][0],0,rt[idx][1]);let n=rt[(idx+1)%rt.length];p.rotation.y=Math.atan2(n[0]-p.position.x,n[1]-p.position.z)});
function redAhead(v,ux,uz){
 for(const c of crosswalks){
  const go=c.axis==='x'?traffic.nsGreen:traffic.ewGreen;
  if(go||ux*c.dx+uz*c.dz>-.71)continue;
  const dx=v.position.x-c.x,dz=v.position.z-c.z,along=dx*c.dx+dz*c.dz,across=dx*c.nx+dz*c.nz;
  if(along>c.halfLength+.35&&along<13.2&&Math.abs(across)<c.width*.5+.8)return true;
 }
 return false
}
function pedestrianOn(c,p){return isOnCrossing(c,p.position.x,p.position.z,.22)}
function pedestrianMayEnterCrosswalk(p,q){
 for(const c of crosswalks){
  if(pedestrianOn(c,p)||!isOnCrossing(c,p.position.x,p.position.z,1.1)||!isOnCrossing(c,q[0],q[1],.25))continue;
  const vehicleGreen=c.axis==='x'?(traffic.nsGreen||traffic.nsAmber):(traffic.ewGreen||traffic.ewAmber);
  if(vehicleGreen)return false;
 }
 return true
}
// Pedestrian positions and visibility are settled by the pedestrian pass above.
 // Each crossing occupancy is exact and evaluated at most once in the car pass.
 const crossingOccupied=new Map();
 function mustYieldPed(v){for(let c of crosswalks){if(Math.abs(v.position.x-c.x)>10.5||Math.abs(v.position.z-c.z)>10.5||Math.hypot(v.position.x-c.x,v.position.z-c.z)>10.5)continue;if(!crossingOccupied.has(c))crossingOccupied.set(c,W.npcs.some(p=>p.visible!==false&&pedestrianOn(c,p)));if(crossingOccupied.get(c))return true}return false}
function pedestrianAhead(v,ux,uz){for(const p of W.npcs){if(!p||p.visible===false)continue;const dx=p.position.x-v.position.x,dz=p.position.z-v.position.z;if(Math.abs(dx)>9||Math.abs(dz)>9)continue;const forward=dx*ux+dz*uz,lateral=Math.abs(-dx*uz+dz*ux);if(forward>0.4&&forward<7.2&&lateral<1.45)return true}return false}
function junctionSpeed(v,base){let s=base;for(let [x,z] of intersections){let dx=v.position.x-x,dz=v.position.z-z;if(Math.abs(dx)>=30||Math.abs(dz)>=30)continue;let d=Math.hypot(dx,dz);if(d<30)s=Math.min(s,3.4+Math.max(0,d-10)*.035)}return s}
function cityTick(dt,t){let h=window.LuxLife?.state?.hour??12,pedFactor=h<5?.22:h<7?.42:h<10?.78:h<18?.88:h<22?.72:.36,carFactor=h<5?.52:h<7?.78:h<10?1:h<18?1:h<22?.92:.64,rain=(window.LuxWeather560||window.LuxWeather470)?.state==='rain';for(let p of W.npcs){if(p.userData.customer740||p.userData.neighborhoodResident100)continue;let rt=p.userData.route;if(!Array.isArray(rt)||!rt.length)continue;let pv=((p.userData.densityIndex||0)*37%100)/100;p.visible=pv<pedFactor&&(p.visible!==false||(window.LuxEmergencyTraffic118?.npcMayAppear(W,p.position.x,p.position.z)??true));if(!p.visible)continue;if((p.userData.pause||0)>0){p.userData.pause=Math.max(0,p.userData.pause-dt);continue}let ni=(p.userData.routeIndex+1)%rt.length,q=rt[ni],dx=q[0]-p.position.x,dz=q[1]-p.position.z,d=Math.hypot(dx,dz);if(d<.55){p.userData.routeIndex=ni;p.userData.steps=(p.userData.steps||0)+1;if(p.userData.steps%(p.userData.pauseEvery||6)===0)p.userData.pause=1.4+(p.userData.activity||0)*.55;continue}if(!pedestrianMayEnterCrosswalk(p,q)){p.userData.waitingCrosswalk860=true;p.position.y=0;continue}else p.userData.waitingCrosswalk860=false;let sp=(p.userData.walkSpeed||1.15)*(rain?1.08:1),nx=p.position.x+dx/d*sp*dt,nz=p.position.z+dz/d*sp*dt,C=window.LuxCollision500||window.LuxCollision471;if(window.LuxEmergencyTraffic118&&!window.LuxEmergencyTraffic118.npcMayMove(W,p,nx,nz)){const step=window.LuxEmergencyTraffic118.npcStepAside(W,p,nx,nz);if(step){p.rotation.y=Math.atan2(step.x-p.position.x,step.z-p.position.z);p.position.x=step.x;p.position.z=step.z;p.userData.emergencyStepAside118=(p.userData.emergencyStepAside118||0)+1}p.position.y=0;continue}if(!C?.blockedStatic(nx,nz,.3)&&!C?.blockedRing?.(nx,nz,.55)&&!C?.blockedPremium?.(nx,nz,.55)&&!C?.blockedLocalStreet?.(nx,nz,.55)){p.position.x=nx;p.position.z=nz}else p.userData.routeIndex=ni;p.position.y=0;p.rotation.y=Math.atan2(dx,dz);let L=p.userData.limbs;if(L){let sw=Math.sin(t*.007+(p.userData.phase||0))*.46;L.arms[0].rotation.x=sw;L.arms[1].rotation.x=-sw;L.legs[0].rotation.x=-sw;L.legs[1].rotation.x=sw}}
crossingOccupied.clear();const roadProjectionMemo169=new WeakMap();for(let v of W.cars){if(v.userData.emergency500||v.userData.bus470||v.userData.garbage510)continue;if(v.userData.delivery510)continue;let rt=v.userData.route;if(!rt)continue;let vv=((v.userData.densityIndex||0)*41%100)/100;v.visible=vv<carFactor&&(v.visible!==false||canOccupyPlayerSpace(W,v,v.position.x,v.position.z));if(!v.visible)continue;const aid=window.LuxEmergencyTraffic118, yielding=aid?.yieldNearby(W,roads,window.LuxEmergency501?.fleet,v,dt),clearing=aid?.clearingJunction(roads,window.LuxEmergency501?.fleet,v);if(yielding&&(v.userData.speedNow||0)<=.19)continue;let ni=(v.userData.routeIndex+1)%rt.length,q=rt[ni],dx=q[0]-v.position.x,dz=q[1]-v.position.z,d=Math.hypot(dx,dz);if(d<1.0){v.userData.routeIndex=ni;continue}let ux=dx/d,uz=dz/d,desired=clearing?2.8:junctionSpeed(v,v.userData.baseSpeed||5),junctionBlocked169=approachJunctionBlocked169(W,v,ux,uz,roadProjectionMemo169);if((v.userData.staticBlockUntil||0)>t)desired=0;if(approachBlocked(W,v,ux,uz,v.userData.speedNow,junctionBlocked169)||(!clearing&&(redAhead(v,ux,uz)||mustYieldPed(v)))||pedestrianAhead(v,ux,uz)||yielding||(!aid&&window.LuxEmergency500?.nearActive?.(v.position.x,v.position.z,10)))desired=0;let gap=Infinity;for(let o of W.cars){if(o===v||o.visible===false)continue;let ox=o.position.x-v.position.x,oz=o.position.z-v.position.z,f=ox*ux+oz*uz,lateral=Math.abs(-ox*uz+oz*ux);if(f>0&&f<10.5&&lateral<2.35)gap=Math.min(gap,f)}if(!clearing){if(gap<5.2)desired=0;else if(gap<10.5)desired*=Math.max(.12,(gap-5.2)/5.3);}let response=desired<=.1?5.2:1.9;v.userData.speedNow+=(desired-v.userData.speedNow)*Math.min(1,dt*response);let sp=Math.max(0,v.userData.speedNow),nx=v.position.x+ux*sp*dt,nz=v.position.z+uz*sp*dt,C=window.LuxCollision500||window.LuxCollision471;let targetYaw=Math.atan2(dx,dz)+Math.PI,yawDelta=Math.atan2(Math.sin(targetYaw-v.rotation.y),Math.cos(targetYaw-v.rotation.y)),nextYaw=v.rotation.y+yawDelta*Math.min(1,dt*4.2);const safe=allowedFraction(W,v,nx,nz,nextYaw);v.userData.playerYield73=safe<.999||approachBlocked(W,v,ux,uz,v.userData.speedNow,junctionBlocked169);if(sp>0&&C?.blockedStatic(nx,nz,.7)){v.userData.speedNow=0;v.userData.staticBlockUntil=t+1200}else if(safe>0){v.position.x+=(nx-v.position.x)*safe;v.position.z+=(nz-v.position.z)*safe}if(safe<.999)v.userData.speedNow=0;v.position.y=0;if(canOccupyPlayerSpace(W,v,v.position.x,v.position.z,nextYaw))v.rotation.y=nextYaw}}
W.registerTick(cityTick);let api={traffic,intersections,pedestrianIntersections,signalIntersections,signals,carRoutes,crosswalks};api.version='9.0.5';api.pedestrianMayEnterCrosswalk=pedestrianMayEnterCrosswalk;api.mustStopForSignal=redAhead;api.isPedestrianOnCrossing=pedestrianOn;window.LuxTraffic440=window.LuxTraffic450=window.LuxTraffic460=window.LuxTraffic471=window.LuxTraffic480=window.LuxTraffic500=window.LuxTraffic540=window.LuxTraffic560=window.LuxTraffic570=window.LuxTraffic700=window.LuxTraffic710=window.LuxTraffic720=window.LuxTraffic786=window.LuxTraffic860=window.LuxTraffic861=api;window.LuxCity370={get interiors(){return window.LuxCity419?.rooms||{}},useDoor:(...a)=>window.LuxCity419?.use?.(...a),nearestDoor:(id,max=4.2)=>window.LuxCity419?.nearDoor?.(id,max)||false}}
