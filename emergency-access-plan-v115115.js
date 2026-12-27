// Two fictional service entrances measured on the existing city geometry.
// No house placements, collision objects or ordinary traffic routes are edited.
import {roadProjection} from './road-geometry-v1153.js';
const specs=[
 {id:'police',job:'Polizist',road:'oststrasse',base:[92,-203],join:[118.7,-200.1],via:[[92,-198],[97,-195.5],[106,-196.5],[113,-199]],width:4.6},
 {id:'hospital',job:'Rettungsdienst',road:'weststrasse',base:[-210,-72.5],join:[-124.90,-60.16],via:[[-210,-65],[-204,-59],[-197,-54],[-180,-54],[-158,-54],[-149,-56],[-143,-58]],width:4.6}
];
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function appendLine(out,to,step=.45){const from=out[out.length-1],len=dist(from,to),n=Math.max(1,Math.ceil(len/step));for(let i=1;i<=n;i++)out.push(mix(from,to,i/n))}
export function roundedServicePath(points,step=.45){
 const out=[points[0].slice()];
 for(let i=1;i<points.length-1;i++){const a=points[i-1],b=points[i],c=points[i+1],ab=dist(a,b),bc=dist(b,c),r=Math.min(4.5,ab*.45,bc*.45);if(r<.03){appendLine(out,b,step);continue}
  const before=mix(b,a,r/ab),after=mix(b,c,r/bc);appendLine(out,before,step);const n=Math.max(2,Math.ceil(2*r/step));for(let j=1;j<=n;j++){const t=j/n,u=1-t;out.push([u*u*before[0]+2*u*t*b[0]+t*t*after[0],u*u*before[1]+2*u*t*b[1]+t*t*after[1]])}
 }
 appendLine(out,points[points.length-1],step);return out;
}
export function serviceAccessPlans({roads=[],blocked=()=>false,protectedGarden=()=>false}={}){
 const lanes=[],rejected=[];
 for(const s of specs){
  const road=roads.find(r=>r.name===s.road);if(!road){rejected.push({id:s.id,reason:'Missing existing road'});continue}
  const join=roadProjection(road.pts,...s.join);if(!join||join.d2>1){rejected.push({id:s.id,reason:'Existing road shifted'});continue}
  const pts=roundedServicePath([s.base,...s.via,[join.x,join.z]]),r=s.width/2+.08;
  const bad=pts.find(p=>blocked(p[0],p[1],r)||protectedGarden(p[0],p[1],r));
  if(bad){rejected.push({id:s.id,reason:'Blocked full-width corridor or protected garden',at:bad});continue}
  const approach=s.via[s.via.length-1],side=Math.sign((approach[0]-join.x)*join.dz-(approach[1]-join.z)*join.dx);
  const crossing={road:road.name,x:join.x,z:join.z,tx:join.dx,tz:join.dz,nx:join.dz*side,nz:-join.dx*side,half:s.width/2+.18,roadHalf:road.width/2};
  lanes.push({...s,entry:[join.x,join.z],pts,crossing,length:pts.reduce((n,p,i)=>i?n+dist(p,pts[i-1]):0,0),samples:pts.length});
 }
 return{lanes,rejected};
}
// Clip just the lane-facing curb at the actual connection. The old
// horizontal residential crossings remain unmodified; no opposite curb cut.
const spanGrid=(a,b,c,d)=>[0,.5,1].flatMap(u=>[0,.5,1].map(t=>[(1-u)*((1-t)*a[0]+t*b[0])+u*((1-t)*d[0]+t*c[0]),(1-u)*((1-t)*a[1]+t*b[1])+u*((1-t)*d[1]+t*c[1])]));
function cutSpan(p,crossing){
 const {x,z,tx,tz,nx,nz,half}=crossing,dot=(a,dx,dz)=>(a[0]-x)*dx+(a[1]-z)*dz;
 if(p.road!==crossing.road||[p.a,p.b,p.c,p.d].some(v=>dot(v,nx,nz)<0)||[p.a,p.b,p.c,p.d].every(v=>dot(v,nx,nz)>crossing.roadHalf+1.2))return null;
 const a0=dot(p.a,tx,tz),d0=dot(p.d,tx,tz),rev=a0>d0,q=rev?{a:p.d,b:p.c,c:p.b,d:p.a}:p;
 const a=dot(q.a,tx,tz),d=dot(q.d,tx,tz),b=dot(q.b,tx,tz),c=dot(q.c,tx,tz);
 if(Math.max(d,c)<=-half||Math.min(a,b)>=half||d-a<.00001||c-b<.00001)return null;
 const clamp=v=>Math.max(0,Math.min(1,v));
 function part(lo,hi){const l1=clamp((lo-a)/(d-a)),r1=clamp((hi-a)/(d-a)),l2=clamp((lo-b)/(c-b)),r2=clamp((hi-b)/(c-b));if(r1-l1<1e-6&&r2-l2<1e-6)return null;
  let v={a:mix(q.a,q.d,l1),b:mix(q.b,q.c,l2),c:mix(q.b,q.c,r2),d:mix(q.a,q.d,r1)};if(rev)v={a:v.d,b:v.c,c:v.b,d:v.a};
  return {...p,...v,footprint:spanGrid(v.a,v.b,v.c,v.d)}
 }
 return [part(-Infinity,-half),part(half,Infinity)].filter(Boolean);
}
export function cutServiceKerbs(entries,crossings){const out=[],changed=[];
 for(const p of entries){let pieces=[p];for(const c of crossings){let next=[];for(const q of pieces){const cut=cutSpan(q,c);if(cut!==null){if(!changed.includes(p))changed.push(p);next.push(...cut)}else next.push(q)}pieces=next}out.push(...pieces)}
 return{entries:out,changed};
}
