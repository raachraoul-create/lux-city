const assert=require('node:assert/strict');
(async()=>{
const {planDistrictGardens,planDistrictPlazas}=await import('../district-gardens-v11566.js');
const {clearsRoadRectangle,protectedResidentialDrives}=await import('../district-layout-v11539.js');
const roads=[{pts:[[-50,0],[50,0]],width:10,sidewalk:true,closed:false}];
const lot={x:2,z:20,w:9,d:8,h:7.8,zone:'edge',style:0};
const house={x:28,z:22,w:9,d:12,rot:Math.PI/4};
const inputs={roads,lots:[lot],houses:[house],doors:[{x:2,z:15.5}]};
const plan=planDistrictGardens(inputs);assert.equal(plan.length,2);assert.deepEqual(plan,planDistrictGardens(inputs));
for(const g of plan){
 assert(clearsRoadRectangle({...g.box,w:g.box.hx*2,d:g.box.hz*2},roads,.35));
 assert(clearsRoadRectangle({...g.box,w:g.box.hx*2,d:g.box.hz*2},protectedResidentialDrives([house],roads),.35));
 assert(g.body.length>=6&&g.fine.length>0&&g.plants.length>0&&g.solid.length>2);
 for(const c of g.solid){assert(Math.abs(c.x-g.box.x)+c.hx<=g.box.hx+1e-8);assert(Math.abs(c.z-g.box.z)+c.hz<=g.box.hz+1e-8);assert(Math.abs(c.x-lot.x)>lot.w/2);}
}
const plazas=planDistrictPlazas({...inputs,doors:[],gardens:plan});for(const q of plazas)assert(clearsRoadRectangle({...q,w:q.hx*2,d:q.hz*2},roads,.12));
const blocked=planDistrictGardens({...inputs,obstacles:[{x:-3,z:20,r:6},{x:7,z:20,r:6}]});assert.equal(blocked.length,0);
const tower={...lot,zone:'tower',h:100};assert.equal(planDistrictGardens({...inputs,lots:[tower]}).length,0);
console.log('PASS safe reproducible garden plots, physical fence/planter geometry inside bounds, clear front entrance, road and driveway guards, obstruction rejection, no tower gardens');
})().catch(err=>{console.error(err);process.exitCode=1;});
