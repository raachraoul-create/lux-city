const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
let init,tick,button,ctx;
const listeners={},docListeners={},gains=[],filters=[];
const param=()=>({value:0,calls:0,setValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v;this.calls++},exponentialRampToValueAtTime(v){this.value=v},cancelScheduledValues(){}});
const make=()=>({gain:param(),frequency:param(),Q:param(),connect(){},start(){},stop(){}});
class Audio{
 constructor(){ctx=this;this.state='suspended';this.currentTime=1;this.sampleRate=400;this.destination={}}
 createGain(){const n=make();gains.push(n);return n}
 createOscillator(){return make()} createBufferSource(){return make()}
 createBiquadFilter(){const n=make();filters.push(n);return n}
 createBuffer(){return {getChannelData:()=>new Float32Array(400)}}
 addEventListener(){}
 async resume(){this.state='running'}
}
const document={hidden:false,getElementById:()=>({appendChild(o){button=o}}),
 addEventListener(n,f){docListeners[n]=f},createElement(){return {setAttribute(){}}}};
const window={LuxWorld:{player:{position:{x:0,z:0}},registerTick(f){tick=f}},AudioContext:Audio,
 LuxWeather770:{state:'clear'},LuxLife:{state:{hour:14}},LuxHomes520:{inside:null},
 LuxConcert11521:{playing:false},LuxPlayerCar840:{driving:true,speed:14,vehicleType:'car',fuelType:'diesel'}};
vm.runInNewContext(fs.readFileSync('audio-v840.js','utf8'),{window,document,matchMedia:()=>({matches:false}),
 setInterval(f){init=f;return 1},clearInterval(){},addEventListener(n,f){listeners[n]=f}});
init();
function frame(dt=.13){ctx.currentTime+=dt;tick(dt)}
(async()=>{
 assert(!ctx);await button.onclick({stopPropagation(){}});assert(window.LuxAudio840.active);
 const state=()=>({master:gains[0].gain.value,road:gains[2].gain.value,air:gains[3].gain.value,
  rain:gains[4].gain.value,texture:filters[0].frequency.value});
 frame();let dry=state();
 assert(dry.road>.01&&dry.rain===0);
 window.LuxWeather770.state='rain';frame();
 const wet=state();assert(wet.rain>.01&&wet.road>dry.road&&wet.texture>dry.texture);
 let calls=gains[4].gain.calls;frame(.01);assert.equal(gains[4].gain.calls,calls);
 for(let n=0;n<20;n++)frame();assert.equal(gains[4].gain.calls,calls,'stable weather should not queue new ramps');
 window.LuxLife.state.hour=23;frame();let night=state();assert(night.rain<wet.rain&&night.air<wet.air);
 window.LuxHomes520.inside='studio';frame();assert(state().rain<night.rain);
 window.LuxConcert11521.playing=true;frame();assert(state().rain===0&&state().air===.0002&&state().road===0);
 document.hidden=true;docListeners.visibilitychange();assert.equal(state().master,0);
 document.hidden=false;docListeners.visibilitychange();assert.equal(state().master,.32);
 listeners.pagehide();assert.equal(state().master,0);listeners.pageshow();assert.equal(state().master,.32);
 await button.onclick({stopPropagation(){}});assert.equal(state().master,0);
 listeners.pagehide();listeners.pageshow();assert.equal(state().master,0);
 console.log('PASS weather and tire mix, bounded automation, quiet night/indoors, concert ducking and lifecycle mute');
})().catch(err=>{console.error(err);process.exitCode=1});
