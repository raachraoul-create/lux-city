const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// Run the actual game-core listeners with simulated canvas, menu and mobile input.

function runInput(source, legacy=false) {
 const listeners={},docEvents={},key={};
 let ready=true,rebases=0;
 const document={activeElement:{tagName:"CANVAS"},hidden:false,body:{classList:{contains:()=>ready}},addEventListener:(name,fn)=>docEvents[name]=fn};
 const graphicsRecovery={paused:false};
 new Function("document","addEventListener","key","controlKey","rebaseFrameClock","graphicsRecovery",source)(document,(name,fn)=>listeners[name]=fn,key,e=>e.key.toLowerCase(),()=>rebases++,graphicsRecovery);
 function send(name,k,target=document.activeElement) {let defaultPrevented=false;listeners[name]?.({key:k,target,preventDefault(){defaultPrevented=true}});return defaultPrevented}
 document.activeElement={tagName:"INPUT"};
 const editableDefault=send("keydown","w");
 const movementWhileTyping=key.w;
 document.activeElement={tagName:"CANVAS"};send("keyup","w");
 ready=false;send("keydown","w");const beforeReady=key.w;ready=true;
 send("keyup","w");const playingDefault=send("keydown","w");const whenPlaying=key.w;listeners.blur?.();const afterBlur=key.w;
 key.s=1;document.hidden=true;docEvents.visibilitychange?.();const afterMobileHidden=key.s;document.hidden=false;docEvents.visibilitychange?.();assert.equal(rebases,2);
 key.arrowleft=1;docEvents.focusin?.({target:{tagName:"DIV",isContentEditable:true}});const afterContentFocus=key.arrowleft;
 graphicsRecovery.paused=true;const duringGraphicsLoss=send("keydown","d");assert.equal(key.d,0);assert.equal(duringGraphicsLoss,false);graphicsRecovery.paused=false;
 const menuDefault=send("keydown","ArrowUp",{tagName:"SELECT"});const afterSelect=key.arrowup;
 key.d=1;send("keyup","d");const keyboardRelease=key.d;
 key.a=1;key.a=0;const pointerRelease=key.a;
 return {editableDefault,movementWhileTyping,beforeReady,playingDefault,whenPlaying,afterBlur,afterMobileHidden,afterContentFocus,menuDefault,afterSelect,keyboardRelease,pointerRelease};
}
const main = fs.readFileSync(path.join(__dirname, '..', 'game-core-v711.js'), 'utf8');
const a = main.indexOf('function editable('), b = main.indexOf('c.onclick=', a);
assert(a >= 0 && b > a, 'could not locate input listeners');
const result = runInput(main.slice(a,b));
assert(result.playingDefault && result.whenPlaying === 1, 'movement keys should still be captured in-game');
assert(!result.editableDefault && !result.menuDefault, 'game must not prevent text entry or select navigation');
for(const key of ['movementWhileTyping','beforeReady','afterBlur','afterMobileHidden','afterContentFocus','afterSelect','keyboardRelease','pointerRelease']) assert.equal(result[key],0,key);
console.log('PASS: movement only while playing; keyboard, touch state, focus and visibility release');
