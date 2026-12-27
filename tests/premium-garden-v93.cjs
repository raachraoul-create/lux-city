const assert=require('node:assert/strict');
(async()=>{
 const {planPremiumGardens,samplesOfPremiumStrip}=await import('../premium-garden-plan-v11593.js');
 const h={x:0,z:0,w:12,d:10,rot:0,style:1,garage:true},street={name:'street',pts:[[-40,18],[40,18]],width:8,sidewalk:true,closed:false};
 const blocked=(x,z,r)=>Math.hypot(Math.max(0,Math.abs(x)-6.10),Math.max(0,Math.abs(z)-5.10))<r;
 const p=planPremiumGardens({lots:[h],roads:[street],blocked});
 assert.equal(p.walks.length,1);assert.equal(p.drives.length,1);assert.equal(p.beds.length,1);
 for(const a of [...p.walks,...p.drives]){assert.equal(a.road,'street');assert(Math.abs(a.points.at(-1)[1]-(18-4-1.86))<1e-8);assert(samplesOfPremiumStrip(a,q=>q[1]<14-.22))}
 assert(p.beds[0].x<0,'garage side remains free');
 const obstruct=(x,z,r)=>blocked(x,z,r)||((z>8.3&&z<11.2)&&Math.abs(x)<.8+r);
 const q=planPremiumGardens({lots:[h],roads:[street],blocked:obstruct});assert(!q.walks[0]?.road,'no pavement through a collision');
 const distant=planPremiumGardens({lots:[h],roads:[{...street,pts:[[-50,100],[50,100]]}],blocked});
 assert.equal(distant.walks[0].road,null);assert(distant.walks[0].length<4);
 const rotate={...h,rot:Math.PI/2},other={...street,pts:[[18,-40],[18,40]]},r=planPremiumGardens({lots:[rotate],roads:[other],blocked:(x,z,r)=>blocked(z,x,r)});
 assert.equal(r.walks[0].road,'street');assert(Math.abs(r.walks[0].points.at(-1)[0]-12.14)<1e-6);
 console.log('PASS premium paths connect to real sidewalks, reject blocked geometry, preserve garage approach, no distant pseudo-road, rotated houses');
})().catch(e=>{console.error(e);process.exit(1)});
