const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const inline=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
 const read=f=>fs.readFileSync(f,'utf8'),geo=inline(read('road-geometry-v1153.js')),route=inline(read('transit-route-v1154.js').replace('./road-geometry-v1153.js',geo));
 const furniture=inline(read('street-furniture-plan-v11569.js').replace('./road-geometry-v1153.js',geo).replace('./transit-route-v1154.js',route));
 const {planStreetMargins,planStreetPlants}=await import(inline(read('streetscape-plan-v11570.js').replace('./road-geometry-v1153.js',geo).replace('./street-furniture-plan-v11569.js',furniture)));
 const {planStreetFurniture,safeFootprint}=await import(furniture);
 const pts=Array.from({length:81},(_,i)=>[0,-200+i*5]),r={name:'hauptstrasse',sidewalk:true,width:9.4,pts},cross={name:'cross',sidewalk:true,width:9,pts:[[-40,0],[40,0]]};
 const network={roadPaths:[r,cross],junctions:[[0,0]]},f=planStreetFurniture(network),drives=[{name:'drive',pts:[[0,45],[25,45]],width:4.2}];
 const margin=planStreetMargins(network,drives,f.shelters),p=planStreetPlants(network,f);
 assert(margin.curbs.length>60);assert(margin.strips.length>60);assert(p.length>10);
 for(const c of margin.curbs.filter(x=>x.road===r.name))assert(c.footprint.every(([x,z])=>Math.abs(x)>4.7&&Math.hypot(x,z)>14.5&&!(x>=0&&Math.abs(z-45)<2.33)));
 assert(p.every(b=>safeFootprint(network,network.roadPaths.find(r=>r.name===b.road),b.footprint)));
 assert.deepEqual(p,planStreetPlants(network,f));
 assert(planStreetPlants(network,{...f,blocked:(x,z)=>z<0}).every(p=>p.footprint.every(([,z])=>z>=0)));
 assert(!planStreetPlants(network,{...f,blocked:()=>true}).length);
 console.log('PASS geometry-derived curbs, intersection / driveway clearance, plant footprints and deterministic layout');
})().catch(err=>{console.error(err);process.exitCode=1});
