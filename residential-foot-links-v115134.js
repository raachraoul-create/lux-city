// Plan pedestrian-only alternatives for homes with no verified car access.
// Never claim an unverified path; route around actual solid footprints, not
// merely over a decorative painted driveway.
import {roadProjection} from './road-geometry-v1153.js';
const pts=r=>r.closed?[...r.pts,r.pts[0]]:r.pts;
const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const add=(a,d,t)=>[a[0]+d[0]*t,a[1]+d[1]*t];
const direction=(a,b)=>{const d=len(a,b);return d?[((b[0]-a[0])/d),((b[1]-a[1])/d)]:[0,0]};
const half=.82;
function stripSamples(a,b,check){
 const d=len(a,b);if(d<.05)return false;const dir=direction(a,b),norm=[-dir[1],dir[0]],n=Math.ceil(d/.4);
 for(let i=0;i<=n;i++){
  const p=add(a,dir,d*i/n);if(!check(p,.51))return false;
  for(const off of [-half,half])if(!check(add(p,norm,off),.10))return false;
 }
 return true
}
function bendSamples(p,check){for(let i=0;i<12;i++){const a=i*Math.PI/6;if(!check([p[0]+Math.cos(a)*half,p[1]+Math.sin(a)*half],.12))return false}return true}
export function planResidentialFootLinks(homes,rejected,roads,{blocked=()=>false,parking=[],junctions=[]}={}){
 const chosen=[],fail=[];
 const eligible=roads.filter(r=>r.sidewalk&&r.kind!=='motorway');
 const roadPoint=(p,r)=>roadProjection(pts(r),p[0],p[1]);
 const clearance=(p,r)=>Math.sqrt(roadPoint(p,r)?.d2??Infinity)-r.width/2;
 const staticSafe=(p,radius)=>!blocked(p[0],p[1],radius)&&!parking.some(s=>Math.hypot(p[0]-s.x,p[1]-s.z)<2.75+radius);
 for(const item of rejected){
  const h=homes[item.id];if(!h)continue;
  const dir=[Math.sin(h.rot||0),Math.cos(h.rot||0)],norm=[dir[1],-dir[0]],origin=[h.x+dir[0]*(h.d/2+.45),h.z+dir[1]*(h.d/2+.45)],start=add(origin,dir,1.15);
  const candidates=[];
  // Exact actual road ribbons, approach from the same side as the home.
  for(const r of eligible){
   const q=roadPoint(start,r);if(!q)continue;
   const side=Math.sign((start[0]-q.x)*q.dz-(start[1]-q.z)*q.dx)||1;
   for(const a of [0,-5,5,-10,10,-16,16]){
    const v=[q.x+q.dx*a,q.z+q.dz*a],k=roadPoint(v,r);if(!k)continue;
    const dest=[k.x+k.dz*side*(r.width/2+1.92),k.z-k.dx*side*(r.width/2+1.92)];
    if(len(start,dest)<4||len(start,dest)>72||junctions.some(j=>len(j,dest)<11))continue;
    candidates.push({r,dest,distance:len(start,dest)});
   }
  }
  candidates.sort((a,b)=>a.distance-b.distance);let winner=null;
  for(const c of candidates.slice(0,14)){
   const check=(p,radius)=>staticSafe(p,radius)&&roads.every(r=>{
     const d=clearance(p,r);
     // Final strip may merge with the selected sidewalk, never onto asphalt.
     return d>=(r===c.r?.45:r.sidewalk?2.12:.45);
   });
   // The door's existing pad remains the start of every route. The initial
   // straight 3m leg prevents routing through the house or adjacent facade.
   const lead=add(origin,dir,3.8);if(!stripSamples(start,lead,check))continue;
   const pivots=[lead,...[7,12,17].flatMap(d=>[0,-4,4,-8,8].map(x=>add(add(origin,dir,d),norm,x)))];
   for(const pivot of pivots){
    const points=[start,lead];if(len(lead,pivot)>.1)points.push(pivot);points.push(c.dest);
    if(points.slice(1).some((b,i)=>!stripSamples(points[i],b,check)))continue;
    if(points.slice(1,-1).some(p=>!bendSamples(p,check)))continue;
    const length=points.slice(1).reduce((n,b,i)=>n+len(points[i],b),0);
    if(length>95)continue;
    winner={id:item.id,home:[h.x,h.z],road:c.r.name,points,half,length};break;
   }
   if(winner)break;
  }
  if(winner)chosen.push(winner);else fail.push({id:item.id,reason:item.reason});
 }
 return {chosen,fail}
}

// Runtime only validates these already found candidates. Each generator yield
// is a tiny bounded sample so the installer can spread checks across frames.
export function* validateCandidate134(p,home,roads,{blocked=()=>false,parking=[],junctions=[]}={}){
 const road=roads.find(r=>r.name===p.road&&r.sidewalk&&r.kind!=='motorway');
 if(!road||!home||Math.hypot(home.x-p.home[0],home.z-p.home[1])>.015)return false;
 const d=[Math.sin(home.rot||0),Math.cos(home.rot||0)],start=[home.x+d[0]*(home.d/2+1.6),home.z+d[1]*(home.d/2+1.6)];
 if(len(start,p.points[0])>.025||junctions.some(j=>len(j,p.points.at(-1))<11))return false;
 const roadDist=(q,r)=>Math.sqrt(roadProjection(pts(r),q[0],q[1])?.d2??Infinity)-r.width/2;
 const endDistance=roadDist(p.points.at(-1),road);
 if(endDistance<1.6||endDistance>2.19)return false;
 const check=(q,radius)=>!blocked(q[0],q[1],radius)&&!parking.some(s=>Math.hypot(q[0]-s.x,q[1]-s.z)<2.75+radius)&&roads.every(r=>roadDist(q,r)>=(r===road?.45:r.sidewalk?2.12:.45));
 for(let j=1;j<p.points.length;j++){
  const a=p.points[j-1],b=p.points[j],l=len(a,b),dir=direction(a,b),norm=[-dir[1],dir[0]],n=Math.ceil(l/.4);
  if(l<.05)return false;
  for(const [q,offset] of [[a,j===1?-.025:0],[b,j===p.points.length-1?.025:0]])if(offset){const cap=add(q,dir,offset);if(!check(cap,.51)||!check(add(cap,norm,-p.half),.10)||!check(add(cap,norm,p.half),.10))return false;yield;}
  for(let i=0;i<=n;i++){const q=add(a,dir,l*i/n);if(!check(q,.51)||!check(add(q,norm,-p.half),.10)||!check(add(q,norm,p.half),.10))return false;yield;}
  if(j<p.points.length-1)for(let k=0;k<12;k++){const a=k*Math.PI/6;if(!check([b[0]+Math.cos(a)*p.half,b[1]+Math.sin(a)*p.half],.12))return false;yield;}
 }
 return true
}
export function footLinkGeometry134(p){
 const v=[],idx=[],height=.076;
 const triangle=(a,b,c)=>{const j=v.length/3;v.push(a[0],height,a[1],b[0],height,b[1],c[0],height,c[1]);const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);idx.push(...(cross>0?[j,j+2,j+1]:[j,j+1,j+2]))};
 for(let j=1;j<p.points.length;j++){const a=p.points[j-1],b=p.points[j],d=direction(a,b),n=[-d[1],d[0]],aa=j===1?add(a,d,-.025):a,bb=j===p.points.length-1?add(b,d,.025):b,x=add(aa,n,p.half),y=add(aa,n,-p.half),z=add(bb,n,-p.half),w=add(bb,n,p.half);triangle(x,y,z);triangle(x,z,w);
  if(j<p.points.length-1)for(let i=0;i<12;i++){const u=i*Math.PI/6,w=(i+1)*Math.PI/6;triangle(b,[b[0]+Math.cos(u)*p.half,b[1]+Math.sin(u)*p.half],[b[0]+Math.cos(w)*p.half,b[1]+Math.sin(w)*p.half]);}
 }
 return{v,idx};
}
