const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const {civicFacadePlan116}=await import('../civic-facade-plan-v115116.js');
 const defs=[{id:'police',w:22,l:18,h:9,windows:44},{id:'hospital',w:34,l:30,h:13,windows:96}];
 let tris=0,meshes=0,windows=0;
 for(const d of defs){const p=civicFacadePlan116(d);assert.equal(p.windows.length,d.windows);assert.equal(p.top,d.h+.48);assert.equal(p.originalSideWindows+p.originalFrontWindows+p.originalDuplicateSigns,13);windows+=p.windows.length;tris+=p.parts.length*12;meshes+=new Set(p.parts.map(q=>q.material)).size;
  for(const a of p.parts.filter(q=>q.face!=='roof')){
   const f=p.faces.find(f=>f.name===a.face),c=Math.cos(f.yaw),s=Math.sin(f.yaw),u=(a.x-f.x)*c-(a.z-f.z)*s,out=(a.x-f.x)*s+(a.z-f.z)*c;
   assert(Math.abs(u)+a.sx/2<=f.span/2+.001,JSON.stringify(a));assert(out+a.sz/2+.012<.121,JSON.stringify(a));assert(a.y-a.sy/2>=0&&a.y+a.sy/2<d.h+.001);
  }
  for(const a of p.roofParts){assert(Math.abs(a.x)+a.sx/2<=d.w/2+.01&&Math.abs(a.z)+a.sz/2<=d.l/2+.01,JSON.stringify(a));assert(a.y-a.sy/2>=p.top-.001);if(['parapet','unit-foot'].includes(a.key))assert(Math.abs(a.y-a.sy/2-p.top)<1e-8)}
  const front=p.windows.filter(q=>q.face==='front');assert(front.length>3&&front.every(q=>q.y-q.height/2>d.h*.575&&q.y+q.height/2<d.h-1.20-.725),front);
  assert(p.windows.some(w=>w.lit)&&p.windows.some(w=>!w.lit));
 }
 assert.equal(windows,140);assert.equal(meshes,12);assert(tris<8000);assert.equal(civicFacadePlan116({id:'fire',w:25,l:34,h:10}),null);
 const src=fs.readFileSync('emergency-buildings-v880.js','utf8');for(const q of["original shell","legacy.forEach(o=>{o.visible=false})","new T.InstancedMesh(unit116,materials[key],items.length)","b.original.visible!==false&&b.body.visible!==false","POLIZEI · LUX CITY","night?.26:dusk?.095:.006"])assert(src.toLowerCase().includes(q.toLowerCase()),q);
 assert(!src.includes('new T.PointLight')&&!src.includes('new T.SpotLight'));
 console.log('PASS 140 actual-wall window axes, existing entry clear, <=0.12m facade projection, supported roof parts, 12 bounded mesh groups, original service preserved');
})().catch(e=>{console.error(e);process.exit(1)});
