import {footCandidates134} from './residential-foot-candidates-v115134.js';
import {validateCandidate134,footLinkGeometry134} from './residential-foot-links-v115134.js';
import {makeLocalSurfaceIndex} from './neighborhood-detail-plan-v11595.js';
let tries=0;
const timer=setInterval(()=>{
 const W=window.LuxWorld,R=window.LuxRoadNetwork1200,C=window.LuxCollision500,P=window.LuxParking740,A=window.LuxResidentialAccess129;
 if(!W?.scene||!R?.roadPaths||!C||!P?.slots||!A?.ready){if(++tries>300)clearInterval(timer);return}
 clearInterval(timer);if(window.LuxResidentialFoot134)return;
 mount(W,R,C,P,A)
},350);
function mount(W,R,C,P,A){
 const roads=[...R.roadPaths,...(window.LuxNeighborhoodAccess94?.lanes||[])],options={blocked:(x,z,r)=>C.blockedStatic(x,z,r)||C.blockedLocalStreet?.(x,z,r),parking:P.slots,junctions:[...R.junctions,...(window.LuxNeighborhoodAccess94?.lanes||[]).flatMap(r=>r.pts)]};
 const ids=new Set(A.plan.rejected.map(r=>r.id)),todo=footCandidates134.filter(p=>ids.has(p.id)),valid=[],skipped=[],api={ready:false,version:'11.5.134',valid,skipped,maxSliceMs:0,expected:todo.length};window.LuxResidentialFoot134=api;
 let i=0,iter=null;
 function chunk(){
  const start=performance.now();
  // Never run the original exhaustive path search on the game thread.
  // Validate at most a ~3ms slice, independent of movement/rendering.
  do{
   if(i>=todo.length){api.maxSliceMs=Math.max(api.maxSliceMs,performance.now()-start);finish();return}
   const p=todo[i];if(!iter)iter=validateCandidate134(p,W.houseSites[p.id],roads,options);
   const item=iter.next();
   if(item.done){(item.value?valid:skipped).push(p);i++;iter=null;}
  }while(performance.now()-start<3);
  api.maxSliceMs=Math.max(api.maxSliceMs,performance.now()-start);
  setTimeout(chunk,16);
 }
 function finish(){
  const T=W.THREE,root=new T.Group();root.name='LuxResidentialFoot134';
  const mat=new T.MeshStandardMaterial({color:0xbdb9ae,map:W.roadWalkTexture,roughness:.94});
  const bins=new Map(),surfaces=[];
  for(const p of valid){const g=footLinkGeometry134(p);surfaces.push(g);const k=Math.floor(p.home[0]/110)+':'+Math.floor(p.home[1]/110),b=bins.get(k)||{v:[],idx:[]};const n=b.v.length/3;b.v.push(...g.v);b.idx.push(...g.idx.map(i=>i+n));bins.set(k,b)}
  for(const [k,b]of bins){const geo=new T.BufferGeometry(),uv=[];for(let i=0;i<b.v.length;i+=3)uv.push(b.v[i]/2.45,b.v[i+2]/2.45);geo.setAttribute('position',new T.Float32BufferAttribute(b.v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(b.idx);geo.computeVertexNormals();geo.computeBoundingSphere();const m=new T.Mesh(geo,mat);m.name='ResidentialFoot134-'+k;m.castShadow=false;m.receiveShadow=true;root.add(m)}
  const surface=makeLocalSurfaceIndex(surfaces),old=W.localAccessSurfaceHeight;W.localAccessSurfaceHeight=(x,z)=>{const a=old?.(x,z),b=surface.height(x,z);return Number.isFinite(a)?Number.isFinite(b)?Math.max(a,b):a:b};
  // The old straight black slabs lead through obstructions. Once a real
  // pedestrian route is present, hide only its matching old 4.2m slab.
  // Existing near-door stone pads remain; the new path overlaps that pad.
  W.scene.add(root);W.scene.updateMatrixWorld(true);
  const oldMeshes=[];W.scene.traverse(o=>{if(o.isMesh&&o.userData.residentialAccess&&o.geometry?.parameters?.width===4.2)oldMeshes.push(o)});
  let hiddenOld=0;
  for(const p of valid){
   const h=W.houseSites[p.id],dir=[Math.sin(h.rot||0),Math.cos(h.rot||0)],x=h.x+dir[0]*(h.d/2+.45),z=h.z+dir[1]*(h.d/2+.45);
   const mesh=oldMeshes[p.id];if(!mesh||!mesh.visible)continue;
   const start=mesh.localToWorld(new T.Vector3(0,0,-mesh.geometry.parameters.depth/2));
   if(Math.hypot(start.x-x,start.z-z)>.015)continue;
   mesh.visible=false;hiddenOld++;
  }
  api.hiddenOld=hiddenOld;api.root=root;api.ready=true;api.triangles=surface.triangles;api.draws=root.children.length;
 }
 setTimeout(chunk,0)
}
