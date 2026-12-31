// Original architectural elevation detail: balconies, French windows and real
// dormer volumes. Pure deterministic metres; nothing changes the street plan.
// Upper projecting elements begin above a 2.5m pedestrian head clearance.
const record=(along,side,x,z,depth,offset,y,width,height,near,thickness,color,finish=0)=>{
 const n=side*(depth/2+near);
 return along?[x+offset,y,z+n,width,height,thickness,color,finish]:[x+n,y,z+offset,thickness,height,width,color,finish];
};
const palette=['#d0c3ac','#c3c6b8','#ccbba0','#aa846f','#d3cfc5'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function balconyRows({style,y,floors,floor,mobile,variant}) {
 if(style!=='block'||y<2.5||floor<2.45||floors<2)return [];
 // Some facades remain plain, so the city does not read as one repeated asset.
 if(variant%5===4)return [0];
 return mobile||floors<4?[0]:[0,2];
}
export function balconyWindows(count){
 const a=Math.max(0,Math.floor(count/2)-1),b=Math.min(count-1,a+1);
 return [a,b];
}
export function makeBalcony({alongX,side,x,z,width,depth,baseY,floor,count,variant,mobile,stone,trim}){
 const body=[],plant=[],step=width/count,[a,b]=balconyWindows(count),center=(-width/2+(a+.5)*step-width/2+(b+.5)*step)/2;
 const span=Math.min(width-.8,step*(a===b?.92:1.75)),juliet=variant%5===4,modern=variant%2===1,extension=juliet?.15:.69;
 const floorY=baseY+.08;
 if(floorY-.095<2.5)return {body,plant};
 const add=(o,yy,w,h,n,t,c,mode=0)=>body.push(record(alongX,side,x,z,depth,o,yy,w,h,n,t,c,mode));
 const rail=modern?'#3f5057':'#4c4a44',slab=stone||palette[variant%5];
 // Slab has mass, a shadow lip and subtle cast brackets above pedestrian height.
 add(center,floorY,span,.17,extension*.50,extension,slab,1);
 add(center,floorY+.105,span-.04,.035,extension*.52,extension*.96,trim||'#8a8173');
 add(center,floorY-.035,span,.055,extension+.005,.028,rail);
 if(!juliet&&!mobile&&floorY-.175>=2.5){for(const k of [-.32,.32])add(center+k*span,floorY-.09,.21,.17,.26,.37,trim||slab)}
 const railY=floorY+.63,edge=extension+.02;
 add(center,railY+.47,span,.065,edge,.055,rail);
 if(modern){
  // Frosted steel-blue panels. Solid mesh deliberately avoids transparent
  // sorting and another material batch on mobile; separate framed panels.
  const gap=.055;
  for(const k of [-1,1])add(center+k*span*.25,railY-.03,span*.5-gap,.88,edge,.035,'#768b8b');
 }else{
  add(center,railY-.42,span,.045,edge,.045,rail);
  const bars=mobile?5:9;
  for(let i=0;i<bars;i++)add(center+(i/(bars-1)-.5)*(span-.1),railY,.036,.90,edge,.036,rail);
 }
 for(const s of [-1,1]){
  add(center+s*(span/2-.035),railY,.055,.92,edge,.055,rail);
  if(!juliet)add(center+s*(span/2-.035),railY+.46,.055,.055,extension*.50,extension,rail);
 }
 if(!mobile&&!juliet){
  const k=variant%2===0?-1:1,offset=center+k*span*.36,near=extension*.53;
  add(offset,floorY+.27,.44,.28,near,.34,'#776652');
  plant.push(record(alongX,side,x,z,depth,offset,floorY+.55,.42,.48,near,.37,'#667c4d'));
 }
 return {body,plant};
}
export function makeDormers({x,z,w,d,wallTop,rise,front,variant,mobile,stone,roof,glass}){
 const body=[],roofs=[],faces=[];
 if(!Number.isFinite(rise)||rise<1.8||w<8||d<8)return {body,roofs,faces};
 // The existing hip-roof ridge runs along X. Place dormers on its long
 // slopes; choose the street side when it faces that elevation.
 const side=front?.alongX?front.side:(variant%2?-1:1);
 const locations=mobile||variant%3===1?[0]:[-.20,.20],dw=clamp(w*.15,1.30,1.85),dd=clamp(d*.13,1.35,1.85);
 for(const u of locations){
  const dx=x+w*u,dh=Math.min(clamp(rise*.49,.85,1.35),rise*.62-.45);
  // Main roof starts at wallTop+.11 and its long face slopes to the ridge.
  // Place the *entire* front sill and window visibly above that actual plane.
  // The rear is intentionally seated into the roof (a dormer), not floating.
  const limit=wallTop+rise-dh-.45-.025,outerLimit=d/2-dd/2-.14;
  let offset=Math.min(d*.28,outerLimit),base=NaN;
  const roofYAt=(distance)=>wallTop+.11+(rise-.11)*Math.max(0,1-distance/((d+.14)/2));
  for(let i=0;i<24;i++){
   const sillZ=offset+dd/2+.011-.045,required=roofYAt(sillZ)+.065+.0375-dh*.16;
   base=Math.max(wallTop+rise*.30,required);
   if(base<=limit+1e-8)break;
   offset=Math.min(outerLimit,offset+Math.max(.06,d*.008));
  }
  if(base>limit+1e-8)continue;
  const dz=z+side*offset,top=base+dh;
  body.push([dx,base+dh/2,dz,dw,dh,dd,stone,1]);
  // One smooth, dark cap with actual sloped hip geometry; window is on its
  // front, not on the original roof plane or inside another dormer.
  roofs.push([dx,top,dz,dw+.20,.45,dd+.20,roof]);
  const faceZ=dz+side*(dd/2+.011);
  faces.push([dx,base+dh*.53,faceZ,dw*.65,dh*.69,.037,glass]);
  body.push([dx,base+dh*.16,faceZ,dw*.76,.075,.09,stone]);
 }
 return {body,roofs,faces};
}
