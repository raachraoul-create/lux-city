const assert=require('node:assert/strict');
(async()=>{
const {roadProjection,registerStaticRoadProjection}=await import('../road-geometry-v1153.js');
let seed=20261229;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const paths=[Array.from({length:160},(_,i)=>[Math.sin(i*.08)*30,i*4.5-300]),Array.from({length:201},(_,i)=>[Math.cos(i*Math.PI/100)*400,Math.sin(i*Math.PI/100)*310]),[[0,0],[0,0],[5,0],[10,0],[10,5],[5,5],[0,5],[0,0],[0,0],[5,0],[10,0]]];
let total=0;
for(const original of paths){const fixed=Object.freeze(original.map(p=>Object.freeze([...p])));assert(registerStaticRoadProjection(fixed));const queries=[...original,...original.map((p,i)=>[(p[0]+original[(i+1)%original.length][0])/2,(p[1]+original[(i+1)%original.length][1])/2]),...Array.from({length:10000},()=>[(rand()-.5)*1400,(rand()-.5)*1400]),[5,2.5],[1e100,-1e100]];
 for(const q of queries){assert.deepEqual(roadProjection(fixed,...q),roadProjection(original,...q),String(q));total++}
 const t0=performance.now();for(const q of queries)roadProjection(original,...q);const t1=performance.now();for(const q of queries)roadProjection(fixed,...q);const t2=performance.now();console.log('Projection path segments',original.length-1,'scalar ms',+(t1-t0).toFixed(2),'indexed ms',+(t2-t1).toFixed(2));
}
const mutable=[[0,0],[10,0]];assert(!registerStaticRoadProjection(mutable));assert.equal(roadProjection(mutable,5,0).d2,0);mutable[1][1]=10;assert.equal(roadProjection(mutable,5,0).d2,12.5);assert(!registerStaticRoadProjection(Object.freeze([[0,0],[1,1]])));console.log(`PASS ${total} exact result/range/tie comparisons and mutable path fallback.`);
})().catch(e=>{console.error(e);process.exit(1)});
