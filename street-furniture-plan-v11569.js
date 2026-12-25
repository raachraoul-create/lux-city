import {roadProjection,roadOffset} from './road-geometry-v1153.js';
import {lineOne} from './transit-route-v1154.js';
const walk=2.025;
const points=r=>r.closed?[...r.pts,r.pts[0]]:r.pts;
export function nightFactor(h) {
 h=((h%24)+24)%24;
 const f=Math.max(0,Math.min(1,Math.max((h-17.5)/2.5,(7.7-h)/2.3)));
 return f*f*(3-2*f);
}
export function localPoint(p,u,v){return [p.x+u*p.tx+v*p.nx,p.z+u*p.tz+v*p.nz]}
function pose(c,side,offset){const nx=c.dz*side,nz=-c.dx*side;return{x:c.x+nx*offset,z:c.z+nz*offset,tx:c.dx,tz:c.dz,nx,nz,yaw:Math.atan2(nx,nz)}}
function samples(p,halfU,halfV){return [-halfU,0,halfU].flatMap(u=>[-halfV,0,halfV].map(v=>localPoint(p,u,v)))}
export function safeFootprint(network,road,footprint,blocked=()=>false,margin=.1){
 return footprint.every(([x,z])=>!blocked(x,z)&&!(network.junctions||[]).some(([a,b])=>Math.hypot(x-a,z-b)<17)&&network.roadPaths.every(r=>{
  const q=roadProjection(points(r),x,z);
  return q&&Math.sqrt(q.d2)>r.width/2+(r.sidewalk?walk:0)+margin;
 }));
}
export function planStreetFurniture(network,blocked=()=>false) {
 const result={shelters:[],lamps:[]};
 const main=network?.roadPaths?.find(r=>r.name==='hauptstrasse'&&r.sidewalk);
 if(!main)return result;
 const occupied=(x,z)=>result.shelters.some(p=>Math.hypot(x-p.x,z-p.z)<4.4)||result.lamps.some(p=>Math.hypot(x-p.x,z-p.z)<8);
 const clear=(x,z)=>blocked(x,z)||occupied(x,z);
 for(const stop of lineOne(main).stops){
  const q=roadProjection(main.pts,stop.platformX,stop.platformZ);
  const side=Math.sign((stop.platformX-q.x)*q.dz-(stop.platformZ-q.z)*q.dx);
  const direction=stop.id.endsWith(':1')?1:-1;
  for(const delta of [4.1,-4.1,6.1,-6.1]){
   const c=roadOffset(main.pts,q.index,delta*direction);if(!c)continue;
   // roadOffset reverses tangent when distance is negative; recover canonical direction.
   if(delta*direction<0){c.dx*=-1;c.dz*=-1}
   const p={...pose(c,side,main.width/2+walk+1.32),id:stop.id,name:stop.name,platformX:stop.platformX,platformZ:stop.platformZ,road:main.name};
   const footprint=samples(p,2.1,1.12);
   if(!safeFootprint(network,main,footprint,clear,.10))continue;
   result.shelters.push({...p,footprint});break;
  }
 }
 for(const road of network.roadPaths.filter(r=>r.sidewalk)){
  const pts=points(road),step=road.closed?54:37;
  for(let dist=13,i=0; ;dist+=step,i++){
   if(result.lamps.length>=108)break;
   const c=roadOffset(pts,0,dist);if(!c)break;
   for(const side of (road.name==='hauptstrasse'&&!road.closed?[-1,1]:[i%2?1:-1])){
    const p={...pose(c,side,road.width/2+walk+.56),road:road.name};
    const footprint=samples(p,.28,.28);
    if(!safeFootprint(network,road,footprint,clear,.16))continue;
    if(road.closed&&Math.hypot(c.x-pts[0][0],c.z-pts[0][1])<12)continue;
    result.lamps.push({...p,footprint,headX:p.x-p.nx*1.35,headZ:p.z-p.nz*1.35});
   }
  }
 }
 return result;
}
