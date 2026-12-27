const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
const {planNeighborhoodWalks,routeSamples,stepNeighborhoodWalker,walkableHeight}=await import('../neighborhood-walk-plan-v115100.js');
const lanes=[-245,245].map((x,i)=>({name:i?'east':'west',x,width:5.6,pts:[[x,-131],[x,125]]}));
const houses=lanes.flatMap(l=>[-1,1].flatMap(side=>[-80,-40,0].map(z=>({id:l.name+side+z,x:l.x+side*15,z,path:{road:l.name,points:[[l.x+side*13,z],[l.x+side*4.5,z]]}}))));
const surface=(x,z)=>{for(const l of lanes){const d=Math.abs(x-l.x);if(d>=3.55&&d<=4.35)return .108;if(d>=4.3&&d<=13.2&&[-80,-40,0].some(q=>Math.abs(q-z)<=.38))return .043;}return 0};
const p=planNeighborhoodWalks({lanes,houses,surface}); assert.equal(p.routes.length,4);assert.equal(p.routes.reduce((a,r)=>a+r.detours.length,0),12);assert.equal(p.rejected.length,0);assert.deepEqual(p,planNeighborhoodWalks({lanes,houses,surface}));
for(const r of p.routes){assert(routeSamples(r.points,.32,.32).every(q=>walkableHeight(surface(q.x,q.z))));assert(r.points.every(q=>(q[0]-lanes.find(l=>l.name===r.lane).x)*r.side>=3.9));}
const obstructed=planNeighborhoodWalks({lanes,houses,surface,blocked:(x,z)=>Math.abs(x+248.95)<1&&Math.abs(z)<2});assert(obstructed.routes.find(r=>r.id==='west:-1').metres<p.routes.find(r=>r.id==='west:-1').metres);
const st={x:1,z:0,index:0},route=[[1,0],[1,2],[1,0]];assert.deepEqual(stepNeighborhoodWalker(st,route,.1,1,()=>false),{...st,advanced:false,moved:0,waiting:true});const advance=stepNeighborhoodWalker(st,route,2,1.2);assert.equal(advance.moved,.06);assert.equal(advance.index,0);assert.equal(advance.z,.06);assert.equal(stepNeighborhoodWalker({x:1,z:1.995,index:0},route,.03,1).index,1);
assert(!walkableHeight(.091));assert(!walkableHeight(.145));assert(!walkableHeight(0));assert(!walkableHeight(NaN));
const code=fs.readFileSync('neighborhood-pedestrians-v115100.js','utf8');assert(!code.includes('W.npcs.push'));assert(!code.includes('W.obstacles.push'));assert(code.includes('cameraVisible'));assert(code.includes('C.blockedLocalStreet'));assert(code.includes('LuxPlayerCollision860'));
console.log('PASS four actual-side loops, twelve threshold approaches, static blocked span, no roadway shortcut, capped physical steps without teleport, existing actors only');
})().catch(e=>{console.error(e);process.exit(1)});
