// Merge opaque decorations of each individual building. Keep transparent glass
// separate for Three.js sorting, and keep building-level frustum culling.
export function batchStaticDetails(T,group,{preserveTagged=false}={}){
 const buckets=new Map();
 for(const mesh of group.children){
  if(!mesh.isMesh||mesh.isInstancedMesh||mesh.children.length||!mesh.visible||
     mesh.material?.transparent||Array.isArray(mesh.material)||!mesh.material||
     (preserveTagged&&Object.keys(mesh.userData||{}).length)||mesh.renderOrder||!mesh.frustumCulled||mesh.onBeforeRender!==T.Object3D.prototype.onBeforeRender||
     mesh.scale.x<=0||mesh.scale.y<=0||mesh.scale.z<=0)continue;
  const g=mesh.geometry,attrs=g.attributes;
  if(!g.index||g.morphAttributes.position||Object.keys(attrs).length!==3||
     attrs.position?.itemSize!==3||attrs.normal?.itemSize!==3||attrs.uv?.itemSize!==2||
     [attrs.position,attrs.normal,attrs.uv].some(a=>a.isInterleavedBufferAttribute||a.normalized)||
     g.drawRange.start!==0||g.drawRange.count!==Infinity)continue;
  let variants=buckets.get(mesh.material);if(!variants){variants=new Map();buckets.set(mesh.material,variants)}
  const key=[mesh.castShadow,mesh.receiveShadow,mesh.layers.mask].join(':');
  if(!variants.has(key))variants.set(key,[]);
  variants.get(key).push(mesh);
 }
 let removed=0;
 const v=new T.Vector3(),normalMatrix=new T.Matrix3();
 for(const variants of buckets.values())for(const meshes of variants.values()){
  if(meshes.length<2)continue;
  const vertices=meshes.reduce((n,m)=>n+m.geometry.attributes.position.count,0);
  const indices=meshes.reduce((n,m)=>n+m.geometry.index.count,0);
  const pos=new Float32Array(vertices*3),norm=new Float32Array(vertices*3),uv=new Float32Array(vertices*2);
  const index=vertices>65535?new Uint32Array(indices):new Uint16Array(indices);
  let base=0,offset=0;
  for(const mesh of meshes){
   const {position,normal,uv:coords}=mesh.geometry.attributes;
   mesh.updateMatrix();normalMatrix.getNormalMatrix(mesh.matrix);
   for(let i=0;i<position.count;i++){
    v.fromBufferAttribute(position,i).applyMatrix4(mesh.matrix).toArray(pos,(base+i)*3);
    v.fromBufferAttribute(normal,i).applyNormalMatrix(normalMatrix).toArray(norm,(base+i)*3);
    uv[(base+i)*2]=coords.getX(i);uv[(base+i)*2+1]=coords.getY(i);
   }
   for(let i=0;i<mesh.geometry.index.count;i++)index[offset++]=base+mesh.geometry.index.getX(i);
   base+=position.count;
  }
  const combined=new T.BufferGeometry();
  combined.setAttribute('position',new T.BufferAttribute(pos,3));
  combined.setAttribute('normal',new T.BufferAttribute(norm,3));
  combined.setAttribute('uv',new T.BufferAttribute(uv,2));
  combined.setIndex(new T.BufferAttribute(index,1));
  const first=meshes[0],mesh=new T.Mesh(combined,first.material);
  mesh.name='LuxStaticFacadeBatch';mesh.castShadow=first.castShadow;mesh.receiveShadow=first.receiveShadow;
  mesh.layers.mask=first.layers.mask;mesh.matrixAutoUpdate=false;
  group.remove(...meshes);group.add(mesh);removed+=meshes.length-1;
 }
 return removed;
}
