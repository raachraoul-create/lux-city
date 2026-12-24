import {clearsRoadRectangle,protectedResidentialDrives,streetFacingFacade} from './district-layout-v11539.js?b=20261223v64';
// Cosmetic, walkable stone apron. A continuous lower layer joins existing
// entrances, gardens and paths at grade; never enters roads or driveways.
export function planDistrictStreets({roads,lots,houses=[],buildings=[],obstacles=[],doors=[],gardens=[]}){
 const fixed=houses.map(h=>{const c=Math.abs(Math.cos(h.rot||0)),s=Math.abs(Math.sin(h.rot||0));return{x:h.x,z:h.z,hx:(c*h.w+s*h.d)/2,hz:(s*h.w+c*h.d)/2}}).concat(buildings.map(b=>({x:b.x,z:b.z,hx:(b.w||12)/2,hz:(b.l||10)/2})));
 const drives=protectedResidentialDrives(houses,roads),result=[];
 const overlap=(a,b,m=.0)=>Math.abs(a.x-b.x)<a.hx+b.hx+m&&Math.abs(a.z-b.z)<a.hz+b.hz+m;
 const circles=obstacles.filter(o=>!o.legacyHouse&&Number.isFinite(o.x)&&Number.isFinite(o.z)).map(o=>({...o,r:Math.max(o.r||.5,.15)})).concat(doors.filter(o=>Number.isFinite(o.x)&&Number.isFinite(o.z)).map(o=>({...o,r:1.75})));
 const dist=(q,o)=>Math.hypot(Math.max(0,Math.abs(q.x-o.x)-q.hx),Math.max(0,Math.abs(q.z-o.z)-q.hz));
 for(const lot of lots){
  const front=streetFacingFacade({...lot,zone:'block'},roads);
  if(!front)continue;
  const urban=lot.zone!=='edge',others=lots.filter(l=>l!==lot).map(l=>({x:l.x,z:l.z,hx:l.w/2+.1,hz:l.d/2+.1}));
  for(const [along,sign,kind] of [[front.alongX,front.side,'front'],...(urban?[[!front.alongX,-1,'side'],[!front.alongX,1,'side']]:[])]){
   const half=(along?lot.d:lot.w)/2,width=along?lot.w:lot.d;
   for(const depth of (kind==='front'?(urban?[9,7,5,3,1.5]:[4,2.5,1.4]):[4,2.5,1.4])){
    const d=half+.12+depth/2;
    const q={x:lot.x+(along?0:sign*d),z:lot.z+(along?sign*d:0),hx:(along?width:depth)/2,hz:(along?depth:width)/2,lot,kind};
    if(!clearsRoadRectangle({...q,w:q.hx*2,d:q.hz*2},roads,.015)||!clearsRoadRectangle({...q,w:q.hx*2,d:q.hz*2},drives,.10))continue;
    if([...fixed,...others,...result].some(f=>overlap(q,f,.06))||circles.some(o=>dist(q,o)<o.r+.1))continue;
    result.push(q);break;
   }
  }
 }
 // Connect the spaces between adjacent city buildings into pedestrian
 // courtyards. Use a world-aligned 3m grid, but merge safe adjoining tiles by
 // row, keeping the original instance batches and leaving green house plots.
 const step=3,seen=new Set(),tiles=[],allLots=lots.map(l=>({x:l.x,z:l.z,hx:l.w/2+.1,hz:l.d/2+.1}));
 const blocked=[...fixed,...allLots,...gardens.map(g=>g.box),...result];
 for(const lot of lots.filter(l=>l.zone!=='edge')){
  const ext=7.5,hx=lot.w/2+ext,hz=lot.d/2+ext;
  for(let ix=Math.ceil((lot.x-hx)/step);ix<=Math.floor((lot.x+hx)/step);ix++)for(let iz=Math.ceil((lot.z-hz)/step);iz<=Math.floor((lot.z+hz)/step);iz++){
   const k=ix+':'+iz;if(seen.has(k))continue;seen.add(k);
   const q={x:ix*step,z:iz*step,hx:step/2,hz:step/2,lot,kind:'court',ix,iz};
   if(!clearsRoadRectangle({...q,w:step,d:step},roads,.015)||!clearsRoadRectangle({...q,w:step,d:step},drives,.10))continue;
   if(blocked.some(f=>overlap(q,f,.015))||circles.some(o=>dist(q,o)<o.r+.1))continue;
   // Do not turn the entire surrounding countryside into pavement.
   if(dist(q,{x:lot.x,z:lot.z})>Math.max(lot.w,lot.d)/2+4)continue;
   tiles.push(q);
  }
 }
 tiles.sort((a,b)=>a.iz-b.iz||a.ix-b.ix);
 const merged=[];
 for(const q of tiles){
  const prior=merged.at(-1);
  if(prior&&prior.iz===q.iz&&prior.lastIx+1===q.ix&&prior.lot===q.lot){
    prior.lastIx=q.ix;prior.hx+=step/2;prior.x+=step/2;
  }else merged.push({...q,lastIx:q.ix});
 }
 return result.concat(merged);
}
