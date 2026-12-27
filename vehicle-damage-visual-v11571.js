import {readDamage,deformBodyPoint} from './vehicle-damage-v11571.js?b=parts71b';
import {triangleLost,installDamageDebris} from './vehicle-damage-parts-v11571b.js?b=20261227v95';
const CACHE=new WeakMap();
const external=/^(Paint_|Gap|Arch|Under|Trim|Chrome|Plastic|Grille|Mesh_|Lens|LED|Lamp_|Projector|Reflector|Plate|Seal|Carbon)/;
function prep(T,car,root,hero){
 car.updateMatrixWorld(true);const inverse=car.matrixWorld.clone().invert();
 const records=[],v=new T.Vector3(),min=new T.Vector3(Infinity,Infinity,Infinity),max=new T.Vector3(-Infinity,-Infinity,-Infinity);
 const body=hero?root.getObjectByName('Body'):root;
 if(!body)return null;
 body.traverse(n=>{
  if(!n.isMesh||!n.geometry?.attributes?.position)return;
  const materials=(Array.isArray(n.material)?n.material:[n.material]).filter(Boolean);
  if(hero&&!materials.some(m=>external.test(m.name||'')))return;
  if(!hero&&/Roof|Glazing|Window/.test(n.name))return;
  const position=n.geometry.attributes.position,relative=inverse.clone().multiply(n.matrixWorld),back=relative.clone().invert(),base=new Float32Array(position.array),canonical=new Float32Array(base.length);
  for(let i=0;i<position.count;i++){v.fromBufferAttribute(position,i).applyMatrix4(relative);canonical.set([v.x,v.y,v.z],i*3);min.min(v);max.max(v)}
  const paint=hero?materials.some(m=>(m.name||'').startsWith('Paint_')):materials.some(m=>m===root.userData.bodyPaint);
  records.push({n,position,base,canonical,back,paint,materialName:hero?(materials[0]?.name||''):n.name,originalNormal:n.geometry.attributes.normal?new Float32Array(n.geometry.attributes.normal.array):null});
 });
 if(!records.length||!Number.isFinite(max.z))return null;
 const bounds={halfLength:Math.max(Math.abs(min.z),Math.abs(max.z)),halfWidth:Math.max(Math.abs(min.x),Math.abs(max.x)),height:Math.max(max.y,1.2)};
 // Only records with actual end vertices need color/normal work; no model copy,
 // no extra draw call and no per-frame mesh rebuild.
 const ends=records.filter(r=>{for(let i=2;i<r.canonical.length;i+=3)if(Math.abs(r.canonical[i])>bounds.halfLength*.52)return true;return false});
 // Defensively isolate the damaged geometry from any other instance. GLTF
 // assets are already one fresh player-only load, but this also protects
 // fallback meshes or future sharing. Dispose replaced unique GPU geometry,
 // never a geometry still referenced by another scene mesh.
 const geometryRefs=new Map(),materialRefs=new Map();
 (car.parent||car).traverse(n=>{if(n.isMesh){if(n.geometry)geometryRefs.set(n.geometry,(geometryRefs.get(n.geometry)||0)+1);for(const mat of (Array.isArray(n.material)?n.material:[n.material]))if(mat)materialRefs.set(mat,(materialRefs.get(mat)||0)+1)}});
 for(const r of ends){const original=r.n.geometry;r.n.geometry=original.clone();r.position=r.n.geometry.attributes.position;r.originalIndex=r.n.geometry.index?.array.slice()||null;const remaining=(geometryRefs.get(original)||1)-1;geometryRefs.set(original,remaining);if(remaining===0)original.dispose()}
 // Vertex-color damage also must be instance-owned. Clone only the affected
 // paint materials and remap every mesh on this particular body that uses
 // them, preserving authored maps/reflections. Other car materials remain
 // unchanged. The hero loader remaps its own paint references below.
 const materialRemap=new Map();
 for(const r of ends.filter(r=>r.paint))for(const mat of (Array.isArray(r.n.material)?r.n.material:[r.n.material]))if(mat&&!materialRemap.has(mat)){const clone=mat.clone();materialRemap.set(mat,clone)}
 root.traverse(n=>{if(!n.isMesh)return;const replace=mat=>{const clone=materialRemap.get(mat);if(!clone)return mat;materialRefs.set(mat,(materialRefs.get(mat)||1)-1);return clone};n.material=Array.isArray(n.material)?n.material.map(replace):replace(n.material)});
 for(const [old] of materialRemap)if((materialRefs.get(old)||0)===0)old.dispose();
 if(materialRemap.has(root.userData.bodyPaint))root.userData.bodyPaint=materialRemap.get(root.userData.bodyPaint);
 return {bounds,records:ends,last:null,changedVertices:0,lostTriangles:0,materialRemap,geometryClones:ends.length};
}
export function updateDamageVisual(T,car,root,v,hero=false){
 if(!root)return null;
 const d=readDamage(v),key=d.front.toFixed(3)+':'+d.rear.toFixed(3),active=d.front>.005||d.rear>.005;
 let cache=CACHE.get(root);
 if(!cache&&!active)return null;
 if(active)installDamageDebris(T,car);
 if(!cache){cache=prep(T,car,root,hero);if(!cache)return null;CACHE.set(root,cache)}
 if(cache.last===key)return cache;
 cache.last=key;cache.changedVertices=0;cache.lostTriangles=0;
 const vec=new T.Vector3();
 for(const r of cache.records){
  const geom=r.n.geometry,p=r.position;
  if(!active)p.array.set(r.base);
  let color=geom.attributes.color;
  if(r.paint&&!color&&active){color=new T.BufferAttribute(new Float32Array(p.count*3).fill(1),3);geom.setAttribute('color',color);for(const mat of (Array.isArray(r.n.material)?r.n.material:[r.n.material]))if(mat&&!mat.vertexColors){mat.vertexColors=true;mat.needsUpdate=true}}
  if(color&&r.paint)color.array.fill(1);
  if(active)for(let i=0;i<p.count;i++){
   const j=i*3,pt=deformBodyPoint(r.canonical[j],r.canonical[j+1],r.canonical[j+2],cache.bounds,d);
   if(pt.amount>.0001){vec.set(pt.x,pt.y,pt.z).applyMatrix4(r.back);p.setXYZ(i,vec.x,vec.y,vec.z);cache.changedVertices++}
   else p.setXYZ(i,r.base[j],r.base[j+1],r.base[j+2]);
   if(color&&r.paint&&pt.amount>.0001)color.setXYZ(i,pt.shade,pt.shade*.995,pt.shade*.98);
  }
  // Degenerate selected end-panel triangles without changing render index
  // count. Repair copies the exact original indices. No vertex or material
  // mutation of another instance, and wheels/roof are never cut.
  const oi=r.originalIndex,source=oi||new Uint32Array(p.count).map((_,i)=>i);
  if(active){
   let idx=geom.index;if(!idx){geom.setIndex(new T.BufferAttribute(source.slice(),1));idx=geom.index}
   const a=idx.array;a.set(source);
   for(let j=0;j+2<source.length;j+=3){const i0=source[j]*3,i1=source[j+1]*3,i2=source[j+2]*3,c=r.canonical;
    if(triangleLost(r.materialName,r.paint,(c[i0]+c[i1]+c[i2])/3,(c[i0+1]+c[i1+1]+c[i2+1])/3,(c[i0+2]+c[i1+2]+c[i2+2])/3,cache.bounds,d,hero)){
     a[j+1]=a[j];a[j+2]=a[j];cache.lostTriangles++;
    }
   }
   idx.needsUpdate=true;
  }else if(oi&&geom.index){geom.index.array.set(oi);geom.index.needsUpdate=true}else if(!oi&&geom.index)geom.setIndex(null);
  if(color&&r.paint)color.needsUpdate=true;
  p.needsUpdate=true;
  if(!active&&r.originalNormal&&geom.attributes.normal){geom.attributes.normal.array.set(r.originalNormal);geom.attributes.normal.needsUpdate=true}
  else geom.computeVertexNormals();
  geom.computeBoundingSphere();if(geom.boundingBox)geom.computeBoundingBox();
 }
 return cache;
}
