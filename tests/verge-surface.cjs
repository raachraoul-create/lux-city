const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('verge-surface-v11513.js','utf8').replace(/\bexport /g,'')+'\n;({VERGE_SURFACE_SIZE,vergeSurfacePixels})';
const {VERGE_SURFACE_SIZE:size,vergeSurfacePixels:make}=vm.runInNewContext(source);
assert.equal(size,320);
const a=make();assert.deepEqual(a,make());assert.equal(a.length,size*size*4);
let lo=255,hi=0,sum=0;
for(let i=0;i<a.length;i+=4){assert.equal(a[i+3],255);lo=Math.min(lo,a[i+1]);hi=Math.max(hi,a[i+1]);sum+=a[i+1];}
assert.ok(lo>=111&&hi<=179&&hi-lo>=30&&hi-lo<=57,[lo,hi]);
assert.ok(sum/(size*size)>=141&&sum/(size*size)<=151);
const live=fs.readFileSync('world-graphics-v920.js','utf8');
assert.match(live,/for\(let i=0;i<11000\*7;i\+\+\)rnd\(\)/);
assert.match(live,/ground\.material\.map=cloneTex\(grassTex,85,85\)/);
console.log('PASS: deterministic opaque verge map, tonal variation, same material/texture scale, unchanged procedural seed phase.');
