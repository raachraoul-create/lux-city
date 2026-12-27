/* Deterministic residential infill on measured common desktop/touch sites.
 * No generated structure may cross old buildings, roads or garden links. */
import {roadProjection} from './road-geometry-v1153.js';
const pts=r=>r.closed?[...r.pts,r.pts[0]]:r.pts;
export const HOME_STYLES=[
 {style:'brick-gable',w:9.6,d:8.6,h:6.7,roof:2.40},
 {style:'plaster-hip',w:10.2,d:9.2,h:7.0,roof:2.26},
 {style:'modern-duplex',w:10.4,d:9.4,h:7.7,roof:.48},
 {style:'limestone-townhouse',w:9.2,d:8.7,h:6.6,roof:2.48}
];
export const CANDIDATES=[
 [-222,-23,1],[-222,29,3],[-222,81,2],[-268,-75,0],[-268,-23,2],[-268,29,1],[-268,81,0],
 [222,-23,3],[268,-75,2],[268,29,1],[268,81,0]
].map(([x,z,style])=>({id:'infill-'+x+'-'+z,x,z,...HOME_STYLES[style],styleIndex:style}));
// Runtime uses the exact common, visible-terrain-verified whitelist.
export const VERIFIED_INFILL_IDS=CANDIDATES.filter(x=>x.id!=='infill--268-81').map(x=>x.id); // an actual old shrub occupied that desktop candidate
export const worldPoint=(h,u,v)=>[h.x+u*Math.cos(h.rot)+v*Math.sin(h.rot),h.z-u*Math.sin(h.rot)+v*Math.cos(h.rot)];
function pointSegment(p,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t)}
const pathNear=(p,s,r)=>s.points.slice(1).some((b,i)=>pointSegment(p,s.points[i],b)<s.half+r);
export function planNeighborhoodInfill({lanes=[],roads=[],gardens={walks:[],drives:[],beds:[]},blocked=()=>false,allowed=VERIFIED_INFILL_IDS}={}){
 const accepted=[],rejected=[],oldPaths=[...(gardens.walks||[]),...(gardens.drives||[])],oldBeds=gardens.beds||[],allRoads=[...roads,...lanes];
 const oldPathClear=(p,r)=>!oldPaths.some(s=>pathNear(p,s,r))&&!oldBeds.some(b=>Math.hypot(p[0]-b.x,p[1]-b.z)<Math.hypot(b.w,b.d)/2+r);
 const roadClear=(p,r,walk=false)=>allRoads.every(q=>Math.sqrt(roadProjection(pts(q),p[0],p[1])?.d2??Infinity)>q.width/2+(walk?0:q.sidewalk?2.025:0)+r);
 for(const c of CANDIDATES){
  if(!allowed.includes(c.id))continue;
  const lane=lanes.find(q=>q.x===(c.x<0?-245:245));if(!lane){rejected.push({id:c.id,reason:'No actual local lane'});continue;}
  const sign=Math.sign(lane.x-c.x),rot=sign*Math.PI/2,h={...c,rot,lane:lane.name},hx=h.w/2+.52,hz=h.d/2+.65,front=h.d/2+1.13;
  if(h.z<lane.pts[0][1]+9||h.z>lane.pts[1][1]-9){rejected.push({id:h.id,reason:'Near local avenue join'});continue;}
  let okay=true,bodySamples=0;
  // Full footprint and eaves margin, not only the centre/corners.
  const nx=Math.ceil(hx*2/.45),nz=Math.ceil((hz+front)/.45);
  for(let i=0;i<=nx&&okay;i++)for(let j=0;j<=nz;j++){
   const p=worldPoint(h,-hx+hx*2*i/nx,-hz+(hz+front)*j/nz);bodySamples++;
   if(blocked(p[0],p[1],.34)||!oldPathClear(p,.42)||!roadClear(p,.25)){okay=false;break}
  }
  if(!okay){rejected.push({id:h.id,reason:'Occupied building/eaves envelope'});continue}
  const a=worldPoint(h,0,h.d/2+1.02),b=[lane.x-sign*(lane.width/2+1.86),h.z],len=Math.hypot(b[0]-a[0],b[1]-a[1]),half=.88;
  if(len<5||len>28){rejected.push({id:h.id,reason:'Unreasonable path length'});continue}
  const n=Math.ceil(len/.42);let pathSamples=0;
  for(let i=0;i<=n&&okay;i++)for(const dz of [-half,0,half]){
   const p=[a[0]+(b[0]-a[0])*i/n,h.z+dz];pathSamples++;
   if(blocked(p[0],p[1],dz===0?.46:.09)||!oldPathClear(p,.30)||!roadClear(p,.22,true)){okay=false;break}
  }
  if(!okay){rejected.push({id:h.id,reason:'Existing obstruction on real sidewalk path'});continue}
  const path={id:h.id,house:[h.x,h.z],points:[a,b],length:len,half,road:lane.name};
  accepted.push({...h,box:{x:h.x,z:h.z,hx:h.w/2+.12,hz:h.d/2+.12,rot,house:true,localNeighborhoodDetail:true,infillHouse96:true},path,bodySamples,pathSamples});
 }
 return{homes:accepted,rejected};
}
