// Purely fictional Lux City traffic behavior on the simulator's existing mesh network.
import {roadProjection} from './road-geometry-v1153.js';
import {envelope,containsPoint,fractionForVehicle,fractionForPoint,allowedFraction} from './traffic-safety-v11573.js?b=20261227v118';
const coreNames=new Set(['hauptstrasse','weststrasse','oststrasse','suedallee','nordallee']);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), pos=v=>v.position;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
import {active} from './emergency-signal-v115117.js';
export {active};
export function projection(R,x,z){let best=null;for(const road of R?.roadPaths||[]){if(!coreNames.has(road.name))continue;const q=roadProjection(road.pts,x,z);if(q&&(!best||q.d2<best.d2))best={...q,road,signed:(x-q.x)*q.dz-(z-q.z)*q.dx};}return best;}
const nearJunction=(R,x,z,r=11)=>(R?.junctions||[]).some(([a,b])=>Math.hypot(a-x,b-z)<r);
export function actualRoadEnvelope(q,v,x,z,yaw,margin=.12){
 const e=envelope(v,margin),c=Math.cos(yaw),s=Math.sin(yaw);
 for(const a of [-e.hx,e.hx])for(const b of [-e.hz,e.hz]){const xx=x+a*c+b*s,zz=z-a*s+b*c,hit=roadProjection(q.road.pts,xx,zz);if(!hit||hit.d2>(q.road.width/2-.05)**2)return false;}
 return true;
}
export function speedFor(R,f,dx,dz){
 if(f.state!=='out'||!active(f))return 9.2;
 const p=pos(f.v),q=projection(R,p.x,p.z);if(!q||q.d2>1.3**2||nearJunction(R,p.x,p.z,13))return 7.8;
 const n=Math.hypot(dx,dz)||1,alignment=Math.abs((dx*q.dx+dz*q.dz)/n);
 return alignment>.992?13.0:8.8;
}
// A responder waits outside the simulator's existing junction box instead of
// entering the conflict area and mutually blocking a turning NPC car.
export function junctionHold(W,R,f,ux,uz){
 const p=pos(f.v);for(const [x,z] of R?.junctions||[]){const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<8.5||d>17||dx*ux+dz*uz<d*.65)continue;
  if((W.cars||[]).some(o=>{if(o===f.v||o.userData?.emergency500||o.visible===false||Math.abs(o.position.y||0)>1.5)return false;const ox=x-o.position.x,oz=z-o.position.z,od=Math.hypot(ox,oz),yaw=o.rotation?.y||0;const toward=-Math.sin(yaw)*ox-Math.cos(yaw)*oz;
  // An opposing actor already leaving this exact road's junction must be
  // allowed to clear if our selected own-side corridor is swept-clear.
  // Still hold for all crossing/entering occupants, never bypass their guard.
  if(od<6.7){if(Math.abs(f.roadOffset118||0)>.25&&toward< -od*.45){const a=projection(R,p.x,p.z),b=projection(R,o.position.x,o.position.z);if(a&&b&&a.road===b.road&&b.signed*f.roadOffset118<0)return false;}return true;}return od<9.7&&(o.userData.speedNow||0)>.3&&toward>od*.3;}))return true;
 }return false;
}
// Cooperative junction reservation for the fictional NPC controller. Vehicles
// already in the junction continue clearing; incoming ones wait outside its box.
// This also applies to the shared bus/service controller, not solely small cars.
export function reserveJunction(W,R,fleet,v,ux,uz){
 if(v.userData?.emergency500)return false;const candidates=Object.values(fleet||{}).filter(f=>(f.state==='out'||f.state==='return')&&f.v.visible!==false);if(!candidates.length)return false;const p=pos(v);for(const [x,z] of R?.junctions||[]){const dx=x-p.x,dz=z-p.z;if(Math.abs(dx)>23||Math.abs(dz)>23)continue;const d=Math.hypot(dx,dz);if(d<10.5||d>23||dx*ux+dz*uz<d*.65)continue;
 const priority=candidates.some(f=>{if(f.state!=='out'&&f.state!=='return')return false;if(f.v.visible===false)return false;const q=pos(f.v),rx=x-q.x,rz=z-q.z,dd=Math.hypot(rx,rz);if(dd>24)return false;
 // A vehicle already on the same incoming approach must clear ahead of
 // the responder, not wait for the vehicle behind it (virtual bus deadlock).
 if(dd>1&&(rx*dx+rz*dz)/(dd*d)>.85)return false;if(dd<10)return true;const n=f.route?.[Math.min((f.idx||0)+1,f.route.length-1)];return n&&Math.hypot(n.x-x,n.z-z)<dd-.05;});if(priority)return true;
 }return false;
}
// The previous ordinary NPC controller could send multiple turning cars into the
// same actual junction, leaving mutually blocked vehicles before any response.
// A deterministic entry slot for the existing simulated crossing prevents that
// traffic jam without hiding traffic, changing routes or disabling collisions.
// A fresh caller-owned memo persists for one synchronous ordinary-car pass.
// The previous car may already have moved; only an exact current x/z match is reusable.
// Original list order, gate predicates and road geometry are untouched.
export function actorRoadProjection169(R,v,memo=null){
 const p=pos(v);if(!memo)return projection(R,p.x,p.z);
 const hit=memo.get(v);if(hit&&hit.roadNetwork===R&&hit.x===p.x&&hit.z===p.z)return hit.value;
 const value=projection(R,p.x,p.z);memo.set(v,{roadNetwork:R,x:p.x,z:p.z,value});return value;
}
export function normalJunctionGate(W,R,v,ux,uz,projectionMemo=null){
 if(v.userData?.emergency500)return false;const p=pos(v);for(const [x,z] of R?.junctions||[]){const dx=x-p.x,dz=z-p.z;if(Math.abs(dx)>17||Math.abs(dz)>17)continue;const d=Math.hypot(dx,dz);if(d<=8||d>17||dx*ux+dz*uz<d*.65)continue;
 const ownRoad=actorRoadProjection169(R,v,projectionMemo);if(!ownRoad||ownRoad.d2>(ownRoad.road.width/2+.25)**2)continue;
 const cars=(W.cars||[]).filter(o=>o.visible!==false&&Math.abs(o.position.y||0)<1.5);
 if(cars.some(o=>{if(o===v||Math.hypot(o.position.x-x,o.position.z-z)>=8||o.userData?.emergency500&&Object.values(window.LuxEmergency501?.fleet||{}).some(f=>f.v===o&&f.state==='base'))return false;const a=actorRoadProjection169(R,o,projectionMemo);return a&&a.d2<(a.road.width/2+.15)**2;}))return true;
 const traffic=window.LuxTraffic861||window.LuxTraffic860;let winner=null;
 for(const o of cars){if(o.userData?.emergency500||(!o.userData?.route?.length&&!o.userData?.bus470&&!o.userData?.garbage510&&!o.userData?.delivery510))continue;const op=pos(o),ox=x-op.x,oz=z-op.z;if(Math.abs(ox)>17||Math.abs(oz)>17)continue;const od=Math.hypot(ox,oz);if(od<=8||od>17)continue;const rp=actorRoadProjection169(R,o,projectionMemo);if(!rp||rp.d2>(rp.road.width/2+.25)**2)continue;let ax,az;if(o===v){ax=ux;az=uz;}else{const r=o.userData?.route,n=r?.length?r[((o.userData.routeIndex||0)+1)%r.length]:null;ax=Array.isArray(n)?n[0]-op.x:-Math.sin(o.rotation?.y||0);az=Array.isArray(n)?n[1]-op.z:-Math.cos(o.rotation?.y||0);const len=Math.hypot(ax,az)||1;ax/=len;az/=len;}
  if(ox*ax+oz*az<od*.65||traffic?.mustStopForSignal?.(o,ax,az)||reserveJunction(W,R,window.LuxEmergency501?.fleet,o,ax,az))continue;
  if(!winner||od<winner.d-.001)winner={v:o,d:od};
 }
 if(winner&&winner.v!==v)return true;
 }return false;
}
// A vehicle already inside a reserved virtual junction may clear its previous
// route at low speed only with exact swept actor clearance. This resolves the
// old game's mutual heuristic gap stop without moving any vehicle by teleport.
export function clearingJunction(R,fleet,v){
 if(v.userData?.emergency500)return false;let candidates=null;const p=pos(v);for(const [x,z] of R?.junctions||[]){const dx=p.x-x,dz=p.z-z;if(Math.abs(dx)>10.4||Math.abs(dz)>10.4)continue;const d0=Math.hypot(dx,dz);if(d0<8)return true;if(d0>10.4)continue;if(!candidates)candidates=Object.values(fleet||{}).filter(f=>(f.state==='out'||f.state==='return')&&f.v.visible!==false);if(!candidates.length)continue;const response=candidates.some(f=>{if(f.state!=='out'&&f.state!=='return')return false;if(f.v.visible===false)return false;const a=pos(f.v),d=Math.hypot(a.x-x,a.z-z);if(d>27)return false;if(d<10.4)return true;const n=f.route?.[Math.min((f.idx||0)+1,f.route.length-1)];return n&&Math.hypot(n.x-x,n.z-z)<d-.05;});if(response)return true;}return false;
}
// Check the full existing fictional vehicle envelope at both old and next yaw.
// Nearest NPCs only; return a bounded fraction rather than deleting, teleporting or striking actors.
export function actorsFraction(W,v,nx,nz,yaw){
 let f=1,old=v.rotation?.y||0;const p=pos(v),travel=Math.hypot(nx-p.x,nz-p.z);
 for(const o of W.cars||[]){if(o===v||o.visible===false||Math.abs(o.position.y||0)>1.5||dist(pos(o),p)>travel+12)continue;
  f=Math.min(f,fractionForVehicle(v,o,nx,nz,old),fractionForVehicle(v,o,nx,nz,yaw));if(f<=0)return 0;}
 const e=envelope(v,.45),bound=travel+Math.hypot(e.hx,e.hz)+.2;
 for(const o of W.npcs||[]){if(o.visible===false||Math.abs(o.position.y||0)>1.5||dist(pos(o),p)>bound)continue;
  f=Math.min(f,fractionForPoint(v,o.position.x,o.position.z,nx,nz,old,.45),fractionForPoint(v,o.position.x,o.position.z,nx,nz,yaw,.45));if(f<=0)return 0;}
 return f;
}
// Reciprocal fictional pedestrian sweep. The pedestrian's translation is
// evaluated as the mathematically equivalent opposite vehicle translation.
// This neither changes a walking route nor relocates an existing person.
export function npcMayMove(W,p,nx,nz,fleet=window.LuxEmergency501?.fleet){
 const dx=nx-p.position.x,dz=nz-p.position.z;for(const f of Object.values(fleet||{})){const v=f.v;if(f.state==='base'||!v||v.visible===false||Math.abs(v.position.y||0)>1.5||dist(pos(v),p.position)>8)continue;if(fractionForPoint(v,p.position.x,p.position.z,v.position.x-dx,v.position.z-dz,v.rotation.y,.45)<.999)return false;}return true;
}
export function npcMayAppear(W,x,z,fleet=window.LuxEmergency501?.fleet){
 return !Object.values(fleet||{}).some(f=>f.state!=='base'&&f.v&&f.v.visible!==false&&Math.hypot(f.v.position.x-x,f.v.position.z-z)<8&&containsPoint(f.v,x,z,.45));
}
// If a moving legacy pedestrian would walk into a stopped fictional response,
// take a tiny sideways step on the existing core-road pavement when clear.
// This resolves a mutual wait without skipping a waypoint or touching actors.
export function npcStepAside(W,p,nx,nz,R=window.LuxRoadNetwork1200,fleet=window.LuxEmergency501?.fleet){
 const dx=nx-p.position.x,dz=nz-p.position.z,amount=Math.min(.045,Math.hypot(dx,dz));if(amount<.001)return null;
 const blocker=Object.values(fleet||{}).find(f=>f.state!=='base'&&f.v&&f.v.visible!==false&&Math.abs(f.v.userData.speedNow||0)<.25&&dist(pos(f.v),p.position)<7&&fractionForPoint(f.v,p.position.x,p.position.z,f.v.position.x-dx,f.v.position.z-dz,f.v.rotation.y,.45)<.999);if(!blocker)return null;
 const q=projection(R,p.position.x,p.position.z);if(!q||q.d2>(q.road.width/2-.2)**2)return null;const original=dist(pos(blocker.v),p.position),C=window.LuxCollision500;let best=null;
 for(const side of [-1,1]){const x=p.position.x+q.dz*side*amount,z=p.position.z-q.dx*side*amount,h=roadProjection(q.road.pts,x,z),d=Math.hypot(x-blocker.v.position.x,z-blocker.v.position.z);if(!h||h.d2>(q.road.width/2-.2)**2||d<=original+.000001||!npcMayMove(W,p,x,z,fleet)||C?.blockedStatic?.(x,z,.32)||C?.blockedRing?.(x,z,.55)||C?.blockedPremium?.(x,z,.55)||C?.blockedLocalStreet?.(x,z,.55))continue;
  if((W.cars||[]).some(v=>v.visible!==false&&Math.hypot(v.position.x-p.position.x,v.position.z-p.position.z)<8&&fractionForPoint(v,p.position.x,p.position.z,v.position.x-(x-p.position.x),v.position.z-(z-p.position.z),v.rotation.y,.45)<.999))continue;
  if((W.npcs||[]).some(o=>o!==p&&o.visible!==false&&Math.hypot(x-o.position.x,z-o.position.z)<.55&&Math.hypot(x-o.position.x,z-o.position.z)<=Math.hypot(p.position.x-o.position.x,p.position.z-o.position.z)))continue;
  if(!best||d>best.d)best={x,z,d};
 }return best;
}
export function safeYaw(W,v,yaw,ignore=v){
 const p=pos(v),probe={position:p,rotation:{y:yaw},scale:v.scale,userData:v.userData};
 for(const o of W.cars||[]){if(o===v||o===ignore||o.visible===false||Math.abs(o.position.y||0)>1.5||dist(pos(o),p)>12)continue; if(fractionForVehicle(probe,o,p.x,p.z,yaw)===0)return false;}
 for(const o of W.npcs||[]){if(o.visible===false||Math.abs(o.position.y||0)>1.5||dist(pos(o),p)>8)continue;if(containsPoint(probe,o.position.x,o.position.z,.45))return false;}
 return true;
}
// Keep the precomputed route intact. On a clear, real core-road segment only,
// the simulated responder may locally favor its own existing lane so that a
// wide opposing bus can pass without mutual deadlock. Never choose the other
// lane or move off the actual pavement; if even a small shift is unsafe, wait.
export function pickRoadTarget(W,R,f,target){
 const p=pos(f.v),prev=f.route?.[f.idx],q=projection(R,target.x,target.z),cur=projection(R,p.x,p.z);if(!prev||!q||!cur||q.road!==cur.road||q.d2>.20**2||cur.d2>2.5**2||f.idx>=f.route.length-2){f.roadOffset118=0;return target;}
 const dx=target.x-prev.x,dz=target.z-prev.z,len=Math.hypot(dx,dz);if(len<.1)return target;const ux=dx/len,uz=dz/len,yaw=Math.atan2(ux,uz)+Math.PI,align=ux*q.dx+uz*q.dz,oldYaw=f.v.rotation.y;const yawDiff=Math.atan2(Math.sin(yaw-oldYaw),Math.cos(yaw-oldYaw));if(Math.abs(align)<.985||Math.abs(yawDiff)>.9){f.roadOffset118=0;return target;}
 // The game's existing lane convention (relative to its own coordinate system).
 // Smoothly return to the original centerline at actual intersections and endpoints.
 const junction=(R.junctions||[]).map(([x,z])=>({now:Math.hypot(p.x-x,p.z-z),next:Math.hypot(target.x-x,target.z-z)})).sort((a,b)=>a.now-b.now)[0],jd=junction?Math.min(junction.now,junction.next):Infinity;let fade=clamp((jd-7.8)/8.4,0,1);
 // Once a responder is already traveling straight away from the actual
 // intersection, favor its valid paved side sooner. It must not be stranded
 // on the centerline beside an opposing wide city bus on the exit segment.
 if(junction&&junction.now>=2.5&&junction.next-junction.now>.20)fade=Math.max(fade,.68);
 // A returning ordinary responder also keeps a clear own-side lane on a
 // straight approach until the actual crossing, rather than abruptly drifting
 // into the opposing stopped lane. Swept pavement/actor checks still apply.
 if(f.state==='return'&&junction&&junction.now>=9.5&&junction.next>=6&&junction.now-junction.next>.20&&Math.abs(align)>.992)fade=Math.max(fade,.68);
 const blockedCenter=f.state==='out'&&actorsFraction(W,f.v,target.x,target.z,yaw)<.999;
 if(fade<.04&&(!blockedCenter||!junction||junction.now<5)){f.roadOffset118=0;return target;}
 const side=-Math.sign(align),margin=envelope(f.v,.15),maxOffset=q.road.width/2-margin.hx-.25;if(maxOffset<=0)return target;const preferred=Math.min(maxOffset,f.state==='return'?1.85:1.10)*fade,C=window.LuxCollision500;let best=null;
 // Every possible trajectory stays in the already paved same-direction side or
 // the previously validated centerline. Choose the most open local corridor;
 // favor our own lane when equally clear to avoid false opposing-bus deadlocks.
 const offsets=[preferred,preferred*.55,0];if(blockedCenter&&junction?.now>=5)for(const d of [.65,.95])if(d<=maxOffset)offsets.splice(offsets.length-1,0,d);
 for(const amount of [...new Set(offsets)]){const nx=target.x+q.dz*side*amount,nz=target.z-q.dx*side*amount,driveYaw=Math.atan2(nx-p.x,nz-p.z)+Math.PI,turn=Math.atan2(Math.sin(driveYaw-oldYaw),Math.cos(driveYaw-oldYaw));let valid=true;for(const t of [0,.33,.67,1]){const xx=p.x+(nx-p.x)*t,zz=p.z+(nz-p.z)*t;if(!actualRoadEnvelope(q,f.v,xx,zz,yaw)||!actualRoadEnvelope(q,f.v,xx,zz,oldYaw)||!actualRoadEnvelope(q,f.v,xx,zz,oldYaw+turn*.5)||!actualRoadEnvelope(q,f.v,xx,zz,driveYaw)||C?.blockedStatic?.(xx,zz,1.05)){valid=false;break;}}
  if(!valid)continue;
  // Returning vehicles are ordinary non-priority participants: stay on their
  // own validated lane even when it contains a slower vehicle. The swept
  // motion guard makes them queue instead of drifting toward the center.
  if(f.state==='return'){f.roadOffset118=side*amount;return{x:nx,z:nz};}
  const allowed=Math.min(allowedFraction(W,f.v,nx,nz,yaw),actorsFraction(W,f.v,nx,nz,yaw));if(allowed<.999)continue;
  const lx=nx+ux*3.2,lz=nz+uz*3.2;let look=1;if(actualRoadEnvelope(q,f.v,lx,lz,yaw)&&!C?.blockedStatic?.(lx,lz,1.05))look=Math.min(allowedFraction(W,f.v,lx,lz,yaw),actorsFraction(W,f.v,lx,lz,yaw));
  const score=look+amount*.025;if(!best||score>best.score)best={x:nx,z:nz,amount,score};if(look===1&&amount===Math.max(...offsets))break;
 }
 if(best){f.roadOffset118=side*best.amount;return{x:best.x,z:best.z};}f.roadOffset118=0;return target;
}
// Verify actual next rotated envelope, not just planned road-center heading.
// A local lane change must fail closed if even a single corner could leave
// the existing pavement. Ordinary baseline centerline travel is unchanged.
export function pavedMotionFraction(R,f,nx,nz,yaw){
 if(Math.abs(f.roadOffset118||0)<.01)return 1;const p=pos(f.v),q=projection(R,p.x,p.z);if(!q)return 0;for(const t of [0,.5,1])if(!actualRoadEnvelope(q,f.v,p.x+(nx-p.x)*t,p.z+(nz-p.z)*t,yaw))return 0;return 1;
}
// Ordinary route vehicles can make room only on their own already paved side of a core road.
// The emergency vehicle remains on its real precomputed path; if a gap is absent it must wait.
export function yieldNearby(W,R,fleet,v,dt){
 const u=v.userData,p=pos(v),near=Object.values(fleet||{}).filter(f=>active(f)&&dist(pos(f.v),p)<23);
 if(!near.length){delete u.emergencyYield118;return false;}
 const q=projection(R,p.x,p.z);if(!q||q.d2>(q.road.width/2)**2||nearJunction(R,p.x,p.z)){delete u.emergencyYield118;return false;}
 const responders=near.filter(f=>{let b=projection(R,pos(f.v).x,pos(f.v).z);return b?.road===q.road&&b.d2<1.6**2;});
 if(!responders.length){delete u.emergencyYield118;return false;}
 const yaw=v.rotation.y,align=Math.abs(Math.sin(yaw)*q.dx+Math.cos(yaw)*q.dz),side=Math.sign(q.signed),e=envelope(v,.15);
 // Do not trap a vehicle that is still turning or cannot move into a safe
 // outward space. Let its existing route clear instead; reciprocal sweeps
 // still prevent contact with the responder.
 if(!side||Math.abs(q.signed)<.75||align<.985){delete u.emergencyYield118;return false;}
 const target=q.road.width/2-e.hx-.24,remaining=target-Math.abs(q.signed);u.emergencyYield118=true;
 if((u.speedNow||0)>.19)return true;
 const offset=clamp(remaining,0,Math.min(.9*dt,.12));if(offset<.001)return true;
 const nx=p.x+q.dz*side*offset,nz=p.z-q.dx*side*offset;
 if(!actualRoadEnvelope(q,v,nx,nz,yaw)||window.LuxCollision500?.blockedStatic?.(nx,nz,.7)||allowedFraction(W,v,nx,nz,yaw)<.999||actorsFraction(W,v,nx,nz,yaw)<.999){if(remaining>.25){delete u.emergencyYield118;return false;}return true;}

 p.x=nx;p.z=nz;u.speedNow=0;return true;
}
if(typeof window!=='undefined')window.LuxEmergencyTraffic118={active,speedFor,junctionHold,reserveJunction,normalJunctionGate,clearingJunction,actorsFraction,npcMayMove,npcMayAppear,npcStepAside,safeYaw,pickRoadTarget,pavedMotionFraction,yieldNearby,projection,actualRoadEnvelope};
