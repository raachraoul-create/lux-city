import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {planStreetMargins,planStreetPlants} from './streetscape-plan-v11570.js';
import {localPoint} from './street-furniture-plan-v11569.js';
import {protectedResidentialDrives} from './district-layout-v11539.js?b=20261223v64';
import {roadProjection} from './road-geometry-v1153.js';
import {canopyGeometry,canopyMaterial} from './street-canopy-v11577.js';
import {cutNeighborhoodKerbs} from './neighborhood-access-plan-v11594.js';
import {cutServiceKerbs} from './emergency-access-plan-v115115.js';
import {residentialFurniture130} from './residential-furniture-plan-v115130.js';
import {repairStreetPlantAccess128} from './street-access-plan-v115128.js';
import {roadArcCache126,kerbSpanUV126,kerbFoot126} from './street-finish-v115126.js';
let tries=0;
const timer=setInterval(()=>{
 const W=window.LuxWorld,R=window.LuxRoadNetwork1200,D=window.LuxDistrict11539,F=window.LuxStreets11569,C=window.LuxCollision500;
 if(W&&R&&D?.stableStatic&&F&&C){clearInterval(timer);mount(W,R,D,F,C)}
 else if(++tries>230)clearInterval(timer);
},310);
function mount(W,R,D,F,C){
 if(window.LuxStreetscape11570)return;
 const root=new T.Group();root.name='LuxStreetscape11570';W.scene.add(root);
 const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
 const chunkOf=(x,z)=>Math.floor((x+87)/175)+':'+Math.floor((z+87)/175);
 const drives=protectedResidentialDrives(W.houseSites||[],R.roadPaths);
 const other=window.LuxWorldRealism720.details.filter(g=>g.visible!==false&&!window.LuxWorldRealism720.streetLamps.includes(g)&&!window.LuxWorldRealism720.shelters.includes(g));
 const walkLinks=D.walkLinks||[],gardens=D.gardens||[];
 const doors=Object.values(window.LuxSystems330?.doors||{});
 const blocked=(x,z,r=.4)=>C.blockedStatic(x,z,r)||drives.some(d=>(roadProjection(d.pts,x,z)?.d2??Infinity)<(d.width/2+r+.32)**2)||
   walkLinks.some(b=>Math.abs(x-b.x)<b.hx+r&&Math.abs(z-b.z)<b.hz+r)||
   gardens.some(g=>Math.abs(x-g.box.x)<g.box.hx+r&&Math.abs(z-g.box.z)<g.box.hz+r)||
   doors.some(d=>Number.isFinite(d.x)&&Math.hypot(x-d.x,z-d.z)<2.7+r)||
   other.some(g=>Math.hypot(g.position.x-x,g.position.z-z)<1.45+r);
 const margins=planStreetMargins(R,drives,F.plan.shelters,(x,z,r)=>C.blockedStatic(x,z,r));
 const plantOptions={shelters:F.plan.shelters,lamps:F.plan.lamps,blocked};
 const access128=repairStreetPlantAccess128(R,planStreetPlants(R,plantOptions),D.paths||[],plantOptions);
 const oldDrives=[];W.scene.updateMatrixWorld(true);W.scene.traverse(o=>{if(o.isMesh&&o.userData.residentialAccess&&o.geometry?.parameters?.width===4.2){const {width,depth}=o.geometry.parameters,p=o.localToWorld(new T.Vector3(0,0,-depth/2)),q=o.localToWorld(new T.Vector3(0,0,depth/2));oldDrives.push({width,depth,start:[p.x,p.z],end:[q.x,q.z]});}});
 const proposal130=residentialFurniture130(R,W.houseSites,oldDrives,F.plan.lamps,access128.plants,D.paths||[],plantOptions);
 const accepted130=proposal130.lampsMoved.length===3&&F.relocateVerifiedLamps130?.(proposal130.lampsMoved);
 const plants=accepted130?proposal130.plants:access128.plants;
 if(!plants.length)return;
 const stone=new T.MeshStandardMaterial({color:0xe4ded2,map:W.roadKerbTexture||null,roughness:.92});
 const arc=roadArcCache126(R.roadPaths);
 const stripMat=new T.MeshStandardMaterial({color:0x9a9689,map:W.roadWalkTexture||null,roughness:1});
 // A continuous stone retaining curb. Small, actual-world offsets are based
 // on the same road spline normals as the road/sidewalk ribbons, not the old grid.
 function ribbon(entries,mat,curb,key=null){
  const pos=[],uv=[],indices=[];
  function quad(a,b,c,d,y1,y2,tex=null,sideFace=false){
   const j=pos.length/3;
   let t=0;for(const [p,y] of [[a,y1],[b,y2],[c,y2],[d,y1]]){pos.push(p[0],y,p[1]);uv.push(...(tex?tex.slice(t,t+2):[p[0]/2.45,p[1]/2.45]));t+=2}
   // Winding is adjusted per road side to ensure the top is visible.
   const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
   if(cross>0&&!sideFace)indices.push(j,j+2,j+1,j,j+3,j+2);else indices.push(j,j+1,j+2,j,j+2,j+3)
  }
  for(const p of entries){
   quad(p.a,p.b,p.c,p.d,curb?.161:.111,curb?.161:.111,curb?kerbSpanUV126(arc,p):null);
   if(curb){
    // Visible vertical curb faces use dedicated quads; two-sided only on the tiny curb material.
    quad(kerbFoot126(p.a,p.b),p.a,p.d,kerbFoot126(p.d,p.c),.091,.161,kerbSpanUV126(arc,p,true),true);
    // The outer face borders the raised paving, so omit the hidden face.

   }
  }
  if(!indices.length)return;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,mat);mesh.name=curb?'StoneKerbs':'PavedVerge';mesh.receiveShadow=true;geo.computeBoundingSphere();mesh.userData.streetBounds=geo.boundingSphere;mesh.userData.streetChunk=key;root.add(mesh);
 }
 stone.side=T.DoubleSide;
 function chunkRibbon(entries,mat,curb){const chunks=new Map();for(const p of entries){const key=chunkOf((p.a[0]+p.c[0])/2,(p.a[1]+p.c[1])/2);if(!chunks.has(key))chunks.set(key,[]);chunks.get(key).push(p)}for(const [key,entries] of chunks)ribbon(entries,mat,curb,key)}
 chunkRibbon(margins.curbs,stone,true);chunkRibbon(margins.strips,stripMat,false);
 const models={
  box:new T.BoxGeometry(1,1,1),trunk:new T.CylinderGeometry(.31,.50,1,8),
  crown:canopyGeometry(T,mobile),shrub:new T.IcosahedronGeometry(.5,0)
 };
 const soilMat=new T.MeshStandardMaterial({color:0xffffff,roughness:1});
 const trunkMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.94});
 // Tiny deterministic leaf-grain tile: mipped, muted neutral values tint
 // the physically shaded canopy without adding maps per tree or a noisy shader.
 const size=128,grain=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const n=(Math.imul(x+23,374761393)^Math.imul(y+71,668265263))>>>0,k=(x+y*size)*4;
  const wave=Math.sin(x*.72+y*.22)*Math.cos(y*.68-x*.25);
  const a=Math.round(182+((n>>>13)%47)+wave*14);
  grain[k]=grain[k+1]=grain[k+2]=a;grain[k+3]=255;
 }
 const leafMap=new T.DataTexture(grain,size,size,T.RGBAFormat);
 leafMap.wrapS=leafMap.wrapT=T.RepeatWrapping;leafMap.repeat.set(2,2);
 leafMap.magFilter=T.LinearFilter;leafMap.minFilter=T.LinearMipmapLinearFilter;leafMap.generateMipmaps=true;leafMap.needsUpdate=true;
 const leavesMat=new T.MeshStandardMaterial({color:0xffffff,map:leafMap,roughness:.93});
 const canopyMat=canopyMaterial(T,mobile?2:4);
 const chunks=new Map(),tmp=new T.Object3D(),col=new T.Color(),boxes=[];
 const hues=[0x527343,0x68884f,0x475f3b,0x759355,0x5d7c46],bark=[0x776451,0x675543,0x82705b],flowers=[0xb7615e,0xe6cc83,0x9681ab,0xe0d5c0];
 function add(p,k,u,y,v,w,h,d,c,rz=0){
  const [x,z]=localPoint(p,u,v),chunk=chunkOf(x,z),key=chunk+':'+k;
  if(!chunks.has(key))chunks.set(key,{kind:k,items:[]});
  chunks.get(key).items.push({x,y,z,w,h,d,c,yaw:p.yaw,rz});
 }
 function bed(p,i){
  const hu=p.halfU,hv=p.halfV,wood=p.kind==='tree',rim=wood?0xa9a397:0x9b9385;
  // A low precast planter border with real topsoil, a smaller inset mulch layer.
  add(p,'box',0,.10,0,hu*2,.20,hv*2,0x877b6b);
  add(p,'box',0,.204,0,hu*2-.19,.028,hv*2-.19,0x504537);
  for(const u of [-hu+.075,hu-.075])add(p,'box',u,.23,0,.15,.13,hv*2,rim);
  for(const v of [-hv+.075,hv-.075])add(p,'box',0,.23,v,hu*2-.30,.13,.15,rim);
  boxes.push({x:p.x,z:p.z,hx:hu,hz:hv,rot:p.yaw});
  if(wood){
   const h=2.38+(i%5)*.11,color=bark[i%3];
   add(p,'trunk',0,.22+h/2,0,.23,h,.23,color);
   add(p,'trunk',.17,h+.12,0,.11,.84,.11,color,-.44);
   add(p,'trunk',-.17,h+.14,.12,.10,.80,.10,color,.48);
   // Asymmetrical layered crowns using several organic lobes, not a single cartoon sphere.
   add(p,'crown',0,h+1.07,0,2.35,2.08,2.12,hues[i%5]);
   add(p,'crown',-.73,h+.72,.24,1.54,1.42,1.39,hues[(i+1)%5],.15);
   add(p,'crown',.73,h+.83,-.20,1.42,1.51,1.39,hues[(i+2)%5],-.14);
   add(p,'crown',.15,h+1.75,.17,1.36,1.28,1.37,hues[(i+3)%5]);
   for(const u of [-1.40,1.40])add(p,'shrub',u,.46,0,.66,.48,.68,hues[(i+2)%5]);
  }else{
   for(let j=-1;j<=1;j++){
    add(p,'shrub',j*1.04,.55,.05,.97,.72,.92,hues[(i+j+6)%5],j*.11);
    for(const k of [-1,1])add(p,'shrub',j*1.04+k*.17,.83,.03,.24,.21,.23,flowers[(i+j+k+8)%4]);
   }
  }
 }
 plants.forEach(bed);
 for(const [key,g] of chunks){
  const material=g.kind==='box'?soilMat:g.kind==='trunk'?trunkMat:g.kind==='crown'?canopyMat:leavesMat;
  const mesh=new T.InstancedMesh(models[g.kind],material,g.items.length);mesh.name='Planting-'+key;
  g.items.forEach((v,i)=>{tmp.position.set(v.x,v.y,v.z);tmp.rotation.set(0,v.yaw,v.rz);tmp.scale.set(v.w,v.h,v.d);tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix);mesh.setColorAt(i,col.setHex(v.c))});
  mesh.castShadow=false;mesh.receiveShadow=true;mesh.computeBoundingSphere();mesh.userData.streetBounds=mesh.boundingSphere;root.add(mesh)
 }
 // Additional collision rectangles are separate: every .69 shelter/pole and
 // the older district landscape stay exactly where they were.
 W.streetscapeBoxes=boxes;C.invalidate();
 // Distant planter detail is smaller than a few screen pixels. Cull whole
 // bounded chunks (not their colliders) to avoid rendering street furniture
 // across the entire map on mobile. Main sidewalks and roads are untouched.
 function updateVisibility(){
  const {x,z}=W.camera.position,limit=mobile?92:152;
  for(const node of root.children){const b=node.userData.streetBounds;if(b)node.visible=Math.hypot(x-b.center.x,z-b.center.z)<b.radius+limit}
 }
 let cutReport=null;
 function applyNeighborhoodCrossings(lanes){
  if(cutReport)return cutReport;
  const result=cutNeighborhoodKerbs(margins.curbs,lanes),affected=new Set(result.changed.map(p=>chunkOf((p.a[0]+p.c[0])/2,(p.a[1]+p.c[1])/2)));
  // A clipped span can cross a cell boundary, so include its new chunk.
  for(const p of result.entries)if(!margins.curbs.includes(p))affected.add(chunkOf((p.a[0]+p.c[0])/2,(p.a[1]+p.c[1])/2));
  for(const mesh of [...root.children])if(mesh.name==='StoneKerbs'&&affected.has(mesh.userData.streetChunk)){root.remove(mesh);mesh.geometry.dispose()}
  margins.curbs=result.entries;
  chunkRibbon(margins.curbs.filter(p=>affected.has(chunkOf((p.a[0]+p.c[0])/2,(p.a[1]+p.c[1])/2))),stone,true);
  cutReport={changed:result.changed.length,affectedChunks:affected.size,remaining:margins.curbs.length};if(window.LuxStreetscape11570)window.LuxStreetscape11570.batches=root.children.length;updateVisibility();return cutReport;
 }
 let emergencyCutReport=null;
 function applyServiceCrossings115(crossings){
  if(emergencyCutReport)return emergencyCutReport;
  const result=cutServiceKerbs(margins.curbs,crossings),old=margins.curbs,affected=new Set(result.changed.map(p=>chunkOf((p.a[0]+p.c[0])/2,(p.a[1]+p.c[1])/2)));
  for(const p of result.entries)if(!old.includes(p))affected.add(chunkOf((p.a[0]+p.c[0])/2,(p.a[1]+p.c[1])/2));
  for(const mesh of [...root.children])if(mesh.name==='StoneKerbs'&&affected.has(mesh.userData.streetChunk)){root.remove(mesh);mesh.geometry.dispose()}
  margins.curbs=result.entries;chunkRibbon(margins.curbs.filter(p=>affected.has(chunkOf((p.a[0]+p.c[0])/2,(p.a[1]+p.c[1])/2))),stone,true);
  emergencyCutReport={changed:result.changed.length,affectedChunks:affected.size,remaining:margins.curbs.length};if(window.LuxStreetscape11570)window.LuxStreetscape11570.batches=root.children.length;updateVisibility();return emergencyCutReport;
 }
 let residentialCutReport=null;
 function applyResidentialCrossings129(crossings){
  if(residentialCutReport)return residentialCutReport;
  const result=cutServiceKerbs(margins.curbs,crossings),old=margins.curbs,affected=new Set(result.changed.map(p=>chunkOf((p.a[0]+p.c[0])/2,(p.a[1]+p.c[1])/2)));
  for(const p of result.entries)if(!old.includes(p))affected.add(chunkOf((p.a[0]+p.c[0])/2,(p.a[1]+p.c[1])/2));
  for(const mesh of [...root.children])if(mesh.name==='StoneKerbs'&&affected.has(mesh.userData.streetChunk)){root.remove(mesh);mesh.geometry.dispose()}
  margins.curbs=result.entries;chunkRibbon(margins.curbs.filter(p=>affected.has(chunkOf((p.a[0]+p.c[0])/2,(p.a[1]+p.c[1])/2))),stone,true);
  residentialCutReport={changed:result.changed.length,affectedChunks:affected.size,remaining:margins.curbs.length};if(window.LuxStreetscape11570)window.LuxStreetscape11570.batches=root.children.length;updateVisibility();return residentialCutReport;
 }
 updateVisibility();let elapsed=0;W.registerTick(dt=>{elapsed+=dt;if(elapsed>.28){elapsed=0;updateVisibility()}});
 window.LuxStreetscape11570={version:'11.5.128',root,margins,plants,boxes,access128:access128.changes,access130:accepted130?{lamps:proposal130.lampsMoved,plants:proposal130.plantsMoved,drives:proposal130.drives}:null,canopy:{cards:mobile?6:8,trianglesPerLobe:models.crown.index.count/3,atlasSize:canopyMat.map.image.width},batches:root.children.length,updateVisibility,applyNeighborhoodCrossings,applyServiceCrossings115,applyResidentialCrossings129};
}
