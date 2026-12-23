const assert=require('node:assert/strict');
(async()=>{
 const {curtainWallPixels,towerComposition,TOWER_TILE_SIZE}=await import('../district-skyline-v11564.js');
 const {clearsRoadRectangle,generateDistrictLayout,protectedResidentialDrives}=await import('../district-layout-v11539.js');
 const p=curtainWallPixels();assert.equal(p.length,TOWER_TILE_SIZE*TOWER_TILE_SIZE*4);assert.deepEqual(p,curtainWallPixels());assert(p.every((v,i)=>i%4!==3||v===255));assert(p[0]<p[(55*TOWER_TILE_SIZE+13)*4]);
 for(const a of [0,1,2,3]){const b={x:22,z:17,w:11,d:14,h:95,arch:a},t=towerComposition(b);let prev=t.podiumH;
 for(const q of t.sections){assert(Math.abs(q.x-b.x)+q.w/2<=b.w/2);assert(Math.abs(q.z-b.z)+q.d/2<=b.d/2);assert(Math.abs(prev-q.y)<1e-8);prev=q.y+q.h;assert(q.h>0);}assert(Math.abs(prev-b.h)<1e-8);}
 const r=[{pts:[[-50,0],[50,0]],width:10,sidewalk:true,closed:false}];
 assert(!clearsRoadRectangle({x:0,z:9,w:7,d:5},r));assert(clearsRoadRectangle({x:0,z:14,w:14,d:5},r));assert(!clearsRoadRectangle({x:0,z:10.2,w:2,d:4},r));
 const diagonal=[{pts:[[-50,-50],[50,50]],width:8,sidewalk:true,closed:false}];assert(!clearsRoadRectangle({x:0,z:3,w:10,d:10},diagonal));assert(clearsRoadRectangle({x:10,z:-22,w:6,d:6},diagonal));
 const houses=[{x:26,z:30,w:9,d:12,rot:Math.PI/4}];const plan=generateDistrictLayout({roads:[...r,...diagonal],houses,doors:[{x:13,z:-27}],obstacles:[{x:-26,z:32,r:4}]});assert(plan.filter(b=>b.infill).every(b=>clearsRoadRectangle(b,[...r,...diagonal,...protectedResidentialDrives(houses,[...r,...diagonal])])));
 console.log('PASS original opaque curtain texture, four setback profiles, preserved footprint, rectangular sidewalk corridor, diagonal road clearance');
})().catch(err=>{console.error(err);process.exitCode=1;});
