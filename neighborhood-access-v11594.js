import {planNeighborhoodAccess,inwardEdge} from './neighborhood-access-plan-v11594.js';
import {makeLocalSurfaceIndex} from './neighborhood-detail-plan-v11595.js';
import {localKerbUV126,localKerbVisualPositions126} from './street-finish-v115126.js';
let attempts=0;
const timer=setInterval(()=>{
 const W=window.LuxWorld,G=window.LuxGraphics930,R=window.LuxRoadNetwork1200,C=window.LuxCollision500,S=window.LuxStreetscape11570;
 if(!W?.scene||!G?.premiumLots||!R||!C||!S?.applyNeighborhoodCrossings||!window.LuxRingCourts85||!window.LuxLegacyCleanup83){if(++attempts>200){clearInterval(timer);window.LuxNeighborhoodAccess94={lanes:[],reason:'Prerequisites unavailable'}}return}
 clearInterval(timer);if(window.LuxNeighborhoodAccess94)return;
 try{mount(W,G,R,C,S)}catch(e){window.LuxNeighborhoodAccess94={lanes:[],reason:String(e)};console.warn('Lux private access lane skipped',e)}
},250);
function mount(W,G,R,C,S){
 const lanes=planNeighborhoodAccess({roads:R.roadPaths,lots:G.premiumLots,blocked:(x,z,r)=>C.blockedStatic(x,z,r),junctions:R.junctions});
 if(!lanes.length){window.LuxNeighborhoodAccess94={lanes:[],reason:'No verified clear corridors'};return}
 const T=W.THREE,root=new T.Group();root.name='LuxNeighborhoodAccess94';
 const asphalt=W.roadSurfaceMaterials?.[0]||new T.MeshStandardMaterial({color:0x55595c,roughness:.94});
 const stone=new T.MeshStandardMaterial({color:0xb9b7b0,map:W.roadWalkTexture,roughness:.94}),kerb=new T.MeshStandardMaterial({color:0xe4ded2,map:W.roadKerbTexture||null,roughness:.92,side:T.DoubleSide});
 let triangles=0;const surfaces=[];
 function geo(name,kind,v,uv,idx){
  if(!idx.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();const m=new T.Mesh(g,kind);m.name=name;m.castShadow=false;m.receiveShadow=true;root.add(m);triangles+=idx.length/3;
 }
 function quad(data,vertices,kerbFace=false){const n=data.v.length/3;let i=0,tex=kerbFace?localKerbUV126(vertices):null;for(const [x,y,z]of vertices){data.v.push(x,y,z);data.uv.push(...(tex?tex.slice(i,i+2):[x/2,z/2]));i+=2}const [a,b,c]=vertices,q=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]);data.idx.push(...(q>0?[n,n+2,n+1,n,n+3,n+2]:[n,n+1,n+2,n,n+2,n+3]))}
 const data=()=>({v:[],uv:[],idx:[]});
 const south=R.roadPaths.find(r=>r.name==='suedallee'),north=R.roadPaths.find(r=>r.name==='nordallee');
 for(const lane of lanes){
  const half=lane.width/2,x=lane.x,edge=(r,d,q,e=0)=>inwardEdge(r,q,d,e);
  const road=data(),walk=data(),curb=data(),cross=data();
  function longitudinal(buffer,x1,x2,sa,nb,y){
   const z1=edge(south,1,x1,sa),z2=edge(south,1,x2,sa),z3=edge(north,-1,x2,nb),z4=edge(north,-1,x1,nb);
   quad(buffer,[[x1,y,z1],[x2,y,z2],[x2,y,z3],[x1,y,z4]],buffer===curb);
  }
  // Existing avenues keep their original traffic lanes and markings.
  // Local asphalt reaches only the raised driveway crossings, never overlays the through lane.
  const steps=[{d:0,y:.091},{d:.10,y:.116},{d:.17,y:.153},{d:.26,y:.153},{d:.55,y:.115},{d:2.8,y:.115},{d:3.12,y:.113}];
  longitudinal(road,x-half,x+half,3.12,3.12,.091);
  for(const [r,dir] of [[south,1],[north,-1]])for(let i=1;i<steps.length;i++){
   const a=steps[i-1],b=steps[i],l=x-half,rgt=x+half;
   quad(cross,[[l,a.y,edge(r,dir,l,a.d)],[rgt,a.y,edge(r,dir,rgt,a.d)],[rgt,b.y,edge(r,dir,rgt,b.d)],[l,b.y,edge(r,dir,l,b.d)]]);
  }
  for(const sign of [-1,1]){
   const [l,h]=[x+sign*(half+.275),x+sign*(half+2.025)].sort((a,b)=>a-b);
   longitudinal(walk,l,h,1.98,1.98,.108);
   const [a,b]=[x+sign*(half+.07),x+sign*(half+.27)].sort((a,b)=>a-b);
   longitudinal(curb,a,b,3.15,3.15,.145);
   const inner=x+sign*(half+.07),za=edge(south,1,inner,3.15),zb=edge(north,-1,inner,3.15);
   quad(curb,[[inner,.091,za],[inner,.145,za],[inner,.145,zb],[inner,.091,zb]],true);
  }
  surfaces.push(road,walk,curb,cross);
  geo('NeighborhoodAsphalt94-'+lane.name,asphalt,road.v,road.uv,road.idx);
  geo('NeighborhoodWalk94-'+lane.name,stone,walk.v,walk.uv,walk.idx);
  geo('NeighborhoodKerb94-'+lane.name,kerb,localKerbVisualPositions126(curb.v,lane.x),curb.uv,curb.idx);
  geo('NeighborhoodRaisedCrossing94-'+lane.name,stone,cross.v,cross.uv,cross.idx);
 }
 const surface=makeLocalSurfaceIndex(surfaces);const kerbCuts=S.applyNeighborhoodCrossings(lanes);W.scene.add(root);W.localAccessSurfaceHeight=(x,z)=>surface.height(x,z);
 // Deliberately separate: no change to W.roads or autonomous traffic routes,
 // parking or road generation. This is a genuine private local access road
 // for player-controlled driving and walking on already free geometry.
 W.localAccessRoads=lanes;
 window.LuxNeighborhoodAccess94={version:'11.5.94',lanes,root,triangles,kerbCuts,report:()=>({lanes:lanes.length,metres:lanes.reduce((n,r)=>n+r.length,0),homes:lanes.reduce((n,r)=>n+r.homes.length,0),samples:lanes.reduce((n,r)=>n+r.samples,0),kerbCuts,triangles,surfaceTriangles:surface.triangles,draws:root.children.length})};
}
