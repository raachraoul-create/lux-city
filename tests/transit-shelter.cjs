const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const inline=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
 const src=f=>fs.readFileSync(f,'utf8');
 const geo=inline(src('road-geometry-v1153.js'));
 const route=inline(src('transit-route-v1154.js').replace('./road-geometry-v1153.js',geo));
 const {transitShelters}=await import(inline(src('transit-shelter-v11533.js').replace('./road-geometry-v1153.js',geo).replace('./transit-route-v1154.js',route)));
 const r={name:'hauptstrasse',sidewalk:true,width:9.4,pts:[[0,-160],[0,-80],[0,0],[0,80],[0,160]]};
 const [south,north]=transitShelters({roadPaths:[r],junctions:[]});
 assert(south.x<0&&north.x>0);
 assert.deepEqual([Math.round(south.z),Math.round(north.z)],[-102,102]);
 for(const p of [south,north]){
   assert(p.footprint.every(([x])=>Math.abs(x)>6.875));
   assert(-Math.sin(p.yaw)*Math.sign(p.x)<-.9,'open front faces its stop');
 }
 assert.equal(transitShelters({roadPaths:[r],junctions:[[0,-102]]})[0],null);
 assert.equal(transitShelters(null),null);
 console.log('Two existing shelters, opposing stops, roof clearance, orientation and fallback passed.');
})().catch(err=>{console.error(err);process.exitCode=1});
