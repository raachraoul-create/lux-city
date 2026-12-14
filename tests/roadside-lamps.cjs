const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const read=n=>fs.readFileSync(path.join(__dirname,'..',n),'utf8');
 const inline=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
 const roadHelper=inline(read('road-geometry-v1153.js'));
 const {roadsideLamp}=await import(inline(read('roadside-lamps-v11531.js').replace('./road-geometry-v1153.js',roadHelper)));
 const road={name:'main',width:10,sidewalk:true,pts:[[0,-50],[0,50]]},f={roadPaths:[road],junctions:[]};
 for(const sign of [-1,1]){
  const p=roadsideLamp(f,'main',sign*15,11);
  assert(Math.abs(p.x-sign*7.575)<1e-8);
  assert.equal(p.z,11);
  assert(Math.cos(p.yaw)*sign<-.99,'lamp arm points toward its host road');
 }
 assert.equal(roadsideLamp(f,'main',7.9,11),null,'leave a near-curb placement alone');
 assert.equal(roadsideLamp(f,'main',15,-100),null,'no projection onto a dead endpoint');
 assert.equal(roadsideLamp({...f,junctions:[[0,11]]},'main',15,11),null,'leave junction envelope alone');
 assert.equal(roadsideLamp({roadPaths:[road,{name:'cross',width:8,sidewalk:true,pts:[[-50,11],[50,11]]}]},'main',15,11),null,'do not install on another carriageway');
 assert.equal(roadsideLamp(null,'main',15,11),null,'original position stays when modern network is absent');
 assert.equal(roadsideLamp(f,'other',15,11),null);
 console.log('Roadside lamp side, offset, orientation, fallback and junction guards passed.');
})().catch(err=>{console.error(err);process.exitCode=1});
