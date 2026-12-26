import {planRingApproaches} from './ring-approach-plan-v11584.js';
import {scanLegacyScene} from './legacy-clearance-v11583.js?b=20261226v84';
let attempts=0;
const timer=setInterval(()=>{
 const W=window.LuxWorld,district=window.LuxDistrict11539,premium=window.LuxPremium940,nature=window.LuxNature830,graphics=window.LuxGraphics950,worldRealism=window.LuxWorldRealism730,network=window.LuxRoadNetwork1200,C=window.LuxCollision500;
 if(!window.LuxLegacyCleanup83||!W?.roadWalkTexture||!C||!premium?.ringBlocks||!window.LuxStreets11569||!window.LuxStreetscape11570){if(++attempts>200)clearInterval(timer);return;}
 clearInterval(timer);if(window.LuxRingApproach84)return;
 const paths=planRingApproaches({ring:premium.ringBlocks,roads:network.roadPaths,junctions:network.junctions,blocked:(x,z,r)=>C.blockedStatic(x,z,r)});
 const T=W.THREE,pos=[],uv=[],idx=[];
 for(const p of paths){
  const a=pos.length/3,dx=p.tx*p.halfWidth,dz=p.tz*p.halfWidth;
  for(const[x,z]of[[p.ax+dx,p.az+dz],[p.bx+dx,p.bz+dz],[p.bx-dx,p.bz-dz],[p.ax-dx,p.az-dz]]){pos.push(x,.037,z);uv.push(x/2,z/2)}
  idx.push(a,a+2,a+1,a,a+3,a+2);
 }
 let mesh=null;
 if(pos.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();mesh=new T.Mesh(g,new T.MeshStandardMaterial({map:W.roadWalkTexture,color:0xb6b0a3,roughness:.96}));mesh.name='LuxRingEntranceWalks84';mesh.receiveShadow=true;W.scene.add(mesh);}
 W.ringFootpaths=paths;
 const deps={district,premium,nature,graphics,worldRealism,network,services:window.LuxCityServices?.buildings||[],doors:Object.values(window.LuxSystems330?.doors||{})};
 const clearance=scanLegacyScene(W,deps,true);
 window.LuxRingApproach84={version:'11.5.84',paths,mesh,clearance,verify:()=>scanLegacyScene(W,deps,false)};
},250);
