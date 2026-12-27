// Cosmetic parts for a fictional civil driving game only. No added collider,
// no damage to characters, no permanent physics body or network state.
// Independent, bounded per-player-car effects. Geometry is original.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const DEBRIS_LIMIT=14,DEBRIS_SECONDS=30,MIN_PART_IMPACT=6.3;
const DYNAMIC=new WeakMap();
const MASK=/^(Paint_|Gap|Arch|Under|Trim|Chrome|Plastic|Grille|Mesh_|Lens|LED|Lamp_|Projector|Reflector|Plate|Seal|Carbon)/;
const LAMP=/^(Lens|LED|Lamp_|Projector|Reflector)/;
const FASCIA=/^(Paint_|Gap|Arch|Under|Trim|Chrome|Plastic|Grille|Mesh_|Plate|Seal|Carbon)/;
export function damageStage(strength){return strength>=.57?2:strength>=.18?1:0}
// All positions are in the canonical car frame (front +Z). Use centers of
// original triangles before deformation; preserve the index cardinality by
// degenerating only selected triangles and restore the exact original indices.
export function triangleLost(material,paint,x,y,z,b,d,hero=true){
 const l=Math.max(.2,b.halfLength),w=Math.max(.2,b.halfWidth),h=Math.max(.2,b.height),end=z>=0?1:-1;
 const n=Math.abs(z)/l,xx=x/w,yy=y/h,strength=end>0?d.front:d.rear,stage=damageStage(strength);
 if(!stage||n<.72||yy<.08||yy>.76||hero&&!MASK.test(material))return false;
 const lamp=hero?LAMP.test(material):/lamp|light|head|tail|reflect/i.test(material);
 const fascia=paint||hero&&FASCIA.test(material)||!hero&&/bumper|trim|grille|plate|body|intake/i.test(material);
 // Broken right corner lens and trim: at parking-scrape strength, retain it.
 if(lamp&&n>.80&&xx>.23&&yy<.72)return true;
 if(stage!==2||!fascia)return false;
 // A sharply irregular missing corner, not a whole body shell. Front section
 // extends across the center; the opposite side and roof remain untouched.
 const edge=-.18+.16*Math.sin(n*17+yy*13)+.10*Math.sin(xx*11);
 const top=.54+.08*Math.sin(xx*6)+.035*Math.cos(n*16);
 return n>.83&&xx>edge&&yy<top&&(yy<.41||n>.91);
}
function triangleGeometry(T,points,faces){
 const pos=[];for(const f of faces)for(const i of f)pos.push(...points[i]);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function panel(T){
 // A recognizable curved bumper skin with folded corner, ragged rear edge,
 // black lower lip and worn underside. Original double-sided solid shell.
 const xs=[-.48,-.38,-.24,-.08,.09,.24,.39,.49];
 const edge=[-.13,-.24,-.27,-.29,-.29,-.25,-.20,-.11];
 const tail=[.045,.16,.09,.17,.10,.20,.08,.04];
 const ridge=[.03,.055,.095,.105,.10,.16,.08,.04];
 const top=[];for(let i=0;i<xs.length;i++){
  const x=xs[i],z=edge[i],r=tail[i],y=ridge[i];
  top.push([x,.025,z],[x,y,z+.065],[x,y+.035,r-.045],[x,.024,r]);
 }
 const lower=top.map(([x,y,z])=>[x,y-.025,z]),verts=[...top,...lower],faces=[],tints=[];
 const add=(a,b,c,t)=>{faces.push([a,b,c]);tints.push(t)};
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<3;j++){
  const a=i*4+j,b=a+4,c=a+1,d=b+1,t=j===0?.37:j===1?(i===4?.72:1):.56;
  add(a,c,b,t);add(c,d,b,t);add(a+32,b+32,c+32,.18);add(c+32,b+32,d+32,.18);
 }
 const ring=[0,1,2,3,7,11,15,19,23,27,31,30,29,28,24,20,16,12,8,4];
 for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];add(a,b,a+32,.30);add(b,b+32,a+32,.30)}
 const g=triangleGeometry(T,verts,faces),colors=[];
 for(const c of tints)for(let j=0;j<3;j++)colors.push(c,c,c);
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));return g;
}
function grille(T){
 // Jagged ribbed grille carrier has a recessed dark centre and silvery edges.
 const verts=[],colors=[];
 const grid=(x,y,z,w,h,d,c)=>{const g=new T.BoxGeometry(w,h,d);const a=g.index.array,p=g.attributes.position;for(let i=0;i<a.length;i++){const j=a[i];verts.push(p.getX(j)+x,p.getY(j)+y,p.getZ(j)+z);colors.push(c,c,c)}g.dispose()};
 grid(0,.01,0,.60,.04,.21,.23);grid(0,.047,-.105,.65,.04,.035,.68);grid(.055,.041,.105,.52,.035,.03,.45);
 for(let i=0;i<6;i++)grid(-.22+i*.087,.045,0,.022,.035,.19,.53);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function lens(T){
 const pts=[[-.19,.018,-.073],[-.04,.073,-.10],[.15,.048,-.07],[.20,.006,.04],[-.04,.036,.10],[-.18,.012,.06],[-.04,-.015,0],[.015,.026,0]];
 const f=[[0,1,7],[1,2,7],[2,3,7],[3,4,7],[4,5,7],[5,0,7],[0,6,1],[1,6,2],[2,6,3],[3,6,4],[4,6,5],[5,6,0]];
 return triangleGeometry(T,pts,f);
}
function fragment(T){
 return triangleGeometry(T,[[-.085,.020,-.065],[.09,.032,-.045],[.07,-.005,.045],[-.035,.035,.08],[0,-.017,0]],[[0,1,3],[1,2,3],[0,4,1],[1,4,2],[2,4,3],[3,4,0]]);
}
function metricGeometry(g){if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;return {x:Math.max(Math.abs(b.min.x),Math.abs(b.max.x)),y:Math.max(Math.abs(b.min.y),Math.abs(b.max.y)),z:Math.max(Math.abs(b.min.z),Math.abs(b.max.z))}}
function mulQ(T,q,b){const m=new T.Matrix4().makeRotationFromQuaternion(q).elements;return Math.abs(m[1])*b.x+Math.abs(m[5])*b.y+Math.abs(m[9])*b.z}
export function partPlan(speed,strength,reverse=false){
 if(!Number.isFinite(speed)||speed<MIN_PART_IMPACT)return [];
 const stage=damageStage(strength);if(!stage)return [];
 if(stage===2&&speed>=9.8)return ['panel','grille','lens','fragment','fragment','fragment'];
 return ['lens','fragment'];
}
export function createDamageDebris(T,W,car,opts={}){
 const mobile=opts.mobile??(typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches),limit=mobile?10:DEBRIS_LIMIT;
 const root=new T.Group();root.name='CrashParts71b';root.userData.cosmeticOnly=true;root.visible=false;W.scene.add(root);
 // One shared soft contact-shadow atlas. No expensive actual shadow maps or
 // new lights: darkens immediately below detached pieces on all presets.
 const size=32,rgba=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const r=Math.hypot((x+.5-size/2)/(size/2),(y+.5-size/2)/(size/2)),i=(y*size+x)*4;
  rgba[i+3]=r<1?Math.round(104*(1-r*r)**2):0;
 }
 const shadowTexture=new T.DataTexture(rgba,size,size,T.RGBAFormat);shadowTexture.needsUpdate=true;shadowTexture.generateMipmaps=false;shadowTexture.minFilter=T.LinearFilter;shadowTexture.magFilter=T.LinearFilter;
 const materials={shadow:new T.MeshBasicMaterial({map:shadowTexture,transparent:true,opacity:.85,depthWrite:false,toneMapped:false}),panel:new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,metalness:.29,roughness:.48,side:T.DoubleSide}),grille:new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,metalness:.48,roughness:.47}),lens:new T.MeshStandardMaterial({color:0xffffff,metalness:.23,roughness:.21,side:T.DoubleSide}),fragment:new T.MeshStandardMaterial({color:0xffffff,metalness:.23,roughness:.5}),spark:new T.MeshBasicMaterial({color:0xffba57,toneMapped:false})};
 const geoms={shadow:new T.PlaneGeometry(1,1),panel:panel(T),grille:grille(T),lens:lens(T),fragment:fragment(T),spark:new T.BoxGeometry(.012,.012,.115)},groups={},bounds={};
 for(const k of Object.keys(geoms)){
  const mesh=new T.InstancedMesh(geoms[k],materials[k],k==='spark'?14:limit);mesh.name='CrashPartPool_'+k;mesh.count=0;mesh.visible=false;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(mesh);groups[k]=mesh;bounds[k]=metricGeometry(geoms[k]);
 }
 const temp=new T.Object3D(),color=new T.Color(),origin=new T.Vector3(),forward=new T.Vector3(),side=new T.Vector3();
 const floorBase=(x,z)=>{const base=typeof W.onRoad!=='function'?.037:W.onRoad(x,z,-.20)?.117:W.onRoad(x,z,.35)?.173:W.onRoad(x,z,2.1)?.123:.037,local=W.localAccessSurfaceHeight?.(x,z);return Number.isFinite(local)?Math.max(base,local+.026):base};
 let elapsed=0,seq=0,parts=[],sparks=[],spawnCount=0,emitted=new Map();
 const clear=()=>{parts=[];sparks=[];emitted.clear();draw()};
 function random(){seq=(Math.imul(seq+47281,1664525)+1013904223)>>>0;return seq/4294967296}
 function spawn(detail,vehicle){
  if(!detail?.damage||!vehicle)return 0;
  const end=detail.reverse?-1:1,damage=detail.damage.damage||{},strength=detail.reverse?damage.rear:damage.front;
  const plan=partPlan(Number(detail.speed),Number(strength),detail.reverse);if(!plan.length)return 0;
  const id=String(vehicle.id??vehicle.serverId??'active'),key=id+':'+end,stage=damageStage(strength),prior=emitted.get(key)||0;
  if(prior>=stage)return 0;emitted.set(key,stage);
  car.updateMatrixWorld(true);car.getWorldPosition(origin);car.getWorldDirection(forward);forward.y=0;forward.normalize();side.set(forward.z,0,-forward.x);
  const scale=car.scale,halfL=Number(car.userData.halfL??2.45)*Math.abs(scale.z),halfW=Number(car.userData.halfW??1.06)*Math.abs(scale.x);
  const paint=new T.Color(Number(vehicle.colorHex??0x235b90));
  const start=origin.clone().addScaledVector(forward,end*(halfL-.08)).addScaledVector(side,halfW*.30);start.y=.46;
  for(let i=0;i<plan.length;i++){
   const k=plan[i],p=start.clone().addScaledVector(side,(random()-.35)*.8).addScaledVector(forward,end*(random()-.2)*.24),s=k==='fragment'?(.62+random()*.82):(.86+random()*.26);
   const tint=k==='panel'?paint.clone():k==='grille'?new T.Color(0x838991):k==='lens'?new T.Color(detail.reverse?0xde3235:0xb8dbf3):i%2===0?paint.clone():new T.Color(0x5b6065);
   const q=new T.Quaternion().setFromEuler(new T.Euler((random()-.5)*1.3,random()*Math.PI*2,(random()-.5)*1.6));
   const velocity=side.clone().multiplyScalar((random()-.25)*(1.1+Math.min(detail.speed*.13,2.1))).addScaledVector(forward,end*(.9+random()*Math.min(detail.speed*.12,2.4)));velocity.y=.5+random()*1.7;
   parts.push({k,p,v:velocity,q,s,tint,rest:false,spin:(random()-.5)*7,life:0,id,restYaw:Math.atan2(forward.x,forward.z)+(random()-.5)*2.8});
  }
  if(parts.length>limit)parts.splice(0,parts.length-limit);
  if(detail.speed>=9.8)for(let i=0;i<(mobile?8:12);i++){
   const p=start.clone().addScaledVector(side,(random()-.5)*1.2);p.y=.26+random()*.15;
   const v=side.clone().multiplyScalar((random()-.5)*4).addScaledVector(forward,end*(.35+random()*2));v.y=1+random()*2.2;sparks.push({p,v,life:0,duration:.18+random()*.20})
  }
  if(sparks.length>14)sparks.splice(0,sparks.length-14);spawnCount+=plan.length;draw();return plan.length;
 }
 const axis=new T.Vector3(.58,.78,.26).normalize(),rotationStep=new T.Quaternion(),flat=new T.Quaternion(),up=new T.Vector3(0,1,0);
 function update(dt,vehicle){
  dt=clamp(Number(dt)||0,0,.05);elapsed+=dt;
  if(vehicle&&!(Number(vehicle.bodyDamage71?.front)||Number(vehicle.bodyDamage71?.rear))){const id=String(vehicle.id??vehicle.serverId??'active');if(parts.some(p=>p.id===id)){parts=parts.filter(p=>p.id!==id);sparks=[]}emitted.delete(id+':1');emitted.delete(id+':-1')}
  if(!parts.length&&!sparks.length&&!root.visible)return;
  for(const p of parts){p.life+=dt;if(p.rest)continue;
   p.v.y-=8.8*dt;p.p.addScaledVector(p.v,dt);rotationStep.setFromAxisAngle(axis,p.spin*dt);p.q.multiply(rotationStep).normalize();
   const surface=floorBase(p.p.x,p.p.z),floor=surface+mulQ(T,p.q,bounds[p.k])*p.s;
   if(p.p.y<=floor){p.p.y=floor;if(p.v.y<0)p.v.y*=-.23;p.v.x*=.60;p.v.z*=.60;p.spin*=.56;
    if(p.v.length()<.24||p.life>1.7){p.rest=true;p.v.set(0,0,0);flat.setFromAxisAngle(up,p.restYaw);p.q.copy(flat);p.p.y=surface+mulQ(T,p.q,bounds[p.k])*p.s}}
  }
  for(const s of sparks){s.life+=dt;s.v.y-=10*dt;s.p.addScaledVector(s.v,dt)}
  parts=parts.filter(p=>p.life<DEBRIS_SECONDS);sparks=sparks.filter(s=>s.life<s.duration&&s.p.y>.05);draw();
 }
 function draw(){
  const counts={shadow:0,panel:0,grille:0,lens:0,fragment:0,spark:0};root.visible=parts.length+sparks.length>0;
  for(const p of parts){const i=counts[p.k]++;temp.position.copy(p.p);temp.quaternion.copy(p.q);temp.scale.setScalar(p.s);temp.updateMatrix();groups[p.k].setMatrixAt(i,temp.matrix);groups[p.k].setColorAt(i,p.tint);
   const b=bounds[p.k],floor=floorBase(p.p.x,p.p.z),wide=Math.max(.10,b.x*2.35*p.s),deep=Math.max(.10,b.z*2.35*p.s),height=Math.max(0,p.p.y-floor);
   temp.position.set(p.p.x,floor-.004,p.p.z);temp.rotation.set(-Math.PI/2,0,-p.restYaw);temp.scale.set(wide*(1+height*.20),deep*(1+height*.20),1);temp.updateMatrix();groups.shadow.setMatrixAt(counts.shadow++,temp.matrix)
  }
  for(const p of sparks){const i=counts.spark++;temp.position.copy(p.p);temp.scale.setScalar(1);temp.lookAt(p.p.clone().add(p.v));temp.scale.setScalar(1-p.life/p.duration*.6);temp.updateMatrix();groups.spark.setMatrixAt(i,temp.matrix)}
  for(const [k,g] of Object.entries(groups)){g.count=counts[k];g.visible=!!counts[k];g.instanceMatrix.needsUpdate=true;if(g.instanceColor)g.instanceColor.needsUpdate=true}
 }
 return {spawn,update,clear,root,limit,get stats(){return {total:parts.length,sparks:sparks.length,settled:parts.filter(p=>p.rest).length,spawnCount,elapsed,parts:parts.map(p=>({kind:p.k,x:p.p.x,y:p.p.y,z:p.p.z,settled:p.rest,lowest:p.p.y-mulQ(T,p.q,bounds[p.k])*p.s,surface:floorBase(p.p.x,p.p.z),life:p.life})),poolDraws:Object.values(groups).filter(g=>g.visible).length}}};
}
// Install only in the actual player world. A real swept collision dispatches
// the existing event; restoring a saved damaged car never sprays new parts.
export function installDamageDebris(T,car){
 if(typeof window==='undefined'||!window.LuxWorld?.scene)return null;
 if(DYNAMIC.has(car))return DYNAMIC.get(car);
 const W=window.LuxWorld,fx=createDamageDebris(T,W,car);DYNAMIC.set(car,fx);window.LuxCrashParts71b=fx;
 window.addEventListener('luxcity:car-impact',e=>fx.spawn(e.detail,window.LuxVehicles?.activeVehicle));
 W.registerTick(dt=>fx.update(dt,window.LuxVehicles?.activeVehicle));return fx;
}
