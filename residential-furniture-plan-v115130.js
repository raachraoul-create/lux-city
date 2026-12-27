import {residentialAccessPlans129} from './residential-access-plan-v115129.js';
import {repairStreetPlantAccess128,plantOverlapsPath128} from './street-access-plan-v115128.js';
import {roadProjection,roadOffset} from './road-geometry-v1153.js';
import {safeFootprint,localPoint} from './street-furniture-plan-v11569.js';

// Four existing straight approaches whose .129 regression identified only
// these five pieces of public street furniture as their real obstructions.
// Positions are matching guards, never construction coordinates.
const targets=[[-45,-300],[-60,30],[45,270],[-29,178]];
const lampIds=[[-10.97,-302.44],[-6.293110924759,29.869671739],[-6.388299368286614,178.5738299943745]];
const plantIds=[[-13.428215576943467,-300.60984279938214],[10.03,274.01]];
const match=(list,p)=>list.some(q=>Math.hypot(p.x-q[0],p.z-q[1])<.04);
const points=r=>r.closed?[...r.pts,r.pts[0]]:r.pts;
function corridors(homes,old,roads,junctions){
 const selected=homes.map((h,i)=>({h,m:old[i]})).filter(({h})=>targets.some(q=>q[0]===h.x&&q[1]===h.z));
 const plan=residentialAccessPlans129(selected.map(v=>v.h),selected.map(v=>v.m),roads,{junctions}),paths=[];
 for(const p of plan.accepted){
  if(!targets.some(h=>p.home[0]===h[0]&&p.home[1]===h[1]))continue;
  if(Math.abs(p.dir[1])>1e-5||p.road!=='hauptstrasse')continue;
  const end=p.roadDriveEnd;
  paths.push({x:(p.origin[0]+end[0])/2,z:p.origin[1],hx:Math.abs(p.origin[0]-end[0])/2,hz:2.22,home:p.home});
 }
 return paths;
}
const postClash=(p,paths)=>paths.some(q=>Math.abs(p.x-q.x)<q.hx+.42&&Math.abs(p.z-q.z)<q.hz+.42);
export function residentialFurniture130(network,homes,old,lamps,plants,paths=[],{shelters=[],blocked=()=>false}={}){
 const drives=corridors(homes,old,network.roadPaths,network.junctions),fallback=()=>({lamps,plants,lampsMoved:[],plantsMoved:[],drives:[]});
 if(drives.length!==4)return fallback();
 const critical=[...paths,...drives],selected=lamps.filter(p=>match(lampIds,p)),selectedPlants=plants.filter(p=>match(plantIds,p));
 if(selected.length!==3||selectedPlants.length!==2||!selected.every(p=>postClash(p,drives))||!selectedPlants.every(p=>drives.some(q=>plantOverlapsPath128(p,q))))return fallback();
 const retained=lamps.filter(p=>!selected.includes(p)),moves=[];
 for(const p of selected){
  const road=network.roadPaths.find(r=>r.name===p.road);if(!road)return fallback();
  const pts=points(road),q=roadProjection(pts,p.x,p.z);if(!q)return fallback();
  const side=Math.sign((p.x-q.x)*q.dz-(p.z-q.z)*q.dx),offset=Math.sqrt(q.d2);
  let replacement=null;
  for(let n=3;n<=13&&!replacement;n+=.5)for(const delta of [n,-n]){
   const c=roadOffset(pts,q.index,delta);if(!c)continue;if(delta<0){c.dx*=-1;c.dz*=-1}
   const nx=c.dz*side,nz=-c.dx*side,a={...p,x:c.x+nx*offset,z:c.z+nz*offset,tx:c.dx,tz:c.dz,nx,nz,yaw:Math.atan2(nx,nz)};
   a.headX=a.x-nx*1.35;a.headZ=a.z-nz*1.35;
   const footprint=[-.28,0,.28].flatMap(u=>[-.28,0,.28].map(v=>localPoint(a,u,v)));
   if(postClash(a,critical)||[...retained,...moves.map(m=>m.replacement)].some(l=>Math.hypot(l.x-a.x,l.z-a.z)<8)||
     shelters.some(s=>Math.hypot(s.x-a.x,s.z-a.z)<4.4)||plants.filter(v=>!selectedPlants.includes(v)).some(b=>Math.hypot(b.x-a.x,b.z-a.z)<3.2))continue;
   if(!safeFootprint(network,road,footprint,(x,z)=>blocked(x,z,.35),.16))continue;
   replacement={...a,footprint};break;
  }
  if(!replacement)return fallback();moves.push({index:lamps.indexOf(p),old:p,replacement});
 }
 const finalLamps=lamps.map((p,i)=>moves.find(m=>m.index===i)?.replacement||p);
 const repaired=repairStreetPlantAccess128(network,plants,critical,{shelters,lamps:finalLamps,blocked});
 if(repaired.changes.length!==2||repaired.plants.length!==plants.length||!repaired.changes.every(m=>selectedPlants.includes(m.old)&&m.replacement))return fallback();
 return{lamps:finalLamps,plants:repaired.plants,lampsMoved:moves,plantsMoved:repaired.changes,drives};
}
