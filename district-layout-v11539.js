// Fixed urban infill on existing streets. All coordinates are local game metres.
// A footprint exists only if it clears every road, service door and other lot.
const clip = (n,lo,hi) => Math.min(hi,Math.max(lo,n));
const rng = n => ((Math.imul(n+143, 1664525) ^ Math.imul(n+116,1103515245))>>>0)/4294967296;
const boxDistance = (x,z,b) => Math.hypot(Math.max(0,Math.abs(x-b.x)-b.hx),Math.max(0,Math.abs(z-b.z)-b.hz));
export function roadDistance(x,z,roads){
 let best=Infinity;
 for (const {pts,width,closed,sidewalk} of roads){
  const n=pts.length;
  for(let i=0;i<n-(closed?0:1);i++){
   const [ax,az]=pts[i],[bx,bz]=pts[(i+1)%n],dx=bx-ax,dz=bz-az,d2=dx*dx+dz*dz;
   if(!d2)continue;
   const t=clip(((x-ax)*dx+(z-az)*dz)/d2,0,1);
   best=Math.min(best,Math.hypot(x-ax-t*dx,z-az-t*dz)-width/2-(sidewalk?3.15:1.55));
  }
 }
 return best;
}
export function generateDistrictLayout({roads,houses=[],buildings=[],obstacles=[],doors=[]}){
 if(!roads?.length)return [];
 const lots=[],fixed=houses.map(h=>{
  const c=Math.abs(Math.cos(h.rot||0)),s=Math.abs(Math.sin(h.rot||0));
  return{x:h.x,z:h.z,hx:(c*h.w+s*h.d)/2,hz:(s*h.w+c*h.d)/2};
 }).concat(buildings.map(b=>({x:b.x,z:b.z,hx:(b.w||12)/2,hz:(b.l||10)/2})));
 const circles=obstacles.filter(o=>!o.legacyHouse&&Number.isFinite(o.r)).concat(doors.filter(o=>Number.isFinite(o.x)&&Number.isFinite(o.z)).map(o=>({...o,r:9})));
 function offer(x,z,w,d,h,zone,style=0){
  const hx=w/2,hz=d/2,b={x,z,hx,hz};
  if(fixed.some(f=>Math.abs(x-f.x)<hx+f.hx+3.1&&Math.abs(z-f.z)<hz+f.hz+3.1))return;
  if(lots.some(f=>Math.abs(x-f.x)<hx+f.w/2+3.3&&Math.abs(z-f.z)<hz+f.d/2+3.3))return;
  if(circles.some(o=>boxDistance(o.x,o.z,b)<o.r+2.2))return;
  // The bounding disc is wholly outside the road+sidewalk corridor, even through curves.
  if(roadDistance(x,z,roads)<Math.hypot(hx,hz)+.85)return;
  lots.push({x,z,w,d,h,zone,style});
 }
 // Anchor towers kept to a compact group between civic landmarks and the main artery.
 [[-36,-59,18,18,60],[31,45,19,18,65],[-63,30,17,17,49],[58,-38,17,16,52],[-39,88,17,15,45],[55,89,17,17,43],[45,-104,17,16,44],[-61,-19,18,18,57],[-26,13,16,17,48],[31,-11,16,16,52]].forEach((a,i)=>offer(...a,'tower',i));
 // Continuous close, narrow lots yield short street blocks instead of one large field.
 let j=0;
 for(const x of [-106,-82,-58,-34,-16,20,43,65,86,105]){
  for(let z=-110;z<=111;z+=19){
   const i=j++,n=rng(i),t=rng(i+430),xx=x+(n-.5)*2.1,zz=z+(t-.5)*2.7;
   if((i%13===7&&Math.abs(x)>61)||(i%19===8&&Math.abs(z)<31))continue;
   offer(+xx.toFixed(2),+zz.toFixed(2),11.2+n*5.2,11.3+t*4.8,12+Math.floor(n*5)*3,'block',i%5);
  }
 }
 // Lower infill, fewer sites and wider side gaps approaching the outer residential ring.
 for(const x of [-190,-161,159,189])for(let z=-170;z<=169;z+=34){
  const i=j++,n=rng(i); if(i%5===1)continue;
  offer(x+(n-.5)*5,z,10.8+n*4.3,9.7+n*2.7,7.6+Math.floor(n*3)*2.15,'edge',i%5);
 }
 for(const z of [-182,-157,157,184])for(let x=-106;x<=106;x+=32){
  const i=j++,n=rng(i);if(i%6===3)continue;
  offer(x,z+(n-.5)*4,10.8+n*3.4,10.7+n*2.6,8.0+Math.floor(n*3)*2.0,'edge',i%5);
 }
 return lots;
}

// Pick the facade pointing toward the nearest street, never toward a courtyard.
// Use the actual path (including bends), and omit buildings deep inside a block.
export function streetFacingFacade(lot, roads){
 if(lot.zone==='edge')return null;
 let best=Infinity, vx=0,vz=0;
 for(const {pts,width,closed,sidewalk} of roads){
  for(let i=0;i<pts.length-(closed?0:1);i++){
   const [ax,az]=pts[i],[bx,bz]=pts[(i+1)%pts.length],dx=bx-ax,dz=bz-az,d2=dx*dx+dz*dz;
   if(!d2)continue;
   const t=clip(((lot.x-ax)*dx+(lot.z-az)*dz)/d2,0,1);
   const ex=ax+t*dx-lot.x,ez=az+t*dz-lot.z;
   const setback=Math.hypot(ex,ez)-width/2-(sidewalk?3.15:1.55);
   if(setback<best){best=setback;vx=ex;vz=ez;}
  }
 }
 if(!Number.isFinite(best))return null;
 const alongX=Math.abs(vz)>=Math.abs(vx), direction=alongX?vz:vx;
 const halfDepth=(alongX?lot.d:lot.w)/2;
 return best-halfDepth<=12&&direction!==0?{alongX,side:Math.sign(direction)}:null;
}
