import {roadProjection} from './road-geometry-v1153.js';
const pts=r=>r.closed?[...r.pts,r.pts[0]]:r.pts;
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0],dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
function edge(r,d){let p=r.pts,n=p.length;return p.map(([x,z],i)=>{let a=p[i===0&&!r.closed?0:(i-1+n)%n],b=p[i===n-1&&!r.closed?i:(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[x+dz/l*d,z-dx/l*d]})}
function hit(o,v,r,d){
 const e=edge(r,d);let best=Infinity;
 for(let i=0;i<e.length-(r.closed?0:1);i++){const a=e[i],b=e[(i+1)%e.length],w=[b[0]-a[0],b[1]-a[1]],den=cross(v,w);if(Math.abs(den)<1e-8)continue;const q=[a[0]-o[0],a[1]-o[1]],t=cross(q,w)/den,u=cross(q,v)/den;if(t>0&&u>=-1e-8&&u<=1+1e-8&&t<best)best=t;}
 return best;
}
const point=(p,t,u=0)=>[p.origin[0]+p.dir[0]*t+p.normal[0]*u,p.origin[1]+p.dir[1]*t+p.normal[1]*u];
export function residentialAccessPlans129(homes,old,roads,{blocked=()=>false,carBlocked=()=>false,parking=[],junctions=[]}={}){
 const accepted=[],rejected=[],walkRoads=roads.filter(r=>r.sidewalk&&r.kind!=='motorway');
 for(const [i,h] of homes.entries()){
  const m=old[i],rot=h.rot||0,dir=[Math.sin(rot),Math.cos(rot)],normal=[Math.cos(rot),-Math.sin(rot)],origin=[h.x+dir[0]*(h.d/2+.45),h.z+dir[1]*(h.d/2+.45)],p={id:i,home:[h.x,h.z],origin,dir,normal,rot,width:4.2};
  if(!m||m.width!==4.2||Math.hypot(m.start[0]-origin[0],m.start[1]-origin[1])>.015){rejected.push({id:i,reason:'Original approach mismatch'});continue}
  const choice=walkRoads.flatMap(r=>[-1,1].map(side=>({r,side,t:hit(origin,dir,r,side*r.width/2)}))).sort((a,b)=>a.t-b.t)[0];
  if(!choice||!Number.isFinite(choice.t)||choice.t<7||choice.t>125){rejected.push({id:i,reason:'No reachable road edge'});continue}
  const {r,side,t}=choice,join=point(p,t),centre=roadProjection(pts(r),...join);
  if(!centre||junctions.some(j=>Math.hypot(join[0]-j[0],join[1]-j[1])<16)||Math.abs(dot(dir,[centre.dx,centre.dz]))>.68){rejected.push({id:i,reason:'Junction or shallow approach'});continue}
  const bands=[0,.10,.27,.54,2.025,3.05],rows=[];
  for(const d of bands){const ends=[-2.1,0,2.1].map(u=>hit(point(p,0,u),dir,r,side*(r.width/2+d)));
   if(ends.some((v,i)=>!Number.isFinite(v)||v<4||rows.length&&v>rows.at(-1).ends[i]-.025)){break}
   rows.push({d,ends});
  }
  if(rows.length!==bands.length){rejected.push({id:i,reason:'No complete curved-road crossing'});continue}
  const limit=Math.max(...rows[0].ends),start=4.2;let bad=null;
  for(let d=1.15;d<start;d+=.15){const q=point(p,d);if(blocked(q[0],q[1],.65)){bad={at:q,reason:'Existing near-door footway obstructed'};break}}
  if(bad){rejected.push({id:i,...bad});continue}
  // Verify the whole actual 4.2m corridor beyond the old house gate.
  // Never claim a blocked old corridor is accessible by just repainting it.
  for(let j=0,n=Math.ceil((limit-start)/.35);j<=n;j++){
   const d=start+(limit-start)*j/n;
   for(const u of [-2.1,-1.05,0,1.05,2.1]){
    const q=point(p,d,u);
    if(blocked(q[0],q[1],.22)||parking.some(k=>Math.hypot(q[0]-k.x,q[1]-k.z)<3.15)){
     bad={at:q,reason:'Existing solid object or parking'};break
    }
    if(roads.some(other=>other!==r&&Math.sqrt(roadProjection(pts(other),...q)?.d2??Infinity)<other.width/2+(other.sidewalk?2.025:.15)+.15)){bad={at:q,reason:'Different existing road'};break}
   }
   if(bad)break;
   const q=point(p,d);if(blocked(q[0],q[1],1.025)||carBlocked(q[0],q[1],rot)){bad={at:q,reason:'Car body center blocked'};break}
  }
  if(bad){rejected.push({id:i,...bad});continue}
  const q=point(p,t+1.6);if(blocked(q[0],q[1],1.025)||carBlocked(q[0],q[1],rot)){rejected.push({id:i,reason:'Road entry obstructed'});continue}
  accepted.push({...p,road:r.name,side,rows,oldEnd:m.end,oldLength:m.depth,edgeLength:t,join,roadDriveEnd:q,testStart:point(p,start),crossing:{road:r.name,x:centre.x,z:centre.z,tx:centre.dx,tz:centre.dz,nx:centre.dz*side,nz:-centre.dx*side,half:2.1/Math.max(.70,Math.abs(cross(dir,[centre.dx,centre.dz])))+.16,roadHalf:r.width/2}});
 }
 return{accepted,rejected};
}
export function drivewaySurfaces129(p){
 const road={v:[],idx:[]},crossing={v:[],idx:[]},edge={v:[],idx:[]};
 function quad(as,v){let j=as.v.length/3;as.v.push(...v.flat());let x=(v[1][0]-v[0][0])*(v[2][2]-v[0][2])-(v[1][2]-v[0][2])*(v[2][0]-v[0][0]);as.idx.push(...(x>0?[j,j+2,j+1,j,j+3,j+2]:[j,j+1,j+2,j,j+2,j+3]))}
 const pos=(u,t,y)=>{const a=point(p,t,u);return[a[0],y,a[1]]},heights=[.091,.111,.145,.108,.107,.076];
 for(let k=0;k<2;k++){
  const l=-2.1+2.1*k,r=l+2.1,ends=p.rows.at(-1).ends;
  quad(road,[pos(l,0,.076),pos(r,0,.076),pos(r,ends[k+1],.076),pos(l,ends[k],.076)]);
  for(let i=1;i<p.rows.length;i++){const a=p.rows[i-1].ends,b=p.rows[i].ends;quad(crossing,[pos(l,a[k],heights[i-1]),pos(r,a[k+1],heights[i-1]),pos(r,b[k+1],heights[i]),pos(l,b[k],heights[i])])}
 }
 // Soil-supported bevel, instead of an elevated rigid slab.
 for(const side of [-1,1]){const u=2.1*side,k=side===-1?0:2,t=p.rows.at(-1).ends[k];quad(edge,[pos(u,0,.076),pos(u+side*.14,0,.004),pos(u+side*.14,t,.004),pos(u,t,.076)])}
 return{road,crossing,edge};
}
