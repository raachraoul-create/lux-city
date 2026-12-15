const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('character-creator-v660.js','utf8');
function app(hasAvatar){
 let id=0,ready=false,observe,boot;const scheduled=new Map(),nodes=new Map(),store=new Map();
 if(hasAvatar)store.set('luxcity_avatar_current',JSON.stringify({gender:'Weiblich'}));
 const node=i=>{if(!nodes.has(i))nodes.set(i,{style:{display:'none'},appendChild(){}});return nodes.get(i)};
 const document={body:{classList:{contains:()=>ready},insertAdjacentHTML(){}},head:{insertAdjacentHTML(){}},getElementById:node,createElement:()=>node('dynamic')};
 const window={};
 vm.runInNewContext(src,{window,document,localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},setTimeout:f=>{scheduled.set(++id,f);return id},clearTimeout:i=>scheduled.delete(i),MutationObserver:class{constructor(f){observe=f}observe(){}},setInterval:f=>{boot=f;return 1},clearInterval(){},location:{reload(){}}});
 boot();
 const state=r=>{ready=r;observe()};
 const flush=()=>{for(const [id,f] of [...scheduled]){scheduled.delete(id);f()}};
 return {state,flush,display:()=>node('creator660').style.display,manual:()=>window.LuxCharacter660.open(),close:()=>window.LuxCharacter660.close()};
}
const fresh=app(false);
fresh.flush();fresh.manual();assert.equal(fresh.display(),'none','logged-out character UI cannot intercept');
fresh.state(true);fresh.state(false);fresh.flush();assert.equal(fresh.display(),'none','logout cancels pending prompt');
fresh.state(true);fresh.flush();assert.equal(fresh.display(),'grid','first authenticated view prompts character setup');
fresh.close();fresh.state(true);fresh.flush();assert.equal(fresh.display(),'none','does not reopen on unrelated body changes');
fresh.manual();assert.equal(fresh.display(),'grid');
fresh.state(false);assert.equal(fresh.display(),'none','logout closes an open editor');
const saved=app(true);saved.state(true);saved.flush();assert.equal(saved.display(),'none');saved.manual();assert.equal(saved.display(),'grid');
console.log('Character login gate, cancel, manual editing and existing avatar passed.');
