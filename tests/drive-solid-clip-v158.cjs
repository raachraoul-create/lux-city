const assert=require('node:assert/strict');
(async()=>{
 const {positiveSolidOverlap158}=await import('../drive-solid-clip-v115158.js');
 const rect=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
 assert.equal(positiveSolidOverlap158(4,10,null,[rect(-1,-1,1,1)]),4);
 assert.equal(positiveSolidOverlap158(4,10,null,[rect(2,-3,3,3)]),0);
 assert.equal(positiveSolidOverlap158(4,10,null,[rect(-.5,5,.5,6)]),0);
 assert.equal(positiveSolidOverlap158(4,10,[{x:-2,z:0},{x:2,z:0}],[rect(-1,1,1,3)]),0);
 assert.equal(positiveSolidOverlap158(4,10,[{x:-2,z:0},{x:2,z:0}],[rect(-1,-1,1,1)]),2);
 assert.equal(positiveSolidOverlap158(4,10,null,[rect(-1,-1,1,1).reverse()]),4);
 const rotated=[[-3,0],[-1,-1],[3,3],[1,4]];
 const full=positiveSolidOverlap158(4.2,12,null,[rotated]);assert(full>0);
 const rows=Array.from({length:22},(_,i)=>({x:-2.1+4.2*i/21,z:6}));
 assert(Math.abs(positiveSolidOverlap158(4.2,12,rows,[rotated])-full)<1e-7);
 console.log('PASS exact positive overlap, tangency-only exclusion, earlier road-clipped area exclusion, rotated and subdivided consistency');
})().catch(e=>{console.error(e);process.exit(1)});
