const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 const {planNeighborhoodInfill,VERIFIED_INFILL_IDS}=await import('../neighborhood-infill-plan-v11596.js');
 const lanes=[-245,245].map(x=>({name:'lane-'+x,x,width:5.6,outer:4.825,pts:[[x,-130],[x,130]],sidewalk:true,closed:false}));
 const p=planNeighborhoodInfill({lanes});assert.equal(p.homes.length,10);assert.equal(new Set(p.homes.map(h=>h.style)).size,4);assert(!VERIFIED_INFILL_IDS.includes('infill--268-81'));
 assert(p.homes.every(h=>h.path.length>=5&&h.path.length<=28&&h.box.house&&h.box.localNeighborhoodDetail&&h.box.infillHouse96));
 const q=planNeighborhoodInfill({lanes,blocked:(x,z,r)=>Math.hypot(x+222,z+23)<r+.4});assert.equal(q.homes.length,9);assert(q.rejected.some(r=>r.id==='infill--222--23'));
 const h=p.homes[0],W={obstacles:[],houseSites:[],localStreetBoxes:[],localInfillBoxes:[h.box]},win={LuxWorld:W};let tick;
 vm.runInNewContext(fs.readFileSync('collision-v500.js','utf8'),{window:win,LuxWorld:W,setInterval:f=>(tick=f,1),clearInterval:()=>{},performance:{now:()=>1},Math,Map,Number});tick();const C=win.LuxCollision500;
 assert(C.blockedHouse(h.x,h.z,.01));assert(C.blockedLocalStreet(h.x,h.z,.01));assert(C.solidVehicleDepth(h.x,h.z,0,1.05,2.4)>0);assert.equal(C.ringVehicleDepth(h.x,h.z,0,1.05,2.4),0);
 const start=h.path.points[0];assert(!C.blockedStatic(...start,.43));
 console.log('PASS 10 verified common infill sites, four silhouettes, blocked site rejected, exact solid home collision, connected front path, old ring-only interface unchanged');
})().catch(e=>{console.error(e);process.exit(1)});
