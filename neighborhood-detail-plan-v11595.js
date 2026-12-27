/* Coherent fixtures for the actual .94 local access lanes. Full base
 * footprint, existing driveway and sidewalk clearance are mandatory. */
import {roadProjection} from './road-geometry-v1153.js';
const pts=r=>r.closed?[...r.pts,r.pts[0]]:r.pts;
function dist(p,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t)}
const stripNear=(p,s,margin)=>s.points.slice(1).some((b,i)=>dist(p,s.points[i],b)<s.half+margin);
export function planNeighborhoodDetails({lanes=[],roads=[],gardens={walks:[],drives:[],beds:[]},blocked=()=>false}={}){
 const lamps=[],trees=[],strips=[...(gardens.walks||[]),...(gardens.drives||[])],allRoads=[...roads,...lanes],beds=gardens.beds||[];
 function offer(lane,z,sign,kind){
  const tree=kind==='tree',halfX=tree?.83:.22,halfZ=tree?.68:.22,setback=tree?2.45:.72;
  for(const side of [sign,-sign])for(const shift of [0,2.4,-2.4,4.8,-4.8]){
   const x=lane.x+side*(lane.outer+setback),zz=z+shift;
   if(zz<lane.pts[0][1]+12||zz>lane.pts[1][1]-12)continue;
   if([...lamps,...trees].some(q=>Math.hypot(x-q.x,zz-q.z)<(tree?5.4:4.2)))continue;
   const footprint=[-halfX,0,halfX].flatMap(a=>[-halfZ,0,halfZ].map(b=>[x+a,zz+b]));
   if(!footprint.every(p=>!blocked(p[0],p[1],.32)&&!strips.some(s=>stripNear(p,s,.60))&&!beds.some(b=>Math.hypot(p[0]-b.x,p[1]-b.z)<Math.hypot(b.w,b.d)/2+.35)&&allRoads.every(r=>Math.sqrt(roadProjection(pts(r),p[0],p[1])?.d2??Infinity)>r.width/2+(r.sidewalk?2.025:0)+.20)))continue;
   const row={x,z:zz,side,kind,lane:lane.name,halfX,halfZ,footprint};
   if(tree)trees.push(row);
   else lamps.push({...row,headX:x-side*1.72,headZ:zz});
   return true;
  }
  return false;
 }
 for(const lane of lanes){
  let i=0;for(let z=lane.pts[0][1]+18;z<lane.pts[1][1]-12;z+=34,i++)offer(lane,z,i%2?1:-1,'lamp');
  i=0;for(let z=lane.pts[0][1]+35;z<lane.pts[1][1]-14;z+=34,i++)offer(lane,z,i%2?-1:1,'tree');
 }
 return{lamps,trees};
}
// Exact height interpolation on original emitted mesh triangles; cell buckets
// keep each dynamic shadow/debris lookup bounded. Vertical faces are ignored.
export function makeLocalSurfaceIndex(geometry,cell=20){
 const cells=new Map();let count=0;
 for(const g of geometry)for(let i=0;i<g.idx.length;i+=3){
  const t=[g.idx[i],g.idx[i+1],g.idx[i+2]].map(n=>g.v.slice(n*3,n*3+3));
  const [a,b,c]=t,den=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(den)<1e-8)continue;
  const minX=Math.min(...t.map(p=>p[0])),maxX=Math.max(...t.map(p=>p[0])),minZ=Math.min(...t.map(p=>p[2])),maxZ=Math.max(...t.map(p=>p[2]));
  const row={a,b,c,den,minX,maxX,minZ,maxZ};count++;
  for(let ix=Math.floor(minX/cell);ix<=Math.floor(maxX/cell);ix++)for(let iz=Math.floor(minZ/cell);iz<=Math.floor(maxZ/cell);iz++){
   const k=ix+':'+iz;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(row);
  }
 }
 return{triangles:count,height(x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z))return null;
  let best=null;for(const {a,b,c,den,minX,maxX,minZ,maxZ} of cells.get(Math.floor(x/cell)+':'+Math.floor(z/cell))||[]){
   if(x<minX-1e-6||x>maxX+1e-6||z<minZ-1e-6||z>maxZ+1e-6)continue;
   const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/den,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/den,w=1-u-v;
   if(Math.min(u,v,w)<-1e-6)continue;
   const y=a[1]*u+b[1]*v+c[1]*w;best=best===null?y:Math.max(best,y);
  }
  return best;
 }};
}
