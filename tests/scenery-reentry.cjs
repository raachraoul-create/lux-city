const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
let boot,tick,now=0;
const g={visible:true,position:{x:0,z:0}},p={x:0,z:0},W={renderer:{},player:{position:p},registerTick(f){tick=f}};
const settings={quality:'low',apply(level){this.quality=level}};
const window={LuxWorld:W,LuxSmooth1080:settings,LuxWorldRealism720:{details:[g]}};
vm.runInNewContext(fs.readFileSync('performance-v740.js','utf8'),{
window,LuxWorld:W,setInterval(f){boot=f},clearInterval(){},matchMedia:()=>({matches:true}),innerWidth:844,performance:{now:()=>now}
});
boot();
const vis=d=>{p.x=d;now+=950;tick(0,0,true);return g.visible};
assert.equal(vis(67),true,'initial appearance is unchanged');
assert.equal(vis(69),false);
assert.equal(vis(67),false,'do not re-show just inside the boundary');
assert.equal(vis(61),true,'walking nearer reveals detail');
assert.equal(vis(85),false,'draw radius is never enlarged');
settings.quality='balanced';
assert.equal(vis(85),true,'changing quality still reveals nearer details');
console.log('Scenery initial, boundary, recovery and quality change passed');
