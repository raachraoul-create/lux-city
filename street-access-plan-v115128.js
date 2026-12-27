import {roadProjection,roadOffset} from './road-geometry-v1153.js';
import {safeFootprint,localPoint} from './street-furniture-plan-v11569.js';

// Preserve the actual 1.65m shop approach plus an edge reserve. The 0.65m
// walking body fits inside this corridor; no plant may occupy its paving.
const reserve=.08, points=r=>r.closed?[...r.pts,r.pts[0]]:r.pts;
export function plantOverlapsPath128(plant,path){
 const dx=plant.x-path.x,dz=plant.z-path.z;
 const u=[plant.tx,plant.tz],v=[plant.nx,plant.nz],hx=plant.halfU+.15,hz=Math.max(plant.halfV+.15,plant.kind==='tree'?1.44:1),px=path.hx+reserve,pz=path.hz+reserve;
 return [[1,0],[0,1],u,v].every(([x,z])=>Math.abs(dx*x+dz*z)<hx*Math.abs(u[0]*x+u[1]*z)+hz*Math.abs(v[0]*x+v[1]*z)+px*Math.abs(x)+pz*Math.abs(z));
}
export function repairStreetPlantAccess128(network,original,paths,{shelters=[],lamps=[],blocked=()=>false}={}){
 const clashes=p=>paths.some(q=>plantOverlapsPath128(p,q)),retained=original.filter(p=>!clashes(p)),result=new Map(retained.map(p=>[p,p])),changes=[];
 for(const p of original){
  if(result.has(p))continue;
  const r=network.roadPaths.find(v=>v.name===p.road),pts=r&&points(r),q=pts&&roadProjection(pts,p.x,p.z);
  let replacement=null;
  if(q){
   const side=Math.sign((p.x-q.x)*q.dz-(p.z-q.z)*q.dx),offset=Math.sqrt(q.d2);
   for(let d=3;d<=16&&!replacement;d+=.5)for(const delta of [d,-d]){
    const c=roadOffset(pts,q.index,delta);if(!c)continue;
    if(delta<0){c.dx*=-1;c.dz*=-1}
    const nx=c.dz*side,nz=-c.dx*side;
    const candidate={...p,x:c.x+nx*offset,z:c.z+nz*offset,tx:c.dx,tz:c.dz,nx,nz,yaw:Math.atan2(nx,nz)};
    if(clashes(candidate)||[...result.values()].some(b=>Math.hypot(candidate.x-b.x,candidate.z-b.z)<5.4)||
      shelters.some(s=>Math.hypot(candidate.x-s.x,candidate.z-s.z)<4)||lamps.some(l=>Math.hypot(candidate.x-l.x,candidate.z-l.z)<1.9))continue;
    const hu=p.halfU+.15,hv=Math.max(p.halfV+.15,p.kind==='tree'?1.44:1);
    // Finer coverage for the moved bed only. The original safeFootprint
    // rule remains unchanged for every other planter.
    const probes=[-1,-.5,0,.5,1].flatMap(u=>[-1,-.5,0,.5,1].map(v=>localPoint(candidate,u*hu,v*hv)));
    if(!safeFootprint(network,r,probes,(x,z)=>blocked(x,z,.48)||shelters.some(s=>Math.hypot(x-s.x,z-s.z)<2.45)||lamps.some(l=>Math.hypot(x-l.x,z-l.z)<.60),.22))continue;
    // Keep the recorded footprint format and original render-order index.
    replacement={...candidate,footprint:[-hu,0,hu].flatMap(u=>[-hv,0,hv].map(v=>localPoint(candidate,u,v)))};break;
   }
  }
  if(replacement)result.set(p,replacement);
  changes.push({old:p,replacement});
 }
 return {plants:original.filter(p=>result.has(p)).map(p=>result.get(p)),changes};
}
