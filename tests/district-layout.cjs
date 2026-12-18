const assert=require('node:assert/strict');
(async()=>{
 const D=await import('../district-layout-v11539.js');
 const roads=[{pts:[[0,-260],[0,260]],width:10,sidewalk:true,closed:false},{pts:[[-260,-130],[260,-130]],width:10,sidewalk:true,closed:false}];
 const protectedLots=[{x:-36,z:-59,w:16,d:16,rot:Math.PI/4}];
 const doors=[{x:31,z:45}];
 const obs=[{x:-39,z:88,r:8}];
 const input={roads,houses:protectedLots,doors,obstacles:obs};
 const plan=D.generateDistrictLayout(input);
 assert.deepEqual(plan,D.generateDistrictLayout(input));
 assert.equal(D.generateDistrictLayout({roads:[]}).length,0);
 assert.ok(plan.filter(b=>b.zone==='tower').length>=3);
 assert.ok(plan.some(b=>b.zone==='block')&&plan.some(b=>b.zone==='edge'));
 for(const b of plan){
  assert.ok(D.roadDistance(b.x,b.z,roads)>=Math.hypot(b.w/2,b.d/2)+.85);
  assert.ok(!((b.x===-36 && b.z===-59)||(b.x===31 && b.z===45)||(b.x===-39&&b.z===88)));
  for(const a of plan){if(a===b)continue;assert.ok(Math.abs(a.x-b.x)>=(a.w+b.w)/2+3.3 || Math.abs(a.z-b.z)>=(a.d+b.d)/2+3.3);}
  assert.ok(Number.isFinite(b.h)&&b.h>=7.6&&b.h<=65);
 }
 console.log('PASS deterministic density gradient, road clearance, protected doors, footprint spacing');
})().catch(e=>{console.error(e);process.exit(1)});
