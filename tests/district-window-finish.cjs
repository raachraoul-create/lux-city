const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const src=fs.readFileSync(path.join(__dirname,'../district-window-finish-v11550.js'));
 const {makePanePixels,PANE_SIZE}=await import('data:text/javascript;base64,'+src.toString('base64'));
 const data=makePanePixels(),at=(x,y)=>data[(y*PANE_SIZE+x)*4];
 assert.equal(PANE_SIZE,128);
 assert.equal(data.byteLength,65536);
 assert.deepEqual(data,makePanePixels());
 assert(data.every((val,i)=>i%4!==3||val===255));
 assert(at(48,104)>at(48,16)+20,'portrait sky reflection must become lighter toward the top');
 assert(at(0,32)<at(10,32)-65,'thin outside frame should remain darker than glass');
 assert(at(2,32)>at(0,32)+65,'rim needs visible depth contrast');
})().catch(err=>{console.error(err);process.exitCode=1;});
