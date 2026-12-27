/* Original front-garden planner. Only verified free terrain; no new
 * obstacle, no relocated house, or alteration to existing road geometry. */
import {roadProjection} from './road-geometry-v1153.js';
const pts=r=>r.closed?[...r.pts,r.pts[0]]:r.pts;
const p2=(h,u,v)=>[h.x+u*Math.cos(h.rot)+v*Math.sin(h.rot),h.z-u*Math.sin(h.rot)+v*Math.cos(h.rot)];
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function segmentDistance(p,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return distance(p,[a[0]+t*dx,a[1]+t*dz])}
function touchesStrip(p,s,margin=.05){return s.points.slice(1).some((b,i)=>segmentDistance(p,s.points[i],b)<s.half+margin)}
const nearest=(p,r)=>roadProjection(pts(r),p[0],p[1]);
function sampleStrip(a,b,halfWidth,fn){
 const len=distance(a,b);if(len<.02)return false;
 const tx=(b[1]-a[1])/len,tz=-(b[0]-a[0])/len,n=Math.ceil(len/.45);
 for(let i=0;i<=n;i++)for(const u of [-halfWidth,0,halfWidth]){
  const t=i/n,x=a[0]+(b[0]-a[0])*t+tx*u,z=a[1]+(b[1]-a[1])*t+tz*u;
  if(!fn([x,z],u===0))return false;
 }
 return true;
}
export function localPremiumPoint(h,u,v){return p2(h,u,v)}
export function planPremiumGardens({lots=[],roads=[],junctions=[],blocked=()=>false}={}){
 const walks=[],drives=[],beds=[];
 const roadClear=p=>roads.every(r=>{const q=nearest(p,r);return !q||Math.sqrt(q.d2)>r.width/2+.23});
 const safe=(p,center=false)=>roadClear(p)&&!blocked(p[0],p[1],center?.16:.09);
 const makeStrip=(h,a,b,half,kind,road=null)=>({house:[h.x,h.z],kind,points:[a,b],half,road,length:distance(a,b)});
 // A walk starts underneath the existing stone step. A flat garage apron
 // begins just outside the original door skin. Follow the front-elevation
 // direction, and connect only when a clear actual sidewalk is reachable.
 for(const h of lots){
  const front=h.d/2,nx=Math.sin(h.rot),nz=Math.cos(h.rot);
  const localSafe=(p,center=false)=>safe(p,center)&&![...walks,...drives].some(s=>touchesStrip(p,s))&&!lots.some(o=>{
    if(o===h)return false;const c=Math.cos(o.rot),s=Math.sin(o.rot),dx=p[0]-o.x,dz=p[1]-o.z,u=dx*c-dz*s,v=dx*s+dz*c;
    return Math.abs(u)<o.w/2+.75&&v>o.d/2&&v<o.d/2+5.5;
   });
  function path(u,startOffset,minimum,desired,half,kind){
   const check=(p,center=false)=>{
    if(!localSafe(p,center))return false;
    if(!center)return true;
    const v=(p[0]-h.x)*nx+(p[1]-h.z)*nz;
    return !blocked(p[0],p[1],kind==='walk'?.46:v>front+2.65?1.05:.16);
   };
   const start=p2(h,u,front+startOffset),step=p2(h,u,front+minimum);
   if(!sampleStrip(start,step,half,check))return null;
   let end=step;for(let d=minimum+.25;d<=desired+.01;d+=.25){const q=p2(h,u,front+d);if(!sampleStrip(end,q,half,check))break;end=q}
   const strip=makeStrip(h,start,end,half,kind);
   const maxReach=kind==='drive'?31:36,candidates=[];
   for(const r of roads){
    if(!r.sidewalk)continue;
    const q=nearest(end,r);if(!q)continue;
    const dist=Math.sqrt(q.d2);if(dist<r.width/2+1.8)continue;
    const b=[q.x+(end[0]-q.x)/dist*(r.width/2+1.86),q.z+(end[1]-q.z)/dist*(r.width/2+1.86)];
    const len=distance(end,b);if(len<.35||len>maxReach)continue;
    // Do not turn across the front of someone else's garage or back
    // through the dwelling. Long disconnected slabs are never emitted.
    const forward=((b[0]-end[0])*nx+(b[1]-end[1])*nz)/len;
    if(forward<(kind==='drive'?.67:-.15))continue;
    if(junctions.some(j=>distance(b,j)<12))continue;
    if(!sampleStrip(end,b,half,check)||Array.from({length:12},(_,i)=>[end[0]+Math.cos(i*Math.PI/6)*half,end[1]+Math.sin(i*Math.PI/6)*half]).some(p=>!localSafe(p)))continue;
    candidates.push({b,r,len});
   }
   candidates.sort((a,b)=>a.len-b.len);
   if(candidates.length){
    const c=candidates[0];strip.points.push(c.b);strip.road=c.r.name;strip.length+=c.len;
   }
   return strip;
  }
  if(h.garage){const drive=path(h.w*.26,.40,3.8,5.25,1.53,'drive');if(drive)drives.push(drive)}
  const walk=path(0,1.02,2.50,4.0,.88,'walk');if(walk)walks.push(walk);
  for(const sign of [-1,1]){
   if(h.garage&&sign>0)continue;
   const u=sign*h.w*.30,w=Math.min(2.6,h.w*.24),v=front+.72,d=.82;
   const corners=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>p2(h,u+a*w/2,v+b*d/2));
   if(!corners.every(p=>localSafe(p))||!localSafe(p2(h,u,v)))continue;
   beds.push({house:[h.x,h.z],x:p2(h,u,v)[0],z:p2(h,u,v)[1],rot:h.rot,w,d,style:h.style,corners});
  }
 }
 return{walks,drives,beds};
}
export function samplesOfPremiumStrip(s,fn){for(let i=1;i<s.points.length;i++)if(!sampleStrip(s.points[i-1],s.points[i],s.half,fn))return false;return true}
