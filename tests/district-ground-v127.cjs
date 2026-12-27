const assert=require('node:assert/strict');
(async()=>{const {districtGroundPlan127,districtPlinthFinish127}=await import('../district-ground-finish-v115127.js');
for(const zone of['edge','block','tower'])for(const variant of[0,1,2,3,4])for(const door of[null,{alongX:true,side:1},{alongX:false,side:-1}]){
 const b={x:-25,z:44,w:12.0,d:9.6,h:zone==='tower'?52:14,zone},f=door,r=door||{alongX:false,side:1},p=districtGroundPlan127(b,f,r,variant),style=districtPlinthFinish127(variant);
 assert([1,2].includes(style.masonry));assert(/^#[0-9a-f]{6}$/.test(style.color));
 if(zone==='edge'){assert.deepEqual(p,{windows:[],body:[],faces:[]});continue;}
 assert.equal(p.windows.length,door?6:zone==='block'?7:8);assert.equal(p.faces.length,p.windows.length);assert.equal(p.windows.filter(q=>q.addedSide).length,door?.alongX===false?2:!door&&zone==='block'?3:4);
 const key=new Set();for(const q of p.windows){assert(!f||q.alongX!==f.alongX||q.side!==f.side);const id=[q.alongX,q.side,q.offset].join();assert(!key.has(id));key.add(id);
  const span=q.alongX?b.w:b.d;assert(Math.abs(q.offset)+q.width/2+.1<=span/2-.72+1e-8);
  if(!f&&zone!=='tower'&&r.alongX===q.alongX&&r.side===q.side)assert(Math.abs(q.offset)-q.width/2-.1>=.98);
  const outer=q.alongX?b.z+b.d*q.side/2:b.x+b.w*q.side/2;
  for(const rec of[q.frame,q.sill,q.face]){const near=Math.abs((q.alongX?rec[2]:rec[0])-outer)+(q.alongX?rec[5]:rec[3])/2;assert(near<=.08+1e-9);assert(rec[1]-rec[4]/2>=0);}
  assert(q.face[1]+q.height/2<(zone==='tower'?4:2.55));assert(q.frame[4]>q.face[4]);assert(q.sill[1]<q.face[1]-q.height/2);
 }
}console.log('PASS existing lot margin, actual storefront/entrance exclusion, deterministic lateral/side ground windows and integrated stone trim.');})().catch(e=>{console.error(e);process.exit(1)});
