const assert=require('node:assert/strict');
(async()=>{
 const {planRingApproaches}=await import('../ring-approach-plan-v11584.js');
 const ring=[{x:0,z:30,rot:Math.PI,stats:{w:16,d:10}}],road={name:'street',width:10,sidewalk:true,pts:[[-50,0],[50,0]]};
 const paths=planRingApproaches({ring,roads:[road]});assert.equal(paths.length,1);const p=paths[0];assert(Math.abs(p.az-24.08)<.001);assert(Math.abs(p.bz-6.5)<.001);assert(p.length>17&&p.length<18);
 assert.equal(planRingApproaches({ring,roads:[{...road,sidewalk:false}]}).length,0);
 assert.equal(planRingApproaches({ring,roads:[road],blocked:(x,z)=>Math.abs(z-16)<1}).length,0);
 assert.equal(planRingApproaches({ring,roads:[road,{name:'motorway',width:9,sidewalk:false,pts:[[-50,17],[50,17]]}]}).length,0);
 assert.equal(planRingApproaches({ring,roads:[road],junctions:[[0,0]]}).length,0);
 assert.equal(planRingApproaches({ring:[{...ring[0],rot:0}],roads:[road]}).length,0);
 console.log('Ring approach plan: valid direct link, no pavement without sidewalk, blocked crossings, junctions or outward route.');
})().catch(e=>{console.error(e);process.exit(1)});
