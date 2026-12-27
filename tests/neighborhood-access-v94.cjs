const assert=require('node:assert/strict');
(async()=>{
 const {planNeighborhoodAccess,inwardEdge,cutNeighborhoodKerbs}=await import('../neighborhood-access-plan-v11594.js');
 const south={name:'suedallee',pts:[[-300,-130],[0,-130],[300,-130]],width:9,sidewalk:true},north={name:'nordallee',pts:[[-300,135],[0,135],[300,135]],width:9,sidewalk:true};
 const homes=[-268,-222,222,268].flatMap(x=>[-100,-48,4,56,108].map(z=>({x,z,rot:Math.PI/2})));
 const lanes=planNeighborhoodAccess({roads:[south,north],lots:homes});assert.equal(lanes.length,2);assert.equal(lanes[0].homes.length,10);assert.equal(lanes[1].homes.length,10);assert.equal(lanes[0].pts[0][1],-125.5);assert.equal(lanes[0].pts[1][1],130.5);assert(lanes[0].samples>10000);
 assert.equal(inwardEdge(south,-245,1,2.025),-123.475);
 const rejected=planNeighborhoodAccess({roads:[south,north],lots:homes,blocked:(x,z,r)=>Math.hypot(x-245.2,z-30.1)<r+.15});assert.equal(rejected.length,1);assert.equal(rejected[0].x,-245);
 const span=(z,a,b)=>({road:'suedallee',a:[a,z],b:[a,z+.2],c:[b,z+.2],d:[b,z],footprint:[[a,z],[b,z]]});
 const facing=span(-125.4,-251,-239),far=span(-134.8,-251,-239),other=span(-125.4,-220,-214);
 const r=cutNeighborhoodKerbs([facing,far,other],lanes);assert.equal(r.changed.length,1);assert.equal(r.entries.length,4);assert(r.entries.includes(far)&&r.entries.includes(other));const cut=r.entries.filter(e=>e!==far&&e!==other);
 assert(cut.every(p=>[p.a,p.b,p.c,p.d].every(q=>q[0]<=-247.86+1e-8||q[0]>=-242.14-1e-8)));
 assert(cut.some(p=>Math.abs(p.d[0]+247.86)<1e-8)&&cut.some(p=>Math.abs(p.a[0]+242.14)<1e-8));
 const inv={...facing,a:facing.d,b:facing.c,c:facing.b,d:facing.a};assert.equal(cutNeighborhoodKerbs([inv],lanes).entries.length,2);
 console.log('PASS full-width residential access clearance, exact avenue edges, obstruction rejects lane, clipped facing kerb only and reverse span support');
})().catch(e=>{console.error(e);process.exit(1)});
