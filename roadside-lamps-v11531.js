import {roadProjection} from './road-geometry-v1153.js';

const sidewalkOut=2.025, setback=.55;
export function roadsideLamp(network, name, x, z) {
 const roads=network?.roadPaths;
 const road=roads?.find(r=>r.name===name&&r.sidewalk&&!r.closed);
 if(!road)return null;
 const from=roadProjection(road.pts,x,z), outer=road.width*.5+sidewalkOut;
 if(!from||Math.sqrt(from.d2)<outer+2||from.index===0||from.index===road.pts.length-1)return null;
 const nx=from.dz,nz=-from.dx,side=Math.sign((x-from.x)*nx+(z-from.z)*nz);
 const tx=from.x+side*nx*(outer+setback),tz=from.z+side*nz*(outer+setback);
 const margin=Math.sqrt(roadProjection(road.pts,tx,tz).d2)-outer;
 if(margin<.25||margin>.9||network.junctions?.some(([jx,jz])=>Math.hypot(tx-jx,tz-jz)<19))return null;
 for(const other of roads){
   if(other===road)continue;
   const points=other.closed?[...other.pts,other.pts[0]]:other.pts;
   const q=roadProjection(points,tx,tz), limit=other.width*.5+(other.sidewalk?sidewalkOut:0)+.7;
   if(q&&q.d2<limit*limit)return null;
 }
 return {x:tx,z:tz,yaw:Math.atan2(side*nz,-side*nx)};
}
