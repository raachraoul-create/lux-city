import {roadProjection,roadOffset} from './road-geometry-v1153.js';
import {lineOne} from './transit-route-v1154.js';
const PAD=.085,outer=2.025,near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const ORIGINAL_SIGN_HINTS=[['hauptstrasse',0,-255,1],['hauptstrasse',0,255,-1],['weststrasse',-125,-214,1],['weststrasse',-125,214,-1],['oststrasse',125,-214,1],['oststrasse',125,214,-1]];
// Existing simulation labels only; never infer or enforce a real-world speed law.
export function roadsideTargets(network){const roads=network?.roadPaths||[],main=roads.find(r=>r.name==='hauptstrasse');if(!main)return[];return [...ORIGINAL_SIGN_HINTS.map(([road,x,z,d],i)=>({id:'speed-'+i,road,x,z,d,type:'speed',label:'30'})),{id:'centre-south',road:main.name,x:0,z:-155,d:1,type:'direction',label:'ZENTRUM'},{id:'centre-north',road:main.name,x:0,z:157,d:-1,type:'direction',label:'ZENTRUM'},...lineOne(main).stops.map(s=>({id:'stop-'+s.id,road:main.name,x:s.platformX,z:s.platformZ,d:s.id.endsWith(':1')?1:-1,type:'stop',label:s.name,line:1,stopId:s.id,platformX:s.platformX,platformZ:s.platformZ}))];}
export function planRoadsideSigns(network,{height=()=>null,blocked=()=>false,walks=[],shelters=[],drives=[]}={}){const accepted=[],rejected=[],targets=roadsideTargets(network),allRoads=network?.roadPaths||[],stops=targets.filter(t=>t.type==='stop');
 const nearShelter=(x,z)=>shelters.some(p=>{const dx=x-p.x,dz=z-p.z;return Math.abs(dx*p.tx+dz*p.tz)<2.33&&Math.abs(dx*p.nx+dz*p.nz)<1.70});
 const routeDist=(x,z)=>Math.min(Infinity,...walks.map(r=>roadProjection(r.points||r.pts||[],x,z)?.d2??Infinity));
 for(const t of targets){const road=allRoads.find(r=>r.name===t.road&&r.sidewalk),start=road&&roadProjection(road.pts,t.x,t.z);if(!start){rejected.push({id:t.id,why:'Missing actual road projection'});continue;}let placed=null;
  const offsets=t.type==='stop'?[2.4,-2.4,3.8,-3.8,5.2,-5.2,6.6,-6.6,8.0,-8.0]:[0,2,-2,4,-4,6,-6,8,-8];
  for(const distance of offsets){if(placed)break;const c=roadOffset(road.pts,start.index,distance);if(!c)continue;const dir=(distance<0?-1:1)*t.d,fx=c.dx*dir,fz=c.dz*dir,yaw=Math.atan2(-fx,-fz);
   for(const margin of[1.82,1.88,1.76,1.69]){const off=road.width/2+margin,x=c.x-fz*off,z=c.z+fx*off;
    if(stops.some(s=>Math.hypot(x-s.x,z-s.z)<(s.id===t.id?2.0:1.55)))continue;
    if(accepted.some(o=>near(o,{x,z})<1.6)||blocked(x,z,.20)||nearShelter(x,z)||drives.some(d=>(roadProjection(d.pts,x,z)?.d2??Infinity)<(d.width/2+.24)**2)||routeDist(x,z)<.57**2)continue;
    if((network.junctions||[]).some(([a,b])=>Math.hypot(a-x,b-z)<16))continue;
    const checks=[];let safe=true;for(const dx of[-PAD,0,PAD])for(const dz of[-PAD,0,PAD]){const a=x+dx,b=z+dz,q=roadProjection(road.pts,a,b),h=height(a,b),edge=q?Math.sqrt(q.d2)-road.width/2:-99;checks.push({x:a,z:b,y:h,edge});if(!q||edge<1.52||edge>outer-.012||!Number.isFinite(h)||Math.abs(h-.105)>.009||blocked(a,b,.12)||allRoads.some(r=>r!==road&&(roadProjection(r.closed?[...r.pts,r.pts[0]]:r.pts,a,b)?.d2??Infinity)<(r.width/2+1.15)**2))safe=false}
    if(!safe)continue;const min=Math.min(...checks.map(r=>r.y)),max=Math.max(...checks.map(r=>r.y));if(max-min>.006)continue;
    placed={...t,x,z,y:(max+min)/2,yaw,margin,distance,checks,walkClearance:Number.isFinite(routeDist(x,z))?Math.sqrt(routeDist(x,z)):null,platformDistance:t.type==='stop'?Math.hypot(x-t.platformX,z-t.platformZ):null};break;
   }
  }
  if(placed)accepted.push(placed);else rejected.push({id:t.id,why:'No verified paved outer edge or clear existing path'});
 }return{accepted,rejected,targetCount:targets.length};}
