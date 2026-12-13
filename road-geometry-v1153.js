// Shared geometry for signs, crossings, traffic signals and the traffic rules.
export function roadProjection(pts,x,z) {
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
