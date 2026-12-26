const assert=require('node:assert/strict');
(async()=>{
 const {planRingCourts,courtLocal,courtPathDistance}=await import('../ring-court-plan-v11585.js');
 const ring=[{x:0,z:30,rot:Math.PI,stats:{w:16,d:10,retail:true}}],paths=[{ax:0,az:24.08,bx:0,bz:6.5,halfWidth:1.05,buildingX:0,buildingZ:30}],roads=[{name:'street',width:10,sidewalk:true,pts:[[-40,0],[40,0]]}];
 const plan=planRingCourts({ring,paths,roads});
 assert.equal(plan.courts.length,1);const c=plan.courts[0];
 assert(c.retail&&c.linked&&c.landing.hx>6);
 assert.equal(c.details.filter(x=>x.kind==='fence').length,2);
 assert.equal(c.details.filter(x=>x.kind==='bed').length,2);
 assert.equal(c.details.filter(x=>x.kind==='bench').length,1);
 assert.equal(c.details.filter(x=>x.kind==='tree').length,1);
 for(const p of plan.solids)for(const u of[-p.hx,0,p.hx])for(const v of[-p.hz,0,p.hz]){
  const[x,z]=courtLocal(p,u,v);assert(courtPathDistance(x,z,paths[0])>1.85);
 }
 assert.equal(planRingCourts({ring,paths,roads,blocked:(x,z)=>z>20&&z<25}).courts.length,0);
 assert.equal(planRingCourts({ring,paths,roads:[...roads,{width:5,sidewalk:false,pts:[[-40,22],[40,22]]}]}).courts.length,0);
 // A closed segment missing from the former open-projection cannot become a court.
 assert.equal(planRingCourts({ring,paths,roads:[{width:3,closed:true,pts:[[-30,22],[-30,45],[30,45],[30,22]]}]}).courts.length,0);
 console.log('PASS ring courts: door landing, side fences, beds, bench and tree; all solid details keep real path free; blocked and closed-road rejection.');
})().catch(e=>{console.error(e);process.exit(1)});
