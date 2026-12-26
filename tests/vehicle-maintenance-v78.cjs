const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const window={};vm.runInNewContext(fs.readFileSync('vehicle-maintenance-v11578.js','utf8'),{window,Math,Number});
const M=window.LuxVehicleMaintenance78,copy=x=>JSON.parse(JSON.stringify(x));
const car=(fuelType='petrol',extra={})=>({id:'local',fuelType,bodyStyle:'sedan',condition:100,mileageKm:0,energy:92,purchasePrice:44900,...extra});
assert.equal(M.tireFactor(null),1);assert.equal(M.read(null).tirePct,100);assert(Number.isFinite(M.annualRate(null)));
const old=car('petrol',{catalogKey:'starter_old',condition:58,mileageKm:250000,unknownLegacy:'keep',bodyDamage71:{front:.3,rear:.1}});
const original=copy(old),est=M.ensure(old);assert.equal(old.condition,58);assert.equal(old.purchasePrice,original.purchasePrice);assert.equal(old.unknownLegacy,'keep');assert.deepEqual(old.bodyDamage71,original.bodyDamage71);assert(!old.breakdown);assert(est.tirePct>45&&est.tirePct<100&&est.serviceKm<M.profile(old).interval);
assert(Math.abs(M.annualRate(car('electric',{mileageKm:24000}))-.0021)<1e-10);
assert(Math.abs(M.annualRate(car('petrol',{mileageKm:24000}))-.0058)<1e-10);
assert(Math.abs(M.annualRate(car('electric',{mileageKm:60000}))-.0103)<1e-10);
assert(Math.abs(M.annualRate(car('petrol',{mileageKm:60000}))-.0174)<1e-10);
const ev=car('electric'),ice=car(),hard=car(),sports=car('petrol',{bodyStyle:'sport'}),diesel=car('diesel');
assert(M.profile(ev).interval>M.profile(ice).interval);assert(M.profile(diesel).interval>M.profile(ice).interval);
assert(M.profile(sports).tireLife<M.profile(ice).tireLife);assert(M.annualRate(sports)>M.annualRate(ice));
assert(M.profile(ev).routinePrice<M.profile(ice).routinePrice);
for(const v of [ev,ice,sports,diesel]){M.advance(v,{km:1000,speed:13},()=>.999999);assert.equal(v.mileageKm,1000);assert.equal(v.energy,92);assert.equal(v.purchasePrice,44900);assert(!v.breakdown)}
assert(Math.abs(ev.condition-99.72)<.011);assert(Math.abs(ice.condition-99.55)<.011);assert(Math.abs(diesel.condition-99.62)<.011);
M.advance(hard,{km:1000,speed:26,acceleration:15,turnRate:.6},()=>.999999);
assert(hard.maintenance78.tirePct<ice.maintenance78.tirePct);assert(sports.maintenance78.tirePct<ice.maintenance78.tirePct);
assert(M.drivingStress({speed:1000,acceleration:1000,turnRate:100})<=1.7);
assert(M.hazardProbability(ice,12000)<.01);assert(M.hazardProbability(ev,12000)>0&&M.hazardProbability(ev,12000)<M.hazardProbability(ice,12000));
let calls=0;const slow=car(),other=car();M.advance(slow,{km:0},()=>{calls++;return 0});assert.equal(calls,0);assert.equal(slow.mileageKm,0);
for(let i=0;i<9;i++)M.advance(slow,{km:.1},()=>{calls++;return 0});assert.equal(calls,0);assert(!other.maintenance78);
const rolled=M.advance(slow,{km:.11},()=>{calls++;return 0});assert.equal(calls,2);assert.equal(rolled.failure.component,'tyre');assert(rolled.chance>0&&rolled.chance<.00001);
const due=car('electric');M.ensure(due);due.maintenance78.serviceKm=30000;due.maintenance78.tirePct=8;due.bodyDamage71={front:.4,rear:0};due.condition=73;
assert(M.status(due).due&&M.status(due).tireCritical);assert(M.tireFactor(due)>.85&&M.tireFactor(due)<1);
let q=M.quote(due,'routine');assert(q.allowed&&q.cost===90);assert(M.service(due,'routine'));assert.equal(due.maintenance78.serviceKm,0);assert.equal(due.maintenance78.tirePct,8);assert.equal(due.condition,73);assert.deepEqual(due.bodyDamage71,{front:.4,rear:0});
assert(M.service(due,'tires'));assert.equal(due.maintenance78.tirePct,100);assert.equal(due.condition,73);assert(!M.quote(due,'tires').allowed);
due.maintenance78.serviceKm=20000;M.afterRepair(due,true,{source:'impact',component:'body'});assert.equal(due.maintenance78.serviceKm,20000);
M.afterRepair(due,true,{source:'wear78',component:'electronics'});assert.equal(due.maintenance78.serviceKm,0);
let json=copy(due);assert.deepEqual(copy(M.read(json)),copy(M.read(due)));assert(M.breakdownReason(ev,.9).reason.includes('Thermo'));
assert(M.dealer(ev).includes('Spielwert'));
console.log('PASS realistic per-km wear, same-age ADAC anchor rates, bounded driving stress, separate tyre/inspection, old saves, rare EV/ICE hazard, no movement no RNG, per-vehicle persistence');
// Test real vehicle-life tick with controlled positions and two owned vehicles.
// No server schema changes; no movement when parked, teleport, first tick/switch.
let boot,tick,active=car(),v1=active,v2=car('electric',{id:'other'}),saves=0;
const pc={car:{position:{x:0,z:0},rotation:{y:0}},driving:false,speed:0},W={registerTick(fn){tick=fn}};
const V={get activeVehicle(){return active},save(){saves++}};
Object.assign(window,{LuxWorld:W,LuxPlayerCar740:pc,LuxVehicles:V,addEventListener(){}});
vm.runInNewContext(fs.readFileSync('vehicle-life-v740.js','utf8'),{window,LuxWorld:W,setInterval(fn){boot=fn},clearInterval(){},addEventListener(){},Date,Promise});boot();
pc.car.position.x=4;tick(.033);assert.equal(v1.mileageKm,0);
pc.driving=true;tick(.033);pc.speed=10;pc.car.position.x=7;tick(.30);assert(Math.abs(v1.mileageKm-.003)<1e-10);
pc.car.position.x=200;tick(.033);assert.equal(v1.mileageKm,.003);
active=v2;pc.car.position.x=202;tick(.033);assert.equal(v2.mileageKm,0);
pc.car.position.x=205;tick(.30);assert(Math.abs(v2.mileageKm-.003)<1e-10);assert.equal(v1.mileageKm,.003);
pc.driving=false;pc.car.position.x=208;tick(.033);assert.equal(v2.mileageKm,.003);
console.log('PASS actual life tick distance, teleport/park/switch guards, independent per-vehicle counters');
// The actual breakdown listener accepts only the completed-distance model's
// failure for the selected owned vehicle. A parked/other-car event cannot
// affect the active car. Collision failures remain a separate causal path.
const listeners={},ui={};let launch;
const bWindow={LuxWorld:{},LuxVehicles:{activeVehicle:car('electric'),save(){}},LuxPlayerCar840:{car:{position:{x:0,z:0}}},LuxVehicleBusiness750:{workshop:{bay:{x:0,z:0}},openWorkshop(){}},LuxLife:{state:{cash:500},addExpense(){}},LuxVehicleLife750:{push:async()=>{}},LuxVehicleMaintenance78:M};
const box={style:{},innerHTML:''};const document={createElement:()=>box,body:{appendChild(){}},getElementById:id=>ui[id]||(ui[id]={})};
vm.runInNewContext(fs.readFileSync('vehicle-breakdown-v780.js','utf8'),{window:bWindow,document,setInterval(fn){if(!launch)launch=fn},clearInterval(){},addEventListener:(name,fn)=>listeners[name]=fn,Date,Math,Promise,setTimeout(){},alert(){}});launch();
const own=bWindow.LuxVehicles.activeVehicle,notOwn=car('diesel');
listeners['luxcity:vehicle-wear-check']({detail:{vehicle:notOwn,failure:{reason:'other',component:'engine'}}});assert(!own.breakdown&&!notOwn.breakdown);
listeners['luxcity:vehicle-wear-check']({detail:{vehicle:own,condition:1}});assert(!own.breakdown);
listeners['luxcity:vehicle-wear-check']({detail:{vehicle:own,failure:{reason:'Antriebselektronik gestört',component:'electronics'},distanceKm:1}});
assert.equal(own.breakdown.source,'wear78');assert.equal(own.breakdown.component,'electronics');
assert.equal(bWindow.LuxVehicleBreakdown780.towCost(),0);
console.log('PASS actual natural-breakdown event owner/active guard, explicit cause, no phantom legacy event, no repeated towing charge at workshop');
