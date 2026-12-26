import {batchStaticDetails} from './static-detail-batch-v1156.js?b=20261226v87';
/* Only authored, immutable MeshStandardMaterial values are interned.
 * Emissive materials are explicitly created once per synchronized light
 * family by the caller, preserving their original time interpolation. */
export function staticMaterialFactory(T){
 const cache=new Map();
 return(c,r=.72,m=.04,e=0,ei=0)=>{
  if(e||ei)return new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:ei});
  const key=[c,r,m].join('|');if(!cache.has(key))cache.set(key,new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:0,emissiveIntensity:0}));
  return cache.get(key);
 };
}
export function propertyStats(groups){
 let meshes=0,triangles=0,tagged=0;const mats=new Set();
 for(const group of groups)group.traverse(o=>{if(!o.isMesh)return;meshes++;const g=o.geometry;triangles+=(g.index?.count||g.attributes.position.count)/3;mats.add(o.material);if(Object.keys(o.userData||{}).length)tagged++;});
 return{groups:groups.length,meshes,triangles,materials:mats.size,tagged};
}
export function batchAuthoredProperty(T,groups){
 const before=propertyStats(groups);let merged=0;
 function visit(g){for(const c of [...g.children])if(!c.isMesh&&!c.isLight&&c.children.length)visit(c);merged+=batchStaticDetails(T,g,{preserveTagged:true});}
 for(const g of groups)visit(g);
 const after=propertyStats(groups);
 return{before,after,merged};
}
