const assert = require('node:assert/strict');
const fs = require('node:fs');
class Node extends EventTarget {
  constructor(tag) { super(); this.tagName = tag; this.children = []; this.attributes = {}; this.style = {}; this.textContent=''; }
  append(...nodes) { for(const node of nodes){node.parent = this; this.children.push(node)} }
  get isConnected() {return this.tagName === 'body' || Boolean(this.parent?.isConnected)}
  setAttribute(name,value) { this.attributes[name] = value }
  remove() { if(this.parent) { this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null } }
}
async function run(){
 const source = fs.readFileSync('graphics-recovery-v11545.js','utf8');
 const {installGraphicsRecovery}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
 const canvas=new Node('canvas'), page={body:new Node('body'),createElement:t=>new Node(t)};
 let interrupted=0,restored=0,reloaded=0;
 const options={page,reload:()=>reloaded++,onInterrupted:()=>interrupted++,onRestored:()=>restored++};
 const api=installGraphicsRecovery(canvas, options);
 assert.equal(page.body.children.length,0); assert.equal(api.paused,false);
 const trigger=type=>canvas.dispatchEvent(new Event(type,{cancelable:true}));
 assert.equal(trigger('webglcontextlost'),false);
 assert.equal(api.paused,true); assert.equal(interrupted,1); assert.equal(page.body.children.length,1);
 const panel=page.body.children[0], [heading,,button]=panel.children[0].children;
 assert.equal(heading.attributes.role,'status');assert.equal(button.textContent,'Spiel neu laden');
 assert.equal(reloaded,0,'never reload automatically');
 trigger('webglcontextlost');
 assert.equal(interrupted,1);assert.equal(page.body.children.length,1);
 trigger('webglcontextrestored');
 assert.equal(api.paused,false);assert.equal(restored,1);assert.equal(page.body.children.length,0);
 button.dispatchEvent(new Event('click'));assert.equal(reloaded,0,'retired button cannot reload');
 trigger('webglcontextlost');
 button.dispatchEvent(new Event('click'));assert.equal(reloaded,1);
 trigger('webglcontextrestored');assert.equal(restored,2);trigger('webglcontextrestored');assert.equal(restored,2);
 api.unavailable();api.unavailable();assert.equal(api.paused,true);assert.match(heading.textContent,/nicht starten/);
 assert.equal(interrupted,3);trigger('webglcontextrestored');assert.equal(api.paused,true,'constructor failed, restore alone cannot resume missing renderer');
 const game=fs.readFileSync('game-core-v711.js','utf8');
 assert.match(game,/if\(graphicsRecovery\.paused\|\|document\.hidden/);
 assert.match(game,/LuxMobileUI851\?\.reset/);
 assert.match(game,/requestAnimationFrame\(\(\)=>resizeGame\(true\)\)/, "WebGL restoration must force one drawing-buffer rebuild even at identical dimensions");
 console.log('Graphics context loss cancels simulation and exposes manual recovery; resume, repeated events, and failed startup verified.');
}
run().catch(e=>{console.error(e);process.exitCode=1});
