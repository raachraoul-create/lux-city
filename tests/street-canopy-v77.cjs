const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const A=await import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync('street-canopy-v11577.js')).toString('base64'));
 const T=await import(pathToFileURL(path.resolve(process.env.THREE_BUILD||'node_modules/three/build','three.module.js')).href);
 const atlas=A.leafAtlas();assert.equal(atlas.length,256*256*4);assert.deepEqual(atlas,A.leafAtlas());
 const count=atlas.filter((v,i)=>i%4===3&&v===255).length,cover=count/(256*256);assert(cover>.24&&cover<.75);
 assert(atlas.every((v,i)=>i%4!==3||v===0||v===255));assert.equal(atlas[3],0);
 for(const mobile of [false,true]){const g=A.canopyGeometry(T,mobile),tri=g.index.count/3;assert.equal(tri,mobile?12:16);
  // Four new tree lobes remain lighter than the old 80+3*20 triangle tree.
  assert(tri*4<140);assert(g.attributes.position.count===g.attributes.uv.count&&g.attributes.normal.count===g.attributes.position.count);
  assert(g.boundingSphere.radius<.72);assert(g.attributes.normal.array.every(Number.isFinite));
 }
 const m=A.canopyMaterial(T,2);assert.equal(m.alphaTest,.4);assert(!m.transparent&&m.depthWrite);assert.equal(m.side,T.DoubleSide);assert.equal(m.map.image.width,256);assert(m.map.generateMipmaps);
 const source=fs.readFileSync('streetscape-v11570.js','utf8');assert(source.includes('planStreetPlants(R,')&&source.includes('W.streetscapeBoxes=boxes')&&source.includes('updateVisibility'));
 console.log('PASS original deterministic leaf silhouettes, alpha-test depth writing, mobile/desktop geometry and reduced triangle budget, unchanged static plan/collision/cull hooks');
})().catch(err=>{console.error(err);process.exitCode=1});
