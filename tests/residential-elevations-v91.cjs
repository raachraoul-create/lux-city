const assert=require('node:assert/strict');
(async()=>{
 const T=await import('three'),{TILE,ATLAS_WIDTH,ATLAS_HEIGHT,elevationAtlasPixels,sideRearWindowPlan,buildElevationPanels,elevationManager}=await import('../residential-elevations-v11591.js');
 const atlas=elevationAtlasPixels(),second=elevationAtlasPixels();assert.deepEqual(atlas,second);assert.equal(atlas.pixels.length,512*256*4);assert.equal(atlas.emission.length,atlas.pixels.length);
 let night=0,unlit=0;for(let y=0;y<ATLAS_HEIGHT;y++)for(let x=0;x<ATLAS_WIDTH;x++){let i=(y*ATLAS_WIDTH+x)*4;if(y<TILE)unlit+=atlas.emission[i];else night+=atlas.emission[i];assert.equal(atlas.pixels[i+3],255)}assert.equal(unlit,0);assert(night>0);
 let seenTypes=new Set(),variants=new Set();
 for(const w of[11,12.7,14.4,16.1])for(const d of[9,10.6,12.2])for(const h of[6.5,7.2,7.9,8.6])for(let style=0;style<4;style++){
  const site={x:12,z:21,w,d,h,style,rot:Math.PI*.73},p=sideRearWindowPlan(site,style+7);
  assert(p.length>=10&&p.length<=18);assert.equal(new Set(p.map(v=>v.face)).size,3);
  assert.equal(new Set(p.map(v=>v.floor)).size,h>8.1?3:2);assert(p.some(v=>v.lit)&&p.some(v=>!v.lit));
  for(const a of p){seenTypes.add(a.type);assert(a.y-a.height/2>.4&&a.y+a.height/2<h-.25);assert(Math.abs(a.u)+a.width/2<=(a.face==='rear'?w:d)/2-.5)}
  for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)if(p[i].face===p[j].face){let a=p[i],b=p[j];assert(Math.abs(a.u-b.u)>(a.width+b.width)/2-.001||Math.abs(a.y-b.y)>(a.height+b.height)/2-.001)}
  variants.add(JSON.stringify(p.map(q=>[q.face,q.u,q.width,q.height,q.type])));
  const geo=buildElevationPanels(T,[{site,windows:p}]);assert.equal(geo.index.count,p.length*6);assert.equal(geo.attributes.position.count,p.length*4);
  const a=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv,v0=new T.Vector3(),v1=new T.Vector3(),v2=new T.Vector3(),cross=new T.Vector3(),normal=new T.Vector3();
  for(let i=0;i<a.count;i+=4){v0.fromBufferAttribute(a,i);v1.fromBufferAttribute(a,i+1).sub(v0);v2.fromBufferAttribute(a,i+2).sub(v0);cross.crossVectors(v1,v2).normalize();normal.fromBufferAttribute(n,i);assert(cross.dot(normal)>.999);for(let j=i;j<i+4;j++)assert(uv.getX(j)>0&&uv.getX(j)<1&&uv.getY(j)>0&&uv.getY(j)<1)}
 }
 assert.equal(seenTypes.size,4);assert(variants.size>20);
 const root=new T.Group(),player=new T.Object3D(),m=elevationManager(T,root,player,true);
 for(let i=0;i<5;i++){const site={x:i*80,z:0,w:11,d:9,h:6.5,rot:0,style:i%4};const g=new T.Group();g.position.set(site.x,0,site.z);root.add(g);m.add(site,g,i)}
 m.build();let report=m.report();assert.equal(report.homes,5);assert(report.near>0&&report.near<5);assert(report.chunks>0&&report.chunks<=5);assert.equal(report.total,report.lit+report.unlit);
 player.position.set(900,0,900);m.update(true);assert.equal(m.report().near,0);player.position.set(0,0,0);m.update(true);assert(m.report().near>0);m.light(22);assert.equal(m.material.emissiveIntensity,.70);m.light(12);assert.equal(m.material.emissiveIntensity,.025);
 console.log('192 dimensional/style cases, four atlas window types and day/night masks, correct outward normal, exact bounded floors, and spatial LOD PASS');
})().catch(e=>{console.error(e);process.exit(1)});
