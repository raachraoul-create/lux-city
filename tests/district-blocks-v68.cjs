const assert=require('node:assert/strict');
(async()=>{
 const {planDistrictBlocks,planDistrictWalkLinks,groundRecess,podiumTerrace}=await import('../district-blocks-v11568.js');
 const {planDistrictStreets}=await import('../district-streets-v11567.js');
 const {clearsRoadRectangle,protectedResidentialDrives}=await import('../district-layout-v11539.js');
 const roads=[{pts:[[-50,0],[50,0]],width:10,sidewalk:true,closed:false},{pts:[[0,-50],[0,-17]],width:8,sidewalk:true,closed:false}];
 const lots=[{x:0,z:19,w:8,d:8,h:20,zone:'block',style:0},{x:13,z:19,w:8,d:8,h:22,zone:'tower',style:1},{x:44,z:19,w:6,d:7,h:7,zone:'edge',style:2}];
 const houses=[{x:-26,z:22,w:9,d:12,rot:Math.PI/4}];
 const gardens=[{box:{x:6,z:19,hx:1,hz:2}}],doors=[{x:0,z:10}],obstacles=[{x:18,z:23,r:1}];
 const input={roads,lots,houses,gardens,doors,obstacles};
 const streets=planDistrictBlocks(input),legacy=planDistrictStreets(input),added=streets.slice(legacy.length);
 const area=p=>p.reduce((n,q)=>n+4*q.hx*q.hz,0);
 assert.deepEqual(streets,planDistrictBlocks(input));
 assert.deepEqual(streets.slice(0,legacy.length),legacy);
 assert(added.length&&area(added)>area(legacy)*.35);
 for(const q of streets){
   assert(clearsRoadRectangle({...q,w:q.hx*2,d:q.hz*2},roads,.015));
   assert(clearsRoadRectangle({...q,w:q.hx*2,d:q.hz*2},protectedResidentialDrives(houses,roads),.10));
   if(q.kind==='blockwalk')assert(q.lot.zone!=='edge');
   for(const l of [...lots,...gardens.map(g=>({...g.box,w:g.box.hx*2,d:g.box.hz*2}))])
    if(q.kind==='blockwalk')assert(Math.abs(q.x-l.x)>=q.hx+l.w/2-1e-8||Math.abs(q.z-l.z)>=q.hz+l.d/2-1e-8);
 }
 for(let i=0;i<streets.length;i++)for(let j=i+1;j<streets.length;j++){
  const a=streets[i],b=streets[j];assert(Math.abs(a.x-b.x)>=a.hx+b.hx-1e-8||Math.abs(a.z-b.z)>=a.hz+b.hz-1e-8);
 }
 const walkRoads=[{pts:Array.from({length:21},(_,i)=>[-50+i*5,0]),width:10,sidewalk:true,closed:false}];
 const walkLots=[{x:0,z:13,w:9,d:8,h:20,zone:'block',style:0},{x:20,z:15,w:8,d:8,h:20,zone:'block',style:1}];
 const links=planDistrictWalkLinks({roads:walkRoads,lots:walkLots});
 assert(links.length===2,links);assert(links[0].hx*2>=6);
 for(const q of links){
   assert(clearsRoadRectangle({...q,w:q.hx*2,d:q.hz*2},walkRoads.map(r=>({...r,sidewalk:false})),.015));
   assert(q.z-q.hz<7.025&&q.z-q.hz>6.55);
 }
 assert.equal(planDistrictWalkLinks({roads:walkRoads,lots:walkLots,junctions:[[0,0],[20,0]]}).length,0);
 const inBounds=(lot,body)=>{for(const [x,y,z,w,h,d] of body){assert([x,y,z,w,h,d].every(Number.isFinite));assert(w>0&&h>0&&d>0);assert(Math.abs(x-lot.x)+w/2<=lot.w/2+1e-8&&Math.abs(z-lot.z)+d/2<=lot.d/2+1e-8);}};
 for(const lot of lots)for(const alongX of [true,false])for(const side of [-1,1]){
  const o=groundRecess(lot,{alongX,side},3,'#ccc');assert(o.depth>=.48);assert(o.body.length===4);inBounds(lot,o.body);
  const a=lot.zone==='tower'?.65:.48,body=o.body[0];assert(Math.abs((alongX?body[2]-lot.z:body[0]-lot.x)+side*a/2)<1e-8);
  inBounds(lot,podiumTerrace(lot,12,[{z:lot.z,d:lot.d*.65}],'#ccc','#ddd'));
 }
 console.log('PASS preserved legacy street plans, larger connected walkable blocks with safe corners, collision-contained storefront recesses and roof terraces');
})().catch(err=>{console.error(err);process.exitCode=1;});
