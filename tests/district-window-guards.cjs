const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const src=fs.readFileSync(path.join(__dirname,'../district-window-guards-v11555.js'));
 const {windowGuardBoxes,GUARD_PARTS,MAX_GUARD_BLOCKS}=await import('data:text/javascript;base64,'+src.toString('base64'));
 assert.equal(GUARD_PARTS,7);
 assert.equal(MAX_GUARD_BLOCKS,3);
 for(const alongX of [true,false])for(const side of [-1,1]){
  const x=12,z=-41,depth=7,delta=2.2,sillY=3.0,width=1.6;
  const boxes=windowGuardBoxes({alongX,side,x,z,depth,delta,sillY,width});
  assert.equal(boxes.length,7);
  for(const [px,y,pz,w,h,d,c] of boxes){
   assert([px,y,pz,w,h,d].every(Number.isFinite));
   assert([w,h,d].every(n=>n>0));assert.equal(c,'#323938');
   const normal=side*(alongX?pz-z:px-x), thick=alongX?d:w;
   assert(normal+thick/2-depth/2<=.08,'must fit within existing collision plane');
   assert(normal-thick/2>=depth/2,'should stand outside of facade face');
   assert(y-h/2>sillY+.11,'no interference with the sill or walkable ground');
  }
  assert.equal(boxes.filter(p=>p[4]>=.54).length,5);
 }
})().catch(err=>{console.error(err);process.exitCode=1;});
