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
// Conservative rectangular clearance. A road capsule is entirely contained by
// its segment tested against the lot expanded by width/sidewalk/safety margin.
// This accepts safe corner lots rejected by the old circumscribed-circle test.
export function clearsRoadRectangle(lot,roads,margin=.85){
 const hx=lot.w/2,hz=lot.d/2;
 for(const r of roads){const rad=r.width/2+(r.sidewalk?3.15:1.55)+margin;
  for(let i=0;i<r.pts.length-(r.closed?0:1);i++){
   const [ax,az]=r.pts[i],[bx,bz]=r.pts[(i+1)%r.pts.length];
   let lo=0,hi=1,clear=false;
   for(const [a,d,c,h] of [[ax,bx-ax,lot.x,hx+rad],[az,bz-az,lot.z,hz+rad]]){
    if(Math.abs(d)<1e-10){if(a<c-h||a>c+h){clear=true;break;}continue;}
    let t0=(c-h-a)/d,t1=(c+h-a)/d;if(t0>t1)[t0,t1]=[t1,t0];lo=Math.max(lo,t0);hi=Math.min(hi,t1);if(lo>hi){clear=true;break;}
   }
   if(!clear)return false;
  }
 }return true;
}
export function protectedResidentialDrives(houses,roads){
 const paths=[];
 for(const h of houses){if(!Number.isFinite(h.d)||!Number.isFinite(h.x)||!Number.isFinite(h.z))continue;
  let best=Infinity,closest=null;
  for(const r of roads)for(let i=0;i<r.pts.length-(r.closed?0:1);i++){
   const [ax,az]=r.pts[i],[bx,bz]=r.pts[(i+1)%r.pts.length],dx=bx-ax,dz=bz-az,d2=dx*dx+dz*dz;if(!d2)continue;
   const t=clip(((h.x-ax)*dx+(h.z-az)*dz)/d2,0,1),x=ax+t*dx,z=az+t*dz,dist=Math.hypot(x-h.x,z-h.z);
   if(dist<best){best=dist;closest=[x,z];}
  }
  if(closest)paths.push({pts:[[h.x+Math.sin(h.rot||0)*(h.d/2+.45),h.z+Math.cos(h.rot||0)*(h.d/2+.45)],closest],width:4.2,sidewalk:false,closed:false});
 }return paths;
}
export function generateDistrictLayout({roads,houses=[],buildings=[],obstacles=[],doors=[],expand=true}){
 if(!roads?.length)return [];
 const drives=protectedResidentialDrives(houses,roads);
 const lots=[],fixed=houses.map(h=>{
  const c=Math.abs(Math.cos(h.rot||0)),s=Math.abs(Math.sin(h.rot||0));
  return{x:h.x,z:h.z,hx:(c*h.w+s*h.d)/2,hz:(s*h.w+c*h.d)/2,home:true};
 }).concat(buildings.map(b=>({x:b.x,z:b.z,hx:(b.w||12)/2,hz:(b.l||10)/2})));
 const circles=obstacles.filter(o=>!o.legacyHouse&&Number.isFinite(o.r)).concat(doors.filter(o=>Number.isFinite(o.x)&&Number.isFinite(o.z)).map(o=>({...o,r:9})));
 function offer(x,z,w,d,h,zone,style=0,infill=false){
  const hx=w/2,hz=d/2,b={x,z,hx,hz};
  if(fixed.some(f=>Math.abs(x-f.x)<hx+f.hx+(infill?(f.home?4.6:3.5):3.1)&&Math.abs(z-f.z)<hz+f.hz+(infill?(f.home?4.6:3.5):3.1)))return;
  if(lots.some(f=>Math.abs(x-f.x)<hx+f.w/2+(infill?2.45:3.3)&&Math.abs(z-f.z)<hz+f.d/2+(infill?2.45:3.3)))return;
  if(circles.some(o=>boxDistance(o.x,o.z,b)<o.r+(infill?3:2.2)))return;
  // The bounding disc is wholly outside the road+sidewalk corridor, even through curves.
  if(infill?!clearsRoadRectangle({x,z,w,d},roads)||!clearsRoadRectangle({x,z,w,d},drives):roadDistance(x,z,roads)<Math.hypot(hx,hz)+.85)return;
  lots.push({x,z,w,d,h,zone,style,...(infill?{infill:true}:{})});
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
 if(!expand)return lots;
 // A skyline cluster, rather than equal-height copies. Preserve every existing
 // occupied footprint, and only elevate synthetic city lots (never service/player property).
 const existingTowers=lots.filter(b=>b.zone==='tower');
 existingTowers.forEach((b,i)=>{b.h=[94,112,83,101,72,88,68,106,79,91][i%10];b.arch=i%4;});
 const core=lots.filter(b=>b.zone==='block'&&Math.abs(b.x)<100&&Math.abs(b.z)<100&&b.w>=12.5&&b.d>=12)
  .sort((a,b)=>Math.hypot(a.x*.85,a.z)-Math.hypot(b.x*.85,b.z)||b.w*b.d-a.w*a.d);
 for(const b of core){if(lots.filter(k=>k.zone==='tower').length>=12)break;
  if(lots.some(k=>k.zone==='tower'&&Math.hypot(b.x-k.x,b.z-k.z)<24))continue;
  b.zone='tower';b.h=53+Math.floor(rng(Math.round(b.x*13+b.z*31))*37);b.arch=(Math.round(Math.abs(b.x+b.z))%4);}
 // Fill central empty street frontage first, with compact walkable mixed-use
 // buildings and some slimmer towers. Larger protected-service/garden clearances apply.
 const baseCount=lots.length,proposals=[];
 for(let x=-121;x<=121;x+=13)for(let z=-121;z<=121;z+=13){
  const n=rng(j++),wide=9.0+n*3.1,deep=9.3+rng(j+61)*2.8;
  const dist=roadDistance(x,z,roads);if(dist<3.8||dist>27)continue;
  proposals.push({x,z,w:wide,d:deep,n,dist,center:Math.hypot(x,z)});
 }
 proposals.sort((a,b)=>a.center*.16+a.dist-b.center*.16-b.dist);
 for(const q of proposals){if(lots.length>=Math.min(145,baseCount+48))break;
  const towers=lots.filter(b=>b.zone==='tower');
  const high=q.center<100&&towers.length<17&&q.n>.29&&!towers.some(b=>Math.hypot(q.x-b.x,q.z-b.z)<19);
  offer(q.x,q.z,q.w,q.d,high?55+Math.floor(q.n*39):12+Math.floor(q.n*6)*3,high?'tower':'block',Math.floor(q.n*5),true);
  if(high&&lots.at(-1)?.x===q.x&&lots.at(-1)?.z===q.z)lots.at(-1).arch=Math.floor(q.n*7)%4;
 }
 // Short small houses, with 1–2 storeys and extra garden clearance. Keep the
 // outer streets distinct from the denser core.
 const edgeCandidates=[];
 for(let x=-195;x<=195;x+=14)for(let z=-195;z<=195;z+=14){if(Math.max(Math.abs(x),Math.abs(z))<139)continue;
  const dist=roadDistance(x,z,roads),n=rng(j++);if(dist<3.5||dist>17.5||n>.65)continue;
  edgeCandidates.push({x,z,dist,n});}
 edgeCandidates.sort((a,b)=>a.dist-b.dist);
 for(const q of edgeCandidates){if(lots.length>=Math.min(165,baseCount+70))break;
  offer(q.x,q.z,7.2+q.n*2.7,7.6+q.n*2.2,6.6+Math.floor(q.n*3)*1.5,'edge',Math.floor(q.n*7)%5,true);}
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
