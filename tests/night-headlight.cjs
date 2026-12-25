const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('vehicle-lighting-v560.js','utf8').replace(/^import .*?;/,'');
let init,tick,lights=0,repeat,parts=[];
const state={hour:0};const material=()=>({emissiveIntensity:0,emissive:{getHex:()=>1}});
const car={add(o){parts.push(o)}};
const player={car,driving:true,speed:2};
class Spot {
 constructor(color,intensity,distance,angle,penumbra,decay){ Object.assign(this,{color,intensity,distance,angle,penumbra,decay,castShadow:false,position:{set(){}},isSpotLight:true});lights++}
}
class Dummy {constructor(){this.position={set(){}}}}
class Mesh extends Dummy {constructor(geometry,material){super();this.geometry=geometry;this.material=material}}
const W={player:{position:{x:0,z:0}},cars:[{visible:true,position:{x:3,z:2},children:[{material:material()}]}],registerTick(fn){tick=fn}};
const L={state},window={LuxWorld:W,LuxLife:L,LuxPlayerCar471:player,LuxWeather560:{state:'clear'}};
const context={window,LuxWorld:W,LuxLife:L,T:{SpotLight:Spot,Object3D:Dummy,Mesh,BoxGeometry:Dummy,MeshStandardMaterial:class{constructor(){Object.assign(this,material())}}},setInterval(fn,ms){if(ms===300)init=fn;else repeat=fn;return ms},clearInterval(){}};
vm.runInNewContext(source,context);init();repeat();repeat();
const spot=window.LuxVehicleLighting560.spot;
assert.equal(lights,1);
assert.deepEqual([spot.distance,spot.angle,spot.penumbra,spot.decay,spot.castShadow],[22,.34,.62,1.7,false]);
tick();assert.equal(spot.intensity,38);assert.deepEqual([spot.angle,spot.penumbra,spot.decay],[.44,.43,1.4]); assert.equal(W.cars[0].children[0].material.emissiveIntensity,.75);
state.hour=14;tick();assert.equal(spot.intensity,0);assert.deepEqual([spot.angle,spot.penumbra,spot.decay],[.34,.62,1.7]); assert.equal(W.cars[0].children[0].material.emissiveIntensity,.12);
window.LuxWeather560.state='rain';tick();assert.equal(spot.intensity,2.6);
state.hour=22;tick();assert.equal(spot.intensity,38);
player.speed=-1;tick();assert.equal(parts[2].material.emissiveIntensity,1.8);assert.equal(parts[2].visible,true);
window.LuxVehiclePrototype={model:{visible:true}};tick();assert.equal(parts[2].visible,false,'no floating duplicate reverse lights on detailed model');window.LuxVehiclePrototype.model.visible=false;
player.driving=false;tick();assert.equal(spot.intensity,0);assert.equal(parts[2].material.emissiveIntensity,.02);assert.equal(parts[2].visible,false,'parked reverse lamps are hidden');
console.log('PASS stronger night-only headlamp, one existing no-shadow light, unchanged rainy day/parked/reverse/NPC behavior');
