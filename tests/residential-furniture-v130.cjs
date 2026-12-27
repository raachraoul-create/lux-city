const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const inline=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64'),read=f=>fs.readFileSync(f,'utf8');
 const geo=inline(read('road-geometry-v1153.js')),route=inline(read('transit-route-v1154.js').replace('./road-geometry-v1153.js',geo)),furniture=inline(read('street-furniture-plan-v11569.js').replace('./road-geometry-v1153.js',geo).replace('./transit-route-v1154.js',route)),access128=inline(read('street-access-plan-v115128.js').replace('./road-geometry-v1153.js',geo).replace('./street-furniture-plan-v11569.js',furniture)),access129=inline(read('residential-access-plan-v115129.js').replace('./road-geometry-v1153.js',geo));
 const {residentialFurniture130}=await import(inline(read('residential-furniture-plan-v115130.js').replace('./residential-access-plan-v115129.js',access129).replace('./street-access-plan-v115128.js',access128).replace('./road-geometry-v1153.js',geo).replace('./street-furniture-plan-v11569.js',furniture)));
 const network={roadPaths:[{name:'hauptstrasse',kind:'city',sidewalk:true,width:9.4,pts:[[0,-320],[0,315]]}],junctions:[]};
 const lamps=[{x:10,z:30}],plants=[{x:10,z:270}],homes=[{x:22,z:0,w:8,d:6,rot:-Math.PI/2}],old=[{width:4.2,depth:12,start:[18.55,0],end:[6.55,0]}];
 const out=residentialFurniture130(network,homes,old,lamps,plants,[]);
 assert.equal(out.lamps,lamps);assert.equal(out.plants,plants);assert.equal(out.lampsMoved.length,0);assert.equal(out.plantsMoved.length,0);assert.equal(out.drives.length,0);
 const targetHomes=[[-45,-300],[-60,30],[45,270],[-29,178]].map(([x,z])=>({x,z,w:8,d:6,rot:x>0?-Math.PI/2:Math.PI/2})),records=targetHomes.map(h=>({width:4.2,depth:20,start:[h.x+Math.sin(h.rot)*3.45,h.z],end:[0,h.z]}));
 const guarded=residentialFurniture130(network,targetHomes,records,lamps,plants,[]);
 assert.equal(guarded.lamps,lamps);assert.equal(guarded.plants,plants);assert.equal(guarded.lampsMoved.length,0);
 console.log('PASS guarded exact-world relocation fallback; no arbitrary furniture removal with incomplete/unverified site state');
})().catch(err=>{console.error(err);process.exitCode=1});
