const assert=require('node:assert/strict');
(async()=>{
 const T=await import('three'),{residentialBoundaryPlan,attachResidentialBoundary,simplifiedBoundary,installResidentialBoundaryLOD,HOUSE_GATE_WIDTH}=await import('../residential-boundary-v11590.js');
 for(const mobile of[false,true])for(const w of[11,12.7,14.4,16.1])for(const d of[9,10.6,12.2])for(let style=0;style<4;style++){
  const plan=residentialBoundaryPlan(w,d,style,style+3,mobile),all=[...plan.front,...plan.sideBack];
  assert.equal(plan.gateWidth,3.2);assert.equal(plan.halfWidth,(w+5)/2);assert.equal(plan.halfDepth,(d+6)/2);
  assert(all.length<(mobile?120:180));
  for(const b of all){
   assert(b.sx>0&&b.sy>0&&b.sz>0&&b.y-b.sy/2>=-1e-8);
   assert(Math.abs(b.x)+b.sx/2<=plan.halfWidth+.070001);assert(Math.abs(b.z)+b.sz/2<=plan.halfDepth+.070001);
  }
  assert(plan.front.every(b=>Math.abs(b.x)-b.sx/2>=HOUSE_GATE_WIDTH/2-1e-8),'all front parts outside 3.2m clear entry');
  assert.equal(plan.front.filter(b=>b.kind==='post'&&Math.abs(Math.abs(b.x)-1.67)<1e-6).length,2);
  assert(all.filter(b=>b.kind==='post').every(b=>Math.abs(b.y-b.sy/2)<1e-8),'every post grounded');
  const p=all.filter(b=>b.kind==='post').map(b=>b.x.toFixed(5)+','+b.z.toFixed(5));assert.equal(p.length,new Set(p).size,'corner posts deduplicate');
  const root=new T.Group(),gate=new T.Group();root.add(gate);const made=attachResidentialBoundary(T,root,gate,{w,d,style},style+3,mobile);
  const meshes=[];root.traverse(o=>{if(o.isMesh)meshes.push(o)});assert.equal(meshes.length,2);assert(meshes.every(m=>m.isInstancedMesh&&m.instanceColor));
  assert.equal(meshes.reduce((s,m)=>s+m.count,0),all.length);assert.equal(meshes[0].geometry,meshes[1].geometry);
  const front=gate.children[0],M=new T.Matrix4(),v=new T.Vector3(),pattr=front.geometry.attributes.position;
  for(let i=0;i<front.count;i++){front.getMatrixAt(i,M);for(let j=0;j<pattr.count;j++)assert(Math.abs(v.fromBufferAttribute(pattr,j).applyMatrix4(M).x)>=1.6-1e-5)}
  assert.deepEqual(made,plan);const far=simplifiedBoundary(plan);assert(far.length<all.length);assert(far.filter(b=>Math.abs(b.z-plan.halfDepth)<1e-8).every(b=>Math.abs(b.x)-b.sx/2>=1.6-1e-8));
 }
 const scene=new T.Scene(),player=new T.Object3D(),sites=[];
 for(let i=0;i<5;i++){let site={x:i*80,z:0,w:11,d:9,style:i%4,rot:0},parent=new T.Group(),gate=new T.Group();parent.position.set(site.x,0,site.z);parent.add(gate);scene.add(parent);attachResidentialBoundary(T,parent,gate,site,i,true);sites.push(site);}
 const lod=installResidentialBoundaryLOD(T,scene,sites,player,true);assert(lod.report().nearLots>0&&lod.report().farLots>0);assert.equal(lod.report().nearLots+lod.report().farLots,5);
 player.position.set(900,0,900);lod.update(true);assert.equal(lod.report().nearLots,0);assert.equal(lod.report().farLots,5);player.position.set(0,0,0);lod.update(true);assert(lod.report().nearLots>0);
 console.log('96 dimensional/style/device cases: grounded posts, exact gate, stable lot bounds, two instance draws per house PASS');
})().catch(e=>{console.error(e);process.exit(1)});
