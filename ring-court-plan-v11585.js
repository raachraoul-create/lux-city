/* A bounded, deterministic frontage plan. Existing sidewalk links, doors,
 * street widths and other static scenery remain reserved. */
const samples=(n,step=.55)=>{const count=Math.max(1,Math.ceil(n*2/step));return Array.from({length:count+1},(_,i)=>-n+2*n*i/count)};
export function courtLocal(b,u,v){const c=Math.cos(b.rot||0),s=Math.sin(b.rot||0);return[b.x+u*c+v*s,b.z-u*s+v*c]}
function segmentDistance(x,z,p){const dx=p.bx-p.ax,dz=p.bz-p.az,d=dx*dx+dz*dz;if(!d)return Math.hypot(x-p.ax,z-p.az);const t=Math.max(0,Math.min(1,((x-p.ax)*dx+(z-p.az)*dz)/d));return Math.hypot(x-p.ax-t*dx,z-p.az-t*dz)}
function overlapRect(a,b,padding=.12){
 const c=Math.cos(a.rot),s=Math.sin(a.rot),q=Math.cos(b.rot),r=Math.sin(b.rot),dx=a.x-b.x,dz=a.z-b.z;
 for(const [u,v]of[[c,-s],[s,c],[q,-r],[r,q]]){const wa=a.hx*Math.abs(u*c-v*s)+a.hz*Math.abs(u*s+v*c),wb=b.hx*Math.abs(u*q-v*r)+b.hz*Math.abs(u*r+v*q);if(Math.abs(dx*u+dz*v)>=wa+wb+padding)return false}
 return true;
}
export function planRingCourts({ring=[],paths=[],roads=[],blocked=()=>false}){
 const courts=[],solids=[],zones=[];
 const roadCells=new Map(),cell=28;
 for(const r of roads){
  const pts=r.pts||[],n=pts.length,clearance=r.width/2+(r.sidewalk?2.08:.18)+.22;
  for(let i=0;i<n-(r.closed?0:1);i++){
   const [ax,az]=pts[i],[bx,bz]=pts[(i+1)%n],dx=bx-ax,dz=bz-az,len=dx*dx+dz*dz;
   if(len<.00001)continue;const seg={ax,az,dx,dz,len,limit:clearance*clearance};
   for(let ix=Math.floor((Math.min(ax,bx)-clearance)/cell);ix<=Math.floor((Math.max(ax,bx)+clearance)/cell);ix++)for(let iz=Math.floor((Math.min(az,bz)-clearance)/cell);iz<=Math.floor((Math.max(az,bz)+clearance)/cell);iz++){
    const key=ix+':'+iz;if(!roadCells.has(key))roadCells.set(key,[]);roadCells.get(key).push(seg);
   }
  }
 }
 function nearRoad(x,z){return(roadCells.get(Math.floor(x/cell)+':'+Math.floor(z/cell))||[]).some(a=>{const t=Math.max(0,Math.min(1,((x-a.ax)*a.dx+(z-a.az)*a.dz)/a.len));return (x-a.ax-t*a.dx)**2+(z-a.az-t*a.dz)**2<a.limit});}

 function make(b,kind,u,v,hx,hz){const [x,z]=courtLocal(b,u,v);return{kind,x,z,hx,hz,rot:b.rot||0,buildingX:b.x,buildingZ:b.z,u,v};}
 const pathReservations=paths.slice();
 for(const b of ring)if(!paths.some(p=>p.buildingX===b.x&&p.buildingZ===b.z)){const d=b.stats?.d||b.d;if(!d)continue;const [ax,az]=courtLocal(b,0,d/2+.8),[bx,bz]=courtLocal(b,0,d/2+9);pathReservations.push({ax,az,bx,bz,halfWidth:1.10});}
 function free(p,{landing=false,visual=null}={}){
  const chk=visual||p,hu=chk.hx,hv=chk.hz;
  // Sample the area itself, not just its center. For the flat landing start
  // a few centimetres within its tile edge by the existing plinth.
  const pad=landing?-.11:.14;
  for(const u of samples(Math.max(.02,hu+pad)))for(const v of samples(Math.max(.02,hv+pad))){
   const [x,z]=courtLocal(chk,u,v);
   if(blocked(x,z,landing?.06:.12))return false;
   if(nearRoad(x,z))return false;
   if(!landing&&pathReservations.some(q=>segmentDistance(x,z,q)<q.halfWidth+.80))return false;
  }
  if(!landing&&solids.some(q=>overlapRect(chk,q,.30)))return false;
  return true;
 }
 for(let i=0;i<ring.length;i++){
  const b=ring[i],w=b.stats?.w||b.w,d=b.stats?.d||b.d;
  if(!Number.isFinite(w)||!Number.isFinite(d)||w<10||d<6)continue;
  const f=d/2,retail=!!b.stats?.retail;
  const landing=make(b,'landing',0,f+2.43,Math.min(w*.465,8.2),2.18);
  if(!free(landing,{landing:true}))continue;
  const details=[];zones.push(landing);
  const add=(p,visual=null)=>{if(!free(p,{visual}))return false;details.push(p);solids.push(p);zones.push(visual||p);return true;};
  // Low masonry beds outside the paved landing, never in the passage to
  // the existing door. Side fencing is discontinuous at the frontage.
  for(const side of [-1,1]){
   add(make(b,'bed',side*(w*.39),f+6.05,1.34,1.14));
   add(make(b,'fence',side*(w/2+1.28),f+3.48,.10,2.88));
  }
  const prefer=(i%2===0?-1:1);
  for(const side of [prefer,-prefer])if(add(make(b,'bench',side*(w*.29),f+3.72,1.18,.39)))break;
  // One small ornamental tree in a separate soil square, not on the
  // sidewalk. Check crown footprint in addition to the solid planter.
  for(const side of [prefer,-prefer]){
   const p=make(b,'tree',side*(w/2+3.80),f+7.50,.88,.88),crown={...p,hx:1.65,hz:1.65};
   if(add(p,crown))break;
  }
  courts.push({x:b.x,z:b.z,rot:b.rot||0,w,d,retail,style:i%3,landing,details,linked:paths.some(p=>p.buildingX===b.x&&p.buildingZ===b.z)});
 }
 return{courts,solids,zones};
}
export function courtPathDistance(x,z,path){return segmentDistance(x,z,path)}
