/* Original ring building approaches: entirely visual, on verified free ground.
 * No road widening or hidden obstacle relocation. */
function nearest(x,z,r){
 const a=r.pts,n=a?.length||0;let best=null;
 for(let i=0;i<n-(r.closed?0:1);i++){
  const [ax,az]=a[i],[bx,bz]=a[(i+1)%n],dx=bx-ax,dz=bz-az,d2=dx*dx+dz*dz;
  if(d2<.00001)continue;
  const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/d2)),qx=ax+t*dx,qz=az+t*dz,dist=Math.hypot(x-qx,z-qz);
  if(!best||dist<best.dist)best={x:qx,z:qz,dist};
 }
 return best;
}
export function planRingApproaches({ring=[],roads=[],junctions=[],blocked=()=>false}){
 const result=[],halfWidth=1.05;
 for(const b of ring){
  const d=b.stats?.d||b.d,rot=b.rot||0,nx=Math.sin(rot),nz=Math.cos(rot);
  if(!Number.isFinite(d)||!Number.isFinite(b.x)||!Number.isFinite(b.z))continue;
  const ax=b.x+nx*(d/2+.92),az=b.z+nz*(d/2+.92);
  const candidates=[];
  for(const r of roads){
   if(!r.sidewalk)continue;
   const q=nearest(ax,az,r);if(!q||q.dist<r.width/2+2)continue;
   const ex=q.x+(ax-q.x)/q.dist*(r.width/2+1.50),ez=q.z+(az-q.z)/q.dist*(r.width/2+1.50),dx=ex-ax,dz=ez-az,length=Math.hypot(dx,dz);
   if(length<3||length>84||(dx*nx+dz*nz)/length<.5)continue;
   if(junctions.some(j=>Math.hypot(ex-j[0],ez-j[1])<12))continue;
   candidates.push({ax,az,bx:ex,bz:ez,halfWidth,length,tx:dz/length,tz:-dx/length,road:r.name});
  }
  candidates.sort((a,b)=>a.length-b.length);
  for(const p of candidates){
   let ok=true;const steps=Math.ceil(p.length/.7);
   for(let i=0;i<=steps&&ok;i++)for(const offset of [-halfWidth,0,halfWidth]){
    const x=p.ax+(p.bx-p.ax)*i/steps+p.tx*offset,z=p.az+(p.bz-p.az)*i/steps+p.tz*offset;
    if(blocked(x,z,offset===0?.55:.18)||roads.some(r=>{const q=nearest(x,z,r);return q&&q.dist<r.width/2+.20})){ok=false;break;}
   }
   if(!ok)continue;
   result.push({...p,buildingX:b.x,buildingZ:b.z});break;
  }
 }
 return result;
}
