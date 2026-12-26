const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const node=(x,z,suppressed=false)=>({visible:!suppressed,position:{x,y:0,z},userData:suppressed?{luxStaticSuppressed:true}:{}});
const oldLamp=node(1,1,true),nearProperty=node(3,3),farProperty=node(400,400),oldShelter=node(2,2,true),newUrban=node(4,4);
const root={children:[oldShelter,newUrban]},ticks=[],W={renderer:{shadowMap:{},setPixelRatio(){},setSize(){}},scene:{getObjectByName:n=>n==='LuxUrban810'?root:null},player:{position:{x:0,z:0}},registerTick:f=>ticks.push(f)};
let now=0,boot=[];const win={LuxWorld:W,LuxWorldRealism720:{details:[oldLamp]},LuxPropertyRealism720:{groups:[nearProperty,farProperty]}};
const ctx={window:win,LuxWorld:W,performance:{now:()=>now},matchMedia:()=>({matches:false}),innerWidth:1000,innerHeight:650,devicePixelRatio:1,addEventListener(){},setInterval:f=>{boot.push(f);return boot.length},clearInterval(){},Math,WeakMap};
for(const name of['performance-governor-v1080.js','performance-v740.js']){vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../'+name),'utf8'),ctx);boot.shift()();}
now=1000;ticks.forEach(f=>f(.016,now,true));
assert(!oldLamp.visible&&!oldShelter.visible&&nearProperty.visible&&newUrban.visible&&!farProperty.visible);
W.player.position.set=undefined;W.player.position.x=400;W.player.position.z=400;now+=1200;ticks.forEach(f=>f(.016,now,true));assert(!oldLamp.visible&&!oldShelter.visible&&!nearProperty.visible&&farProperty.visible);
W.player.position.x=0;W.player.position.z=0;now+=1200;ticks.forEach(f=>f(.016,now,true));assert(!oldLamp.visible&&!oldShelter.visible&&nearProperty.visible&&newUrban.visible);
(async()=>{
 const T=await import('three'),{scanLegacyScene}=await import('../legacy-clearance-v11583.js');
 const tree=new T.Group();tree.position.set(0,0,0);tree.visible=false;tree.userData.luxLegacyTree80=true;
 const W={THREE:T,houseSites:[],obstacles:[]},deps={district:{lots:[]},premium:{root:new T.Group(),ringBlocks:[]},nature:{root:new T.Group()},graphics:{root:new T.Group()},worldRealism:{details:[tree]},network:{roadPaths:[{pts:[[-10,0],[10,0]],width:8,sidewalk:true}]}};
 const detected=scanLegacyScene(W,deps,false);assert.equal(detected.removed.length,1);assert(!tree.userData.luxStaticSuppressed);
 scanLegacyScene(W,deps,true);assert(tree.userData.luxStaticSuppressed&&!tree.visible);assert.equal(scanLegacyScene(W,deps,false).removed.length,0);
 console.log('PASS both real LOD callbacks honor deliberate static suppression, normal near/far/return still takes effect, hidden conflicting legacy tree is permanently marked.');
})().catch(e=>{console.error(e);process.exit(1)});
