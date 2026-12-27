/* Private residential through-access lanes, on verified empty corridors.
 * Existing authoritative traffic network, placement and colliders stay intact. */
import {roadProjection} from './road-geometry-v1153.js';
const pts=r=>r.closed?[...r.pts,r.pts[0]]:r.pts;
export function offsetBoundaryAtX(r,x,offset,direction){
 const p=r.pts,n=p.length,lines=[];
 for(let i=0;i<n;i++){
  const a=p[i===0&&!r.closed?0:(i-1+n)%n],b=p[i===n-1&&!r.closed?i:(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;
  lines.push([p[i][0]+dz/l*offset,p[i][1]-dx/l*offset]);
 }
 const hits=[];for(let i=0;i<n-(r.closed?0:1);i++){
  const a=lines[i],b=lines[(i+1)%n],dx=b[0]-a[0];if(Math.abs(dx)<1e-8||x<Math.min(a[0],b[0])-1e-6||x>Math.max(a[0],b[0])+1e-6)continue;
  const t=(x-a[0])/dx;hits.push(a[1]+(b[1]-a[1])*t);
 }
 if(!hits.length)return null;return direction>0?Math.max(...hits):Math.min(...hits);
}
export function inwardEdge(r,x,direction,extra=0){
 const h=r.width/2+extra,a=offsetBoundaryAtX(r,x,h,direction),b=offsetBoundaryAtX(r,x,-h,direction);
 if(a===null||b===null)return null;return direction>0?Math.max(a,b):Math.min(a,b);
}
export function planNeighborhoodAccess({roads=[],lots=[],blocked=()=>false,junctions=[]}={}){
 const south=roads.find(r=>r.name==='suedallee'),north=roads.find(r=>r.name==='nordallee');if(!south||!north)return[];
 const laneWidth=5.6,half=laneWidth/2,outer=half+2.025,plans=[];
 for(const x of [-245,245]){
  const a=inwardEdge(south,x,1),b=inwardEdge(north,x,-1);
  if(!Number.isFinite(a)||!Number.isFinite(b)||b-a<150||b-a>310)continue;
  const homes=lots.filter(h=>Math.abs(h.x-x)<26&&h.z>a+5&&h.z<b-5&&Math.abs(Math.sin(h.rot))>.8);
  if(homes.filter(h=>h.x<x).length<2||homes.filter(h=>h.x>x).length<2)continue;
  let valid=true;const samples=[];
  // Exact full road + both sidewalks, including ground at the approach.
  const gridX=Math.ceil(2*outer/.45);for(let ix=0;ix<=gridX&&valid;ix++){
   const q=x-outer+2*outer*ix/gridX,za=inwardEdge(south,q,1),zb=inwardEdge(north,q,-1);
   if(!Number.isFinite(za)||!Number.isFinite(zb)){valid=false;break}
   const n=Math.ceil((zb-za)/.45);
   for(let i=0;i<=n;i++){
    const z=za+(zb-za)*i/n;if(blocked(q,z,.34)||((i%6===0||i===n)&&roads.some(r=>r!==south&&r!==north&&Math.sqrt(roadProjection(pts(r),q,z)?.d2??Infinity)<r.width/2+(r.sidewalk?2.025:0)+.20))){valid=false;break}
    samples.push([q,z]);
   }
  }
  if(!valid)continue;
  const ends=[{road:south.name,direction:1,z:a},{road:north.name,direction:-1,z:b}];
  if(ends.some(e=>junctions.some(j=>Math.hypot(x-j[0],e.z-j[1])<14)))continue;
  plans.push({name:x<0?'wohnzufahrt-west':'wohnzufahrt-ost',x,width:laneWidth,outer,pts:[[x,a],[x,b]],closed:false,sidewalk:true,kind:'local-access',ends,homes:homes.map(h=>[h.x,h.z]),samples:samples.length,length:b-a});
 }
 return plans;
}
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function orderedSpan(p){
 // Normalize original road direction to increasing X, then restore it for
 // consistent face winding. Only near-horizontal avenues are cut.
 const reverse=(p.a[0]+p.b[0])>(p.c[0]+p.d[0]);
 return reverse?{a:p.d,b:p.c,c:p.b,d:p.a,reverse}:{...p,reverse};
}
function part(p,lo,hi){
 const s=orderedSpan(p),clamp=v=>Math.max(0,Math.min(1,v));
 const dx1=s.d[0]-s.a[0],dx2=s.c[0]-s.b[0];if(dx1<1e-5||dx2<1e-5)return null;
 const l1=clamp((lo-s.a[0])/dx1),l2=clamp((lo-s.b[0])/dx2),r1=clamp((hi-s.a[0])/dx1),r2=clamp((hi-s.b[0])/dx2);
 if(r1-l1<1e-6&&r2-l2<1e-6)return null;
 const a=lerp(s.a,s.d,l1),b=lerp(s.b,s.c,l2),c=lerp(s.b,s.c,r2),d=lerp(s.a,s.d,r1);
 const v=s.reverse?{a:d,b:c,c:b,d:a}:{a,b,c,d};
 const footprint=[0,.5,1].flatMap(u=>[0,.5,1].map(t=>[(1-u)*((1-t)*v.a[0]+t*v.b[0])+u*((1-t)*v.d[0]+t*v.c[0]),(1-u)*((1-t)*v.a[1]+t*v.b[1])+u*((1-t)*v.d[1]+t*v.c[1])]));
 return {...p,...v,footprint};
}
export function cutNeighborhoodKerbs(entries,lanes){
 const out=[],changed=[];
 for(const p of entries){
  let pieces=[p];
  for(const lane of lanes)for(const e of lane.ends){
   if(p.road!==e.road)continue;
   const lo=lane.x-lane.width/2-.06,hi=lane.x+lane.width/2+.06,ys=[p.a[1],p.b[1],p.c[1],p.d[1]],xs=[p.a[0],p.b[0],p.c[0],p.d[0]];
   // Cut only the lane-facing curb, not the opposite side of the avenue.
   if(Math.min(...ys)>e.z+1.5||Math.max(...ys)<e.z-1.5||Math.min(...xs)>hi||Math.max(...xs)<lo)continue;
   const next=[];for(const q of pieces){const u=part(q,-Infinity,lo),v=part(q,hi,Infinity);if(u)next.push(u);if(v)next.push(v)}
   if(pieces.every(q=>q===p)&&!changed.includes(p))changed.push(p);
   pieces=next;
  }
  out.push(...pieces);
 }
 return{entries:out,changed};
}
