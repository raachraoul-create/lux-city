const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
 const dir=path.join(__dirname,'..'), read=n=>fs.readFileSync(path.join(dir,n),'utf8');
 const geo=await import('data:text/javascript;base64,'+Buffer.from(read('road-geometry-v1153.js')).toString('base64'));
 const central={name:'hauptstrasse',width:9.4,pts:[[-5,-34],[-2,-16],[0,0],[1,8],[3,15],[3,31]]};
 const side={name:'suedallee',width:9,pts:[[-28,3],[-13,1],[0,0],[12,-1],[27,2]]};
 for(const road of [central,side]){
  for(const sign of [-1,1]){
   const c=geo.crossingLayout(road,2,sign);assert(c,'each approach has a crossing');
   assert(Math.hypot(c.x,c.z)>9,'crossing must clear the intersection centre');
   assert(geo.roadProjection(road.pts,c.x,c.z).d2<.000001,'crossing centre is on active curve');
   assert(geo.roadProjection(road.pts,c.signal.x,c.signal.z).d2>(road.width/2+.5)**2,'pole sits outside the carriageway');
   assert(Math.abs(c.dx*c.nx+c.dz*c.nz)<1e-8,'stripes are orthogonal to the crossing direction');
   for(const p of c.stripes){
    assert(Math.abs((p.x-c.x)*c.dx+(p.z-c.z)*c.dz)<1e-8,'stripes of one crossing line up');
    assert(Math.sqrt(geo.roadProjection(road.pts,p.x,p.z).d2)+p.width/2<road.width/2,'stripe stays inside road edges');
   }
   assert(geo.isOnCrossing(c,c.x,c.z));
   assert(!geo.isOnCrossing(c,c.x+c.dx*(c.halfLength+.1),c.z+c.dz*(c.halfLength+.1)));
  }
 }
 assert(!read('visual-upgrade-v970.js').includes('function crossing(x,z'));
 assert(!read('city-life-v860.js').includes('signal(x,z,axis,ox,oz'));
 console.log('PASS: layout on four curved approaches; road-fitting stripes; verge signals; test bounds and no legacy duplicate');
})().catch(e=>{console.error(e);process.exitCode=1});
