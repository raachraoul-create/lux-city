import {residentialAccessPlans129,drivewaySurfaces129} from './residential-access-plan-v115129.js';
import {drivewayFinish131} from './driveway-finish-v115131.js';
import {makeLocalSurfaceIndex} from './neighborhood-detail-plan-v11595.js';
let tries=0;
const timer=setInterval(()=>{
 const W=window.LuxWorld,R=window.LuxRoadNetwork1200,C=window.LuxCollision500,S=window.LuxStreetscape11570,P=window.LuxParking740;
 if(!W?.scene||!R?.roadPaths||!C||!S?.applyResidentialCrossings129||!P?.slots||!window.LuxDirectory124?.ready||!window.LuxShelterAccess108?.ready||!window.LuxEmergencyAccess115?.ready||!window.LuxPremiumGardens93){if(++tries>300)clearInterval(timer);return}
 clearInterval(timer);if(window.LuxResidentialAccess129)return;
 try{mount(W,R,C,S,P)}catch(e){window.LuxResidentialAccess129={ready:false,reason:String(e)};console.warn('Original residential access retained',e)}
},280);
function mount(W,R,C,S,P){
 const T=W.THREE,meshes=[];W.scene.updateMatrixWorld(true);
 W.scene.traverse(o=>{if(o.isMesh&&o.userData.residentialAccess&&o.geometry?.parameters?.width===4.2)meshes.push(o)});
 const records=meshes.map(o=>{const {width,depth}=o.geometry.parameters,p=o.localToWorld(new T.Vector3(0,0,-depth/2)),q=o.localToWorld(new T.Vector3(0,0,depth/2));return{width,depth,start:[p.x,p.z],end:[q.x,q.z]}});
 const plan=residentialAccessPlans129(W.houseSites,records,R.roadPaths,{blocked:(x,z,r)=>C.blockedStatic(x,z,r)||C.blockedLocalStreet?.(x,z,r),carBlocked:(x,z,rot)=>(C.solidVehicleDepth?.(x,z,rot,1.11,2.50)||0)>1e-6,parking:P.slots,junctions:R.junctions});
 if(!plan.accepted.length){window.LuxResidentialAccess129={ready:false,reason:'No verified existing approach',plan};return}
 const root=new T.Group();root.name='LuxResidentialAccess129';
 const asphalt=new T.MeshStandardMaterial({color:0xffffff,map:W.roadWalkTexture,vertexColors:true,roughness:.96});
 const stone=new T.MeshStandardMaterial({color:0xb9b7b0,map:W.roadWalkTexture,roughness:.94});
 const border=new T.MeshStandardMaterial({color:0x777a72,roughness:.92,map:W.roadWalkTexture});
 const bins=new Map(),surfaces=[];
 const mats={road:asphalt,crossing:stone,edge:border};
 for(const p of plan.accepted){
  const g=drivewaySurfaces129(p);surfaces.push(g.road,g.crossing,g.edge);
  for(const [k,q] of Object.entries({...g,road:drivewayFinish131(p)})){const id=Math.floor((p.origin[0]+87)/175)+':'+Math.floor((p.origin[1]+87)/175)+':'+k;
   if(!bins.has(id))bins.set(id,{kind:k,v:[],idx:[],uv:[],colors:[]});const b=bins.get(id),n=b.v.length/3;b.v.push(...q.v);if(k==='road'){b.uv.push(...q.uv);b.colors.push(...q.colors)}b.idx.push(...q.idx.map(i=>i+n))}
 }
 let tris=0;
 for(const [key,b]of bins){const geo=new T.BufferGeometry(),uv=[];for(let i=0;i<b.v.length;i+=3)uv.push(b.v[i]/(b.kind==='road'?5.2:2.45),b.v[i+2]/(b.kind==='road'?5.2:2.45));geo.setAttribute('position',new T.Float32BufferAttribute(b.v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(b.kind==='road'?b.uv:uv,2));if(b.kind==='road')geo.setAttribute('color',new T.Float32BufferAttribute(b.colors,3));geo.setIndex(b.idx);geo.computeVertexNormals();geo.computeBoundingSphere();const m=new T.Mesh(geo,mats[b.kind]);m.name='ResidentialAccess129-'+key;m.receiveShadow=true;m.castShadow=false;root.add(m);tris+=b.idx.length/3}
 const surface=makeLocalSurfaceIndex(surfaces),cut=S.applyResidentialCrossings129(plan.accepted.map(p=>p.crossing));
 // Only hide old visuals after a fully meshed, surface-indexed replacement
 // exists. All unverified approaches remain exactly as before.
 W.scene.add(root);for(const p of plan.accepted)meshes[p.id].visible=false;
 const old=W.localAccessSurfaceHeight;W.localAccessSurfaceHeight=(x,z)=>{const a=old?.(x,z),b=surface.height(x,z);return Number.isFinite(a)?Number.isFinite(b)?Math.max(a,b):a:b};
 window.LuxResidentialAccess129={ready:true,version:'11.5.131',root,plan,cut,report:()=>({accepted:plan.accepted.length,rejected:plan.rejected.length,draws:root.children.length,triangles:tris,cut,oldVisible:meshes.filter(o=>o.visible).length})};
}
