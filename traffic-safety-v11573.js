// Fictional in-game traffic guard. Pure geometry; no real-world vehicle control.
const EPS=1e-6, PAD=.42;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function envelope(v,pad=0){
 const d=v.userData||{},s=v.scale||{};
 return {hx:Math.max(.7,Number(d.halfW)||1.05)*Math.abs(s.x||1)+pad,hz:Math.max(1.7,Number(d.halfL)||(d.bus470?3.8:d.delivery510||d.garbage510?2.9:2.25))*Math.abs(s.z||1)+pad};
}
const local=(x,z,cx,cz,yaw)=>{const a=x-cx,b=z-cz,c=Math.cos(yaw),s=Math.sin(yaw);return [a*c-b*s,a*s+b*c]};
export function containsPoint(v,x,z,pad=PAD){
 const {hx,hz}=envelope(v,pad),[lx,lz]=local(x,z,v.position.x,v.position.z,v.rotation?.y||0);
 return Math.abs(lx)<hx&&Math.abs(lz)<hz;
}
function clearance(v,x,z,yaw,pad=PAD){
 const {hx,hz}=envelope(v,pad),[lx,lz]=local(x,z,v.position.x,v.position.z,yaw);
 return Math.max(Math.abs(lx)-hx,Math.abs(lz)-hz);
}
// First intersection of a stationary point and the translating oriented rectangle.
// A vehicle already overlapping the character at load may separate, never deepen the contact.
export function fractionForPoint(v,x,z,nx,nz,yaw,pad){
 const {hx,hz}=envelope(v,pad),[px,pz]=local(x,z,v.position.x,v.position.z,yaw),[qx,qz]=local(x,z,nx,nz,yaw);
 if(Math.abs(px)<hx&&Math.abs(pz)<hz){
  const before=Math.max(Math.abs(px)-hx,Math.abs(pz)-hz),after=Math.max(Math.abs(qx)-hx,Math.abs(qz)-hz);
  return after>before+EPS||(after>=before-EPS&&Math.hypot(qx/hx,qz/hz)>Math.hypot(px/hx,pz/hz)+EPS)?1:0;
 }
 let lo=0,hi=1;
 for(const [a,b,h] of [[px,qx,hx],[pz,qz,hz]]){
  const d=b-a;
  if(Math.abs(d)<EPS){if(Math.abs(a)>=h)return 1;continue}
  let l=(-h-a)/d,r=(h-a)/d;if(l>r)[l,r]=[r,l];
  lo=Math.max(lo,l);hi=Math.min(hi,r);if(lo>=hi-EPS)return 1;
 }
 const dist=Math.hypot(nx-v.position.x,nz-v.position.z);
 return clamp(lo-(dist>EPS?.045/dist:0),0,1);
}
function playerObstacle(W){
 const p=W.player,win=typeof window==='undefined'?{}:window,pc=win.LuxPlayerCar840||win.LuxPlayerCar750;
 if(pc?.driving&&pc.car?.visible!==false&&pc.car)return {vehicle:pc.car};
 if(!p||p.visible===false||win.LuxTransit800?.riding||win.LuxHomes520?.inside||win.LuxCity419?.inside||Math.abs(p.position.y||0)>1.5)return null;
 return {x:p.position.x,z:p.position.z,pad:PAD};
}
function playerVehicle(W){
 const win=typeof window==='undefined'?{}:window,pc=win.LuxPlayerCar840||win.LuxPlayerCar750;
 return pc?.car?.visible!==false&&pc?.car?pc.car:null;
}
export function fractionForVehicle(v,o,nx,nz,yaw){
 if(!o||o===v||o.visible===false)return 1;
 const {hx,hz}=envelope(v,.10),other=envelope(o,.08),r=o.rotation?.y||0;
 const vx=v.position.x-o.position.x,vz=v.position.z-o.position.z,dx=nx-v.position.x,dz=nz-v.position.z;
 if(vx*vx+vz*vz>(Math.hypot(hx,hz)+Math.hypot(other.hx,other.hz)+Math.hypot(dx,dz))**2)return 1;
 const u=[Math.cos(yaw),-Math.sin(yaw)],w=[Math.sin(yaw),Math.cos(yaw)],ou=[Math.cos(r),-Math.sin(r)],ow=[Math.sin(r),Math.cos(r)],dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
 let lo=0,hi=1,overlap=true,startSep=-Infinity,endSep=-Infinity;
 for(const axis of [u,w,ou,ow]){
  const h=hx*Math.abs(dot(u,axis))+hz*Math.abs(dot(w,axis))+other.hx*Math.abs(dot(ou,axis))+other.hz*Math.abs(dot(ow,axis));
  const p=vx*axis[0]+vz*axis[1],d=dx*axis[0]+dz*axis[1];
  startSep=Math.max(startSep,Math.abs(p)-h);endSep=Math.max(endSep,Math.abs(p+d)-h);
  if(Math.abs(p)>=h)overlap=false;
  if(Math.abs(d)<EPS){if(Math.abs(p)>=h)return 1;continue}
  let l=(-h-p)/d,t=(h-p)/d;if(l>t)[l,t]=[t,l];
  lo=Math.max(lo,l);hi=Math.min(hi,t);if(lo>=hi-EPS)return 1;
 }
 if(overlap)return endSep>startSep+EPS?1:0;
 return clamp(lo-.045/Math.max(EPS,Math.hypot(dx,dz)),0,1);
}
// Swept, bounded translation at both actual yaw and proposed orientation to avoid
// clipping on corner/turn updates. No teleport, no replacement of the player position.
export function allowedFraction(W,v,nx,nz,yaw=v.rotation?.y||0){
 if(![nx,nz,yaw].every(Number.isFinite))return 0;
 const p=playerObstacle(W),pc=playerVehicle(W),a=v.rotation?.y||0,dist=Math.hypot(nx-v.position.x,nz-v.position.z);
 let f=1;
 if(p&&!p.vehicle&&Math.hypot(p.x-v.position.x,p.z-v.position.z)<dist+Math.hypot(...Object.values(envelope(v,p.pad)))+.1){
  f=Math.min(f,fractionForPoint(v,p.x,p.z,nx,nz,a,p.pad),fractionForPoint(v,p.x,p.z,nx,nz,yaw,p.pad));
  // A changed yaw may itself introduce intersection; defer that rotation to the next tick.
  if(clearance(v,p.x,p.z,a,p.pad)>=0&&clearance(v,p.x,p.z,yaw,p.pad)<0)return 0;
 }
 if(pc&&pc!==v)f=Math.min(f,fractionForVehicle(v,pc,nx,nz,a),fractionForVehicle(v,pc,nx,nz,yaw));
 // The existing ordinary/bus/service motion controllers also respect the
 // exclusively controlled moving emergency vehicles in the fictional city.
 const win=typeof window==='undefined'?{}:window;
 if(win.LuxEmergencyTraffic118&&!v.userData?.emergency500)for(const e of Object.values(win.LuxEmergency501?.fleet||{})){const o=e.v;if(e.state==='base'||!o||o===v||o.visible===false)continue;f=Math.min(f,fractionForVehicle(v,o,nx,nz,a),fractionForVehicle(v,o,nx,nz,yaw));}
 if(win.LuxEmergencyTraffic118?.clearingJunction(win.LuxRoadNetwork1200,win.LuxEmergency501?.fleet,v))f=Math.min(f,win.LuxEmergencyTraffic118.actorsFraction(W,v,nx,nz,yaw));
 return f;
}
export function canOccupyPlayerSpace(W,v,x,z,yaw=v.rotation?.y||0){
 const p=playerObstacle(W),pc=playerVehicle(W),probe={position:{x,z},rotation:{y:yaw},scale:v.scale,userData:v.userData};
 if(p&&!p.vehicle&&containsPoint(probe,p.x,p.z,p.pad))return false;
 if(pc&&pc!==v&&fractionForVehicle(probe,pc,x,z,yaw)===0)return false;
 const win=typeof window==='undefined'?{}:window;
 if(win.LuxEmergencyTraffic118&&!v.userData?.emergency500)for(const e of Object.values(win.LuxEmergency501?.fleet||{})){const o=e.v;if(e.state==='base'||!o||o===v||o.visible===false)continue;if(fractionForVehicle(probe,o,x,z,yaw)===0)return false;}
 if(win.LuxEmergencyTraffic118?.clearingJunction(win.LuxRoadNetwork1200,win.LuxEmergency501?.fleet,v)&&!win.LuxEmergencyTraffic118.safeYaw(W,probe,yaw,v))return false;
 return true;
}
// The gate checks lane/junction, actors, routes and signals, but not speed.
// A memoized result is valid only for the two sweeps of one unchanged car step.
export function approachJunctionBlocked169(W,v,ux,uz,roadProjectionMemo=null){
 const win=typeof window==='undefined'?{}:window;return !!(win.LuxEmergencyTraffic118?.reserveJunction(W,win.LuxRoadNetwork1200,win.LuxEmergency501?.fleet,v,ux,uz)||win.LuxEmergencyTraffic118?.normalJunctionGate(W,win.LuxRoadNetwork1200,v,ux,uz,roadProjectionMemo));
}
export function approachBlocked(W,v,ux,uz,speed=0,junctionBlocked=undefined){
 if(junctionBlocked??approachJunctionBlocked169(W,v,ux,uz))return true;
 const look=Math.min(9,1.1+Math.max(0,speed)*.50);
 return allowedFraction(W,v,v.position.x+ux*look,v.position.z+uz*look,Math.atan2(ux,uz)+Math.PI)<.999;
}
if(typeof window!=='undefined')window.LuxRoadSafety73={allowedFraction,canOccupyPlayerSpace,approachBlocked,containsPoint};
