const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('performance-governor-v1080.js','utf8');
function run(mobile) {
  let now=0,tick,init; const listeners={};
  const r={shadowMap:{},setPixelRatio(n){this.pixelRatio=n},setSize(){}};
  const sun={castShadow:false,shadow:{mapSize:{set(n){this.width=n}}}};
  const W={renderer:r,scene:{getObjectByName(){return null}},player:{position:{x:0,z:0}},sun,registerTick(fn){tick=fn}};
  const context={window:{LuxWorld:W},performance:{now:()=>now},setInterval(fn){init=fn},clearInterval(){},
    matchMedia:()=>({matches:mobile}),innerWidth:mobile?932:1366,innerHeight:mobile?325:768,devicePixelRatio:3,
    addEventListener:(name,fn)=>listeners[name]=fn};
  vm.runInNewContext(source,context);init();
  const api=context.window.LuxSmooth1080;
  if (!mobile) {
    assert.equal(api.quality,'balanced');assert.equal(r.pixelRatio,.84);assert.equal(r.shadowMap.enabled,false);
    return;
  }
  assert.equal(api.quality,'low');assert.equal(r.pixelRatio,.88);assert.equal(r.shadowMap.enabled,false);assert.equal(sun.castShadow,false);
  const simulate=(seconds,fps)=>{for(let i=0;i<seconds*fps;i++){now+=1000/fps;tick(1/fps,now,true)}};
  simulate(8,60); assert.equal(api.quality,'balanced');assert.equal(r.pixelRatio,1.05);assert.equal(r.shadowMap.enabled,true);assert.equal(sun.castShadow,true);
  simulate(8,60); assert.equal(api.quality,'high');assert.equal(r.pixelRatio,1.22);assert.equal(sun.castShadow,true);
  simulate(8,25);assert.equal(api.quality,'low');assert.equal(r.shadowMap.enabled,false);assert.equal(sun.castShadow,false);
  api.apply('balanced');listeners.resize();assert.equal(api.quality,'balanced');assert.equal(r.pixelRatio,1.05);
}
run(true);run(false);
for(const file of ['world-graphics-v920.js','premium-render-v940.js','visual-upgrade-v970.js']) {
  const s=fs.readFileSync(file,'utf8');
  assert(!s.includes('shadowMap.enabled='),file+' does not override shadow quality');
  assert(!s.includes('setPixelRatio('),file+' does not override pixel ratio');
}
assert.match(fs.readFileSync('performance-v740.js','utf8'), /apply\(mobile\?'low':'high'\)/);
console.log('PASS mobile low boot, two-stage recovery, low-FPS downgrade, resize preserves selected mode and desktop policy');
