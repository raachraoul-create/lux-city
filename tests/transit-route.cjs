const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const dir=path.join(__dirname,'..'),read=n=>fs.readFileSync(path.join(dir,n),'utf8');
 const inline=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
 const geom=inline(read('road-geometry-v1153.js')),g=await import(geom);
 const t=await import(inline(read('transit-route-v1154.js').replace('./road-geometry-v1153.js',geom)));
 const road={name:'hauptstrasse',width:9.4,pts:[[-7,-170],[-4,-128],[-3,-84],[3,-12],[1,48],[-4,104],[-1,147]]};
 const bus=t.lineOne(road);assert.equal(bus.stops.length,4);
 assert.equal(new Set(bus.stops.map(s=>s.id)).size,4);
 for(const p of bus.route)assert(g.roadProjection(road.pts,p.x,p.z).d2<(road.width/2)**2,'bus stays inside the road');
 for(const s of bus.stops){
  assert(g.roadProjection(road.pts,s.platformX,s.platformZ).d2>(road.width/2+.5)**2,'stop platform is outside the road');
  assert(Math.hypot(s.platformX-s.x,s.platformZ-s.z)<4.8,'platform within boarding distance');
  assert(bus.route.some(p=>p.stop===s),'the bus actually visits the signed stop');
 }
 assert(read('road-network-v1090.js').includes('offsetPath(c,-lane,true)'),'passenger traffic must also drive on the right');
 const verge=t.signedVerge(road,0,-115,1);
 assert(g.roadProjection(road.pts,verge.x,verge.z).d2>(road.width/2+.5)**2);
 assert(read('city-activity-v560.js').includes('bus470:true,city440:true,city450:true'),'legacy simulation must skip the line bus');
 assert(read('traffic-lanes-v1140.js').includes('v.userData?.bus470'),'line bus must not be assigned a second route');
 assert(read('vehicle-rebuild-v720.js').includes('if(v.userData?.bus470)return'),'line bus model must not be replaced');
 assert(!read('city-activity-v560.js').includes('stopSign(-13.5'));
 assert(read('transit-v800.js').includes('s.platformX'));
 console.log('PASS: both directions serve two signed stops, boarding-zone placement, off-road sign placement and on-road path');
})().catch(e=>{console.error(e);process.exitCode=1});
