const assert=require("node:assert/strict");const path=require("node:path");const {pathToFileURL}=require("node:url");const {test}=require("node:test");const fs=require('node:fs');
const root=path.resolve(__dirname,"..");
const context={
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){},
 createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),
 fillRect(){},beginPath(){},ellipse(){},fill(){},stroke(){},moveTo(){},bezierCurveTo(){}
};
globalThis.document={createElement(type){assert.equal(type,"canvas");return {width:0,height:0,getContext:()=>context}}};
function bodyBlocked(x,z,w,d,solids){
 const point=(x,z)=>Math.abs(x)>w/2-.48||Math.abs(z)>d/2-.48||solids.some(b=>Math.abs(x-b.x)<b.w&&Math.abs(z-b.z)<b.d);
 return [[0,0],[.31,0],[-.31,0],[0,.31],[0,-.31],[.22,.22],[-.22,.22],[.22,-.22],[-.22,-.22]].some(([dx,dz])=>point(x+dx,z+dz));
}
function visit(w,d,solids){
 const step=.2,NX=Math.round(w/step)+1,NZ=Math.round(d/step)+1,start=[Math.round(w/2/step),Math.round(1.35/step)],seen=new Set(),q=[start],points=[];
 while(q.length){const [i,j]=q.pop(),k=i+NX*j;if(i<0||j<0||i>=NX||j>=NZ||seen.has(k))continue;seen.add(k);const x=(i-NX/2+.5)*step,z=(j-NZ/2+.5)*step;if(bodyBlocked(x,z,w,d,solids))continue;points.push([x,z]);q.push([i-1,j],[i+1,j],[i,j-1],[i,j+1])}return points;
}
const nearest=(x,z,spots)=>Object.entries(spots).filter(([_,s])=>Math.hypot(s.x-x,s.z-z)<s.r).sort((a,b)=>Math.hypot(a[1].x-x,a[1].z-z)-Math.hypot(b[1].x-x,b[1].z-z))[0]?.[0];
function allFinite(g){return [...g.attributes.position.array].every(Number.isFinite)}
test("real Three geometry, reachable functions, realistic layout and resource budget",async()=>{
 const T=process.env.THREE_MODULE?await import(pathToFileURL(process.env.THREE_MODULE)):await import('three');
 const {buildModernInterior,disposeInterior}=await import(pathToFileURL(path.resolve(root,'home-interior-design-v11572.js')));
 const cfg={wall:0xe9e5dd,floor:0xa48263,wood:0x77563d,sofa:0x65777f,decor:1};
 for(const [id,w,d] of[['studio',12,9],['flat',12,9],['family',18,12]]){
  const scene=new T.Group(),solids=[],spots={},stats=buildModernInterior(T,scene,id,cfg,solids,spots);
  const pts=visit(w,d,solids),access=Object.keys(spots).map(id=>[id,pts.some(([x,z])=>nearest(x,z,spots)===id)]);
  const rooms={left:pts.filter(([x,z])=>x<-2&&z>1.3).length,right:pts.filter(([x,z])=>x>(id==='family'?4.5:1.5)&&z>1.3).length,middle:pts.filter(([x,z])=>Math.abs(x)<2&&z>1.3).length};
  console.log(id,stats,pts.length,access,rooms);
  assert(!bodyBlocked(0,-d/2+1.35,w,d,solids));
  assert(pts.length>200);assert(rooms.left>15);assert(rooms.right>15);if(id==='family')assert(rooms.middle>12);
  for(const [id,reachable] of access)assert(reachable,'unreachable '+id);
  assert(stats.materialBatches<90);assert(stats.instances<600);assert(stats.lightCount<=4);
  let geom=0,tri=0;scene.traverse(o=>{if(o.isInstancedMesh){geom++;assert(allFinite(o.geometry));assert([...o.instanceMatrix.array].every(Number.isFinite));tri+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3*o.count}});
  console.log('render max',geom,tri);assert(tri<85000);
  assert.equal(geom,stats.materialBatches);
  let resources=0;scene.traverse(o=>{if(o.geometry)o.geometry.addEventListener('dispose',()=>resources++)});disposeInterior(scene);assert.equal(scene.children.length,0);assert(resources>0);
 }
});

test('apartment initialization and interior-only renderer contract',()=>{
 const src=fs.readFileSync(path.resolve(root,'home-interior-v806.js'),'utf8'),master=fs.readFileSync(path.resolve(root,'home-master-v900.js'),'utf8');
 assert(!/function\s+window\s*\(/.test(src),'local window function shadows actual browser global');
 assert(src.includes('W.camera.layers.mask=ROOM_MASK'));assert(src.includes('W.camera.layers.mask=outsideCameraMask'));
 assert(src.includes('disposeInterior(root)'));assert(master.includes('cameraBlocked(p.x+(tx-p.x)*q'));
});
