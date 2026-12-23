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
 const fallback=D.generateDistrictLayout({...input,expand:false});assert(fallback.every(b=>!b.infill&&b.h<=65));assert(fallback.length<plan.length);
 assert.equal(D.generateDistrictLayout({roads:[]}).length,0);
 assert.ok(plan.filter(b=>b.zone==='tower').length>=3);
 assert.ok(plan.some(b=>b.zone==='block')&&plan.some(b=>b.zone==='edge'));
 for(const b of plan){
  assert.ok(D.clearsRoadRectangle(b,roads));
  if(!b.infill)assert.ok(D.roadDistance(b.x,b.z,roads)>=Math.hypot(b.w/2,b.d/2)+.85);
  assert.ok(!((b.x===-36 && b.z===-59)||(b.x===31 && b.z===45)||(b.x===-39&&b.z===88)));
  for(const a of plan){if(a===b)continue;const margin=(a.infill||b.infill)?2.45:3.3;assert.ok(Math.abs(a.x-b.x)>=(a.w+b.w)/2+margin || Math.abs(a.z-b.z)>=(a.d+b.d)/2+margin);}
  assert.ok(Number.isFinite(b.h)&&b.h>=6.6&&b.h<=112);
 }
 assert.ok(plan.filter(b=>b.infill).length>=15);assert.ok(plan.filter(b=>b.zone==='tower').length>=12);assert.ok(plan.some(b=>b.h>90));
 const north={pts:[[-100,-20],[100,-20]],width:10,sidewalk:true,closed:false};
 const west={pts:[[-20,-100],[-20,100]],width:10,sidewalk:true,closed:false};
 const lot={x:0,z:0,w:12,d:12,zone:'tower'};
 assert.deepEqual(D.streetFacingFacade(lot,[north]),{alongX:true,side:-1});
 assert.deepEqual(D.streetFacingFacade(lot,[west]),{alongX:false,side:-1});
 assert.deepEqual(D.streetFacingFacade({...lot,x:-40},[north,west]),{alongX:true,side:-1});
 assert.deepEqual(D.streetFacingFacade({...lot,x:-40,z:30},[west]),{alongX:false,side:1});
 assert.equal(D.streetFacingFacade({...lot,zone:'edge'},[north]),null);
 assert.equal(D.streetFacingFacade({...lot,z:40},[north]),null);
 assert.equal(D.streetFacingFacade(lot,[{...north,pts:[[0,0],[0,0]]}]),null);
 console.log('PASS deterministic density gradient, road clearance, protected doors, footprint spacing');
})().catch(e=>{console.error(e);process.exit(1)});
