(()=>{let q=setInterval(()=>{if(!window.LuxWorld)return;clearInterval(q);const W=LuxWorld;function radiusOf(o){if(!o)return .6;if(o.userData?.bus470)return 1.4;if(o.userData?.halfW)return Math.max(.75,Math.min(1.35,o.userData.halfW));return .75}function boxHit(x,z,r,b){let c=Math.cos(b.rot||0),s=Math.sin(b.rot||0),dx=x-b.x,dz=z-b.z,lx=dx*c-dz*s,lz=dx*s+dz*c,qx=Math.max(Math.abs(lx)-b.hx,0),qz=Math.max(Math.abs(lz)-b.hz,0);return Math.hypot(qx,qz)<r}const empty=[],cellSize=24,cells=new Map();let indexedObstacles,indexedHouses,indexedBuildings,counts='',builtAt=-Infinity,cachedBoxes=[],queryId=0;
function insert(entry,minX,maxX,minZ,maxZ){
 for(let ix=Math.floor(minX/cellSize);ix<=Math.floor(maxX/cellSize);ix++)for(let iz=Math.floor(minZ/cellSize);iz<=Math.floor(maxZ/cellSize);iz++){
  const key=ix+','+iz;let bucket=cells.get(key);if(!bucket){bucket=[];cells.set(key,bucket)}bucket.push(entry)
 }
}
function ensureIndex(){
 const obs=W.obstacles||empty,houses=W.houseSites||empty,buildings=window.LuxCityServices?.buildings||empty,district=W.districtFootprints||empty,decor=W.districtDecorBoxes||empty,furniture=W.streetFurnitureBoxes||empty,landscape=W.streetscapeBoxes||empty,ring=W.ringBuildingFootprints||empty,courts=W.ringCourtBoxes||empty,premium=W.premiumHouseFootprints||empty,local=W.localStreetBoxes||empty,infill=W.localInfillBoxes||empty,fuel=W.fuelStructureBoxes||empty,size=obs.length+','+houses.length+','+buildings.length+','+district.length+','+decor.length+','+furniture.length+','+landscape.length+','+ring.length+','+courts.length+','+premium.length+','+local.length+','+infill.length+','+fuel.length,now=performance.now();
 if(indexedObstacles===obs&&indexedHouses===houses&&indexedBuildings===buildings&&counts===size&&now-builtAt<1000)return;
 cells.clear();cachedBoxes=[];indexedObstacles=obs;indexedHouses=houses;indexedBuildings=buildings;counts=size;builtAt=now;
 for(const o of obs){if(o.legacyHouse||(o.ringBlockBox&&ring.some(b=>b.x===o.x&&b.z===o.z))||(o.premiumHouseBox&&premium.some(b=>b.x===o.x&&b.z===o.z)))continue;const radius=o.r||.5;insert({circle:o,seen:0},o.x-radius,o.x+radius,o.z-radius,o.z+radius)}
 for(const h of houses)cachedBoxes.push({x:h.x,z:h.z,hx:h.w/2+.15,hz:h.d/2+.15,rot:h.rot||0,house:true});
 for(const d of buildings)cachedBoxes.push({x:d.x,z:d.z,hx:(d.w||12)/2+.12,hz:(d.l||10)/2+.12,rot:0});
 for(const b of district)cachedBoxes.push(b);
 for(const b of decor)cachedBoxes.push(b);
 for(const b of furniture)cachedBoxes.push(b);
 for(const b of landscape)cachedBoxes.push(b);
 for(const b of ring)cachedBoxes.push(b);
 for(const b of courts)cachedBoxes.push(b);
 for(const b of premium)cachedBoxes.push(b);
 for(const b of local)cachedBoxes.push(b);
 for(const b of infill)cachedBoxes.push(b);
 for(const b of fuel)cachedBoxes.push(b);
 for(const b of cachedBoxes){const c=Math.abs(Math.cos(b.rot)),s=Math.abs(Math.sin(b.rot)),hx=c*b.hx+s*b.hz,hz=s*b.hx+c*b.hz;insert({box:b,seen:0},b.x-hx,b.x+hx,b.z-hz,b.z+hz)}
}
function boxes(){ensureIndex();return cachedBoxes}
function blockedStatic(x,z,r=.45,houseOnly=false){
 if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(r)||r<0)return false;
 ensureIndex();const id=++queryId;
 for(let ix=Math.floor((x-r)/cellSize);ix<=Math.floor((x+r)/cellSize);ix++)for(let iz=Math.floor((z-r)/cellSize);iz<=Math.floor((z+r)/cellSize);iz++){
  const bucket=cells.get(ix+','+iz);if(!bucket)continue;
  for(const entry of bucket){if(entry.seen===id)continue;entry.seen=id;
   if(entry.circle){if(houseOnly)continue;const o=entry.circle,dx=x-o.x,dz=z-o.z,limit=(o.r||.5)+r;if(dx*dx+dz*dz<limit*limit)return true}
   else if((!houseOnly||entry.box.house)&&boxHit(x,z,r,entry.box))return true;
  }
 }
 return false
}
function invalidate(){builtAt=-Infinity}
function blocked(x,z,r=.45,opt={}){if(blockedStatic(x,z,r))return true;if(opt.dynamic===false)return false;if(opt.cars!==false)for(let c of W.cars||[]){if(c===opt.ignore||c.visible===false)continue;const u=c.userData||{},hx=(u.halfW||1.05)*Math.abs(c.scale?.x||1)+r,hz=(u.halfL||(u.bus470?3.8:u.delivery510||u.garbage510?2.9:2.25))*Math.abs(c.scale?.z||1)+r,dx=x-c.position.x,dz=z-c.position.z,cs=Math.cos(c.rotation?.y||0),sn=Math.sin(c.rotation?.y||0);if(Math.abs(dx*cs-dz*sn)<hx&&Math.abs(dx*sn+dz*cs)<hz)return true}if(opt.npcs!==false)for(let p of W.npcs||[]){if(p===opt.ignore||p.visible===false)continue;if(Math.hypot(x-p.position.x,z-p.position.z)<r+.42)return true}return false}function swept(x0,z0,x1,z1,r,opt={}){let d=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(d/.28)),last={x:x0,z:z0,hit:false};for(let i=1;i<=n;i++){let t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;if(opt.extraBlocked?.(x,z)||blocked(x,z,r,opt))return{x:last.x,z:last.z,hit:true};last={x,z,hit:false}}return last}const blockedHouse=(x,z,r=.45)=>blockedStatic(x,z,r,true);// Spatially bound ring/courtyard queries to actual nearby cells. Distant
// courtyard details do not add work to every city-centre driving step.
function localRingBoxes(x,z,r,visit,includePremium=false,onlyPremium=false,onlyLocal=false){
 ensureIndex();const id=++queryId;
 for(let ix=Math.floor((x-r)/cellSize);ix<=Math.floor((x+r)/cellSize);ix++)for(let iz=Math.floor((z-r)/cellSize);iz<=Math.floor((z+r)/cellSize);iz++){
  for(const entry of cells.get(ix+','+iz)||empty){
   const b=entry.box;if(!b||(onlyLocal?!b.localNeighborhoodDetail:onlyPremium?!b.premiumHouse:!b.ringBlock&&!b.ringCourt&&!(includePremium&&(b.premiumHouse||b.localNeighborhoodDetail)))||entry.seen===id)continue;
   entry.seen=id;if(visit(b))return true;
  }
 }
 return false
}
const blockedRing=(x,z,r=.45)=>localRingBoxes(x,z,r,b=>boxHit(x,z,r,b));
const blockedPremium=(x,z,r=.45)=>localRingBoxes(x,z,r,b=>boxHit(x,z,r,b),true,true);
const blockedLocalStreet=(x,z,r=.45)=>localRingBoxes(x,z,r,b=>boxHit(x,z,r,b),true,false,true);// Four-axis separating-axis test for the *actual* ring wall and vehicle
// rectangles (X width/Z length). No approximation by a bumper-centre circle.
function vehicleDepth(x,z,rot,hx,hz,includePremium=false){
 if(![x,z,rot,hx,hz].every(Number.isFinite)||hx<=0||hz<=0)return 0;
 const c=Math.cos(rot),s=Math.sin(rot),axes=[[c,-s],[s,c]],reach=Math.hypot(hx,hz);let depth=0;
 localRingBoxes(x,z,reach,b=>{
  const dx=x-b.x,dz=z-b.z;if(Math.hypot(dx,dz)>reach+Math.hypot(b.hx,b.hz))return false;
  const bc=Math.cos(b.rot),bs=Math.sin(b.rot),other=[[bc,-bs],[bs,bc]];let min=Infinity;
  for(const [u,v] of [...axes,...other]){
   const a=hx*Math.abs(u*c-v*s)+hz*Math.abs(u*s+v*c),q=b.hx*Math.abs(u*bc-v*bs)+b.hz*Math.abs(u*bs+v*bc);
   min=Math.min(min,a+q-Math.abs(dx*u+dz*v));if(min<=0)break;
  }
  if(min>0)depth=Math.max(depth,min);return false;
 },includePremium);
 return depth;
}
const ringVehicleDepth=(x,z,rot,hx,hz)=>vehicleDepth(x,z,rot,hx,hz,false),solidVehicleDepth=(x,z,rot,hx,hz)=>vehicleDepth(x,z,rot,hx,hz,true);
let api={invalidate,blocked,blockedStatic,blockedHouse,blockedRing,blockedPremium,blockedLocalStreet,ringVehicleDepth,solidVehicleDepth,swept,boxes,radiusOf};window.LuxCollision471=window.LuxCollision500=api;window.LuxCollision=api},120)})();