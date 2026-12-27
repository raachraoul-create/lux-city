const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const {planRoadSurfaces,surfaceSamples,VERIFIED_IDS}=await import('../road-surface-plan-v11599.js');const {roadProjection}=await import('../road-geometry-v1153.js');
 const lanes=[-245,245].map((x,i)=>({name:i?'wohnzufahrt-ost':'wohnzufahrt-west',x,width:5.6,pts:[[x,-131],[x,125]],sidewalk:true,closed:false,kind:'local-access'}));
 const p=planRoadSurfaces({lanes});assert.equal(VERIFIED_IDS.length,121);assert.equal(new Set(VERIFIED_IDS).size,121);assert.equal(p.features.length,18);assert.equal(p.features.filter(f=>f.kind==='cover').length,6);assert.deepEqual(p,planRoadSurfaces({lanes}));
 for(const f of p.features){const lane=lanes.find(q=>q.name===f.road);for(const q of surfaceSamples(f,.20)){const d=Math.sqrt(roadProjection(lane.pts,...q).d2);assert(d<=lane.width/2-.18);assert(d>.63);assert(q[1]>lane.pts[0][1]+14);assert(q[1]<lane.pts[1][1]-14);}}
 const f=p.features[0],q=planRoadSurfaces({lanes,blocked:(x,z,r)=>Math.hypot(x-f.x,z-f.z)<r+.4});assert(q.rejected.some(r=>r.id===f.id));assert(!q.features.some(r=>r.id===f.id));assert(!VERIFIED_IDS.includes('nordallee:cover:3'));
 const renderer=fs.readFileSync('road-wear-v870.js','utf8');assert(!renderer.includes('W.obstacles.push'));assert(!renderer.includes('W.localAccessSurfaceHeight='));assert(!renderer.includes('C.invalidate()'));assert(!renderer.includes('CylinderGeometry'));assert(renderer.includes('overlayY:y+.003'));
 console.log('PASS 121 common whitelisted actual road decals; six local flat covers; road-band/dense clearance; exclude occupied area; no physics or obstacles');
})().catch(e=>{console.error(e);process.exit(1)});
