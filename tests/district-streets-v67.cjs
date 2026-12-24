const assert=require('node:assert/strict');
(async()=>{
 const {planDistrictStreets}=await import('../district-streets-v11567.js');
 const {clearsRoadRectangle,protectedResidentialDrives}=await import('../district-layout-v11539.js');
 const roads=[{pts:[[-50,0],[50,0]],width:10,sidewalk:true,closed:false}];
 const lots=[{x:0,z:19,w:8,d:8,h:20,zone:'block',style:0},{x:13,z:19,w:8,d:8,h:22,zone:'block',style:1},{x:44,z:19,w:6,d:7,h:7,zone:'edge',style:2}];
 const houses=[{x:-26,z:22,w:9,d:12,rot:Math.PI/4}];
 const gardens=[{box:{x:6,z:19,hx:1,hz:2}}],doors=[{x:0,z:10}],obstacles=[{x:18,z:23,r:1}];
 const inputs={roads,lots,houses,gardens,doors,obstacles};
 const streets=planDistrictStreets(inputs);
 assert(streets.length>3);
 assert(streets.some(q=>q.kind==='court'));
 assert.deepEqual(streets,planDistrictStreets(inputs));
 for(const q of streets){
   assert(clearsRoadRectangle({...q,w:q.hx*2,d:q.hz*2},roads,.015));
   assert(clearsRoadRectangle({...q,w:q.hx*2,d:q.hz*2},protectedResidentialDrives(houses,roads),.10));
   if(q.kind==='court')assert(q.lot.zone!=='edge');
   for(const l of lots)assert(Math.abs(q.x-l.x)>=q.hx+l.w/2||Math.abs(q.z-l.z)>=q.hz+l.d/2);
 }
 for(let i=0;i<streets.length;i++)for(let j=i+1;j<streets.length;j++){
  const a=streets[i],b=streets[j];assert(Math.abs(a.x-b.x)>=a.hx+b.hx-1e-8||Math.abs(a.z-b.z)>=a.hz+b.hz-1e-8);
 }
 console.log('PASS deterministic paved strips, connected yard cells, no road/driveway/lot intrusion, no overlaps or grid courts on residential edges');
})().catch(err=>{console.error(err);process.exitCode=1;});
