const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
(async()=>{
 const inline=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
 const old=inline(fs.readFileSync('district-masonry-v11553.js','utf8')),src=fs.readFileSync('district-limestone-v11570.js','utf8').replace('./district-masonry-v11553.js?b=20261223v65',old);
 const A=await import(inline(src)),prior=await import(old),T=await import(process.env.THREE_TEST_MODULE||'three');
 assert.equal(A.LIMESTONE_SIZE,512);const base=A.limestoneFallback();assert.equal(base.length,512*512*4);
 const p=prior.makeMasonryPixels();for(const i of [0,64,222,1021])assert.deepEqual([...base.subarray(i*4,i*4+4)],[...p.subarray(Math.floor(i%512/2)*4+Math.floor(i/1024)*1024,Math.floor(i%512/2)*4+Math.floor(i/1024)*1024+4)]);
 const jpeg=Buffer.from(A.LIMESTONE_DATA.split(',')[1],'base64');assert.equal(crypto.createHash('sha256').update(jpeg).digest('hex'),A.LIMESTONE_JPEG_SHA256);
 const rgb=new Uint8Array(base.length).fill(145),mat=new T.MeshStandardMaterial(),tile=A.installLimestoneFinish(T,mat,2,()=>Promise.resolve(rgb));
 assert.equal(tile.userData.source,'procedural-fallback');await new Promise(r=>setImmediate(r));assert.equal(tile.userData.source,'google-flow-limestone-B');assert.equal(tile.image.data[1],145);assert.equal(tile.image.data[0],base[0]);assert.equal(tile.image.data[2],base[2]);assert.equal(tile.image.data[3],255);
 const failing=A.installLimestoneFinish(T,new T.MeshStandardMaterial(),2,()=>Promise.reject(Error('test decoding failure')));await new Promise(r=>setImmediate(r));assert.equal(failing.userData.source,'procedural-fallback');assert.deepEqual(failing.image.data,base);
 console.log('PASS 512px local atlas, exact embedded Google-generated JPEG hash, unchanged brick/plaster channels and offline fallback');
})().catch(err=>{console.error(err);process.exitCode=1});
