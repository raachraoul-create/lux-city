const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const W={ringBuildingFootprints:[{x:0,z:0,hx:8.15,hz:5.15,rot:0,house:true,ringBlock:true}],obstacles:[{x:0,z:0,r:8.32,ringBlockBox:true}]},win={LuxWorld:W};
let boot;const ctx={window:win,LuxWorld:W,Math,Number,Map,performance:{now:()=>1},setInterval:f=>{boot=f;return 0},clearInterval(){}};vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../collision-v500.js'),'utf8'),ctx);boot();
const C=win.LuxCollision500;
assert.equal(C.blockedStatic(0,6.1,.45),false);
assert.equal(C.blockedStatic(8,5,.45),true);
assert.equal(C.ringVehicleDepth(0,7.61,0,1.1,2.45),0);
assert(C.ringVehicleDepth(0,7.59,0,1.1,2.45)>0);
assert.equal(C.ringVehicleDepth(0,6.3,Math.PI/2,1.1,2.45),0);
assert(C.ringVehicleDepth(0,6.3,Math.PI/4,1.1,2.45)>0);
assert.equal(C.ringVehicleDepth(100,100,Math.PI/4,1.1,2.45),0);
const b=W.ringBuildingFootprints[0];b.rot=Math.PI/2;C.invalidate();
assert(C.ringVehicleDepth(6.3,0,Math.PI/4,1.1,2.45)>0);
assert.equal(C.ringVehicleDepth(6.3,0,0,1.1,2.45),0);
assert.equal(C.ringVehicleDepth(100,0,0,1.1,2.45),0);
W.ringBuildingFootprints=[];C.invalidate();assert.equal(C.ringVehicleDepth(0,0,0,1.1,2.45),0);assert(C.blockedStatic(0,6.1,.45)); // original circle fallback
console.log('PASS ring OBB: player approach/solid corner, true bumper, parallel/rotated steering, missing footprint fallback.');
