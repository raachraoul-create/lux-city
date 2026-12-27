const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const inline=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
 const {residentialAccessPlans129,drivewaySurfaces129}=await import(inline(fs.readFileSync('residential-access-plan-v115129.js','utf8').replace('./road-geometry-v1153.js',inline(fs.readFileSync('road-geometry-v1153.js','utf8')))));
 const h={x:22,z:0,w:8,d:6,rot:-Math.PI/2},o={width:4.2,depth:12,start:[18.55,0],end:[6.55,0]},r={name:'actual',pts:[[0,-100],[0,0],[1,100]],width:9.4,sidewalk:true,kind:'city'};
 const p=residentialAccessPlans129([h],[o],[r]);assert.equal(p.accepted.length,1);const a=p.accepted[0];
 assert(a.edgeLength>12&&a.edgeLength<15);assert.equal(a.width,4.2);assert.equal(a.rows.length,6);assert(Math.abs(a.origin[0]-18.55)<1e-10&&Math.abs(a.origin[1])<1e-10);assert(a.rows.every((row,i)=>i===0||row.ends.every((v,k)=>v<a.rows[i-1].ends[k])));
 const g=drivewaySurfaces129(a);for(const q of Object.values(g)){assert(q.v.every(Number.isFinite));assert(q.idx.every(i=>i<q.v.length/3));}
 assert(g.edge.v.some((v,i)=>i%3===1&&v===.004));
 assert(!residentialAccessPlans129([h],[o],[r],{blocked:(x,z)=>Math.abs(x-10)<.5}).accepted.length);
 assert(!residentialAccessPlans129([h],[o],[r],{parking:[{x:10,z:0}]}).accepted.length);
 assert(!residentialAccessPlans129([h],[o],[r],{carBlocked:(x,z)=>Math.abs(x-10)<.5}).accepted.length);
 assert(!residentialAccessPlans129([h],[o],[r],{junctions:[[0,0]]}).accepted.length);
 assert(!residentialAccessPlans129([h],[{...o,start:[17,0]}],[r]).accepted.length);
 console.log('PASS actual curved-road boundaries, grounded bevel, blocked/parking/junction/vehicle rejection');
})().catch(err=>{console.error(err);process.exitCode=1});
