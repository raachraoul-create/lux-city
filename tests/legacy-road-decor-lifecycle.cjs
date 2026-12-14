const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const source=fs.readFileSync(path.join(__dirname,'..','visual-upgrade-v970.js'),'utf8');
 const block=source.slice(source.indexOf('export function queueLegacyRoadDetails'),source.indexOf('let boot='));
 const {queueLegacyRoadDetails}=await import('data:text/javascript;base64,'+Buffer.from(block).toString('base64'));
 function sample(initialModern=false){
  let ready=initialModern,builds=[],drops=0,wake;
  const mesh={visible:true};
  const inspect=queueLegacyRoadDetails({
   read:()=>[{mesh},{mesh:{visible:false}},{curve:true}],modern:()=>ready,
   build:r=>builds.push(r),drop:()=>drops++,
   schedule:(fn,delay)=>{assert.equal(delay,1600);wake=fn;}
  });
  return {wake,inspect,builds,mesh,modern:()=>{ready=true},drops:()=>drops};
 }
 const quick=sample();quick.modern();quick.wake();quick.inspect();
 assert.equal(quick.builds.length,0);assert.equal(quick.drops(),0);
 const delayed=sample();delayed.wake();delayed.inspect();
 assert.deepEqual(delayed.builds,[[{mesh:delayed.mesh}]]);assert.equal(delayed.drops(),0);
 delayed.modern();delayed.inspect();delayed.inspect();assert.equal(delayed.drops(),1);
 const fallback=sample();fallback.wake();fallback.inspect();fallback.inspect();assert.equal(fallback.builds.length,1);assert.equal(fallback.drops(),0);
 console.log('PASS quick modern skips legacy geometry, late modern removes it once, standalone legacy fallback stays intact');
})().catch(err=>{console.error(err);process.exitCode=1});
