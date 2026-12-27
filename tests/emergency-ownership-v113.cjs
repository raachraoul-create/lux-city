const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 const road=await import('../traffic-safety-v11573.js');
 const source=fs.readFileSync('emergency-v501.js','utf8'),start=source.indexOf('function ownEmergency'),end=source.indexOf('function nearActive');
 assert(start>=0&&end>start);
 let pos=(x,y,z)=>({x,y,z,set(a,b,c){this.x=a;this.y=b;this.z=c}}),player={position:pos(10,0,0),visible:true};
 let W={player},window={LuxRoadSafety73:road,LuxCollision500:{blockedStatic:()=>false}},defs={Feuerwehr:{rot:Math.PI}};
 // Run exact source controller functions with the actual existing geometry
 // safety module and tiny fictional world objects.
 global.window=window; const context={window,W,defs,Math,Date};vm.createContext(context);
 vm.runInContext(source.slice(start,end)+';this.step=step;this.finishAtBase=finishAtBase;',context);
 const v={userData:{emergency500:true,halfW:1.35,halfL:2.95,r:3.2,route:[[40,0],[50,0]],routeIndex:1,city440:true,parkingManaged760:true,densityIndex:17},position:pos(40,0,0),rotation:{y:0},visible:false,scale:{x:1,z:1}};
 const f={v,job:'Feuerwehr',base:{x:0,z:0},route:[{x:0,z:0},{x:20,z:0}],idx:0,state:'base',bar:{visible:true},mission:null};
 context.step(f,.03);assert.equal(v.position.x,0);assert.equal(v.position.z,0);assert.equal(v.userData.route,undefined);assert.equal(v.userData.parkingManaged760,undefined);assert.equal(v.userData.emergency500,true);assert.equal(v.userData.halfL,2.95);assert.equal(v.userData.speedNow,0);assert.equal(v.visible,true);
 f.state='out';f.mission={};let moved=0;for(let i=0;i<200;i++){const a=v.position.x;context.step(f,.03);moved+=v.position.x-a;assert(!road.containsPoint(v,10,0,.4))}assert(moved>0&&v.position.x<6.65);assert.equal(v.userData.speedNow,0);assert.equal(player.position.x,10);
 player.position.set(1,0,20);const parked={visible:true,position:pos(16,0,0),rotation:{y:Math.PI/2},scale:{x:1,z:1},userData:{halfW:1,halfL:2.2}};window.LuxPlayerCar840={driving:false,car:parked};
 const stopped=v.position.x;for(let i=0;i<300;i++)context.step(f,.03);assert(v.position.x>stopped);assert(v.position.x<10.8);assert.equal(v.userData.speedNow,0);assert.equal(parked.position.x,16);
 parked.visible=false;for(let i=0;i<300&&f.state==='out';i++)context.step(f,.03);assert.equal(f.state,'scene');assert(v.position.x>19);
 // Return settlement must not overlap a player vehicle occupying the bay.
 f.state='return';v.position.set(.5,0,0);parked.visible=true;parked.position.set(0,0,0);assert.equal(context.finishAtBase(f),false);assert.equal(f.state,'return');assert.equal(v.position.x,.5);parked.visible=false;assert.equal(context.finishAtBase(f),true);assert.equal(f.state,'base');assert.equal(v.position.x,0);
 const city=fs.readFileSync('city-life-v860.js','utf8'),lanes=fs.readFileSync('traffic-lanes-v1140.js','utf8'),parking=fs.readFileSync('ai-parking-v760.js','utf8');
 assert.equal((city.match(/v\.userData\.emergency500\|\|v\.userData\.bus470/g)||[]).length,2);
 assert(lanes.includes('if(!v||v.userData?.emergency500||v.userData?.bus470'));assert(lanes.includes('v.visible===false||v.userData?.emergency500||v.userData?.garbage510'));
 assert.equal((parking.match(/if\(u\.emergency500\)continue/g)||[]).length,2);
 delete global.window;console.log('PASS exclusive emergency ownership, actual existing player/parked-vehicle envelope, stop/resume and safe bay settlement');
})().catch(e=>{console.error(e);process.exit(1)});
