const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// Runs the current player-car module with an isolated Three-like scene and deterministic time.

function fixture(source){
 class Vec{constructor(x=0,y=0,z=0){this.set(x,y,z)}set(x,y,z){Object.assign(this,{x,y,z});return this}copy(v){return this.set(v.x,v.y,v.z)}}
 class Obj{constructor(){this.position=new Vec();this.rotation=new Vec();this.scale=new Vec(1,1,1);this.children=[];this.userData={};this.visible=true}add(o){o.removeFromParent();o.parent=this;this.children.push(o)}remove(o){this.children=this.children.filter(x=>x!==o);o.parent=null}removeFromParent(){this.parent?.remove(this)}traverse(fn){fn(this);this.children.forEach(x=>x.traverse(fn))}getObjectByName(k){if(this.name===k)return this;for(const x of this.children){const y=x.getObjectByName(k);if(y)return y}}}
 class Shape{constructor(...a){this.a=a}dispose(){}}
 class Material{constructor(a){Object.assign(this,a);this.color={setHex(){}}}dispose(){}}
 class Mesh extends Obj{constructor(g,m){super();this.geometry=g;this.material=m}}
 const T=new Proxy({Group:Obj,Mesh,MeshStandardMaterial:Material},{get:(o,k)=>o[k]??Shape});
 const callbacks=[],event={},ticks=[],player=new Obj(),scene=new Obj();
 const W={scene,player,keys:{},yaw:0,hit:()=>false,registerTick:(f)=>ticks.push(f)};
 const window={LuxWorld:W,LuxVehicles:{activeVehicle:{type:'compact',bodyStyle:'sedan',fuelType:'electric',energy:100}},dispatchEvent(){}};
 const createCarBody=()=>{const o=new Obj();o.name="VehicleBody1200";o.userData.bodyPaint=new Material({});return o;};
 const document={createElement:()=>({style:{}}),getElementById:()=>null,body:{appendChild(){}}};
 const damageDeps=['vehicle-damage-v11571.js','vehicle-damage-visual-v11571.js'].map(name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8').replace(/^import[^\n]*\n/gm,'').replace(/\bexport /g,'')).join('\n');
 new Function("T","createCarBody","window","LuxWorld","document","setInterval","clearInterval","setTimeout","addEventListener","alert",damageDeps+'\n'+source.replace(/^import[^\n]*\n/gm,''))(T,createCarBody,window,W,document,f=>{callbacks.push(f);return callbacks.length},()=>{},()=>{},(name,f)=>event[name]=f,()=>{throw Error("unexpected alert")});
 callbacks[0]();
 const pc=window.LuxPlayerCar840;
 function reset(yaw=0){if(pc.driving)event.keydown({code:"KeyE"});pc.setPose(0,0,yaw);W.player.position.set(0,0,1);W.yaw=0;event.keydown({code:"KeyE"});}
 function run(keys,frames=42){W.keys=keys;for(let i=0;i<frames;i++)for(const f of ticks)f(1/60);return {x:pc.car.position.x,z:pc.car.position.z,angle:pc.car.rotation.y,cameraYaw:W.yaw,speed:pc.speed}}
 function frontDot(){const wheel=pc.car.userData.wheels710.find(w=>w.userData.front);const a=wheel.parent.rotation.y-(wheel.parent===pc.car?pc.car.rotation.y:0);return -Math.cos(a)}
 reset();const w=run({w:1}); reset();const s=run({s:1}); reset();const d=run({w:1,d:1}); reset();const a=run({w:1,a:1});reset(Math.PI/2);const rotated=run({arrowup:1});reset();const touchKeys=run({arrowup:1,arrowright:1});return {w,s,d,a,rotated,touchKeys,frontDot:frontDot()}
}

const result = fixture(fs.readFileSync(path.join(__dirname, '..', 'player-car-v840.js'), 'utf8'));
assert(result.w.z > 1, 'W must move along the car’s facing direction');
assert(result.s.z < -1, 'S must reverse');
assert(result.frontDot > .99, 'Front wheels must face the direction of W');
assert(result.d.x < 0 && result.a.x > 0, 'W+D and W+A must steer screen-right and screen-left');
assert(result.rotated.x > 1, 'A saved 90-degree heading must still point along world +X');
assert(result.touchKeys.x < 0, 'Arrow-backed input must agree with WASD');
assert(Math.abs(result.d.cameraYaw - result.d.angle) < .00001, 'Chase camera must track steering');
console.log('PASS: drive direction, reverse, visual axle, steering, arrows and saved heading');
