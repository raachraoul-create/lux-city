const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const inline=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
 const {drivewayFinish131}=await import(inline(fs.readFileSync('driveway-finish-v115131.js','utf8')));
 const {drivewaySurfaces129}=await import(inline(fs.readFileSync('residential-access-plan-v115129.js','utf8').replace('./road-geometry-v1153.js',inline(fs.readFileSync('road-geometry-v1153.js','utf8')))));
 const area=g=>{let a=0;for(let i=0;i<g.idx.length;i+=3){let [u,v,w]=g.idx.slice(i,i+3).map(k=>g.v.slice(k*3,k*3+3));const cross=(v[0]-u[0])*(w[2]-u[2])-(v[2]-u[2])*(w[0]-u[0]);assert(cross<0,'upwards normal');a-=cross/2}return a};
 const palettes=new Set();
 for(const angle of [0,Math.PI/2,1.4,-2.14])for(let id=0;id<3;id++){
   const p={id,origin:[3,17],dir:[Math.sin(angle),Math.cos(angle)],normal:[Math.cos(angle),-Math.sin(angle)],rows:Array.from({length:6},(_,i)=>({ends:[21-i*.4,22-i*.4,24-i*.4]}))};
   const g=drivewayFinish131(p),old=drivewaySurfaces129(p).road;
   assert(Math.abs(area(g)-area(old))<1e-8,'same physical surface');
   assert(g.v.every(Number.isFinite)&&g.uv.every(Number.isFinite));assert.equal(g.uv.length,g.v.length/3*2);assert.equal(g.colors.length,g.v.length);
   for(let i=0;i<g.v.length;i+=3){const [x,y,z]=g.v.slice(i,i+3),d=(x-3)*p.dir[0]+(z-17)*p.dir[1],u=(x-3)*p.normal[0]+(z-17)*p.normal[1];assert.equal(y,.076);assert(d>=-1e-8&&Math.abs(u)<=2.10000001);assert(Math.abs(g.uv[i/3*2]-(u+2.1)/1.65)<1e-8);assert(Math.abs(g.uv[i/3*2+1]-d/1.65)<1e-8)}
   assert(g.idx.every(k=>k>=0&&k<g.v.length/3));palettes.add(g.colors.slice(24,27).join(','));
 }
 assert.equal(palettes.size,3);console.log('PASS 12 actual rotated surface area/normal/height/UV/vertex color variants, 3 domestic stone palettes');
})().catch(err=>{console.error(err);process.exitCode=1});
