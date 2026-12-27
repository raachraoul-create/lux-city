const assert=require('node:assert/strict');
(async()=>{
 const {cloudPixels,skyState,lampSources,closestLampSources}=await import('../atmosphere-plan-v11598.js');
 for(const size of[128,256]){const a=cloudPixels(size),b=cloudPixels(size);assert.equal(a.length,size*size*4);assert.deepEqual(a,b);assert(new Set(a.filter((_,i)=>i%4===0)).size>64);assert(a.filter((_,i)=>i%4===3).every(x=>x===255));}
 assert.throws(()=>cloudPixels(9999));const clear=skyState(13,'clear',8),night=skyState(22,'clear',5),rain=skyState(15,'rain',94),fog=skyState(8,'fog',91);assert(clear.daylight>.98&&clear.stars===0);assert(night.stars>.80&&night.halo>.90);assert(rain.overcast>.8&&rain.stars===0);assert(fog.overcast>.8&&fog.stars===0);assert(skyState(30,'clear',10).daylight===skyState(6,'clear',10).daylight);
 const lamps=lampSources([{headX:12,headZ:3},{headX:12,headZ:3},{headX:56,headZ:4},{headX:NaN,headZ:6}],[{headX:9,headZ:4}]);assert.equal(lamps.length,3);assert.deepEqual(closestLampSources(lamps,10,4,2,20),[{x:9,z:4,y:4.695,kind:'local'},{x:12,z:3,y:4.735,kind:'road'}]);assert.equal(closestLampSources(lamps,180,4).length,0);
 console.log('PASS deterministic bounded original clouds, real hour/weather state, exact emitting heads and nearest bounded pool');
})().catch(e=>{console.error(e);process.exit(1)});
