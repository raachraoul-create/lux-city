const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 const T=await import(process.env.THREE_TEST_MODULE||'three');
 const helpers=await import('data:text/javascript;base64,'+fs.readFileSync('distant-landscape-v11581.js').toString('base64'));
 const source=fs.readFileSync('world-graphics-v920.js','utf8');
 const block=source.slice(source.indexOf('  // Distant green ridges'),source.indexOf('  // Vegetation'));
 assert.doesNotMatch(block,/obstacles|LuxCollision|onRoad|Math\.random|\brnd\(/);
 for(const mobile of [true,false]){
  const root=new T.Group();
  const W={ground:{material:new T.MeshStandardMaterial()},camera:new T.PerspectiveCamera(58,1,.1,1000)};
  vm.runInNewContext(block,{T,root,mobile,W,...helpers,mat:(color,roughness)=>new T.MeshStandardMaterial({color,roughness}),
    add(geometry,material,x,y,z,parent){
     const m=new T.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m;
    }});
  assert.equal(root.children.length,14);const backdrop=root.getObjectByName('LuxBackdropGround81');assert.equal(backdrop.geometry.index.count/3,8);assert.equal(backdrop.material,W.ground.material);
  const ridges=root.children.filter(group=>group.name==='LuxDistantRidge81');assert.equal(ridges.length,13);
  const all=ridges.flatMap(group=>group.children);
  assert.equal(all.length,26);
  assert.equal(new Set(all.map(mesh=>mesh.geometry)).size,1);
  assert.ok(all.every(mesh=>!mesh.castShadow&&mesh.position.y<0));
  const {geometry:g}=all[0],w=mobile?12:24,h=mobile?6:12;
  assert.equal(g.index.count/3,2*w*(h-1));
  assert.ok([...g.attributes.normal.array].every(Number.isFinite));
  for(let row=1;row<h;row++){
   const ix=row*(w+1)*3;
   assert.deepEqual(g.attributes.normal.array.slice(ix,ix+3),g.attributes.normal.array.slice(ix+3*w,ix+3*(w+1)));
  }
  assert.ok(ridges.every(group=>Math.hypot(group.position.x,group.position.z)>480&&helpers.ridgeOutside(new T.Box3().setFromObject(group))));
  assert.ok([...g.attributes.color.array].every(Number.isFinite));assert.equal(W.camera.far,1800);
 }
 console.log('PASS: distant-only ring, shared geometry, two mobile/desktop meshes per ridge, matched normals at seam, no gameplay/random changes.');
})().catch(err=>{console.error(err);process.exitCode=1});
