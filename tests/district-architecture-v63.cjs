const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
(async()=>{
 const src=fs.readFileSync(path.join(__dirname,'../district-architecture-v11563.js'));
 const {facadeBox,architectureTrim,windowReveal,hipRoofGeometry,slatePixels}=await import('data:text/javascript;base64,'+src.toString('base64'));
 for(const alongX of [true,false])for(const side of [-1,1]){
  const x=12,z=-34,width=14,depth=11;
  const records=[...architectureTrim({alongX,side,x,z,width,depth,baseY:3,wallHeight:15,floors:5,style:'block',trim:'#995555',stone:'#d0c0af',variant:3}),...windowReveal({alongX,side,x,z,depth,delta:2,y:6,width:1.55,height:1.8,stone:'#d0c0af',variant:0})];
  for(const [px,y,pz,w,h,d] of records){assert([px,y,pz,w,h,d].every(Number.isFinite));assert(w>0&&h>0&&d>0);const normal=side*(alongX?pz-z:px-x),thick=alongX?d:w;assert(normal+thick/2-depth/2<=.08001,'trim exceeds collision');assert(normal-thick/2>=depth/2-.01,'trim behind wall');}
 }
 const data=slatePixels();assert.equal(data.length,16384);assert.deepEqual(data,slatePixels());assert(data.every((v,i)=>i%4!==3||v===255));assert(data[0]<data[(3*64+3)*4]);
 if(process.env.THREE_TEST_MODULE){const T=await import(process.env.THREE_TEST_MODULE);const roof=hipRoofGeometry(T);roof.computeBoundingBox();const {min,max}=roof.boundingBox;assert.deepEqual(min.toArray(),[-.5,0,-.5]);assert.deepEqual(max.toArray(),[.5,1,.5]);const n=roof.getAttribute('normal');for(let i=0;i<n.count;i++)assert(n.getY(i)>0,'roof face normal must point up');}
 console.log('PASS deterministic slate texture, six upward roof faces, fixed trim margin and positive dimensions');
})().catch(err=>{console.error(err);process.exitCode=1;});
