// Shared geometry for signs, crossings, traffic signals and the traffic rules.
// A sampled road centreline is immutable once published. Use an exact bounding
// volume hierarchy for those long static paths; keep the original scalar path
// for arbitrary mutable routes, editor input, and unusual non-finite queries.
const indexedPaths=new WeakMap();
function makeNode(rows,start,end){
  let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity;
  for(let i=start;i<end;i++){const r=rows[i];minX=Math.min(minX,r.minX);minZ=Math.min(minZ,r.minZ);maxX=Math.max(maxX,r.maxX);maxZ=Math.max(maxZ,r.maxZ)}
  const node={minX,minZ,maxX,maxZ,start,end};
  if(end-start>6){const mid=(start+end)>>1;node.left=makeNode(rows,start,mid);node.right=makeNode(rows,mid,end)}
  return node;
}
export function registerStaticRoadProjection(pts){
  // Registration is restricted to authored finite immutable paths. A caller
  // that wants to edit a route must supply a new path rather than stale data.
  if(!Array.isArray(pts)||!Object.isFrozen(pts)||pts.length<9||!pts.every(p=>Array.isArray(p)&&Object.isFrozen(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])))return false;
  if(indexedPaths.has(pts))return true;
  const rows=[];
  for(let i=0;i<pts.length-1;i++){
    const [ax,az]=pts[i],bx=pts[i+1][0],bz=pts[i+1][1],dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
    if(len<.001)continue;
    if(!Number.isFinite(len))return false;
    rows.push({i,ax,az,dx,dz,len2:len*len,ux:dx/len,uz:dz/len,minX:Math.min(ax,bx),maxX:Math.max(ax,bx),minZ:Math.min(az,bz),maxZ:Math.max(az,bz)});
  }
  if(!rows.length)return false;
  indexedPaths.set(pts,{rows,root:makeNode(rows,0,rows.length)});return true;
}
function boxDistance(n,x,z){
  const dx=x<n.minX?n.minX-x:x>n.maxX?x-n.maxX:0,dz=z<n.minZ?n.minZ-z:z>n.maxZ?z-n.maxZ:0;return dx*dx+dz*dz;
}
function indexedProjection(data,x,z){
  let best=null,bestI=Infinity,bestD=Infinity;
  function visit(n,bound){
    // Strict lower bound with a floating-point safety margin; tied distances
    // must keep the original earliest segment, even when visited out of order.
    if(bound>bestD+Math.max(1,bestD)*1e-12)return;
    if(n.left){const a=boxDistance(n.left,x,z),b=boxDistance(n.right,x,z);if(a<=b){visit(n.left,a);visit(n.right,b)}else{visit(n.right,b);visit(n.left,a)}return;}
    for(let i=n.start;i<n.end;i++){
      const r=data.rows[i];if(boxDistance(r,x,z)>bestD+Math.max(1,bestD)*1e-12)continue;
      const t=Math.max(0,Math.min(1,((x-r.ax)*r.dx+(z-r.az)*r.dz)/r.len2));
      const px=r.ax+r.dx*t,pz=r.az+r.dz*t,d2=(px-x)**2+(pz-z)**2;
      if(!best||d2<bestD||(d2===bestD&&r.i<bestI)){bestD=d2;bestI=r.i;best={x:px,z:pz,dx:r.ux,dz:r.uz,index:r.i+t,d2}}
    }
  }
  visit(data.root,0);return best;
}
export function roadProjection(pts,x,z) {
  const entry=indexedPaths.get(pts);
  if(entry&&Number.isFinite(x)&&Number.isFinite(z))return indexedProjection(entry,x,z);
  let best=null;
  for(let i=0;i<pts.length-1;i++){
    const [ax,az]=pts[i],dx=pts[i+1][0]-ax,dz=pts[i+1][1]-az,len=Math.hypot(dx,dz);
    if(len<.001)continue;
    const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(len*len)));
    const px=ax+dx*t,pz=az+dz*t,d2=(px-x)**2+(pz-z)**2;
    if(!best||d2<best.d2)best={x:px,z:pz,dx:dx/len,dz:dz/len,index:i+t,d2};
  }
  return best;
}
export function roadOffset(pts,index,meters) {
  let i=Math.min(Math.floor(index),pts.length-2),t=index-i,left=Math.abs(meters),s=meters<0?-1:1;
  for(;i>=0&&i<pts.length-1;i+=s){
    const [x,z]=pts[i],dx=pts[i+1][0]-x,dz=pts[i+1][1]-z,len=Math.hypot(dx,dz);
    if(len<.001){t=s>0?0:1;continue}
    const space=(s>0?1-t:t)*len;
    if(left<=space){const u=t+s*left/len;return {x:x+dx*u,z:z+dz*u,dx:s*dx/len,dz:s*dz/len}}
    left-=space;t=s>0?0:1;
  }
  return null;
}
export function crossingLayout(road,index,side) {
  const centre=roadOffset(road.pts,index,side*9.7),pole=roadOffset(road.pts,index,side*12.6);
  if(!centre||!pole)return null;
  const nx=centre.dz,nz=-centre.dx,yaw=Math.atan2(centre.dx,centre.dz);
  const stripes=[],width=road.width,halfLength=1.55,n=Math.max(4,Math.floor((width-.8)/.85)),pitch=(width-.8)/n;
  for(let i=0;i<n;i++){const a=(i-(n-1)/2)*pitch;stripes.push({x:centre.x+nx*a,z:centre.z+nz*a,width:pitch*.58,length:2*halfLength,yaw})}
  const setback=width*.5+1.17;
  return {...centre,nx,nz,width,halfLength,yaw,road:road.name,axis:Math.abs(centre.dz)>Math.abs(centre.dx)?'x':'z',stripes,
    ramps:[-1,1].map(s=>({x:centre.x+s*nx*(width*.5+.64),z:centre.z+s*nz*(width*.5+.64),yaw})),
    signal:{x:pole.x+pole.dz*setback,z:pole.z-pole.dx*setback,yaw:Math.atan2(pole.dx,pole.dz)}
  };
}
export function isOnCrossing(c,x,z,pad=0) {
  const dx=x-c.x,dz=z-c.z;
  return Math.abs(dx*c.dx+dz*c.dz)<=c.halfLength+pad&&Math.abs(dx*c.nx+dz*c.nz)<=c.width*.5+pad;
}
