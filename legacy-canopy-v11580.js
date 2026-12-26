import {canopyGeometry,canopyMaterial} from './street-canopy-v11577.js';
// One shared original alpha-tested leaf atlas across legacy town/park trees.
// Crossed foliage cards occupy the same tree envelopes instead of solid balls.
const cache=new WeakMap();
function compactCrown(T,mobile,kind){
 const g=canopyGeometry(T,mobile),p=g.attributes.position.array,n=g.attributes.normal.array,uv=g.attributes.uv.array,ix=g.index.array;
 const positions=[],normals=[],tex=[],indices=[];let offset=0;
 const lobes=kind==='hedge'?[[0,0,0,1.48,.93,1.5]]:[[0,.02,0,1.45,1.40,1.40],[-.42,-.19,.08,1.11,1.05,1.06],[.35,-.10,.10,1.21,1.10,1.15],[.06,.39,-.07,1.08,1.07,1.12]];
 for(const [x,y,z,sx,sy,sz] of lobes){
  for(let i=0;i<p.length;i+=3){positions.push(p[i]*sx+x,p[i+1]*sy+y,p[i+2]*sz+z);normals.push(n[i],n[i+1],n[i+2]);}
  tex.push(...uv);for(const j of ix)indices.push(j+offset);offset+=p.length/3;
 }
 const out=new T.BufferGeometry();out.setAttribute('position',new T.Float32BufferAttribute(positions,3));out.setAttribute('normal',new T.Float32BufferAttribute(normals,3));out.setAttribute('uv',new T.Float32BufferAttribute(tex,2));out.setIndex(indices);out.computeBoundingBox();out.computeBoundingSphere();g.dispose();return out;
}
export function legacyCanopy(T,W,mobile){
 const key=W.scene;let entry=cache.get(key);if(entry)return entry;
 const material=canopyMaterial(T,Math.min(mobile?2:4,W.renderer?.capabilities?.getMaxAnisotropy?.()||1));
 const palette=new Map();const single=canopyGeometry(T,mobile),crown=compactCrown(T,mobile,'tree'),hedge=compactCrown(T,mobile,'hedge');
 entry={single,crown,hedge,material(color){if(!palette.has(color)){const m=material.clone();m.color.setHex(color);m.onBeforeCompile=material.onBeforeCompile;m.customProgramCacheKey=material.customProgramCacheKey;m.name='LuxLegacyFoliage80';palette.set(color,m)}return palette.get(color)}};
 cache.set(key,entry);return entry;
}

// A single draw per two- or four-lobed tree, with per-instance tint and
// unchanged local crown positions. The shared leaf material is opaque-cutout.
export function treeLobes(T,foliage,parent,records,shadow=false){
 const mesh=new T.InstancedMesh(foliage.single,foliage.material(0xffffff),records.length);mesh.name='LuxLegacyCrown80';mesh.castShadow=shadow;mesh.receiveShadow=true;
 const d=new T.Object3D(),color=new T.Color();records.forEach(([x,y,z,sx,sy,sz,tint],i)=>{d.position.set(x,y,z);d.scale.set(sx,sy,sz);d.updateMatrix();mesh.setMatrixAt(i,d.matrix);mesh.setColorAt(i,color.setHex(tint));});mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();parent.add(mesh);return mesh;
}
