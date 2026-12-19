// Plan a cosmetic forecourt link at world build only. This shares the actual
// road renderer's offset and ribbon dimensions, including curved sidewalks.
const WALK_CENTER=1.15,WALK_HALF=.875,WIDTH=1.65;
const offset=(points,amount,closed)=>points.map(([x,z],i)=>{
 const n=points.length,a=points[i===0&&!closed?0:(i+n-1)%n],b=points[i===n-1&&!closed?n-1:(i+1)%n];
 const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)||1;
 return [x+dz/d*amount,z-dx/d*amount];
});
const dseg=(x,z,[ax,az],[bx,bz])=>{
 const dx=bx-ax,dz=bz-az,d2=dx*dx+dz*dz;
 const t=d2?Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/d2)):0;
 return Math.hypot(x-ax-t*dx,z-az-t*dz);
};
export function shopDoorOffset(lot,alongX){
 const bays=lot.zone==='tower'?4:3,width=alongX?lot.w:lot.d;
 return (lot.style%5%bays-(bays-1)/2)*(width*.84/bays);
}
export function storefrontPaving({roads,lots,fronts,houses=[],buildings=[],obstacles=[],doors=[],junctions=[]}){
 const segments=[],edges=[];
 for(const road of roads){
  const n=road.pts.length,m=n-(road.closed?0:1);
  for(let i=0;i<m;i++)segments.push({road,a:road.pts[i],b:road.pts[(i+1)%n]});
  if(!road.sidewalk||road.closed)continue;
  for(const side of [-1,1]){
   const edge=offset(offset(road.pts,side*(road.width/2+WALK_CENTER),false),side*WALK_HALF,false);
   for(let i=1;i<m-1;i++)edges.push({road,side,i,a:edge[i],b:edge[i+1]});
  }
 }
 const squares=houses.map(h=>{
  const c=Math.abs(Math.cos(h.rot||0)),s=Math.abs(Math.sin(h.rot||0));
  return {x:h.x,z:h.z,hx:(c*h.w+s*h.d)/2,hz:(s*h.w+c*h.d)/2};
 }).concat(buildings.map(b=>({x:b.x,z:b.z,hx:(b.w||12)/2,hz:(b.l||10)/2})));
 const circles=obstacles.filter(o=>!o.legacyHouse&&Number.isFinite(o.x)&&Number.isFinite(o.z))
  .map(o=>({x:o.x,z:o.z,r:Number.isFinite(o.r)?Math.max(o.r,.15):.5}))
  .concat(doors.filter(o=>Number.isFinite(o.x)&&Number.isFinite(o.z)).map(o=>({x:o.x,z:o.z,r:2.5})));
 const planned=[];
 for(const {lot,front} of fronts){
  const {alongX,side}=front,k=alongX?0:1,j=1-k;
  const half=(alongX?lot.d:lot.w)/2,c=alongX?lot.x:lot.z;
  const line=c+shopDoorOffset(lot,alongX),entry=(alongX?lot.z:lot.x)+side*(half+.5);
  const local=(u,v)=>alongX?[u,v]:[v,u];
  const hit=u=>{
   let best=null;
   for(const e of edges){
    const t=(u-e.a[k])/(e.b[k]-e.a[k]);
    if(!(t>=0&&t<=1))continue;
    const edge=e.a[j]+t*(e.b[j]-e.a[j]),gap=(edge-entry)*side;
    if(gap<.15||gap>12||best&&gap>=best.gap)continue;
    best={...e,gap};
   }
   return best;
  };
  const middle=hit(line),left=hit(line-WIDTH/2),right=hit(line+WIDTH/2);
  if(!middle||!left||!right||[left,right].some(v=>v.road!==middle.road||v.side!==middle.side||Math.abs(v.i-middle.i)>1||Math.abs(v.gap-middle.gap)>.42))continue;
  // Extend slightly under the taller sidewalk. Ends are hidden, not raised kerbs.
  const length=Math.max(middle.gap,left.gap,right.gap)+.15;
  if(length<.7)continue;
  const [x,z]=local(line,entry+side*length/2);
  const hx=alongX?WIDTH/2:length/2,hz=alongX?length/2:WIDTH/2;
  const clearBox=b=>Math.abs(x-b.x)>=hx+b.hx+.28||Math.abs(z-b.z)>=hz+b.hz+.28;
  if([...squares,...planned,...lots.filter(b=>b!==lot).map(b=>({...b,hx:b.w/2+.5,hz:b.d/2+.5}))].some(b=>!clearBox(b)))continue;
  const clearCircle=(a,b,r)=>Math.hypot(Math.max(0,Math.abs(x-a)-hx),Math.max(0,Math.abs(z-b)-hz))>=r;
  if(circles.some(o=>!clearCircle(o.x,o.z,o.r+.3))||junctions.some(([a,b])=>!clearCircle(a,b,13)))continue;
  let safe=true;
  const steps=Math.ceil(length/.4);
  for(let i=0;safe&&i<=steps;i++){
   const [px,pz]=local(line,entry+side*length*i/steps);
   safe=segments.every(({road,a,b})=>{
    const margin=road===middle.road?.12:(road.sidewalk?2.45:.35);
    return dseg(px,pz,a,b)>=road.width/2+margin+WIDTH/2+.21;
   });
  }
  if(!safe)continue;
  planned.push({x,z,hx,hz,lot,road:middle.road.name});
 }
 return planned;
}
