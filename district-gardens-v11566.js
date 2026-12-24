import {clearsRoadRectangle,protectedResidentialDrives,streetFacingFacade} from './district-layout-v11539.js?b=20261223v64';
// Low garden walls, decorative fencing and planted beds are offered only in
// fully safe private-side setbacks, never the public roadway or entrance.
export function planDistrictGardens({roads,lots,houses=[],buildings=[],obstacles=[],doors=[],paths=[]}){
 const fixed=houses.map(h=>{const c=Math.abs(Math.cos(h.rot||0)),s=Math.abs(Math.sin(h.rot||0));return{x:h.x,z:h.z,hx:(c*h.w+s*h.d)/2,hz:(s*h.w+c*h.d)/2}}).concat(buildings.map(b=>({x:b.x,z:b.z,hx:(b.w||12)/2,hz:(b.l||10)/2})),paths);
 const circles=obstacles.filter(o=>!o.legacyHouse&&Number.isFinite(o.x)&&Number.isFinite(o.z)).map(o=>({...o,r:Math.max(o.r||.5,.15)})).concat(doors.filter(o=>Number.isFinite(o.x)&&Number.isFinite(o.z)).map(o=>({...o,r:3.2})));
 const drives=protectedResidentialDrives(houses,roads),result=[];
 const overlap=(a,b,m=.0)=>Math.abs(a.x-b.x)<a.hx+b.hx+m&&Math.abs(a.z-b.z)<a.hz+b.hz+m;
 const distance=(a,o)=>Math.hypot(Math.max(0,Math.abs(a.x-o.x)-a.hx),Math.max(0,Math.abs(a.z-o.z)-a.hz));
 for(const b of lots){
  if(b.zone==='tower')continue;
  const front=streetFacingFacade({...b,zone:'block'},roads)||{alongX:true,side:1};
  const isHouse=b.zone==='edge', along=front.alongX;
  // The door/front façade is never fenced. Infill plots receive slim gardens;
  // generous setbacks receive a deeper side garden with a hedge and planting.
  let plotCount=0;
  for(const sign of (b.style%2===0?[1,-1]:[-1,1])){
   if(plotCount>0&&(!isHouse||b.style%3!==0))break;
   const depth=along?b.d:b.w,width=along?b.w:b.d;
   const length=Math.max(2.5,depth-1.6);
   for(const wing of [2.4,1.5,.95]){
    const side=sign*(width/2+.24+wing/2),back=-front.side*.4;
    const box={x:b.x+(along?side:back),z:b.z+(along?back:side),hx:(along?wing:length)/2,hz:(along?length:wing)/2};
    const other=lots.filter(l=>l!==b).map(l=>({x:l.x,z:l.z,hx:l.w/2+.09,hz:l.d/2+.09}));
    if(!clearsRoadRectangle({...box,w:box.hx*2,d:box.hz*2},roads,.35)||!clearsRoadRectangle({...box,w:box.hx*2,d:box.hz*2},drives,.35))continue;
    if([...fixed,...other,...result.map(g=>g.box)].some(f=>overlap(box,f,.5))||circles.some(o=>distance(box,o)<o.r+.45))continue;
    const body=[],fine=[],base=[],plants=[],solid=[];
    const add=(u,y,v,w,h,d,c,collider=false,detail=false)=>{const x=box.x+(along?u:v),z=box.z+(along?v:u),ww=along?w:d,dd=along?d:w;(detail?fine:body).push([x,y,z,ww,h,dd,c]);if(collider)solid.push({x,z,hx:ww/2,hz:dd/2,rot:0});};
    const plant=(u,y,v,w,h,d,c)=>plants.push([box.x+(along?u:v),y,box.z+(along?v:u),along?w:d,h,along?d:w,c]);
    const ground=(u,v,w,d,c)=>base.push([box.x+(along?u:v),.024,box.z+(along?v:u),along?w:d,.036,along?d:w,c]);
    const outer=sign*(wing/2-.16),len=length-.32,corner=-front.side*(length/2-.22);
    // Distinct masonry garden wall and steel/wood rails, with a continuous
    // collider registered only where the rail is visually solid.
    const style=b.style%3,plinth=['#8b8b7f','#af9b80','#777d7c'][style],rail=['#3c4948','#674f39','#303e44'][style];
    if(isHouse&&wing>1.8){ground(sign*wing*.20,0,wing*.60,length,'#858475');ground(-sign*wing*.30,0,wing*.40,length,'#657747');}
    else ground(0,0,wing,length,isHouse?'#858475':'#a6a195');
    add(outer,.17,0,.24,.34,len,plinth,true);
    add(outer,.93,0,.095,.075,len,rail);
    add(outer,.54,0,.065,.060,len,rail,false,true);
    const n=Math.max(2,Math.floor(len/3.5));
    for(let i=0;i<=n;i++){const v=-len/2+i*len/n;add(outer,.57,v,.19,1.14,.19,plinth);add(outer,1.15,v,.255,.085,.255,plinth,false,true);if(i<n){for(const k of [.5])add(outer,.74,v+(len/n)*k,.045,.58,.045,rail,false,true);}}
    // Short end fence at the back; front remains open for walking access.
    add(0,.24,corner,wing-.18,.48,.18,plinth,true);add(0,.68,corner,wing-.18,.07,.07,rail);
    for(let i=0;i<Math.floor(len/3.5);i++){const v=(i+.5)*3.5-len/2,inner=-sign*.10;
     const wide=Math.min(.62,wing*.45);
     add(inner,.19,v,wide,.38,.76,['#7b6959','#827e70','#716659'][style],true);
     add(inner,.39,v,wide*.83,.13,.65,'#534638',false,true);
     plant(inner,.65,v,wide*.98,.54,.67,'#486637');
     
     if(isHouse&&i===0)plant(inner,.91,v+.14,.12,.12,.12,['#caa878','#ad5d4c','#dad8a0'][style]);
    }
    result.push({lot:b,box,body,fine,base,plants,solid,front,wing});plotCount++;break;
   }
  }
 }
 return result;
}

export function planDistrictPlazas({roads,lots,houses=[],buildings=[],obstacles=[],doors=[],gardens=[]}){
 const fixed=houses.map(h=>{const c=Math.abs(Math.cos(h.rot||0)),s=Math.abs(Math.sin(h.rot||0));return{x:h.x,z:h.z,hx:(c*h.w+s*h.d)/2,hz:(s*h.w+c*h.d)/2}}).concat(buildings.map(b=>({x:b.x,z:b.z,hx:(b.w||12)/2,hz:(b.l||10)/2})),gardens.map(g=>g.box));
 const drives=protectedResidentialDrives(houses,roads),result=[];
 for(const lot of lots){
  const front=streetFacingFacade({...lot,zone:'block'},roads);if(!front)continue;
  const a=front.alongX,w=a?lot.w:lot.d,half=(a?lot.d:lot.w)/2;
  for(const length of [3.0,2.0,1.0]){
   const offset=front.side*(half+.5+length/2);
   const q={x:lot.x+(a?0:offset),z:lot.z+(a?offset:0),hx:(a?w: length)/2,hz:(a?length:w)/2};
   if(!clearsRoadRectangle({...q,w:q.hx*2,d:q.hz*2},roads,.12)||!clearsRoadRectangle({...q,w:q.hx*2,d:q.hz*2},drives,.12))continue;
   const others=lots.filter(l=>l!==lot).map(l=>({x:l.x,z:l.z,hx:l.w/2+.5,hz:l.d/2+.5}));
   if([...fixed,...others,...result].some(f=>Math.abs(q.x-f.x)<q.hx+f.hx+.2&&Math.abs(q.z-f.z)<q.hz+f.hz+.2))continue;
   if([...obstacles.filter(o=>!o.legacyHouse),...doors.map(o=>({...o,r:2.5}))].some(o=>Number.isFinite(o.x)&&Number.isFinite(o.z)&&Math.hypot(Math.max(0,Math.abs(q.x-o.x)-q.hx),Math.max(0,Math.abs(q.z-o.z)-q.hz))<(o.r||.5)+.2))continue;
   result.push({...q,lot});break;
  }
 }return result;
}
