import {roadOffset,roadProjection} from './road-geometry-v1153.js';
import {lineOne} from './transit-route-v1154.js';

// Retain just the two existing shelters. The other signed stops remain uncovered.
const hostedStops=[['Zentrum Süd:1',4],['Zentrum Nord:-1',-4]];
export function transitShelters(network) {
 const road=network?.roadPaths?.find(r=>r.name==='hauptstrasse'&&r.sidewalk);
 if(!road)return null;
 const stops=lineOne(road).stops;
 return hostedStops.map(([id,along])=>{
  const s=stops.find(stop=>stop.id===id);
  if(!s)return null;
  const p=roadProjection(road.pts,s.platformX,s.platformZ);
  const c=p&&roadOffset(road.pts,p.index,along);
  if(!c)return null;
  const side=Math.sign((s.platformX-p.x)*p.dz-(s.platformZ-p.z)*p.dx);
  const tx=c.dx*Math.sign(along),tz=c.dz*Math.sign(along),nx=side*tz,nz=-side*tx;
  const outer=road.width*.5+2.025,offset=outer+1.25;
  const x=c.x+nx*offset,z=c.z+nz*offset;
  // Verify the four corners, not just the centre, stay behind the walkable strip.
  const footprint=[-1.95,1.95].flatMap(a=>[-.825,.825].map(b=>[x+tx*a+nx*b,z+tz*a+nz*b]));
  if(footprint.some(([a,b])=>{
   if(Math.sqrt(roadProjection(road.pts,a,b).d2)<outer+.15)return true;
   if(network.junctions?.some(([jx,jz])=>Math.hypot(a-jx,b-jz)<16))return true;
   return network.roadPaths.some(other=>{
    if(other===road)return false;
    const points=other.closed?[...other.pts,other.pts[0]]:other.pts;
    const q=roadProjection(points,a,b),limit=other.width*.5+(other.sidewalk?2.025:0)+.3;
    return q&&q.d2<limit*limit;
   });
  }))return null;
  return {x,z,yaw:Math.atan2(nx,nz),footprint,id};
 });
}
