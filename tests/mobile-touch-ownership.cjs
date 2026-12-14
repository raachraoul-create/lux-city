const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('mobile-bootstrap-v851.js','utf8');
class Target{
 constructor(){this.listeners={};this.style={};this.captures=new Set()}
 addEventListener(n,f){(this.listeners[n]??=[]).push(f)}
 emit(n,detail={}){for(const f of this.listeners[n]||[])f({pointerId:1,button:0,clientX:50,clientY:50,preventDefault(){},...detail})}
 setPointerCapture(id){this.captures.add(id)}
 hasPointerCapture(id){return this.captures.has(id)}
 releasePointerCapture(id){this.captures.delete(id)}
 getBoundingClientRect(){return{left:0,top:0,width:100,height:100}}
}
const win=new Target(),doc=new Target(),orientation=new Target(),nodes=Object.fromEntries(['joy850','knob850','look850','interact850','mapTouch850','phoneTouch850'].map(k=>['#'+k,new Target()]));
doc.createElement=()=>Object.assign(new Target(),{querySelector:k=>nodes[k]});
doc.body={appendChild(){}};doc.head={appendChild(){}};doc.getElementById=()=>null;
win.LuxWorld={keys:{},yaw:0,pitch:0};
vm.runInNewContext(source,{window:win,document:doc,navigator:{},matchMedia:q=>q.includes('pointer')?{matches:true}:orientation,
 addEventListener:win.addEventListener.bind(win),dispatchEvent(){},KeyboardEvent:class{},setTimeout(){}});
const joy=nodes['#joy850'],look=nodes['#look850'],keys=()=>['a','d','w','s'].map(k=>win.LuxWorld.keys[k]||0);
const e=(el,n,id,x=50,y=50)=>el.emit(n,{pointerId:id,clientX:x,clientY:y});
e(joy,'pointerdown',1,22);assert.deepEqual(keys(),[1,0,0,0]);
e(joy,'pointerdown',2,45,68);e(joy,'pointermove',1,78);assert.deepEqual(keys(),[0,1,0,0]);
e(joy,'pointerup',2);e(joy,'pointercancel',2);e(joy,'lostpointercapture',2);assert.deepEqual(keys(),[0,1,0,0]);
e(look,'pointerdown',3,55);e(look,'pointerdown',4,90);e(look,'pointerup',4);e(look,'pointermove',3,75);
assert(win.LuxMobileUI851.lookActive);assert.equal(win.LuxWorld.yaw,-.043);assert.deepEqual(keys(),[0,1,0,0]);
e(joy,'lostpointercapture',1);e(joy,'pointermove',1,20);assert.deepEqual(keys(),[0,0,0,0]);assert(win.LuxMobileUI851.lookActive);
e(joy,'pointerdown',5,80);orientation.emit('change');e(joy,'pointermove',5,20);e(look,'pointermove',3,90);
assert.deepEqual(keys(),[0,0,0,0]);assert(!win.LuxMobileUI851.lookActive);assert.equal(win.LuxWorld.yaw,-.043);
e(joy,'pointerdown',6,10);win.emit('blur');e(joy,'pointermove',6,90);assert.deepEqual(keys(),[0,0,0,0]);
e(joy,'pointerdown',7,20);e(joy,'pointercancel',7);e(joy,'pointermove',7,90);assert.deepEqual(keys(),[0,0,0,0]);
console.log('PASS joystick/camera have independent touch owners; extra fingers ignored; off-center starts immediately; owner cancel/lost capture/rotation/blur release');
