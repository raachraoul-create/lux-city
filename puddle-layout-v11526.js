import {roadProjection,roadOffset} from './road-geometry-v1153.js';
const spots=[
 ['hauptstrasse',2,-34,1,2.1,.64],
 ['hauptstrasse',-3,40,-1,2.35,.70],
 ['weststrasse',-124,20,1,1.9,.61],
 ['suedallee',50,-135,-1,2.5,.74],
];
export const fallbackPuddles=Object.freeze([[2,-34,2.2,4],[-3,40,1.6,2.8],[-124,20,1.8,3],[50,-135,3,1.3]]);
export function curbPuddles(network){
 if(!network?.roadPaths)return null;
 return spots.map(([name,x,z,side,length,width])=>{
  const road=network.roadPaths.find(r=>r.name===name);
  if(!road)return null;
  const near=roadProjection(road.pts,x,z);
  if(!near)return null;
  const distances=[0,24,-24,42,-42];
  for(const d of distances){
   const spot=d?roadOffset(road.pts,near.index,d):near;
   if(!spot||network.junctions?.some(([jx,jz])=>Math.hypot(jx-spot.x,jz-spot.z)<17))continue;
   const orient=d<0?-1:1,dx=spot.dx*orient,dz=spot.dz*orient;
   const shift=side*(road.width/2-width-.42);
   return {road:name,x:spot.x+dz*shift,z:spot.z-dx*shift,yaw:Math.atan2(-dz,dx),length,width};
  }
  return null;
 });
}
export function rippleRadius(a){return .91+.065*Math.sin(3*a+.6)+.025*Math.cos(5*a-.2)}
