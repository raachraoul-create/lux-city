import {clearsRoadRectangle,protectedResidentialDrives,roadDistance,streetFacingFacade} from './district-layout-v11539.js?b=20261223v64';
import {planDistrictStreets} from './district-streets-v11567.js';
// Extend the existing courtyards to connected civic blocks. All the hardscape
// is walkable at grade, planned around *actual* roads, gardens and property.
// Use the same 3 m world grid as the existing courtyard and bridge only verified free narrow seams.
export function planDistrictBlocks(input){
 const {roads,lots,houses=[],buildings=[],obstacles=[],doors=[],gardens=[]}=input;
 const legacy=planDistrictStreets(input);
 const drives=protectedResidentialDrives(houses,roads);
 const urban=lots.filter(b=>b.zone!=='edge');
 const fixed=houses.map(h=>{const c=Math.abs(Math.cos(h.rot||0)),s=Math.abs(Math.sin(h.rot||0));return{x:h.x,z:h.z,hx:(c*h.w+s*h.d)/2,hz:(s*h.w+c*h.d)/2}}).concat(buildings.map(b=>({x:b.x,z:b.z,hx:(b.w||12)/2,hz:(b.l||10)/2})),lots.map(b=>({x:b.x,z:b.z,hx:b.w/2+.08,hz:b.d/2+.08})),gardens.map(g=>g.box));
 const circles=obstacles.filter(o=>!o.legacyHouse&&Number.isFinite(o.x)&&Number.isFinite(o.z)).map(o=>({...o,r:Math.max(o.r||.5,.15)})).concat(doors.filter(o=>Number.isFinite(o.x)&&Number.isFinite(o.z)).map(o=>({...o,r:1.75})));
 const step=3,half=step*.5,seen=new Set(),tiles=[];
 const overlap=(a,b)=>Math.abs(a.x-b.x)<a.hx+b.hx+.005&&Math.abs(a.z-b.z)<a.hz+b.hz+.005;
 const distance=(x,z,b)=>Math.hypot(Math.max(0,Math.abs(x-b.x)-b.hx),Math.max(0,Math.abs(z-b.z)-b.hz));
 const segmentFilter=rs=>rs.flatMap(r=>r.pts.slice(0,r.pts.length-(r.closed?0:1)).map((a,i)=>{const b=r.pts[(i+1)%r.pts.length],rad=r.width/2+(r.sidewalk?3.15:1.55)+.12;return { ...r,pts:[a,b],closed:false,x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,hx:Math.abs(a[0]-b[0])/2+rad,hz:Math.abs(a[1]-b[1])/2+rad};}));
 const roadSegments=segmentFilter(roads),driveSegments=segmentFilter(drives);
 const safe=(q,rs,margin)=>clearsRoadRectangle({...q,w:q.hx*2,d:q.hz*2},rs.filter(r=>overlap(q,r)),margin);
 for(const lot of urban){
  const reach=16, hx=lot.w/2+reach,hz=lot.d/2+reach;
  for(let iz=Math.ceil((lot.z-hz)/step);iz<=Math.floor((lot.z+hz)/step);iz++)for(let ix=Math.ceil((lot.x-hx)/step);ix<=Math.floor((lot.x+hx)/step);ix++){
   const k=ix+':'+iz;if(seen.has(k))continue;
   const q={x:ix*step,z:iz*step,hx:half,hz:half,lot,kind:'blockwalk',ix,iz};
   const near=distance(q.x,q.z,{x:lot.x,z:lot.z,hx:lot.w/2,hz:lot.d/2});
   if(near>reach)continue;
   // Long gaps and outer parks remain planted: pave only the walkable portion
   // of the civic zone between existing buildings or between street and facade.
   if(near>7&&roadDistance(q.x,q.z,roads)>9&&!urban.some(b=>b!==lot&&distance(q.x,q.z,{x:b.x,z:b.z,hx:b.w/2,hz:b.d/2})<8))continue;
   seen.add(k);
   if(fixed.some(f=>overlap(q,f))||legacy.some(f=>Math.abs(q.x-f.x)<q.hx+f.hx-1e-8&&Math.abs(q.z-f.z)<q.hz+f.hz-1e-8)||circles.some(o=>distance(o.x,o.z,q)<o.r+.1))continue;
   if(!safe(q,roadSegments,.015)||!safe(q,driveSegments,.10))continue;
   tiles.push(q);
  }
 }
 // Merge same-chunk adjacent cells horizontally, then vertically. No overlap,
 // clipping or change in clearance: each rectangle is exactly the union of cells.
 const chunk=q=>Math.floor((q.x+87)/175)+':'+Math.floor((q.z+87)/175);
 tiles.sort((a,b)=>a.iz-b.iz||a.ix-b.ix);
 const rows=[];
 for(const q of tiles){const p=rows.at(-1),key=chunk(q);if(p&&p.iz===q.iz&&p.lastIx+1===q.ix&&p.key===key){p.lastIx=q.ix;p.x+=half;p.hx+=half;}else rows.push({...q,lastIx:q.ix,key});}
 const result=[],previous=new Map();
 for(const q of rows){const key=q.ix+':'+q.lastIx+':'+q.key,p=previous.get(key);if(p&&p.lastIz+1===q.iz){p.lastIz=q.iz;p.z+=half;p.hz+=half;}else{const r={...q,lastIz:q.iz};previous.set(key,r);result.push(r);}}
 const all=legacy.concat(result),gaps=[],fill=[];
 // The older 3m court and the formerly independent 2m expansion left
 // checkerboard-shaped grass slots even between two safe paved rectangles.
 // Close only narrow, aligned seams whose *entire* footprint re-passes the
 // original road/drive, garden, obstacle and building clearance tests.
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
  const a=all[i],b=all[j];if(a.lot.zone==='edge'||b.lot.zone==='edge')continue;
  for(const [u,v,hu,hv] of [['x','z','hx','hz'],['z','x','hz','hx']]){
   const l=a[u]<b[u]?a:b,r=l===a?b:a,lo=l[u]+l[hu],hi=r[u]-r[hu],gap=hi-lo;
   if(gap<.012||gap>2.45)continue;
   const low=Math.max(a[v]-a[hv],b[v]-b[hv]),high=Math.min(a[v]+a[hv],b[v]+b[hv]);
   if(high-low<.72)continue;
   gaps.push({[u]:(lo+hi)/2,[v]:(low+high)/2,[hu]:gap/2,[hv]:(high-low)/2,lot:a.lot,kind:'blockwalk',gap});
  }
 }
 const intersects=(a,b)=>Math.abs(a.x-b.x)<a.hx+b.hx-1e-8&&Math.abs(a.z-b.z)<a.hz+b.hz-1e-8;
 gaps.sort((a,b)=>a.gap-b.gap||b.hx*b.hz-a.hx*a.hz||a.x-b.x||a.z-b.z);
 for(const q of gaps){
  if(fill.length>=200)break;
  if(fixed.some(f=>overlap(q,f))||[...all,...fill].some(f=>intersects(q,f))||circles.some(o=>distance(o.x,o.z,q)<o.r+.1))continue;
  if(!safe(q,roadSegments,.015)||!safe(q,driveSegments,.10))continue;
  fill.push(q);
 }
 return all.concat(fill);
}

// Real 45cm-deep retail entrances fit wholly inside the original building
// envelope. A continuous inset ground wall supports a visible structural
// portal, lintel and side returns. Original collision boundary stays conservative.
export function groundRecess(lot,front,plinth,trim){
 if(!front)return {depth:0,body:[[lot.x,plinth/2,lot.z,lot.w,plinth,lot.d,trim]]};
 const a=front.alongX,d=front.side,depth=(lot.zone==='tower'?.65:.48),width=a?lot.w:lot.d,dep=a?lot.d:lot.w;
 const box=(u,y,v,w,h,l,c)=>[lot.x+(a?u:v),y,lot.z+(a?v:u),a?w:l,h,a?l:w,c];
 const face=d*(dep/2-depth/2),body=[];
 body.push(box(0,plinth/2,-d*depth/2,width,plinth,dep-depth,trim));
 // Side piers and lintel stay within collision rectangle; no pavement growth.
 for(const s of [-1,1])body.push(box(s*(width/2-.36),plinth/2,face,.72,plinth,depth,trim));
 body.push(box(0,plinth-.22,face,width-.02,.44,depth,trim));
 return {depth,body};
}
// Terrace parapets, planters and a recessed service penthouse above the
// street podium. Roof equipment is inside the existing building footprint.
export function podiumTerrace(lot,y,sections,trim,roof){
 const {x,z,w,d}=lot,body=[],p=.16;
 for(const s of [-1,1]){
  body.push([x,y+.32,z+s*(d/2-p/2),w,.64,p,trim]);
  body.push([x+s*(w/2-p/2),y+.32,z,p,.64,d-2*p,trim]);
 }
 // Corner volume does not overlap tower glass or extend over street.
 const q=sections[0],x0=x-w/2,z0=z-d/2;
 const gap=q.z-q.d/2-z0;
 if(gap>1.3){body.push([x0+w*.30,y+.24,z0+gap*.5,w*.43,.48,Math.min(.62,gap*.45),roof]);}
 return body;
}

// Connect retail entries to the *outer edge of the rendered sidewalk*. The
// previous 3.15m clearance guard intentionally leaves a verge; this narrow
// walkway safely crosses that verge without occupying carriageway or changing
// collisions. Road ribbon has a 1.15m offset and .875m half width.
export function planDistrictWalkLinks({roads,lots,houses=[],buildings=[],obstacles=[],doors=[],gardens=[],junctions=[]}){
 const drives=protectedResidentialDrives(houses,roads),physical=roads.map(r=>({...r,sidewalk:false}));
 const offset=(pts,off)=>pts.map(([x,z],i)=>{
  const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;
  return [x+dz/l*off,z-dx/l*off];
 });
 const edges=[];
 for(const r of roads){
  if(!r.sidewalk||r.closed)continue;
  for(const s of [-1,1]){
   const edge=offset(offset(r.pts,s*(r.width/2+1.15)),s*.875);
   for(let i=1;i<edge.length-2;i++)edges.push({a:edge[i],b:edge[i+1],road:r,side:s,i});
  }
 }
 const fixed=houses.map(h=>{const c=Math.abs(Math.cos(h.rot||0)),s=Math.abs(Math.sin(h.rot||0));return{x:h.x,z:h.z,hx:(c*h.w+s*h.d)/2,hz:(s*h.w+c*h.d)/2}}).concat(buildings.map(b=>({x:b.x,z:b.z,hx:(b.w||12)/2,hz:(b.l||10)/2})),lots.map(b=>({x:b.x,z:b.z,hx:b.w/2+.06,hz:b.d/2+.06})),gardens.map(g=>g.box));
 const circles=obstacles.filter(o=>!o.legacyHouse&&Number.isFinite(o.x)&&Number.isFinite(o.z)).map(o=>({...o,r:Math.max(o.r||.5,.15)})).concat(doors.filter(o=>Number.isFinite(o.x)&&Number.isFinite(o.z)).map(o=>({...o,r:1.75})),junctions.map(([x,z])=>({x,z,r:13})));
 const overlap=(a,b)=>Math.abs(a.x-b.x)<a.hx+b.hx+.03&&Math.abs(a.z-b.z)<a.hz+b.hz+.03;
 const result=[];
 for(const lot of lots.filter(b=>b.zone!=='edge')){
  const front=streetFacingFacade(lot,roads);
  if(!front)continue;
  const a=front.alongX,d=front.side,axis=a?0:1,depth=1-axis,width=a?lot.w:lot.d,half=(a?lot.d:lot.w)/2,u=a?lot.x:lot.z,v=(a?lot.z:lot.x)+d*(half+.13);
  const lookup=at=>{
   let best=null;
   for(const e of edges){
    const t=(at-e.a[axis])/(e.b[axis]-e.a[axis]);if(!(t>=0&&t<=1))continue;
    const edge=e.a[depth]+t*(e.b[depth]-e.a[depth]),gap=(edge-v)*d;
    if(gap>.3&&gap<15&&(!best||gap<best.gap))best={...e,gap};
   }return best;
  };
  // Wide civic links whenever enough clear frontage is on a relatively straight
  // road. Smaller accessible-width links keep the curved/obstacle edge safe.
  for(const span of [Math.min(width*.80,9),Math.min(width*.62,6),4,2.8,1.7]){
   if(span>width*.90)continue;
   const mid=lookup(u),left=lookup(u-span/2),right=lookup(u+span/2);
   if(!mid||!left||!right||[left,right].some(e=>e.road!==mid.road||e.side!==mid.side||Math.abs(e.gap-mid.gap)>.55))continue;
   const length=Math.max(mid.gap,left.gap,right.gap)+.08;
   const q={x:a?u:v+d*length/2,z:a?v+d*length/2:u,hx:(a?span:length)/2,hz:(a?length:span)/2,lot};
   // A conservative 1.55m margin beyond carriageway, at least .4m of actual
   // sidewalk remains above the extension. No road or crossing geometry moves.
   if(!clearsRoadRectangle({...q,w:q.hx*2,d:q.hz*2},physical,.015)||!clearsRoadRectangle({...q,w:q.hx*2,d:q.hz*2},drives,.10))continue;
   if([...fixed,...result].some(f=>overlap(q,f))||circles.some(o=>Math.hypot(Math.max(0,Math.abs(o.x-q.x)-q.hx),Math.max(0,Math.abs(o.z-q.z)-q.hz))<o.r+.1))continue;
   result.push(q);break;
  }
 }
 return result;
}
