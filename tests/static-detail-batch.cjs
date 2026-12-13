const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const T=await import(process.env.THREE_TEST_MODULE||'three');
 const source=fs.readFileSync('static-detail-batch-v1156.js','utf8');
 const {batchStaticDetails}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
 const parent=new T.Group(); parent.position.set(6,0,-12); parent.rotation.y=.72;
 const brick=new T.MeshStandardMaterial(),glass=brick.clone();glass.transparent=true;
 const add=(m,x,cast=false)=>{
  const o=new T.Mesh(new T.BoxGeometry(1,2,3),m);o.castShadow=cast;o.receiveShadow=true;
  o.position.set(x,1,1);o.rotation.set(.4,.1,.7);o.scale.set(1+.1*Math.abs(x),.8,1.3);
  parent.add(o);return o;
 };
 const opaque=[add(brick,-4),add(brick,4)],transparent=[add(glass,-1),add(glass,1)];
 const shadow=add(brick,6,true),hidden=add(brick,8);hidden.visible=false;
 parent.updateMatrixWorld(true);
 const positions=[],indices=[],normals=[],uvs=[],n=new T.Matrix3(),v=new T.Vector3();
 let base=0;
 for(const o of opaque){
  const g=o.geometry;n.getNormalMatrix(o.matrixWorld);
  for(let i=0;i<g.attributes.position.count;i++){
   positions.push(...v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(o.matrixWorld));
   normals.push(...v.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(n));
   uvs.push(g.attributes.uv.getX(i),g.attributes.uv.getY(i));
  }
  for(const i of g.index.array)indices.push(i+base);
  base+=g.attributes.position.count;
 }
 assert.equal(batchStaticDetails(T,parent),1);
 assert.equal(batchStaticDetails(T,parent),0);
 assert.equal(parent.children.length,5);
 for(const a of [...transparent,shadow,hidden])assert.equal(a.parent,parent);
 const batch=parent.getObjectByName('LuxStaticFacadeBatch');parent.updateMatrixWorld(true);
 assert.equal(batch.material,brick);assert.equal(batch.receiveShadow,true);assert.equal(batch.castShadow,false);
 const g=batch.geometry,actual=[],ns=[];n.getNormalMatrix(batch.matrixWorld);
 for(let i=0;i<g.attributes.position.count;i++){
  actual.push(...v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(batch.matrixWorld));
  ns.push(...v.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(n));
 }
 for(const [a,b] of [[actual,positions],[ns,normals]])a.forEach((v,i)=>assert.ok(Math.abs(v-b[i])<1e-6));
 assert.deepEqual([...g.attributes.uv.array],uvs);assert.deepEqual([...g.index.array],indices);
 console.log('PASS: positions, normals, texture coordinates, triangle indices, material and shadow flags; transparent and hidden meshes unchanged.');
})().catch(e=>{console.error(e);process.exitCode=1});
