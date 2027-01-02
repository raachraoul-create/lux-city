const assert=require('node:assert/strict');
(async()=>{
 const {allowedFraction,containsPoint,canOccupyPlayerSpace,approachBlocked,approachJunctionBlocked169,fractionForVehicle}=await import('../traffic-safety-v11573.js');
 const vehicle=(x,z,yaw=0,halfW=.95,halfL=2.3)=>({position:{x,z},rotation:{y:yaw},scale:{x:1,z:1},userData:{halfW,halfL},visible:true});
 const player={position:{x:0,z:0,y:0},visible:true},W={player};
 const c=vehicle(0,8,Math.PI);
 assert(approachBlocked(W,c,0,-1,12)===true,'long lookahead anticipates braking');
 const f=allowedFraction(W,c,0,-8,Math.PI);
 assert(f>0&&f<1);c.position.z+=( -8-c.position.z)*f;assert(!containsPoint(c,0,0),'swept stop before actual body contact');
 const z=c.position.z;assert.equal(allowedFraction(W,c,0,z-2,Math.PI),0,'never pass through standing character');
 player.position.x=4;assert.equal(allowedFraction(W,c,0,z-2,Math.PI),1,'release on stepping clear');
 player.position.x=0;player.position.z=20;
 assert.equal(allowedFraction(W,c,0,z-2,Math.PI),1,'behind traffic does not stop it');
 const angled=vehicle(5,5,Math.PI/4);player.position.x=0;player.position.z=0;
 const a=allowedFraction(W,angled,-6,-6,Math.PI/4);assert(a>0&&a<1,'swept rotation frame');
 const bus=vehicle(0,8,0,1.3,3.8);bus.userData.bus470=true;const bf=allowedFraction(W,bus,0,-8,0);assert(bf<f,'front of bus stops earlier than car');
 player.visible=false;assert.equal(allowedFraction(W,bus,0,-8,0),1,'bus rider exempt');
 player.visible=true;
 const overlap=vehicle(0,0,0);assert.equal(canOccupyPlayerSpace(W,overlap,0,0),false);
 assert.equal(allowedFraction(W,overlap,0,1,0),1,'legacy spawn overlap can separate');
 const pc=vehicle(0,0,Math.PI/2),npc=vehicle(0,8,0),vc=fractionForVehicle(npc,pc,0,-8,0);
 assert(vc>0&&vc<1,'swept OBB vehicle stop');npc.position.z+=( -8-npc.position.z)*vc;assert.equal(fractionForVehicle(npc,pc,0,-8,0),0);
 global.window={LuxPlayerCar840:{driving:true,car:pc}};player.visible=false;
 const other=vehicle(0,8,Math.PI);assert(allowedFraction(W,other,0,-8,Math.PI)<1,'driving player vehicle still solid');
 global.window={LuxPlayerCar840:{driving:false,car:pc},LuxHomes520:{inside:true}};player.visible=true;player.position.x=20;player.position.z=20;
 assert.equal(allowedFraction(W,vehicle(20,25,Math.PI),20,15,Math.PI),1,'player inside home does not stop outdoor traffic');
 // The reservation is stable only inside the same synchronous car step; the
 // collision sweep MUST still look farther after speed rises.
 let reserveCalls=0,gateCalls=0;
 global.window={LuxEmergencyTraffic118:{reserveJunction(){reserveCalls++;return false;},normalJunctionGate(){gateCalls++;return false;},clearingJunction(){return false;}}};
 player.position.x=0;player.position.z=0;player.visible=true;
 const m=vehicle(0,8,Math.PI),gate=approachJunctionBlocked169(W,m,0,-1,new WeakMap());
 assert.equal(approachBlocked(W,m,0,-1,0,gate),false);
 assert.equal(approachBlocked(W,m,0,-1,12,gate),true);
 assert.equal(reserveCalls,1);assert.equal(gateCalls,1);
 assert.equal(approachBlocked(W,m,0,-1,12),true);
 assert.equal(reserveCalls,2);assert.equal(gateCalls,2);
 console.log('PASS traffic approach, swept pedestrian/bus contact, release, initial overlap escape, player vehicle, indoor/rider exclusions.');
})().catch(e=>{console.error(e);process.exitCode=1});
