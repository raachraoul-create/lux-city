const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const A=await import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync('district-elevations-v11576.js')).toString('base64'));
 for(const mobile of [true,false])for(const alongX of [true,false])for(const side of [-1,1])for(let variant=0;variant<5;variant++){
  const x=12,z=-34,width=14,depth=11,baseY=2.55,count=5,floor=2.8;
  const args={alongX,side,x,z,width,depth,baseY,count,floor,variant,mobile,stone:'#ccaa88',trim:'#888888'};
  const a=A.makeBalcony(args);
  assert(a.body.length>4 && a.body.length<=22);assert.deepEqual(a,A.makeBalcony(args));
  for(const [px,y,pz,w,h,d] of a.body){assert([px,y,pz,w,h,d].every(Number.isFinite));assert(w>0&&h>0&&d>0);assert(y-h/2>=2.5);const normal=side*(alongX?pz-z:px-x),thick=alongX?d:w;assert(normal+thick/2-depth/2<=.80,'projection beyond lot clearance');}
  const b=A.makeDormers({x,z,w:width,d:depth,wallTop:8,rise:2.4,front:{alongX,side},variant,mobile,stone:'#ccc',roof:'#333',glass:'#456'});
  assert(b.roofs.length>0&&b.roofs.length<3);
  for(const [px,y,pz,w,h,d] of [...b.body,...b.roofs,...b.faces]){assert([px,y,pz,w,h,d].every(Number.isFinite));assert(w>0&&h>0&&d>0);assert(Math.abs(px-x)+w/2<=width/2);assert(Math.abs(pz-z)+d/2<=depth/2);}
  assert(b.roofs.every(r=>r[1]+r[4]<=10.4),'dormer should not exceed the main ridge');
  const rows=A.balconyRows({style:'block',y:baseY,floors:6,floor,mobile,variant});assert(rows.length<=(mobile?1:2));
 }
 assert.deepEqual(A.balconyRows({style:'edge',y:2.55,floors:4,floor:3,mobile:false,variant:0}),[]);
 console.log('PASS deterministic 5 style variants, desktop/mobile cap, positive balcony and dormer geometry, 2.5m head clearance, <=0.8m safe projection, dormer within original lot and roof height');
})().catch(err=>{console.error(err);process.exitCode=1});
