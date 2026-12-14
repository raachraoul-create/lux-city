const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('audio-v840.js','utf8');
let begin,contextCount=0,button,listener,ctxState;
const orientation={matches:true,addEventListener(n,f){listener=f}};
const audioParam=()=>({value:0,setValueAtTime(){},setTargetAtTime(){},exponentialRampToValueAtTime(){}});
const node=()=>({gain:audioParam(),frequency:audioParam(),Q:audioParam(),connect(){},start(){},stop(){}});
class Audio{
 constructor(){contextCount++;this.state='suspended';this.currentTime=1;this.sampleRate=400;this.destination={}}
 createGain(){return node()} createOscillator(){return node()} createBufferSource(){return node()} createBiquadFilter(){return node()}
 createBuffer(){return {getChannelData:()=>new Float32Array(400)}}
 addEventListener(n,f){ctxState=f}
 async resume(){this.state='running';ctxState?.()}
}
const hud={appendChild(o){button=o}};
const document={hidden:false,getElementById:()=>hud,addEventListener(){},createElement(){return {attrs:{},setAttribute(k,v){this.attrs[k]=v}}}};
const window={LuxWorld:{player:{position:{x:0,z:0}},registerTick(){}},AudioContext:Audio};
vm.runInNewContext(source,{window,document,matchMedia:()=>orientation,setInterval(fn){begin=fn;return 1},clearInterval(){},addEventListener(){}});
begin();
(async()=>{
 assert.equal(contextCount,0);
 assert.equal(button.textContent,'Ton an');
 assert(!window.LuxAudio840.active);
 await button.onclick({stopPropagation(){}});assert.equal(contextCount,1);assert(window.LuxAudio840.active);
 assert.equal(button.textContent,'Ton aus');assert.equal(button.attrs['aria-pressed'],'true');
 await button.onclick({stopPropagation(){}});assert(!window.LuxAudio840.active);assert.equal(contextCount,1);
 orientation.matches=false;listener();assert.match(button.textContent,/STADTTON STARTEN/);
 orientation.matches=true;listener();assert.equal(button.textContent,'Ton an');
 assert(!window.LuxAudio840.active);assert.equal(contextCount,1);
 console.log('PASS city audio creates no context at startup, one explicit toggle, no auto-unmute when layout changes');
})().catch(err=>{console.error(err);process.exitCode=1});
