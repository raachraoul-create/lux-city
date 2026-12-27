import {planNeighborhoodDetails} from './neighborhood-detail-plan-v11595.js';
import {canopyGeometry,canopyMaterial} from './street-canopy-v11577.js';
let tries=0;
const timer=setInterval(()=>{
 const W=window.LuxWorld,N=window.LuxNeighborhoodAccess94,PG=window.LuxPremiumGardens93,S=window.LuxStreets11569,C=window.LuxCollision500,R=window.LuxRoadNetwork1200;
 if(!W?.scene||!N||!PG||!S?.registerSupplementalLamps||!C||!R){if(++tries>200){clearInterval(timer);if(W)W.localStreetBoxes=[];window.LuxNeighborhoodDetail95={plan:{lamps:[],trees:[]},reason:'Prerequisites unavailable'}}return}
 clearInterval(timer);if(window.LuxNeighborhoodDetail95)return;
 try{mount(W,N,PG,S,C,R)}catch(e){W.localStreetBoxes=[];C.invalidate();window.LuxNeighborhoodDetail95={plan:{lamps:[],trees:[]},reason:String(e)};console.warn('Lux neighborhood verge fixtures skipped',e)}
},250);
function mount(W,N,PG,S,C,R){
 const T=W.THREE,mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
 const plan=planNeighborhoodDetails({lanes:N.lanes||[],roads:R.roadPaths,gardens:PG.plan,blocked:(x,z,r)=>C.blockedStatic(x,z,r)});
 const root=new T.Group();root.name='LuxNeighborhoodDetail95';
 const boxes=[],groups=new Map(),tmp=new T.Object3D(),color=new T.Color();
 const oldCanopy=window.LuxStreetscape11570?.root?.children?.find(m=>m.name?.startsWith('Planting-')&&m.name.endsWith(':crown'));
 const bodyMat=S.root?.children?.find(m=>m.name==='StreetFurniture-body')?.material||new T.MeshStandardMaterial({color:0xffffff,roughness:.48,metalness:.25});
 const soilMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.97}),trunkMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.93});
 const geos={box:new T.BoxGeometry(1,1,1),pole:new T.CylinderGeometry(.5,.5,1,8),ledge:new T.BoxGeometry(1,1,1),trunk:new T.CylinderGeometry(.28,.50,1,7),crown:oldCanopy?.geometry||canopyGeometry(T,mobile),soil:new T.BoxGeometry(1,1,1),shrub:new T.IcosahedronGeometry(.5,0)};
 const mats={box:bodyMat,pole:bodyMat,ledge:S.led,trunk:trunkMat,crown:oldCanopy?.material||canopyMaterial(T,mobile?2:4),soil:soilMat,shrub:soilMat};
 function part(p,k,x,y,z,w,h,d,c,rot=0){
  const key=p.lane+':'+k;if(!groups.has(key))groups.set(key,{kind:k,items:[]});
  groups.get(key).items.push({x,y,z,w,h,d,c,rot});
 }
 const dark=0x323d45,stone=0xa9a79c;
 for(const p of plan.lamps){
  part(p,'box',p.x,.11,p.z,.44,.22,.44,stone);
  part(p,'pole',p.x,.48,p.z,.17,.82,.17,dark);
  part(p,'pole',p.x,2.52,p.z,.105,4.52,.105,dark);
  part(p,'box',p.x-p.side*.87,4.82,p.z,1.76,.08,.08,dark);
  part(p,'box',p.headX,4.79,p.headZ,.65,.14,.29,0x26323a);
  part(p,'ledge',p.headX,4.695,p.headZ,.50,.048,.22,0xffefd0);
  boxes.push({x:p.x,z:p.z,hx:p.halfX,hz:p.halfZ,rot:0,localNeighborhoodDetail:true,kind:'lamp'});
 }
 const greens=[0x476d37,0x5e793f,0x68884a,0x527343],bark=[0x665342,0x786653];
 for(let i=0;i<plan.trees.length;i++){
  const p=plan.trees[i],h=2.40+(i%4)*.12,g=greens[i%greens.length];
  part(p,'soil',p.x,.06,p.z,p.halfX*2,.12,p.halfZ*2,0x938b7c);
  part(p,'soil',p.x,.124,p.z,p.halfX*2-.15,.025,p.halfZ*2-.15,0x584b3b);
  part(p,'trunk',p.x,.137+h/2,p.z,.26,h,.26,bark[i%bark.length]);
  part(p,'crown',p.x,h+1.00,p.z,2.35,2.03,2.18,g,i*.37);
  part(p,'crown',p.x-.58,h+.77,p.z+.22,1.45,1.43,1.47,greens[(i+1)%4],i*.31);
  part(p,'crown',p.x+.64,h+.74,p.z-.14,1.48,1.42,1.52,greens[(i+2)%4],i*.61);
  part(p,'crown',p.x+.12,h+1.58,p.z+.08,1.30,1.25,1.29,g,i*.43);
  for(const z of [-.40,.40])part(p,'shrub',p.x+.43,.25,p.z+z,.35,.30,.34,greens[(i+3)%4]);
  boxes.push({x:p.x,z:p.z,hx:p.halfX,hz:p.halfZ,rot:0,localNeighborhoodDetail:true,kind:'tree'});
 }
 let geometryTriangles=0;
 for(const [key,g] of groups){
  const geo=geos[g.kind],mesh=new T.InstancedMesh(geo,mats[g.kind],g.items.length);mesh.name='NeighborhoodDetail95-'+key;
  for(let i=0;i<g.items.length;i++){const a=g.items[i];tmp.position.set(a.x,a.y,a.z);tmp.rotation.set(0,a.rot,0);tmp.scale.set(a.w,a.h,a.d);tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix);if(g.kind!=='ledge')mesh.setColorAt(i,color.setHex(a.c))}
  mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.receiveShadow=g.kind!=='crown'&&g.kind!=='ledge';mesh.castShadow=false;mesh.computeBoundingSphere();root.add(mesh);geometryTriangles+=(geo.index?.count||geo.attributes.position.count)/3*g.items.length;
 }
 let pools=null;
 if(plan.lamps.length){
  // Exactly the same original projected lighting illusion and texture as the
  // main streets; actual nearest point lights are the existing shared pool.
  pools=new T.InstancedMesh(new T.PlaneGeometry(1,1),S.poolMat,plan.lamps.length);pools.name='NeighborhoodLightPools95';
  for(let i=0;i<plan.lamps.length;i++){const p=plan.lamps[i];tmp.position.set(p.headX,.178,p.headZ);tmp.rotation.set(-Math.PI/2,0,Math.PI/2);tmp.scale.set(12.4,10.2,1);tmp.updateMatrix();pools.setMatrixAt(i,tmp.matrix)}
  pools.instanceMatrix.needsUpdate=true;pools.computeBoundingSphere();pools.renderOrder=2;root.add(pools);
 }
 function update(){if(pools)pools.visible=!!S.pools?.visible;}
 W.localStreetBoxes=boxes;C.invalidate();W.scene.add(root);S.registerSupplementalLamps(plan.lamps);update();
 let age=0;W.registerTick(dt=>{age+=dt;if(age>.4){age=0;update()}});
 window.LuxNeighborhoodDetail95={version:'11.5.95',root,plan,boxes,pools,update,report:()=>({lamps:plan.lamps.length,trees:plan.trees.length,boxes:boxes.length,draws:root.children.length,triangles:geometryTriangles+(pools?plan.lamps.length*2:0),physicalLightCount:S.active.length,supplemental:S.supplementalCount})};
}
