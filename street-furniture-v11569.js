import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {planStreetFurniture,nightFactor,localPoint} from './street-furniture-plan-v11569.js';
import {shelterLineInfo,drawShelterPanel} from './shelter-details-v115108.js';
import {mountShelterAtlas} from './shelter-sign-atlas-v115120.js';
import {protectedResidentialDrives} from './district-layout-v11539.js?b=20261223v64';
import {roadProjection} from './road-geometry-v1153.js';
let n=0;
const timer=setInterval(()=>{
 const W=window.LuxWorld,R=window.LuxRoadNetwork1200,D=window.LuxDistrict11539,C=window.LuxCollision500,old=window.LuxWorldRealism720,V=window.LuxVisual970;
 if(W&&R&&D?.stableStatic&&C&&old&&V){clearInterval(timer);mount(W,R,C,old,V)}
 else if(++n>220)clearInterval(timer);
},300);
function mount(W,R,C,old,V){
 if(window.LuxStreets11569)return;
 const drives=protectedResidentialDrives(W.houseSites||[],R.roadPaths);
 const other=old.details.filter(g=>!old.streetLamps.includes(g)&&!old.shelters.includes(g)&&g.visible!==false);
 const blocked=(x,z)=>C.blockedStatic(x,z,.35)||drives.some(d=>roadProjection(d.pts,x,z)?.d2<(d.width/2+.5)**2)||other.some(g=>Math.hypot(g.position.x-x,g.position.z-z)<1.6);
 const plan=planStreetFurniture(R,blocked);
 if(plan.lamps.length<8||!plan.shelters.length)return;
 const root=new T.Group();root.name='LuxStreets11569';W.scene.add(root);
 const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
 const body=new T.MeshStandardMaterial({color:0xffffff,roughness:.48,metalness:.25});
 const glass=new T.MeshStandardMaterial({color:0x9ac4d4,transparent:true,opacity:.23,roughness:.22,metalness:.11,side:T.DoubleSide,depthWrite:false});
 const led=new T.MeshStandardMaterial({color:0xfff0cc,emissive:0xffd697,emissiveIntensity:.07,roughness:.36});
 const box=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(.5,.5,1,8);
 const parts={body:[],pole:[],glass:[],led:[]},boxes=[],dummy=new T.Object3D(),color=new T.Color(),batchMeshes={};let lampIndex=-1;
 function part(p,kind,u,y,v,w,h,d,c,tilt=0){
  const [x,z]=localPoint(p,u,v);parts[kind].push({x,y,z,w,h,d,c,yaw:p.yaw,tilt,u,v,lampIndex});
 }
 function solid(p,u,v,hx,hz){
  const [x,z]=localPoint(p,u,v);boxes.push({x,z,hx,hz,rot:p.yaw});
 }
 const gold=0xb6b0a1,steel=0x333e47,dark=0x242f38,wood=0xb48550,paving=0xbab5a8;
 for(const [i,p] of plan.lamps.entries()){lampIndex=i;
  part(p,'body',0,.12,0,.44,.24,.44,0x948f88);
  part(p,'pole',0,.55,0,.16,.9,.16,steel);
  part(p,'pole',0,2.66,0,.093,4.6,.093,steel);
  part(p,'body',0,4.9,-.60,.075,.075,1.22,steel);
  part(p,'body',0,4.83,-1.34,.31,.16,.76,dark);
  part(p,'led',0,4.735,-1.34,.24,.045,.58,0xffefd0);
  solid(p,0,0,.22,.22);
 }
 lampIndex=-1;
 const signTextures=new Map(),shelterInfo=[],signRows=[];let shelterAtlas120=null;
 function stopSign(p){
  let tex=signTextures.get(p.name);if(!tex){
   const c=document.createElement('canvas');c.width=512;c.height=128;
   const cx=c.getContext('2d');cx.fillStyle='#17576c';cx.fillRect(0,0,512,128);cx.fillStyle='#e7e8da';cx.fillRect(9,9,494,4);
   cx.fillStyle='#fff';cx.font='bold 54px Arial';cx.fillText('H',20,76);cx.font='bold 30px Arial';cx.fillText(p.name,85,56);
   cx.font='22px Arial';cx.fillText('LINIE 1 • LUX CITY',85,94);
   tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;signTextures.set(p.name,tex)
  }
  const m=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide});const mesh=new T.Mesh(new T.PlaneGeometry(3.55,.42),m);
  const [x,z]=localPoint(p,0,-1.04);mesh.position.set(x,2.36,z);mesh.rotation.y=p.yaw+Math.PI;root.add(mesh);
 }
 for(const p of plan.shelters){
  // Raised paved boarding area behind, not across the active sidewalk.
  part(p,'body',0,.064,0,4.18,.128,2.24,paving);
  for(const u of [-1.77,1.77])for(const v of [-.77,.82]){
   part(p,'body',u,1.225,v,.10,2.25,.10,steel);solid(p,u,v,.08,.08);
  }
  part(p,'body',0,2.32,0,4.06,.16,2.04,dark);
  part(p,'body',0,2.47,0,4.12,.08,2.13,gold);
  part(p,'body',0,1.18,.87,3.8,.07,.07,steel);
  part(p,'glass',0,1.40,.89,3.62,1.65,.045,0x9ac4d4);
  for(const u of [-1.78,1.78]){part(p,'glass',u,1.34,.44,.045,1.71,.78,0x9ac4d4);solid(p,u,.44,.045,.39)}
  solid(p,0,.89,1.81,.045);
  // Original footprint and collision rectangle remain exactly the same.
  // Five real seat slats and three back slats on steel supports, grounded on the .128m pad.
  for(let k=0;k<5;k++)part(p,'body',0,.56,.59+(k-2)*.083,2.38,.072,.077,k%2?0xa87848:wood);
  for(let k=0;k<3;k++)part(p,'body',0,.89+(k-1)*.095,.79,2.38,.085,.075,k%2?0xa87848:wood);
  for(const u of [-.85,.85]){part(p,'body',u,.325,.59,.095,.394,.21,steel);part(p,'body',u,.139,.59,.23,.022,.28,steel);part(p,'body',u,.532,.59,.11,.045,.41,steel);part(p,'body',u,.775,.815,.075,.49,.055,steel)}
  solid(p,0,.59,1.19,.22);
  part(p,'led',0,2.217,-.35,3.4,.035,.09,0xffead0);
  part(p,'body',1.45,1.48,.67,.40,.65,.055,dark);
  part(p,'body',1.45,1.48,.632,.33,.56,.025,0xe3eaea);
  for(const u of [-1.77,1.77])for(const v of [-.77,.82])part(p,'body',u,.154,v,.15,.052,.15,steel);
  part(p,'body',0,2.422,.99,4.06,.062,.10,steel);part(p,'body',0,2.245,.886,3.55,.055,.065,steel);
  part(p,'body',0,.495,.89,3.62,.052,.06,steel);
  // Slim safety markings fitted within the existing glazing collision volume;
  // they use the existing body instance batch, no new draw or walk obstruction.
  for(const yy of[1.23,1.30]){for(let k=0;k<16;k++)part(p,'body',-1.68+k*.224,yy,.862,.105,.034,.009,0xc0cfd1);for(const u of[-1.755,1.755])for(let k=0;k<4;k++)part(p,'body',u,yy,.16+k*.18,.009,.034,.085,0xc0cfd1);}
  // Real roof-edge trim seated on the existing canopy, no protruding hardware.
  for(const u of[-1.89,1.89])part(p,'body',u,2.414,0,.065,.044,1.91,0x899da4);
  const info=shelterLineInfo(R,p);if(info)signRows.push({p,info});else stopSign(p);
 }
 try{shelterAtlas120=mountShelterAtlas(T,root,signRows);}catch(e){console.warn('Shelter atlas unavailable; original panel fallback',e);}
 for(const row of signRows){if(shelterAtlas120)shelterInfo.push(row.info);else{if(drawShelterPanel(T,root,row.p,row.info))shelterInfo.push(row.info);stopSign(row.p);}}

 for(const [kind,entries] of Object.entries(parts)){
  if(!entries.length)continue;
  const mesh=new T.InstancedMesh(kind==='pole'?cylinder:box,kind==='glass'?glass:kind==='led'?led:body,entries.length);
  mesh.name='StreetFurniture-'+kind;batchMeshes[kind]=mesh;
  entries.forEach((v,i)=>{dummy.position.set(v.x,v.y,v.z);dummy.rotation.set(0,v.yaw,v.tilt);dummy.scale.set(v.w,v.h,v.d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);if(kind==='body'||kind==='pole')mesh.setColorAt(i,color.setHex(v.c))});
  mesh.castShadow=false;mesh.receiveShadow=kind==='body'||kind==='pole';mesh.computeBoundingSphere();root.add(mesh);
 }
 // Soft projected light pools give continuous illumination without a light per pole.
 const size=64,rgba=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const r=Math.hypot((x+.5)/size*2-1,(y+.5)/size*2-1),k=(y*size+x)*4;
  rgba[k]=255;rgba[k+1]=225;rgba[k+2]=167;rgba[k+3]=Math.round(255*Math.max(0,1-r)**1.85);
 }
 const texture=new T.DataTexture(rgba,size,size,T.RGBAFormat);texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;
 const poolMat=new T.MeshBasicMaterial({map:texture,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const pools=new T.InstancedMesh(new T.PlaneGeometry(1,1),poolMat,plan.lamps.length+plan.shelters.length);
 for(const [i,p] of [...plan.lamps,...plan.shelters].entries()){
  const lamp=p.headX!==undefined;dummy.position.set(lamp?p.headX:p.x,.178,lamp?p.headZ:p.z);dummy.rotation.set(-Math.PI/2,0,p.yaw);dummy.scale.set(lamp?13:5.5,lamp?11:3.3,1);dummy.updateMatrix();pools.setMatrixAt(i,dummy.matrix);
 }
 pools.name='StreetLightPools';pools.computeBoundingSphere();pools.renderOrder=2;root.add(pools);
 // Retain at most two physical nearest lights (one in touch mode), not dozens of expensive shadows.
 const supplemental=[];
 const active=Array.from({length:mobile?1:2},()=>{const l=new T.PointLight(0xffe0b0,0,14,2);l.castShadow=false;root.add(l);return l});
 function update(){
  const time=window.LuxLife?.state||{},f=nightFactor((+time.hour||0)+(+time.minute||0)/60);
  led.emissiveIntensity=.08+f*2.15;poolMat.opacity=.46*f;pools.visible=f>.015;shelterAtlas120?.update(f);
  const x=W.player.position.x,z=W.player.position.z;
  const closest=[...plan.lamps,...supplemental].map(p=>({p,d:(p.x-x)**2+(p.z-z)**2})).sort((a,b)=>a.d-b.d).slice(0,active.length);
  active.forEach((l,i)=>{const a=closest[i];if(!a||a.d>48**2){l.intensity=0;return}l.position.set(a.p.headX,4.66,a.p.headZ);l.intensity=24*f});
 }
 function relocateVerifiedLamps130(moves){
  if(!Array.isArray(moves)||!moves.length||moves.some(m=>plan.lamps[m.index]!==m.old||boxes[m.index]?.x!==m.old.x||boxes[m.index]?.z!==m.old.z))return false;
  const byIndex=new Map(moves.map(m=>[m.index,m.replacement]));
  for(const [kind,entries] of Object.entries(parts)){const mesh=batchMeshes[kind];if(!mesh)continue;let changed=false;
   for(const [i,v]of entries.entries()){const p=byIndex.get(v.lampIndex);if(!p)continue;const [x,z]=localPoint(p,v.u,v.v);v.x=x;v.z=z;v.yaw=p.yaw;dummy.position.set(x,v.y,z);dummy.rotation.set(0,p.yaw,v.tilt);dummy.scale.set(v.w,v.h,v.d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);changed=true;}
   if(changed){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();}
  }
  for(const m of moves){const p=m.replacement;plan.lamps[m.index]=p;Object.assign(boxes[m.index],{x:p.x,z:p.z,rot:p.yaw});dummy.position.set(p.headX,.178,p.headZ);dummy.rotation.set(-Math.PI/2,0,p.yaw);dummy.scale.set(13,11,1);dummy.updateMatrix();pools.setMatrixAt(m.index,dummy.matrix);}
  pools.instanceMatrix.needsUpdate=true;pools.computeBoundingSphere();C.invalidate();update();return true;
 }
 function registerSupplementalLamps(rows){
  supplemental.length=0;for(const p of rows||[])if([p.x,p.z,p.headX,p.headZ].every(Number.isFinite))supplemental.push(p);
  update();
 }
 // Only replace old fixtures after the complete, safe plan has mounted.
 const suppress=g=>{g.userData.luxStaticSuppressed=true;g.userData.luxSuppressionReason='modern-street-furniture';g.visible=false;};
 for(const g of old.streetLamps)suppress(g);
 for(const l of old.lamps)if(l)W.scene.remove(l);
 for(const g of V.streetLampGroups){suppress(g);for(const l of [...g.children])if(l.isLight)g.remove(l)}
 for(const g of old.shelters)suppress(g);
 W.streetFurnitureBoxes=boxes;C.invalidate();
 update();let elapsed=0;W.registerTick(dt=>{elapsed+=dt;if(elapsed>.4){elapsed=0;update()}});
 window.LuxStreets11569={version:'11.5.69',root,plan,boxes,pools,active,update,led,poolMat,shelterInfo,shelterAtlas120,relocateVerifiedLamps130,registerSupplementalLamps,get supplementalCount(){return supplemental.length}};
}
