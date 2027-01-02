const assert=require('node:assert/strict');
(async()=>{const {actorRoadProjection169,projection,normalJunctionGate}=await import('../emergency-traffic-v115118.js');
 const R={roadPaths:[{name:'hauptstrasse',width:8,pts:[[0,-50],[0,50]]},{name:'weststrasse',width:8,pts:[[-50,0],[50,0]]}],junctions:[[0,0]]};
 const v=(x,z)=>({position:{x,y:0,z},visible:true,rotation:{y:0},userData:{route:[[x,z],[0,0]],routeIndex:0}}),a=v(0,-14),b=v(1,-12),c=v(11,0),W={cars:[a,b,c]},memo=new WeakMap();global.window={LuxEmergency501:{fleet:{}},LuxTraffic861:{mustStopForSignal:()=>false}};
 const first=actorRoadProjection169(R,a,memo);assert.deepEqual(first,projection(R,0,-14));assert.equal(actorRoadProjection169(R,a,memo),first);
 a.position.x=5;a.position.z=-11;const next=actorRoadProjection169(R,a,memo);assert.notEqual(first,next);assert.deepEqual(next,projection(R,5,-11));
 const other={roadPaths:[{name:'hauptstrasse',width:8,pts:[[10,-50],[10,50]]}],junctions:[[0,0]]};assert.deepEqual(actorRoadProjection169(other,a,memo),projection(other,5,-11));assert.notEqual(actorRoadProjection169(other,a,memo),next);
 let seed=5,comparisons=0;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let t=0;t<1000;t++){for(const actor of W.cars){actor.position.x+=(rand()-.5)*8;actor.position.z+=(rand()-.5)*8;actor.visible=rand()>.25;const [dx,dz]=[-actor.position.x,-actor.position.z],d=Math.hypot(dx,dz)||1;assert.equal(normalJunctionGate(W,R,actor,dx/d,dz/d,memo),normalJunctionGate(W,R,actor,dx/d,dz/d));comparisons++;}}
 console.log('PASS '+comparisons+' sequential gate comparisons, exact-position and road-identity cache invalidation');})().catch(e=>{console.error(e);process.exit(1)});
