const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 const {planMixedUse,VERIFIED_IDS}=await import('../mixed-use-lot-plan-v11597.js');
 const {planNeighborhoodInfill}=await import('../neighborhood-infill-plan-v11596.js');
 const lanes=[-245,245].map(x=>({name:'lane-'+x,x,width:5.6,outer:4.825,pts:[[x,-130],[x,130]],sidewalk:true,closed:false}));
 const older=planNeighborhoodInfill({lanes}).homes;const p=planMixedUse({lanes,infill:older});
 assert.equal(VERIFIED_IDS.length,16);assert.equal(new Set(VERIFIED_IDS).size,16);assert.equal(p.homes.length,16);assert.equal(new Set(p.homes.map(h=>h.style)).size,6);
 assert(p.homes.every(h=>h.path.length>=2.8&&h.path.length<=16&&h.floors>=3&&h.floors<=4&&h.box.house&&h.box.localNeighborhoodDetail&&h.box.mixedUse97));
 const q=planMixedUse({lanes,infill:older,blocked:(x,z,r)=>Math.hypot(x+230,z+67)<r+.4});assert.equal(q.homes.length,15);assert(q.rejected.some(r=>r.id==='mixed--230--67'));
 const h=p.homes[0],old=older[0],W={obstacles:[],houseSites:[],localStreetBoxes:[],localInfillBoxes:[old.box,h.box]},win={LuxWorld:W};let tick;
 vm.runInNewContext(fs.readFileSync('collision-v500.js','utf8'),{window:win,LuxWorld:W,setInterval:f=>(tick=f,1),clearInterval:()=>{},performance:{now:()=>1},Math,Map,Number});tick();const C=win.LuxCollision500;
 for(const a of[h,old]){assert(C.blockedHouse(a.x,a.z,.01));assert(C.blockedLocalStreet(a.x,a.z,.01));assert(C.solidVehicleDepth(a.x,a.z,0,1.05,2.4)>0);assert.equal(C.ringVehicleDepth(a.x,a.z,0,1.05,2.4),0);assert(!C.blockedStatic(...a.path.points[0],.43));}
 assert(!fs.readFileSync('mixed-use-buildings-v11597.js','utf8').includes('LuxCityServices.buildings.push'));
 console.log('PASS 16 verified common mixed-use sites, six original visual variants, blocked plot rejected, preserved old infill paths and exact physical walls, no fake service registration');
})().catch(e=>{console.error(e);process.exit(1)});
