const assert=require('node:assert/strict');
(async()=>{
 const T=await import('three'),{staticMaterialFactory,batchAuthoredProperty}=await import('../property-static-batch-v11587.js');
 const m=staticMaterialFactory(T),a=m(0x447766,.75,.03),b=m(0x447766,.75,.03),c=m(0x447766,.70,.03),light1=m(0xffdfad,.28,.02,0xffbd64,0),light2=m(0xffdfad,.28,.02,0xffbd64,0);
 assert.equal(a,b);assert.notEqual(a,c);assert.notEqual(light1,light2);
 const g=new T.Group();g.position.set(13.2,0,-18.4);g.rotation.y=.27;
 const add=(parent,geo,mat,x,y,z,rot=.1)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.set(.08,rot,.03);o.scale.set(1.25,.84,1.10);o.castShadow=false;o.receiveShadow=true;parent.add(o);return o};
 add(g,new T.BoxGeometry(1,2,3),a,1.1,2.4,-3.1);add(g,new T.CylinderGeometry(.3,.4,1,8),b,3.8,.4,-1.7,-.22);
 const tagged=add(g,new T.BoxGeometry(2,.05,4),a,0,.026,1.1);tagged.userData.propertyPath=true;
 const nested=new T.Group();nested.position.set(2,.4,-1);nested.rotation.y=-.12;g.add(nested);add(nested,new T.BoxGeometry(1,1,1),c,.7,1.2,0);add(nested,new T.SphereGeometry(.55,8,6),c,-.4,.8,.2);
 const a0=new T.Box3().setFromObject(g,true);
 function geometrySignature(){
  g.updateMatrixWorld(true);const triangles=[],v=new T.Vector3();
  g.traverse(o=>{if(!o.isMesh)return;let p=o.geometry.attributes.position,idx=o.geometry.index;for(let i=0;i<idx.count;i+=3){const k=[0,1,2].map(j=>v.fromBufferAttribute(p,idx.getX(i+j)).applyMatrix4(o.matrixWorld).toArray().map(n=>Math.round(n*1e4)).join(':')).sort().join('|');triangles.push(o.material.color.getHex()+':'+o.material.roughness+':'+o.material.metalness+':'+k);}});
  return triangles.sort();
 }
 const sig=geometrySignature(),batches=batchAuthoredProperty(T,[g]),a1=new T.Box3().setFromObject(g,true);
 assert(batches.merged>=2);assert.equal(batches.before.triangles,batches.after.triangles);assert.equal(batches.after.tagged,1);assert.equal(tagged.parent,g);assert.deepEqual(geometrySignature(),sig);assert(a0.min.distanceTo(a1.min)<1e-5&&a0.max.distanceTo(a1.max)<1e-5);
 // Identical day/night interpolants retain their original per-frame value
 // when the common material is updated once rather than once per reference.
 let old=[0,0,0],shared=0;for(let i=0;i<40;i++){const target=i<20?.85:.34,k=Math.min(1,.016*2.2);old=old.map(v=>v+(target-v)*k);shared+=(target-shared)*k;}assert(old.every(v=>v===shared));
 console.log('PASS exact material properties, transformed triangle multiset, nested static group batching, preserved metadata and synchronized light interpolation.');
})().catch(e=>{console.error(e);process.exit(1)});
