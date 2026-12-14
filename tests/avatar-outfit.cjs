const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 const T=await import(process.env.THREE_TEST_MODULE||'three');
 const source=fs.readFileSync('avatar-jacket-v11520.js','utf8');
 const {jacketGeometry,shoeGeometry}=vm.runInNewContext(source.replace(/\bexport /g,'')+'\n;({jacketGeometry,shoeGeometry})');
 const a=jacketGeometry(T,false),b=jacketGeometry(T,true);
 for(const g of [a,b,shoeGeometry(T),shoeGeometry(T,true)]){
  assert.ok(g.index.count>0);
  assert.ok([...g.attributes.normal.array,...g.attributes.position.array].every(Number.isFinite));
  g.computeBoundingBox();assert.ok(g.boundingBox.min.y<g.boundingBox.max.y);
 }
 assert.ok(b.boundingBox.max.x<a.boundingBox.max.x);
 assert.equal(a.index.count,b.index.count);
 assert.ok(a.attributes.uv&&a.attributes.uv.count===a.attributes.position.count);
 assert.ok(Math.abs(shoeGeometry(T,true).attributes.position.getY(0)+.061)<1e-5);
 for(let row=0;row<9;row++){
  const n=a.attributes.normal.array,k=row*21*3;
  assert.deepEqual(n.slice(k,k+3),n.slice(k+60,k+63));
 }
 const rig=fs.readFileSync('avatar-realism-v720.js','utf8');
 assert.match(rig,/ft.position.set\(0,-\.335,\.067\)/);
 assert.match(rig,/L\.legs\.push\(leg\);lowerLegs\.push\(ll\);feet\.push\(ft\)/);
 assert.match(rig,/p\.userData\.humanHeight=1\.82/);
 console.log('PASS: fabric/sneaker meshes finite, seamless and dimensioned for both body profiles; existing foot pivots, leg hierarchy and height preserved.');
})().catch(err=>{console.error(err);process.exitCode=1});
