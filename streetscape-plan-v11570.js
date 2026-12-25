import {roadProjection,roadOffset} from './road-geometry-v1153.js';
import {safeFootprint,localPoint} from './street-furniture-plan-v11569.js';
const closedPts=r=>r.closed?[...r.pts,r.pts[0]]:r.pts;
const outside=2.025;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const qdist=(road,x,z)=>Math.sqrt(roadProjection(closedPts(road),x,z)?.d2??Infinity);
function sidePoint(r,i,offset){
 const n=r.pts.length,p=r.pts[i],a=r.pts[i===0&&!r.closed?0:(i-1+n)%n],b=r.pts[i===n-1&&!r.closed?i:(i+1)%n];
 const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;
 return [p[0]+dz/l*offset,p[1]-dx/l*offset];
}
function grid(a,b,c,d){return [0,.5,1].flatMap(u=>[0,.5,1].map(v=>[(1-u)*((1-v)*a[0]+v*b[0])+u*((1-v)*d[0]+v*c[0]),(1-u)*((1-v)*a[1]+v*b[1])+u*((1-v)*d[1]+v*c[1])]))}
function span(r,i,j,side,from,to){const a=sidePoint(r,i,side*(r.width/2+from)),b=sidePoint(r,i,side*(r.width/2+to)),c=sidePoint(r,j,side*(r.width/2+to)),d=sidePoint(r,j,side*(r.width/2+from));return {road:r.name,a,b,c,d,footprint:grid(a,b,c,d)}}
export function planStreetMargins(network,drives=[],stops=[],blocked=()=>false){
 const curbs=[],strips=[];
 for(const r of network.roadPaths.filter(r=>r.sidewalk)){
  const n=r.pts.length,segments=n-(r.closed?0:1);
  for(let i=0;i<segments;i++)for(const side of [-1,1]){
   const j=(i+1)%n;
   // Flat curbs end before junctions, dropped crossings, driveways or transit platforms.
   for(const [kind,from,to] of [['curb',.07,.27],['strip',2.03,3.04]]){
    const p=span(r,i,j,side,from,to);
    if(p.footprint.some(([x,z])=>{
      if(qdist(r,x,z)<r.width/2+from-.045)return true;
      if(network.junctions?.some(q=>dist([x,z],q)<14.6))return true;
      if(drives.some(d=>qdist(d,x,z)<d.width/2+.24))return true;
      if(network.roadPaths.some(o=>o!==r&&qdist(o,x,z)<o.width/2+(o.sidewalk?outside:0)+.16))return true;
      if(kind==='curb'&&stops.some(s=>dist([x,z],[s.platformX,s.platformZ])<6.2))return true;
      return kind==='strip'&&blocked(x,z,.08);
    }))continue;
    (kind==='curb'?curbs:strips).push(p);
   }
  }
 }
 return {curbs,strips};
}
function pose(c,side,offset){const nx=c.dz*side,nz=-c.dx*side;return{x:c.x+nx*offset,z:c.z+nz*offset,tx:c.dx,tz:c.dz,nx,nz,yaw:Math.atan2(nx,nz)}}
function gridBed(p,hu,hv){return [-hu,0,hu].flatMap(u=>[-hv,0,hv].map(v=>localPoint(p,u,v)))}
export function planStreetPlants(network,{shelters=[],lamps=[],blocked=()=>false}={}){
 const beds=[];
 function offer(r,c,side,kind,nearStop=false){
  const tree=kind==='tree',halfU=tree?2.16:1.75,halfV=tree?1.18:.82;
  for(const extra of (tree?[2.1,2.7,3.4]:[1.65,2.2,2.9])){
   const p={...pose(c,side,r.width/2+outside+extra),road:r.name,kind,nearStop,halfU,halfV};
   if(beds.some(b=>Math.hypot(p.x-b.x,p.z-b.z)<5.4))continue;
   if(shelters.some(s=>Math.hypot(p.x-s.x,p.z-s.z)<4.0)||lamps.some(l=>Math.hypot(p.x-l.x,p.z-l.z)<1.9))continue;
   const footprint=gridBed(p,halfU+.15,Math.max(halfV+.15,tree?1.44:1));
   if(!safeFootprint(network,r,footprint,(x,z)=>blocked(x,z,.48)||shelters.some(s=>Math.hypot(x-s.x,z-s.z)<2.45)||lamps.some(l=>Math.hypot(x-l.x,z-l.z)<.60),.22))continue;
   beds.push({...p,footprint});return true
  }
  return false
 }
 // The station landscaping is placed first; keep the boarding strip and the entire
 // shelter entrance open. Candidate positions are on the *same* street side.
 for(const s of shelters){
  const r=network.roadPaths.find(r=>r.name===s.road);if(!r)continue;
  const q=roadProjection(r.pts,s.x,s.z),side=Math.sign((s.x-q.x)*q.dz-(s.z-q.z)*q.dx);
  for(const along of [-6.0,6.0,-11.8,11.8]){
   const c=roadOffset(r.pts,q.index,along);if(!c)continue;
   if(along<0){c.dx*=-1;c.dz*=-1}
   offer(r,c,side,Math.abs(along)<7?'tree':'shrub',true)
  }
 }
 // Street trees are concentrated around the city centre; outside town, the
 // ring receives occasional smaller planted beds rather than overbuilding.
 for(const r of network.roadPaths.filter(r=>r.sidewalk)){
  const pts=closedPts(r),pitch=r.closed?75:25;
  for(let d=15,i=0; ;d+=pitch,i++){
   const c=roadOffset(pts,0,d);if(!c)break;
   if(r.closed&&Math.hypot(c.x-pts[0][0],c.z-pts[0][1])<12)continue;
   const isUrban=!r.closed&&Math.abs(c.x)<165&&Math.abs(c.z)<170;
   const sides=isUrban?[-1,1]:[i%2?1:-1];
   for(const side of sides){
    const treeCount=beds.filter(b=>b.kind==='tree').length,shrubCount=beds.length-treeCount;
    const tree=isUrban&&treeCount<46&&(i+(side===1?1:0))%3!==0;
    if(tree)offer(r,c,side,'tree');
    else if(shrubCount<42)offer(r,c,side,'shrub');
   }
  }
 }
 return beds;
}
