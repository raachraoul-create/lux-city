/* Small mixed-use building plots, independently verified against actual terrain.
 * Exteriors only, no fake service markers, no modifications to old lots/roads. */
import {roadProjection} from './road-geometry-v1153.js';
import {worldPoint} from './neighborhood-infill-plan-v11596.js';
export const STYLES=[
 {style:'limestone-shops',w:14.4,d:9.2,h:11.4,floors:3,roof:.48},
 {style:'brick-arcade',w:12.8,d:9.6,h:14.4,floors:4,roof:.48},
 {style:'modern-corner',w:14.0,d:10.4,h:12.0,floors:3,roof:.48},
 {style:'compact-brick',w:10.3,d:8.4,h:10.6,floors:3,roof:.38},
 {style:'compact-stone',w:11.0,d:8.8,h:11.6,floors:3,roof:.41},
 {style:'compact-modern',w:10.3,d:8.4,h:10.6,floors:3,roof:.38},
 {style:'compact-render',w:11.0,d:8.8,h:11.6,floors:3,roof:.41}
];
// Proposed plots on the real through-lanes, deliberately nearer their sidewalks.
const initial=[[-230,-67,0,-245],[230,-67,1,245]];
const more=[-245,245].flatMap((lane,i)=>[-1,1].flatMap((side,j)=>[14,17,20].flatMap((offset,k)=>Array.from({length:35},(_,n)=>[lane+side*offset,-108+n*6,(i+j+k+n)%2+3,lane]))));
const finishVariants={'mixed--259--36':5,'mixed--231-42':5,'mixed-231-90':5,'mixed-259--12':5,'mixed--259-78':6,'mixed-231--36':6,'mixed-231-72':6,'mixed-259-42':6};
export const CANDIDATES=[...initial,...more].map(([x,z,style,lane])=>{const id='mixed-'+x+'-'+z,k=finishVariants[id]??style;return{id,x,z,...STYLES[k],styleIndex:k,laneX:lane}});
export const VERIFIED_IDS=["mixed--230--67","mixed-230--67","mixed--259--36","mixed--259-78","mixed--231-18","mixed--231-42","mixed-231--84","mixed-231--36","mixed-231-18","mixed-231-36","mixed-231-72","mixed-231-90","mixed-228--12","mixed-259--30","mixed-259--12","mixed-259-42"]; // visible-terrain-verified common desktop and touch lots
const pts=r=>r.closed?[...r.pts,r.pts[0]]:r.pts;
function dist(p,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz)}
function pathNear(p,s,r){return s.points.slice(1).some((b,i)=>dist(p,s.points[i],b)<s.half+r)}
export function planMixedUse({lanes=[],roads=[],gardens={walks:[],drives:[],beds:[]},infill=[],blocked=()=>false,allowed=VERIFIED_IDS}={}){
 const homes=[],rejected=[],oldPaths=[...(gardens.walks||[]),...(gardens.drives||[]),...infill.map(h=>h.path)],oldBeds=gardens.beds||[],allRoads=[...roads,...lanes];
 const oldClear=(p,r)=>!oldPaths.some(s=>pathNear(p,s,r))&&!oldBeds.some(b=>Math.hypot(p[0]-b.x,p[1]-b.z)<Math.hypot(b.w,b.d)/2+r);
 const roadClear=(p,r,walk=false)=>allRoads.every(q=>Math.sqrt(roadProjection(pts(q),p[0],p[1])?.d2??Infinity)>q.width/2+(walk?0:q.sidewalk?2.025:0)+r);
 const priorClear=(p,r)=>homes.every(h=>Math.hypot(Math.max(0,Math.abs(p[0]-h.x)-h.d/2-.65),Math.max(0,Math.abs(p[1]-h.z)-h.w/2-.45))>r)&&homes.every(h=>!pathNear(p,h.path,r));
 for(const c of CANDIDATES){
  if(!allowed.includes(c.id))continue;const lane=lanes.find(q=>q.x===c.laneX);if(!lane){rejected.push({id:c.id,reason:'Missing local lane'});continue}
  const sign=Math.sign(lane.x-c.x),rot=sign*Math.PI/2,h={...c,rot,lane:lane.name},hx=h.w/2+.48,hz=h.d/2+.56,front=h.d/2+1.15;
  if(h.z<lane.pts[0][1]+13||h.z>lane.pts[1][1]-13){rejected.push({id:h.id,reason:'Near local avenue junction'});continue}
  const test=p=>!blocked(p[0],p[1],.32)&&oldClear(p,.42)&&roadClear(p,.25)&&priorClear(p,.42);
  const probes=[[0,0],[-hx,-hz],[hx,-hz],[-hx,front],[hx,front],[0,front],[0,-hz]].map(q=>worldPoint(h,...q));
  const nx=Math.ceil(hx*2/.55),nz=Math.ceil((hz+front)/.55);let okay=probes.every(test),bodySamples=probes.length;
  for(let i=0;i<=nx&&okay;i++)for(let j=0;j<=nz;j++){let p=worldPoint(h,-hx+hx*2*i/nx,-hz+(hz+front)*j/nz);bodySamples++;if(!test(p)){okay=false;break}}
  if(!okay){rejected.push({id:h.id,reason:'Occupied exterior envelope'});continue}
  const a=worldPoint(h,0,h.d/2+1.02),b=[lane.x-sign*(lane.width/2+1.86),h.z],len=Math.hypot(b[0]-a[0],b[1]-a[1]),half=1.18;
  if(len<2.8||len>16){rejected.push({id:h.id,reason:'No plausible sidewalk approach'});continue}
  // Paved entry is wider than a household path. Protect side entrances as well.
  const n=Math.ceil(len/.4);let pathSamples=0;
  for(let i=0;i<=n&&okay;i++)for(const dz of[-half,-half/2,0,half/2,half]){const p=[a[0]+(b[0]-a[0])*i/n,h.z+dz];pathSamples++;if(blocked(p[0],p[1],dz===0?.46:.1)||!oldClear(p,.30)||!roadClear(p,.22,true)||!priorClear(p,.30)){okay=false;break}}
  if(!okay){rejected.push({id:h.id,reason:'Existing obstruction on real sidewalk path'});continue}
  const path={id:h.id,house:[h.x,h.z],points:[a,b],length:len,half,road:lane.name};homes.push({...h,box:{x:h.x,z:h.z,hx:h.w/2+.12,hz:h.d/2+.12,rot,house:true,localNeighborhoodDetail:true,mixedUse97:true},path,bodySamples,pathSamples});
 }
 return{homes,rejected};
}
