const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const inline=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
 const A=await import(inline(fs.readFileSync('vehicle-damage-v11571.js','utf8')));
 const v={condition:100,energy:88,mileageKm:18000,purchasePrice:15000};assert.deepEqual(A.readDamage(v),{front:0,rear:0});assert.equal(A.applyVehicleImpact(v,0),null);assert.equal(A.applyVehicleImpact(v,NaN),null);
 assert.equal(A.conditionSpeedFactor({condition:58}),1);
 const first=A.applyVehicleImpact(v,13,false);assert(first.damage.front>.5&&first.damage.rear===0&&v.condition<100);assert.equal(v.energy,88);assert.equal(v.mileageKm,18000);assert.equal(v.purchasePrice,15000);
 const rear=A.applyVehicleImpact(v,7,true);assert(rear.damage.rear>0);assert.equal(rear.damage.front,first.damage.front);
 const copy=JSON.parse(JSON.stringify(v));assert.deepEqual(A.readDamage(copy),A.readDamage(v));assert(A.conditionSpeedFactor(v)<1);
 for(let i=0;i<100;i++)A.applyVehicleImpact(v,30,false);assert(v.condition===0&&A.conditionSpeedFactor(v)>=.48&&A.readDamage(v).front<=1);
 const q=A.repairQuote(v,false),d=A.readDamage(v);assert(q.allowed);assert(A.repairVehicle(v,false));assert.deepEqual(A.readDamage(v),d);
 v.breakdown={reason:'test'};assert(!A.repairQuote(v,false).allowed);assert(A.repairQuote(v,true).allowed&&A.repairQuote(v,true).cost>1000);
 assert(A.repairVehicle(v,true));assert.equal(v.condition,100);assert(!v.breakdown&&!v.bodyDamage71);
 const b={halfLength:2.3,halfWidth:.98,height:1.55},damage={front:.9,rear:0};
 for(const x of [-.9,0,.9])for(const y of [.04,.6,1.54])for(const z of [-2.3,-1,0,1.2,2.3]){
  const p=A.deformBodyPoint(x,y,z,b,damage);assert([p.x,p.y,p.z,p.shade].every(Number.isFinite));assert(Math.abs(p.x)<=Math.abs(x)+1e-8);assert(Math.abs(p.z)<=Math.abs(z)+1e-8);if(z<=1.19||y>1.46)assert.equal(p.amount,0)
 }
 const dent=A.deformBodyPoint(.55,.7,2.3,b,damage);assert(dent.z<2.1&&dent.shade<.9);
 const T=await import(process.env.THREE_TEST_MODULE||'three');const H=await import(inline(fs.readFileSync('avatar-adult-v11571.js','utf8')));
 for(const g of [H.adultHeadGeometry(T),H.adultHairGeometry(T),H.adultHairGeometry(T,'Undercut')]){
  assert(g.index.count>0);assert(g.attributes.position.array.every(Number.isFinite));assert(g.attributes.normal.array.every(Number.isFinite));g.computeBoundingBox();assert(g.boundingBox.max.x-g.boundingBox.min.x<.22);assert(g.boundingBox.max.y<.15);
 }
 const gait=H.adultGait(Math.PI/2,8.5);assert(gait.leg>.6&&gait.arm>.5);assert(H.adultGait(1,0).leg===0);
 console.log('PASS bounded front/rear damage, real speed threshold, save compatibility, service/full repair, unchanged prices/energy, finite adult mesh and gait');
})().catch(err=>{console.error(err);process.exitCode=1});
// Existing server-row condition updates are serialized per owned vehicle.
;(async()=>{
 const vm=require('node:vm');let boot,resolveFirst,started=[],saves=0;
 const v={serverId:'fixture-owned',condition:82,energy:100,fuelType:'petrol'},V={activeVehicle:v,save(){saves++}};
 const sb={from(){return {update(payload){started.push(payload.condition);const order=started.length;return {eq(){return this},then(resolve){if(order===1)resolveFirst=()=>resolve({error:null});else resolve({error:null})}}}}}};
 const W={registerTick(){}},window={LuxWorld:W,LuxPlayerCar740:{car:{position:{x:0,z:0}}},LuxVehicles:V,LuxAccount:{sb,session:{user:{id:'fixture'}}}};
 vm.runInNewContext(fs.readFileSync('vehicle-life-v740.js','utf8'),{window,LuxWorld:W,setInterval(fn){boot=fn},clearInterval(){},addEventListener(){},Date,Promise});boot();
 const life=window.LuxVehicleLife750,one=life.push(v);await new Promise(r=>setImmediate(r));assert.deepEqual(started,[82]);assert(life.pending(v));
 v.condition=100;const two=life.push(v);await new Promise(r=>setImmediate(r));assert.deepEqual(started,[82]);resolveFirst();await Promise.all([one,two]);assert.deepEqual(started,[82,100]);assert.equal(saves,2);assert(life.pending(v));console.log('PASS older impact cannot overwrite later queued repair; ownership filter retained');
})().catch(err=>{console.error(err);process.exitCode=1});
