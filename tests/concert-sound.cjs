const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync('concert-sound-v11521.js','utf8').replace(/\bexport /g,'')+'\n;({concertTracks,createConcertSamples})';
const {concertTracks,createConcertSamples}=vm.runInNewContext(code);
assert.equal(concertTracks.length,3);
assert.equal(new Set(concertTracks.map(t=>t.name)).size,3);
assert.equal(new Set(concertTracks.map(t=>t.bpm)).size,3);
const stats=[];
for(let i=0;i<concertTracks.length;i++){
 const a=createConcertSamples(i,24000);let sum=0,peak=0,maxDelta=0;
 assert.equal(a.length,Math.round(8*4*60/concertTracks[i].bpm*24000));
 assert.equal(a[0],0);assert.equal(Math.abs(a[a.length-1]),0);
 for(let j=0;j<a.length;j++){
  const v=a[j];assert.ok(Number.isFinite(v));
  sum+=v*v;peak=Math.max(peak,Math.abs(v));if(j)maxDelta=Math.max(maxDelta,Math.abs(v-a[j-1]));
 }
 const rms=Math.sqrt(sum/a.length);
 assert.ok(peak>.035&&peak<.25&&rms>.007&&rms<.1&&maxDelta<.12,{peak,rms,maxDelta});
 stats.push([concertTracks[i].name,Math.round(a.length/240)/100,peak.toFixed(3),rms.toFixed(3)]);
}
assert.equal(createConcertSamples(1,8000)[3201],createConcertSamples(1,8000)[3201]);
assert.throws(()=>createConcertSamples(3),{name:'RangeError'});
const event=fs.readFileSync('concert-v11521.js','utf8');
assert.match(event,/if\(!inside\(\)\)return;\s*stop\(\)/);
assert.match(event,/source\.stop\(t\+\.13\)/);
assert.match(event,/if\(document\.hidden\)stop\(\)/);
assert.match(event,/bus\.gain\.setTargetAtTime\(2\.3\*amount/);
const city=fs.readFileSync('audio-v840.js','utf8');
assert.doesNotMatch(city,/addEventListener\(ev,.*unlock/);
console.log('PASS: three bounded original PCM loops; seconds, peak and RMS:',JSON.stringify(stats));
