const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const inline=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
 const read=f=>fs.readFileSync(f,'utf8');
 const geo=inline(read('road-geometry-v1153.js'));
 const route=inline(read('transit-route-v1154.js').replace('./road-geometry-v1153.js',geo));
 const {planStreetFurniture,safeFootprint,nightFactor,localPoint}=await import(inline(read('street-furniture-plan-v11569.js').replace('./road-geometry-v1153.js',geo).replace('./transit-route-v1154.js',route)));
 const r={name:'hauptstrasse',sidewalk:true,width:9.4,pts:[[0,-160],[0,-80],[0,0],[0,80],[0,160]]};
 const cross={name:'cross',sidewalk:true,width:9,pts:[[-40,0],[40,0]]};
 const network={roadPaths:[r,cross],junctions:[[0,0]]};
 const plan=planStreetFurniture(network);
 assert.equal(plan.shelters.length,4);assert(plan.lamps.length>=8);
 assert.deepEqual(plan,planStreetFurniture(network),'deterministic');
 for(const p of [...plan.shelters,...plan.lamps]){
  assert(safeFootprint(network,r,p.footprint));
  assert(p.footprint.every(([x,z])=>Math.abs(x)>6.725||Math.abs(z)>6.525));
 }
 for(const p of plan.shelters){assert(Math.hypot(p.platformX-p.x,p.platformZ-p.z)<8);assert(Math.abs(localPoint(p,0,-1)[0])<Math.abs(p.x))}
 const blocked=planStreetFurniture(network,(x,z)=>z<0);
 assert([...blocked.shelters,...blocked.lamps].every(p=>p.footprint.every(([,z])=>z>=0)));
 assert.equal(nightFactor(12),0);assert.equal(nightFactor(22),1);assert.equal(nightFactor(2),1);assert(nightFactor(19)>.1&&nightFactor(19)<.9);
 assert.deepEqual(planStreetFurniture(null),{shelters:[],lamps:[]});
 console.log('PASS all four synthetic transit stops, safety guards, deterministic layout, night/dawn transition');
})().catch(err=>{console.error(err);process.exitCode=1});
