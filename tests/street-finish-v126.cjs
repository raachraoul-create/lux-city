const assert=require('node:assert/strict');
(async()=>{
 const {STREET_FINISH_SIZE,streetFinishPixels126,kerbPixels126,roadArcCache126,kerbSpanUV126,localKerbUV126,makeKerbTexture126,kerbFoot126,localKerbVisualPositions126}=await import('../street-finish-v115126.js'),T=await import('three');
 const n=STREET_FINISH_SIZE;assert.equal(n,512);const a=streetFinishPixels126('road'),p=streetFinishPixels126('walk'),k=kerbPixels126();assert.equal(a.length,512*512*4);assert.equal(p.length,a.length);assert.equal(k.length,512*128*4);assert.deepEqual(a,streetFinishPixels126('road'));assert.deepEqual(p,streetFinishPixels126('walk'));assert.deepEqual(k,kerbPixels126());
 for(const z of[a,p,k])assert(z.every((v,i)=>i%4!==3||v===255));
 function ch(z,x,y){return z[(y*512+x)*4]} // physical 1m block seam every 128px in both atlas halves, distinct top/face.
 for(const x of[0,128,256,384])for(const y of[30,95])assert(ch(k,x,y)<ch(k,x+10,y)-25);
 assert(ch(p,0,15)<ch(p,5,15)-25);assert(ch(p,43,78)<ch(p,50,78)-25);
 assert(ch(k,65,95)>ch(k,65,5));
 const roads=[{name:'straight',pts:[[0,0],[0,4],[0,8]]},{name:'closed',closed:true,pts:[[0,0],[5.1,0],[5.1,5.1],[0,5.1]]}];
 const cache=roadArcCache126(roads);
 const a0={road:'straight',a:[1,0],d:[1,4]},a1={road:'straight',a:[1,4],d:[1,8]};
 assert.deepEqual(kerbSpanUV126(cache,a0),[0,.53,0,.97,1,.97,1,.53]);assert.deepEqual(kerbSpanUV126(cache,a0,true),[0,.03,0,.47,1,.47,1,.03]);assert.equal(kerbSpanUV126(cache,a0)[4],kerbSpanUV126(cache,a1)[0]);
 const final=kerbSpanUV126(cache,{road:'closed',a:[0,1.1],d:[0,0]});const first=kerbSpanUV126(cache,{road:'closed',a:[0,0],d:[5.1,0]});assert(Math.abs(final[4]%1-first[0]%1)<1e-8||Math.abs(final[4]%1-1)<1e-8);
 assert.deepEqual(localKerbUV126([[1,.09,4],[1,.145,4],[1,.145,8],[1,.09,8]]),[1,.03,1,.47,2,.47,2,.03]);
 const foot=kerbFoot126([1.07,8],[1.27,8]);assert(Math.abs(foot[0]-.997)<1e-10&&foot[1]===8);
 const original=[1.07,.091,4,1.07,.145,4,1.07,.145,8,1.07,.091,8],visual=localKerbVisualPositions126(original,0);assert.deepEqual(original,[1.07,.091,4,1.07,.145,4,1.07,.145,8,1.07,.091,8]);assert(Math.abs(visual[0]-.997)<1e-10&&Math.abs(visual[9]-.997)<1e-10&&visual[1]===.092&&visual[10]===.092);assert.deepEqual(visual.slice(3,9),original.slice(3,9));
 const tex=makeKerbTexture126(T,true,8);assert.equal(tex.image.width,512);assert.equal(tex.image.height,128);assert.equal(tex.anisotropy,2);assert.equal(tex.wrapS,T.RepeatWrapping);assert.equal(tex.wrapT,T.ClampToEdgeWrapping);assert(tex.generateMipmaps);tex.dispose();
 console.log('PASS original 512px road and paver texture, 1m shared kerb seam, continuous arc, correct top/vertical UV, bounded mips and no new geometry.');
})().catch(e=>{console.error(e);process.exit(1)});
