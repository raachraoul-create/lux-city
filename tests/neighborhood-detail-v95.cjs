const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 const {planNeighborhoodDetails,makeLocalSurfaceIndex}=await import('../neighborhood-detail-plan-v11595.js');
 const lane={name:'local',x:0,width:5.6,outer:4.825,pts:[[0,-130],[0,130]],sidewalk:true,closed:false};
 const walk={points:[[-15,-112],[-4.7,-112]],half:.88},drive={points:[[15,-78],[4.7,-78]],half:1.53};
 const plan=planNeighborhoodDetails({lanes:[lane],gardens:{walks:[walk],drives:[drive],beds:[]}});
 assert(plan.lamps.length>=6&&plan.trees.length>=5);assert(plan.lamps.every(p=>Math.abs(p.x)-p.halfX>lane.outer+.20));assert(plan.trees.every(p=>Math.abs(p.x)-p.halfX>lane.outer+.20));
 assert(plan.lamps.every(p=>p.headX!==p.x));assert(plan.lamps.every(p=>p.footprint.every(q=>!(q[0]<0&&Math.abs(q[1]+112)<1.48)&&!(q[0]>0&&Math.abs(q[1]+78)<2.13))));
 const none=planNeighborhoodDetails({lanes:[lane],blocked:()=>true});assert.equal(none.lamps.length+none.trees.length,0);
 const index=makeLocalSurfaceIndex([{v:[0,.09,0,2,.09,0,2,.15,2,0,.15,2],idx:[0,1,2,0,2,3]}]);
 assert(Math.abs(index.height(1,1)-.12)<1e-8);assert.equal(index.height(8,8),null);assert.equal(index.triangles,2);
 const W={obstacles:[],houseSites:[],localStreetBoxes:[{x:5.5,z:10,hx:.22,hz:.22,rot:0,localNeighborhoodDetail:true}],premiumHouseFootprints:[{x:40,z:40,hx:5,hz:4,rot:0,house:true,premiumHouse:true}]},win={LuxWorld:W};let tick;
 vm.runInNewContext(fs.readFileSync('collision-v500.js','utf8'),{window:win,LuxWorld:W,setInterval:f=>(tick=f,1),clearInterval:()=>{},performance:{now:()=>1},Math,Map,Number});tick();const C=win.LuxCollision500;
 assert(C.blockedLocalStreet(5.5,10,.43));assert(C.blockedStatic(5.5,10,.43));assert(!C.blockedPremium(5.5,10,.43));assert(!C.blockedHouse(5.5,10,.43));assert(!C.blockedRing(5.5,10,.43));assert.equal(C.ringVehicleDepth(5.5,10,0,1.05,2.4),0);assert(C.solidVehicleDepth(5.5,10,0,1.05,2.4)>0);assert(!C.blockedLocalStreet(4.5,10,.43));assert(C.blockedPremium(40,40,.43));
 const {outdoorShadowHeight}=await import('../outdoor-shadow-plan-v11586.js');
 assert(Math.abs(outdoorShadowHeight({localAccessSurfaceHeight:()=>.091},0,0)-.119)<1e-8);
 assert.equal(outdoorShadowHeight({localAccessSurfaceHeight:()=>null,onRoad:()=>false},0,0),.037);
 console.log('PASS safe full fixture footprints, driveway clearance, no blocked planting, exact surface interpolation, local solid collider + legacy compatibility, grounded shadows');
})().catch(e=>{console.error(e);process.exit(1)});
