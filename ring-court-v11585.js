import {planRingCourts,courtLocal} from './ring-court-plan-v11585.js';
import {canopyGeometry,canopyMaterial} from './street-canopy-v11577.js';
import {scanLegacyScene} from './legacy-clearance-v11583.js?b=20261226v87';

let attempts=0;
const timer=setInterval(()=>{
 const W=window.LuxWorld,P=window.LuxPremium940,R=window.LuxRoadNetwork1200,C=window.LuxCollision500;
 if(!W?.scene||!P?.ringBlocks||!R||!C||!window.LuxRingApproach84){if(++attempts>200)clearInterval(timer);return;}
 clearInterval(timer);if(window.LuxRingCourts85)return;
 mount(W,P,R,C);
},250);
function mount(W,P,R,C){
 const T=W.THREE,mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
 const plan=planRingCourts({ring:P.ringBlocks,paths:W.ringFootpaths||[],roads:R.roadPaths,blocked:(x,z,r)=>C.blockedStatic(x,z,r)});
 const root=new T.Group();root.name='LuxRingCourts85';W.scene.add(root);
 const groundMat=new T.MeshStandardMaterial({map:W.roadWalkTexture,color:0xffffff,roughness:.92,vertexColors:true});
 const bodyMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.84,metalness:.06});
 const barkMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.94});
 const leafMat=canopyMaterial(T,mobile?2:4);
 const geos={box:new T.BoxGeometry(1,1,1),trunk:new T.CylinderGeometry(.5,.58,1,mobile?6:9),crown:canopyGeometry(T,mobile)};
 const mats={box:bodyMat,trunk:barkMat,crown:leafMat};
 const chunks=new Map(),tmp=new T.Object3D(),color=new T.Color(),grounds=[],uvs=[],cols=[],tri=[];
 const palettes=[{pave:0xc2b7a3,stone:0xb8a991,metal:0x394244,wood:0x976e4d},{pave:0xb7b9b8,stone:0x9ca7a5,metal:0x35434b,wood:0xa68263},{pave:0xc8bcac,stone:0xc0ad98,metal:0x3c3937,wood:0x8c6347}];
 const leaves=[0x597c3c,0x6a8a49,0x3d673d,0x547841,0x709454];
 function add(court,kind,p,u,y,v,w,h,d,c,roll=0){
  const [x,z]=courtLocal(p,u,v),key=court.x+':'+court.z+':'+kind;
  if(!chunks.has(key))chunks.set(key,{kind,items:[]});
  chunks.get(key).items.push({x,y,z,w,h,d,c,rot:p.rot,roll});
 }
 function paving(c,p){
  const i=grounds.length/3,shade=color.setHex(p.pave);
  for(const [u,v] of [[-p.hx,-p.hz],[p.hx,-p.hz],[p.hx,p.hz],[-p.hx,p.hz]]){const[x,z]=courtLocal(p,u,v);grounds.push(x,.055,z);uvs.push(x/2,z/2);cols.push(shade.r,shade.g,shade.b)}
  tri.push(i,i+2,i+1,i,i+3,i+2);
  // Flush edge stone only at two sides; the approach and door have no raised threshold.
  for(const side of[-1,1])add(c,'box',p,side*(p.hx-.11),.038,0,.22,.076,p.hz*2,p.stone);
 }
 function bed(c,p,pal,i){
  const {hx,hz}=p,tree=p.kind==='tree',depth=tree?.16:.23;
  add(c,'box',p,0,depth/2,0,hx*2,depth,hz*2,pal.stone);
  add(c,'box',p,0,depth+.005,0,hx*2-.21,.03,hz*2-.21,0x665342);
  for(const s of[-1,1]){
   add(c,'box',p,s*(hx-.065),depth+.035,0,.13,.12,hz*2,pal.stone);
   add(c,'box',p,0,depth+.035,s*(hz-.065),hx*2-.26,.12,.13,pal.stone);
  }
  if(tree){
   const h=2.10+(i%3)*.10,bark=0x6e5847;
   add(c,'trunk',p,0,depth+h/2,0,.19,h,.19,bark);
   for(const side of[-1,1])add(c,'trunk',p,side*.12,depth+h+.12,0,.10,.65,.10,bark,side*.35);
   add(c,'crown',p,0,depth+h+.92,0,2.25,2.05,2.05,leaves[i%5]);
   add(c,'crown',p,-.66,depth+h+.65,.12,1.40,1.36,1.30,leaves[(i+2)%5]);
   add(c,'crown',p,.58,depth+h+1.02,-.18,1.48,1.52,1.35,leaves[(i+3)%5]);
  }else{
   // Layered evergreen hedge shapes with restrained foliage rather than a cartoon cube.
   for(let j=-1;j<=1;j++){
    const u=j*.73;add(c,'crown',p,u,depth+.38,0,1.08,.82,1.48,leaves[(i+j+5)%5]);
    add(c,'crown',p,u+.13,depth+.64,.04,.68,.56,.78,leaves[(i+j+6)%5])
   }
   for(const u of[-.92,.92])for(const v of[-.76,.76])add(c,'crown',p,u,depth+.17,v,.38,.35,.37,leaves[(i+3)%5]);
  }
 }
 function fence(c,p,pal){
  const span=p.hz*2,postN=Math.ceil(span/1.45);
  for(let k=0;k<=postN;k++){let v=-p.hz+k*span/postN;add(c,'box',p,0,.50,v,.13,1.00,.13,pal.metal);add(c,'box',p,0,1.025,v,.17,.05,.17,pal.metal);}
  for(const y of[.20,.84])add(c,'box',p,0,y,0,.065,.065,span,pal.metal);
  const gaps=Math.ceil(span/.30);for(let j=1;j<gaps;j++)add(c,'box',p,0,.52,-p.hz+j*span/gaps,.042,.70,.042,pal.metal);
 }
 function bench(c,p,pal){
  const w=p.hx*2,d=p.hz*2;
  for(const u of[-w*.36,w*.36]){
   add(c,'box',p,u,.23,0,.15,.46,.53,pal.metal);add(c,'box',p,u,.68,d*.34,.075,.65,.08,pal.metal);
   add(c,'box',p,u,.65,-.10,.075,.06,.42,pal.metal);
  }
  for(const v of[-.27,-.11,.05,.21])add(c,'box',p,0,.48,v,w,.07,.13,pal.wood);
  for(const y of[.67,.82,.97])add(c,'box',p,0,y,d*.35,w,.115,.07,pal.wood);
 }
 for(let i=0;i<plan.courts.length;i++){
  const c=plan.courts[i],pal=palettes[c.style];paving(c,{...c.landing,...pal});
  for(const p of c.details){if(p.kind==='fence')fence(c,p,pal);else if(p.kind==='bench')bench(c,p,pal);else bed(c,p,pal,i)}
 }
 if(grounds.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(grounds,3));g.setAttribute('normal',new T.Float32BufferAttribute(Array.from({length:grounds.length/3},()=>[0,1,0]).flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(tri);g.computeBoundingSphere();const mesh=new T.Mesh(g,groundMat);mesh.name='RingCourtyardPaving85';mesh.receiveShadow=true;root.add(mesh)}
 for(const[key,g]of chunks){
  const mesh=new T.InstancedMesh(geos[g.kind],mats[g.kind],g.items.length);mesh.name='RingCourt-'+key;
  for(let i=0;i<g.items.length;i++){const p=g.items[i];tmp.position.set(p.x,p.y,p.z);tmp.rotation.set(0,p.rot,p.roll);tmp.scale.set(p.w,p.h,p.d);tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix);mesh.setColorAt(i,color.setHex(p.c));}
  mesh.castShadow=false;mesh.receiveShadow=true;mesh.computeBoundingSphere();mesh.userData.courtBounds=mesh.boundingSphere;root.add(mesh);
 }
 W.ringCourtBoxes=plan.solids.map(p=>({...p,ringCourt:true}));W.ringCourtyards=plan.zones.map(p=>({x:p.x,z:p.z,w:2*p.hx,d:2*p.hz,rot:p.rot}));
 C.invalidate();
 // In the rare case of a legacy street pose already loaded before new
 // fixtures mount, move only a player actually intersecting a new solid
 // to the nearest verified free point. No save record is overwritten here.
 const player=W.player,pos=player.position,interior=window.LuxHomes520?.inside||window.LuxInteriors530?.inside||window.LuxTransit800?.riding||window.LuxPlayerCar840?.driving;
 const hitsCourt=(x,z,r=.45)=>plan.solids.some(b=>{const c=Math.cos(b.rot),s=Math.sin(b.rot),dx=x-b.x,dz=z-b.z,u=dx*c-dz*s,v=dx*s+dz*c;return Math.hypot(Math.max(0,Math.abs(u)-b.hx),Math.max(0,Math.abs(v)-b.hz))<r});
 let recovered=null;
 if(!interior&&hitsCourt(pos.x,pos.z)){
  const from=[pos.x,pos.z];
  for(let r=.5;r<=6&&!recovered;r+=.5)for(let k=0;k<16&&!recovered;k++){
   const a=k*Math.PI/8,x=from[0]+Math.sin(a)*r,z=from[1]+Math.cos(a)*r;
   if(!C.blocked(x,z,.65,{cars:true,npcs:true})&&!W.hit?.(x,z)){pos.set(x,0,z);recovered={from,to:[x,z]};}
  }
 }
 function updateVisibility(){const p=W.camera.position,range=mobile?96:138;for(const m of root.children){const b=m.userData.courtBounds;if(b)m.visible=Math.hypot(p.x-b.center.x,p.z-b.center.z)<range+b.radius;}}
 updateVisibility();let elapsed=0;W.registerTick(dt=>{elapsed+=dt;if(elapsed>.28){elapsed=0;updateVisibility()}});
 const deps={district:window.LuxDistrict11539,premium:P,nature:window.LuxNature830,graphics:window.LuxGraphics950,worldRealism:window.LuxWorldRealism730,network:R,services:window.LuxCityServices?.buildings||[],doors:Object.values(window.LuxSystems330?.doors||{})};
 const clearance=scanLegacyScene(W,deps,true);
 window.LuxRingCourts85={version:'11.5.85',root,plan,clearance,recovered,updateVisibility,verify:()=>scanLegacyScene(W,deps,false)};
}
