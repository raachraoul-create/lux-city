const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const src=fs.readFileSync(path.join(__dirname,'../district-masonry-v11553.js'));
 const {makeMasonryPixels,MASONRY_SIZE,MASONRY_REPEAT}=await import('data:text/javascript;base64,'+src.toString('base64'));
 assert.equal(1/MASONRY_REPEAT,2.048);
 assert.equal(MASONRY_SIZE,256);
 const data=makeMasonryPixels(), at=(x,y,c=0)=>data[(y*256+x)*4+c];
 assert.equal(data.byteLength,262144);assert.deepEqual(data,makeMasonryPixels());
 assert(data.every((val,i)=>i%4!==3||val===255));
 for(let row=0;row<8;row++){
  const y=row*32+12, joint=row%2===0?64:32;
  assert(at(joint,y)+13<at(joint+16,y),'vertical joint alternates on each brick row');
  assert(at(joint+16,row*32)+13<at(joint+16,y),'horizontal mortar is darker than brick');
 }
 let plasterMin=255, plasterMax=0;
 for(let i=1;i<data.length;i+=4){plasterMin=Math.min(plasterMin,data[i]);plasterMax=Math.max(plasterMax,data[i]);}
 assert(plasterMax-plasterMin>=12 && plasterMax-plasterMin<=24,'plaster grain remains subtle');
})().catch(err=>{console.error(err);process.exitCode=1;});
