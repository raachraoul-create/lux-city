// Late one-time visual cleanup: legacy decorative blades/shrubs only.
// Never move a building, playable path, collider, vehicle or plant bed.
import {makeLegacyClearance} from './legacy-clearance-v11583.js?b=20261226v87';
import {makeLocalSurfaceIndex} from './neighborhood-detail-plan-v11595.js';
export function compactLegacyPlants(T,mesh,check,apply=true){
 const m=new T.Matrix4(),v=new T.Vector3(),scale=new T.Vector3(),q=new T.Quaternion(),c=new T.Color(),removed=[],before=mesh.count;
 let k=0;
 for(let i=0;i<before;i++){
  mesh.getMatrixAt(i,m);m.decompose(v,q,scale);v.applyMatrix4(mesh.matrixWorld);
  const reason=check(v.x,v.z,Math.max(scale.x,scale.z));
  if(reason){removed.push({x:v.x,z:v.z,reason});continue}
  if(apply&&i!==k){mesh.setMatrixAt(k,m);if(mesh.instanceColor){mesh.getColorAt(i,c);mesh.setColorAt(k,c)}}
  k++;
 }
 if(apply&&k!==before){mesh.count=k;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.computeBoundingBox();if(!k)mesh.visible=false;}
 return {name:mesh.name,before,after:k,removed};
}
function active(o){for(let n=o;n;n=n.parent)if(!n.visible||n.userData?.luxStaticSuppressed)return false;return true;}
function surfaceMesh(T,m){const v=[],a=m.geometry?.attributes?.position,idx=m.geometry?.index;
 if(!a)return null;const p=new T.Vector3();for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld);v.push(p.x,p.y,p.z)}
 const indices=idx?Array.from(idx.array):Array.from({length:a.count},(_,i)=>i),out=[];
 for(let i=0;i<indices.length;i+=3){const ns=indices.slice(i,i+3);if(ns.length!==3)continue;
  // Only horizontal/sloping surfaces at grade, never vertical façades/raised roofs.
  const ys=ns.map(n=>v[n*3+1]);if(Math.max(...ys)>.25||Math.min(...ys)<-.15)continue;out.push(...ns)
 }
 return{v,idx:out};
}
const rectHit=(q,x,z,r)=>Math.abs(x-q.x)<q.hx+r&&Math.abs(z-q.z)<q.hz+r;
export function clearHardscapePlants158(W,env,apply=true){
 const T=W.THREE,D=env.LuxDistrict11539,R=env.LuxRoadNetwork1200,N=env.LuxNeighborhoodAccess94,groups=[];
 const region=[...D.streets,...D.paths,...D.walkLinks,...D.plazas];
 const lanes=N?.lanes||[],paths=[...(W.ringFootpaths||[])];
 const prelim=makeLegacyClearance({roads:[...R.roadPaths,...lanes],lots:D.lots,houses:W.houseSites,services:env.LuxCityServices?.buildings||[],paths});
 const slots=env.LuxParking750?.slots||[];
 W.scene.updateMatrixWorld(true);
 // These are the actual remaining legacy driveway polygons (including clipped
 // v148 polygons), physical road/sidewalk ribbons, and retained parking slabs.
 const surfaces=[];
 const offer=m=>{if(!m.isMesh||!m.geometry||m.isInstancedMesh||!active(m))return;const g=surfaceMesh(T,m);if(g?.idx.length)surfaces.push(g)};
 R.root.traverse(m=>{if(W.roadSurfaceMaterials?.includes(m.material)||m.material?.map===W.roadWalkTexture)offer(m)});
 W.scene.traverse(m=>{if(m.userData?.residentialAccess||m.userData?.parkingSurface)offer(m)});
 // Exact surface query for the remaining shaped paths and (new) residential driveways.
 const index=makeLocalSurfaceIndex(surfaces);
 function hit(x,z,r){
  const p=prelim(x,z,r);if(p)return p;
  if(region.some(q=>rectHit(q,x,z,r)))return 'district-paving';
  for(const s of slots){const c=Math.cos(s.rot||0),n=Math.sin(s.rot||0),dx=x-s.x,dz=z-s.z;if(Math.abs(dx*c-dz*n)<1.70+r&&Math.abs(dx*n+dz*c)<2.78+r)return 'parking'}
  const p5=[[x,z],[x+r,z],[x-r,z],[x,z+r],[x,z-r]];
  if(p5.some(([a,b])=>Number.isFinite(W.localAccessSurfaceHeight?.(a,b))||Number.isFinite(index.height(a,b))))return 'actual-path';
  if(env.LuxCitySquare900?.root&&rectHit({x:-150,z:38.2,hx:14,hz:9},x,z,r))return 'town-square';
  // Actual premium property drives and foot links are decorative surfaces
  // separate from the local driving index.
  for(const s of [...(env.LuxPremiumGardens93?.plan?.drives||[]),...(env.LuxPremiumGardens93?.plan?.walks||[])]){
   if(s.points.slice(1).some((b,i)=>{const a=s.points[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<s.half+r}))return 'premium-path'
  }
  return null;
 }
 const candidates=[
  ...env.LuxVisual970.root.children.filter(o=>o.isInstancedMesh&&o.name==='LuxLegacyVergeGrass158'),
  ...env.LuxPremium940.root.children.filter(o=>o.isInstancedMesh&&o.name==='LuxLegacyFieldGrass83'),
  ...env.LuxNature830.root.children.filter(o=>o.isInstancedMesh&&o.name==='LuxLegacyShrub80')
 ];
 for(const m of candidates)groups.push(compactLegacyPlants(T,m,(x,z,s)=>hit(x,z,(m.name==='LuxLegacyShrub80'?.70:.085)*s),apply));
 return {groups,triangles:index.triangles,before:groups.reduce((s,q)=>s+q.before,0),after:groups.reduce((s,q)=>s+q.after,0),removed:groups.reduce((s,q)=>s+q.removed.length,0)};
}
let attempts=0;
if(typeof window!=='undefined'){
 const timer=setInterval(()=>{
  const W=window.LuxWorld;
  if(!W?.scene||!window.LuxDistrict11539||!window.LuxVisual970?.root||!window.LuxNature830?.root||!window.LuxPremium940?.root||!window.LuxLegacyDriveTrim148?.ready||!window.LuxRoadNetwork1200||!window.LuxResidentialFoot134?.ready||!window.LuxCitySquare900?.root){if(++attempts>300)clearInterval(timer);return;}
  clearInterval(timer);if(window.LuxHardscapePlants158)return;
  try{const report=clearHardscapePlants158(W,window,true);window.LuxHardscapePlants158={ready:true,report,verify:()=>clearHardscapePlants158(W,window,false)}}
  catch(e){console.warn('Late hardscape vegetation cleanup skipped',e);window.LuxHardscapePlants158={ready:false,error:String(e)}}
 },220);
}
