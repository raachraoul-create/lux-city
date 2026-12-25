const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('onboarding-v788.js','utf8');
function app(uid,stored={},remote=false,cash=2500){
 const store=new Map(Object.entries(stored));let timer;const window={LuxAccount:{session:{user:{id:uid}}},LuxLife:{state:{cash,day:1,month:1,year:2026}},LuxWorld:{},LuxCloud645:{initialReady:true,hadRemote:remote}};
 vm.runInNewContext(src,{window,localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},setInterval:f=>{timer=f;return 1},document:{getElementById:()=>null},Uint32Array,Math,crypto:{getRandomValues:a=>(a[0]=12345,a[1]=987654,a)}});
 return {api:window.LuxOnboarding788,window,store}
}
let a=app('new-A');let n=a.api.ensure();assert.equal(n.intro75,true);assert.equal(n.registered,true);assert.match(n.playerId,/^LC-[A-Z0-9]{9}$/);assert.equal(n.identity,undefined);assert.equal(a.window.LuxLife.state.cash,2500);
assert.equal(a.api.proposal('germany','job','seed'),'Deutschland');assert.equal(a.api.proposal('france','family','seed'),'Frankreich');assert.equal(a.api.proposal('belgium','fresh','different'),'Belgien');
const choices=new Set(Array.from({length:500},(_,i)=>a.api.proposal('random','business','LC-'+i)));assert.ok(choices.size>5,'Random fictional origin must vary');assert.equal(a.api.proposal('random','business','same'),a.api.proposal('random','business','same'));
let b=app('old-B',{},true,17742);let o=b.api.ensure();assert.equal(o.intro75,false);assert.equal(b.window.LuxLife.state.cash,17742);
let legacy={registered:true,playerId:'LC-ORIGINAL',newPlayer:false,oldProperty:'Keep'},c=app('old-C',{'luxcity_onboarding_v415_old-C':JSON.stringify(legacy)},false,12345);
assert.equal(c.api.ensure().playerId,legacy.playerId);assert.equal(c.api.ensure().oldProperty,'Keep');assert.equal(c.window.LuxLife.state.cash,12345);
console.log('PASS: fictional story choices, seeded diverse fictional citizenship, existing IDs and balances unchanged, new identity is not inferred.');
