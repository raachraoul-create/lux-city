import {roadProjection,roadOffset,isOnCrossing} from './road-geometry-v1153.js';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const EPS=.08;
// Existing crosswalk geometry, no inferred junction or artificial crossing.
export function planPedestrianSignals123(network,crossings,signalGroups,{height=()=>null,blocked=()=>false,walks=[],nearObjects=[]}={}){
 const accepted=[],rejected=[],roads=network.roadPaths||[];
 const routeDistance=(x,z)=>Math.sqrt(Math.min(Infinity,...walks.map(w=>roadProjection(w.points||w.pts||[],x,z)?.d2??Infinity)));
 function feet(road,x,z,attached=false){const checks=[];let safe=true;for(const dx of[-EPS,0,EPS])for(const dz of[-EPS,0,EPS]){const a=x+dx,b=z+dz,y=height(a,b),r=roadProjection(road.pts,a,b),edge=r?Math.sqrt(r.d2)-road.width/2:-99;checks.push({x:a,z:b,y,edge});if(!Number.isFinite(y)||Math.abs(y-.105)>.009||edge<(attached?1.00:1.55)||edge>2.012||(!attached&&blocked(a,b,.12))||(!attached&&roads.some(o=>o!==road&&(roadProjection(o.closed?[...o.pts,o.pts[0]]:o.pts,a,b)?.d2??Infinity)<(o.width/2+1.12)**2)))safe=false;}return{safe,checks};}
 for(let i=0;i<crossings.length;i++){const c=crossings[i],s=signalGroups[i],road=roads.find(r=>r.name===c.road&&r.sidewalk),proj=road&&roadProjection(road.pts,c.x,c.z);if(!road||!proj||!s||dist(s,c.signal)>.001){rejected.push({id:i,reason:'Original roadway, crossing or pole missing'});continue;}
  const side=Math.sign((s.x-c.x)*c.nx+(s.z-c.z)*c.nz)||1,forward=Math.sign(c.dx*proj.dx+c.dz*proj.dz)||1,attachRamp=c.ramps[side===1?1:0],otherRamp=c.ramps[side===1?0:1];
  const fx=feet(road,s.x,s.z,true);if(!fx.safe){rejected.push({id:i,reason:'Existing mast footing missing'});continue;}
  let chosen=null;for(const distance of[2.65,2.85,2.45,3.05,3.25]){if(chosen)break;const p=roadOffset(road.pts,proj.index,distance*forward);if(!p)continue;const nx=p.dz,nz=-p.dx;for(const margin of[1.82,1.88,1.76,1.70]){const x=p.x-side*nx*(road.width/2+margin),z=p.z-side*nz*(road.width/2+margin),loc={x,z};const clear=routeDistance(x,z);if(dist(loc,otherRamp)>3.8||dist(loc,otherRamp)<1.50||clear<.57||blocked(x,z,.20)||isOnCrossing(c,x,z,.30)||nearObjects.some(o=>dist(o,loc)<(o.r??.55)+.23)||signalGroups.some(o=>dist(o,loc)<.7)||accepted.some(o=>dist(o,loc)<.7))continue;const f=feet(road,x,z);if(!f.safe)continue;chosen={id:i,side:-side,x,z,y:f.checks[4].y,attached:false,walkClearance:Number.isFinite(clear)?clear:null,checks:f.checks,ramp:otherRamp,otherRamp:attachRamp};break;}}
  if(!chosen){rejected.push({id:i,reason:'No actual clear paved opposite end'});continue;}
  const linked={id:i,side,x:s.x,z:s.z,y:fx.checks[4].y,attached:true,checks:fx.checks,ramp:attachRamp,otherRamp,walkClearance:null};
  for(const p of[linked,chosen]){p.yaw=Math.atan2(p.otherRamp.x-p.x,p.otherRamp.z-p.z);p.phaseProbe={x:c.x+c.nx*p.side*(c.width/2+.5),z:c.z+c.nz*p.side*(c.width/2+.5),target:[c.x,c.z]};accepted.push(p)}
 }return{accepted,rejected,targetCount:crossings.length*2};
}
// This uses the actual existing pedestrian entry rule, not a second traffic controller.
export function pedestrianGreen123(rule,p){if(typeof rule!=='function')return false;return rule({position:{x:p.phaseProbe.x,z:p.phaseProbe.z}},p.phaseProbe.target)===true}
