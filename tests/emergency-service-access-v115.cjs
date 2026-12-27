const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const {roundedServicePath,serviceAccessPlans,cutServiceKerbs}=await import('../emergency-access-plan-v115115.js');
 const roads=[{name:'oststrasse',pts:[[118.7,-250],[118.7,-150]],width:8.8},{name:'weststrasse',pts:[[-124.9,-120],[-124.9,0]],width:8.8}];
 const snapshot=JSON.stringify(roads),plan=serviceAccessPlans({roads});
 assert.equal(plan.lanes.length,2);assert.equal(plan.rejected.length,0);assert.equal(JSON.stringify(roads),snapshot);
 for(const l of plan.lanes){assert.deepEqual(l.pts[0],l.base);assert.ok(Math.hypot(l.pts.at(-1)[0]-l.entry[0],l.pts.at(-1)[1]-l.entry[1])<1e-8);assert(l.samples>50);assert(l.pts.every((p,i)=>!i||Math.hypot(p[0]-l.pts[i-1][0],p[1]-l.pts[i-1][1])<=.451));assert(l.crossing.half>2.3)}
 const blocked=serviceAccessPlans({roads,blocked:(x,z,r)=>x>90&&x<100&&z>-202&&z<-198&&r>2.3});assert.equal(blocked.lanes.length,1);assert.equal(blocked.rejected[0].id,'police');
 const garden=serviceAccessPlans({roads,protectedGarden:(x,z,r)=>x<-180&&x>-210&&z>-65&&z<-48&&r>2.3});assert.equal(garden.lanes.length,1);assert.equal(garden.rejected[0].id,'hospital');
 // Exact old curb span partly clipped only on the entry-facing side.
 const span={road:'oststrasse',a:[114.2,-206],b:[114.0,-206],c:[114.0,-194],d:[114.2,-194]},opp={road:'oststrasse',a:[123.2,-206],b:[123.4,-206],c:[123.4,-194],d:[123.2,-194]},far={road:'oststrasse',a:[114.2,-225],b:[114,-225],c:[114,-220],d:[114.2,-220]},wrong={...span,road:'weststrasse'};
 const input=[span,opp,far,wrong],orig=JSON.stringify(input),cut=cutServiceKerbs(input,[plan.lanes[0].crossing]);assert.equal(JSON.stringify(input),orig);assert.deepEqual(cut.changed,[span]);assert.equal(cut.entries.length,5);assert(cut.entries.includes(opp)&&cut.entries.includes(far)&&cut.entries.includes(wrong));
 const pieces=cut.entries.filter(x=>x.road==='oststrasse'&&x!==opp&&x!==far);assert.equal(pieces.length,2);assert(pieces.every(p=>[p.a,p.b,p.c,p.d].every(v=>Math.abs(v[1]-plan.lanes[0].crossing.z)>=plan.lanes[0].crossing.half-1e-8)));
 const poly=[[0,0],[0,6],[9,6]],r=roundedServicePath(poly);assert.deepEqual(r[0],poly[0]);assert.deepEqual(r.at(-1),poly.at(-1));assert(r.length>20);
 const s=fs.readFileSync('emergency-access-v115115.js','utf8'),controller=fs.readFileSync('emergency-v501.js','utf8');assert(s.includes('W.roadSurfaceMaterials[0]'));assert(s.includes('S.applyServiceCrossings115'));assert(s.includes('protectedGarden:nearGarden'));assert(controller.includes("f.job!=='Feuerwehr'&&f.planned115"));assert(controller.includes("f.job==='Feuerwehr'&&f.planned114"));assert(controller.includes('if(!plan)return false;f.planned115=plan'));
 console.log('PASS actual service-road planning, full-width and protected garden rejection, precise one-side curb clipping, input preservation, existing fire route retained');
})().catch(e=>{console.error(e);process.exit(1)});
