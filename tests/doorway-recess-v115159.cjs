const assert=require('node:assert/strict');
(async()=>{
 const T=await import(process.env.THREE_TEST_MODULE||'three');
 const {recessedBox}=await import('../doorway-recess-v115159.js');
 let count=0,maxTri=0;
 const dims=[[13,7,11],[14,7,11],[14,7,12],[24,11,19],[28,11,22],[34,12,25],[31,10,23],[22,9,18],[25,10,34],[22,9,27],[34,13,30],[14,8,14],[14,7,14],[14,7,14]];
 for(const [w0,h0,l0] of dims)for(const level of[1,2,3]){
  const scale=1+(level-1)*.16,w=w0*scale,h=h0+(level-1)*1.2,l=l0*scale;
  const g=recessedBox(T,w,h,l);const mesh=new T.Mesh(g,new T.MeshBasicMaterial());mesh.updateMatrixWorld(true);
  assert.equal(g.type,'BoxGeometry');assert.equal(g.parameters.width,w);assert.equal(g.parameters.height,h);assert.equal(g.parameters.depth,l);assert(Math.abs(g.boundingBox.min.x+w/2)<.00001&&Math.abs(g.boundingBox.max.y-h/2)<.00001&&Math.abs(g.boundingBox.max.z-l/2)<.00001);
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,-1),0,3.55);for(const x of[-1.35,-.65,0,.65,1.35])for(const y of[.12,1,1.8,3.5]){
   ray.ray.origin.set(x,y-h/2,l/2+2);assert.equal(ray.intersectObject(mesh).length,0,[w,h,l,x,y]);count++;
  }
  for(const [x,y] of [[-2.0,1.8],[2.0,1.8],[0,4.0]]){ray.ray.origin.set(x,y-h/2,l/2+2);const hit=ray.intersectObject(mesh)[0];assert(hit&&Math.abs(hit.distance-2)<1e-5);count++;}
  ray.far=5;ray.ray.origin.set(0,1.8-h/2,l/2+2);const back=ray.intersectObject(mesh)[0];assert(back&&Math.abs(back.distance-3.65)<1e-5);count++;
  const base=recessedBox(T,w+.5,.42,l+.5,{width:3.16,depth:1.9}),baseMesh=new T.Mesh(base,new T.MeshBasicMaterial());baseMesh.updateMatrixWorld(true);ray.far=3.55;ray.ray.origin.set(0,0,(l+.5)/2+2);assert.equal(ray.intersectObject(baseMesh).length,0);count++;
  maxTri=Math.max(maxTri,g.index.count/3);g.dispose();base.dispose();
 }
 console.log('PASS',count,'geometric portal and unchanged footprint rays for 14 buildings × 3 upgrade levels; max shell triangles',maxTri);
})().catch(e=>{console.error(e);process.exit(1)});
