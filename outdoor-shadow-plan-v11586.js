/* Cheap outdoor contact shade. All geometry is purely visual. Original
 * rounded perimeter strips avoid transparent full-building quads/overdraw. */
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
export function shadowAlphaPixels(n=64){
 const a=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=Math.abs((x+.5)/n*2-1),v=Math.abs((y+.5)/n*2-1),d=Math.hypot(Math.max(0,u-.50)/.49,Math.max(0,v-.58)/.41),i=(y*n+x)*4;
  a[i]=16;a[i+1]=20;a[i+2]=21;a[i+3]=Math.round(148*(1-smooth(d)));
 }
 return a;
}
export function localShadowPoint(b,u,v){const c=Math.cos(b.rot||0),s=Math.sin(b.rot||0);return[b.x+u*c+v*s,b.z-u*s+v*c]}
export function insideShadowRect(b,x,z,pad=0){
 const c=Math.cos(b.rot||0),s=Math.sin(b.rot||0),dx=x-b.x,dz=z-b.z;return Math.abs(dx*c-dz*s)<=b.hx+pad&&Math.abs(dx*s+dz*c)<=b.hz+pad;
}
function segDist(p,x,z){const dx=p.bx-p.ax,dz=p.bz-p.az,d=dx*dx+dz*dz;if(d<.00001)return Math.hypot(x-p.ax,z-p.az);const t=clamp(((x-p.ax)*dx+(z-p.az)*dz)/d,0,1);return Math.hypot(x-p.ax-t*dx,z-p.az-t*dz)}
export function outdoorShadowHeight(W,x,z){
 // Matches the established grounded debris/road surface convention.
 const local=W.localAccessSurfaceHeight?.(x,z);
 if(Number.isFinite(local)){
  const old=W.onRoad?.(x,z,-.20)?.119:W.onRoad?.(x,z,.35)?.175:W.onRoad?.(x,z,2.1)?.125:.037;
  return Math.max(old,local+.028);
 }
 if(W.onRoad?.(x,z,-.20))return .119;
 if(W.onRoad?.(x,z,.35))return .175;
 if(W.onRoad?.(x,z,2.1))return .125;
 if((W.ringFootpaths||[]).some(p=>segDist(p,x,z)<=p.halfWidth+.02))return .067;
 if((W.ringCourtyards||[]).some(p=>insideShadowRect({x:p.x,z:p.z,hx:p.w/2,hz:p.d/2,rot:p.rot},x,z)))return .069;
 return .037;
}
export function planOutdoorContactShadows({lots=[],houses=[],services=[],ring=[],courts=[],street=[],landscape=[]}){
 const seen=new Set(),records=[];
 const add=(b,kind,w,d,spread,alpha,y)=>{
  if(![b.x,b.z,w,d].every(Number.isFinite)||w<=0||d<=0)return;
  // Do not add a duplicate at a legacy precinct with the exact same footprint.
  const key=Math.round(b.x*10)+':'+Math.round(b.z*10)+':'+Math.round(w*10)+':'+Math.round(d*10);
  if(seen.has(key))return;seen.add(key);records.push({x:b.x,z:b.z,hx:w/2,hz:d/2,rot:b.rot||0,kind,spread,alpha,y});
 };
 for(const b of lots)add(b,'district',b.w,b.d,.91,.27,.068);
 for(const b of houses)add(b,'house',b.w+.12,b.d+.12,.74,.27,.055);
 for(const b of services)add(b,'civic',b.w,b.l||b.d,.80,.27,.065);
 for(const b of ring)add(b,'ring',b.stats?.w+.30,b.stats?.d+.30,1.05,.33,.068);
 for(const b of courts)add(b,b.kind||'court',b.hx*2,b.hz*2,b.kind==='fence'?.27:b.kind==='bench'?.40:.53,b.kind==='fence'?.22:.30,.070);
 // Street furniture and tree/planter bases are already grounded at the real
 // roadside, and never acquire a physical collider from this visual layer.
 for(const b of street)if(Math.max(b.hx,b.hz)>=.65)add(b,'street',b.hx*2,b.hz*2,.28,.24,.125);
 for(const b of landscape)add(b,'landscape',b.hx*2,b.hz*2,.35,.27,.125);
 return records;
}
export function contactRingGeometry(records,mobile=false){
 const positions=[],colors=[],indices=[];
 // Start just outside the visible base, fade softly toward the outside.
 for(const b of records){
  const small=Math.max(b.hx,b.hz)<3,layers=small?[[.006,1],[1,0]]:[[.006,1],[.34,.44],[1,0]],steps=small?1:(mobile?2:3),n=4*(steps+1),first=positions.length/3,scale=Math.max(.08,b.spread);
  for(const [ratio,a]of layers){
   const radius=ratio*scale;
   for(let corner=0;corner<4;corner++){
    const sx=corner===0||corner===3?1:-1,sz=corner<2?1:-1;
    for(let i=0;i<=steps;i++){
     const angle=corner*Math.PI/2+i*Math.PI/(2*steps),u=sx*b.hx+Math.cos(angle)*radius,v=sz*b.hz+Math.sin(angle)*radius,[x,z]=localShadowPoint(b,u,v);
     positions.push(x,b.y,z);colors.push(.035,.045,.05,b.alpha*a);
    }
   }
  }
  for(let l=0;l<layers.length-1;l++)for(let i=0;i<n;i++){
   const j=(i+1)%n,a=first+l*n+i,b=first+(l+1)*n+i,c=first+(l+1)*n+j,d=first+l*n+j;
   indices.push(a,c,b,a,d,c);
  }
 }
 return{positions,colors,indices,recordCount:records.length};
}
