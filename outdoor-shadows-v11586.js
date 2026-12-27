import {shadowAlphaPixels,outdoorShadowHeight,planOutdoorContactShadows,contactRingGeometry} from './outdoor-shadow-plan-v11586.js?b=20261227v95';
let wait=0;
const timer=setInterval(()=>{
 const W=window.LuxWorld,D=window.LuxDistrict11539,P=window.LuxPremium940,R=window.LuxRoadNetwork1200;
 if(!W?.scene||!D?.stableStatic||!P?.ringBlocks||!R||!window.LuxRingCourts85){if(++wait>230)clearInterval(timer);return;}
 clearInterval(timer);if(window.LuxOutdoorShadows86)return;mount(W,D,P);
},260);
function mount(W,D,P){
 const T=W.THREE,mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
 const root=new T.Group();root.name='LuxOutdoorShadows86';W.scene.add(root);
 const records=planOutdoorContactShadows({lots:D.lots,houses:W.houseSites,services:window.LuxCityServices?.buildings||[],ring:P.ringBlocks,courts:W.ringCourtBoxes,street:W.streetFurnitureBoxes||[],landscape:W.streetscapeBoxes||[]});
 const staticRoot=new T.Group();staticRoot.name='LuxStaticContact86';root.add(staticRoot);
 const staticMat=new T.MeshBasicMaterial({color:0xffffff,vertexColors:true,transparent:true,opacity:1,depthWrite:false,toneMapped:false,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const chunks=new Map(),cell=76;
 for(const p of records){const key=Math.floor(p.x/cell)+':'+Math.floor(p.z/cell);if(!chunks.has(key))chunks.set(key,[]);chunks.get(key).push(p);}
 for(const[key,list]of chunks){
  const q=contactRingGeometry(list,mobile),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.positions,3));g.setAttribute('color',new T.Float32BufferAttribute(q.colors,4));g.setIndex(q.indices);g.computeBoundingSphere();
  const mesh=new T.Mesh(g,staticMat);mesh.name='ContactShade86-'+key;mesh.castShadow=false;mesh.receiveShadow=false;mesh.renderOrder=2;mesh.userData.contactBounds=g.boundingSphere;mesh.userData.count=list.length;staticRoot.add(mesh);
 }
 const n=64,tex=new T.DataTexture(shadowAlphaPixels(n),n,n,T.RGBAFormat);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 const dynamicMat=new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.84,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const plane=new T.PlaneGeometry(1,1);plane.rotateX(-Math.PI/2);
 const cap=mobile?15:25,dynamic=new T.InstancedMesh(plane,dynamicMat,cap);dynamic.name='LuxMovingContact86';dynamic.count=0;dynamic.instanceMatrix.setUsage(T.DynamicDrawUsage);dynamic.frustumCulled=false;dynamic.renderOrder=3;dynamic.castShadow=false;dynamic.receiveShadow=false;root.add(dynamic);
 const dummy=new T.Object3D();
 let chosen=[],rendered=[],age=1,staticAge=1;
 function indoors(){return !!(window.LuxHomes520?.inside||window.LuxInteriors530?.inside||W.camera.layers.mask===262144)}
 const valid=o=>o&&o.visible!==false&&Number.isFinite(o.position?.x)&&Number.isFinite(o.position?.z);
 function pick(){
  const p=W.camera.position,car=window.LuxPlayerCar840?.car,range=(mobile?54:92)**2,dist=o=>(o.position.x-p.x)**2+(o.position.z-p.z)**2,used=new Set();
  const add=(out,o,kind)=>{if(valid(o)&&!used.has(o)&&dist(o)<range){used.add(o);out.push({o,kind})}};
  const out=[];add(out,W.player,'person');add(out,car,'car');
  const cars=[...(W.cars||[])].filter(o=>valid(o)&&!used.has(o)&&dist(o)<range).sort((a,b)=>dist(a)-dist(b));
  for(const o of cars.slice(0,mobile?9:16))add(out,o,'car');
  const npc=[...(W.npcs||[])].filter(o=>valid(o)&&!used.has(o)&&dist(o)<range).sort((a,b)=>dist(a)-dist(b));
  for(const o of npc.slice(0,mobile?4:7))add(out,o,'person');
  return out.slice(0,cap);
 }
 function update(force=false,dt=0){
  if(indoors()){root.visible=false;dynamic.count=0;rendered=[];return;}
  if(!root.visible){root.visible=true;force=true}
  age+=dt;staticAge+=dt;
  if(force||staticAge>=.28){staticAge=0;const p=W.camera.position,range=mobile?64:108;for(const m of staticRoot.children){const b=m.userData.contactBounds;m.visible=Math.hypot(p.x-b.center.x,p.z-b.center.z)<range+b.radius;}}
  if(force||age>=.18){chosen=pick();age=0;}
  const rows=[];let i=0;
  for(const r of chosen){
   if(!valid(r.o)||i>=cap)continue;
   const o=r.o,p=o.position,u=o.userData||{},car=r.kind==='car',w=car?2*(u.halfW||1.05)*Math.abs(o.scale?.x||1)+.52:1.04,d=car?2*(u.halfL||(u.bus470?3.8:2.25))*Math.abs(o.scale?.z||1)+.72:.88,y=outdoorShadowHeight(W,p.x,p.z),yaw=o.rotation?.y||0;
   dummy.position.set(p.x,y,p.z);dummy.rotation.set(0,yaw,0);dummy.scale.set(w,1,d);dummy.updateMatrix();dynamic.setMatrixAt(i++,dummy.matrix);rows.push({object:o,kind:r.kind,x:p.x,z:p.z,y,yaw,w,d});
  }
  dynamic.count=i;dynamic.instanceMatrix.needsUpdate=true;rendered=rows;
 }
 update(true);W.registerTick(dt=>update(false,dt));
 window.LuxOutdoorShadows86={version:'11.5.86',root,staticRoot,dynamic,records,cap,update:()=>update(true),get moving(){return rendered.slice()},get activeStatic(){return staticRoot.children.filter(o=>o.visible).length}};
}
