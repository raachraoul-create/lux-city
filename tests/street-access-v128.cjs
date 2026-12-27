const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const inline=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64'),read=f=>fs.readFileSync(f,'utf8');
 const geo=inline(read('road-geometry-v1153.js')),route=inline(read('transit-route-v1154.js').replace('./road-geometry-v1153.js',geo)),furniture=inline(read('street-furniture-plan-v11569.js').replace('./road-geometry-v1153.js',geo).replace('./transit-route-v1154.js',route));
 const {repairStreetPlantAccess128,plantOverlapsPath128}=await import(inline(read('street-access-plan-v115128.js').replace('./road-geometry-v1153.js',geo).replace('./street-furniture-plan-v11569.js',furniture)));
 const road={name:'main',pts:[[0,-100],[0,100]],width:9,sidewalk:true},network={roadPaths:[road],junctions:[]};
 const plant=(z,x=9.2)=>({x,z,road:'main',tx:0,tz:1,nx:1,nz:0,yaw:Math.PI/2,kind:'tree',halfU:2.16,halfV:1.18,footprint:[]});
 const p=plant(0),b=plant(20),c=plant(-20),path={x:10,z:0,hx:4,hz:.825},original=[b,p,c];
 assert(plantOverlapsPath128(p,path));assert(!plantOverlapsPath128(b,path));
 const result=repairStreetPlantAccess128(network,original,[path]);assert.equal(result.changes.length,1);assert.equal(result.plants.length,3);assert.equal(result.plants[0],b);assert.equal(result.plants[2],c);
 const r=result.plants[1];assert.equal(r.kind,p.kind);assert.equal(r.x,p.x);assert(!plantOverlapsPath128(r,path));assert(r.footprint.length===9);
 assert.deepEqual(result,repairStreetPlantAccess128(network,original,[path]));assert.deepEqual(original,[b,p,c]);
 // No free location: remove geometry and collider together, not a gratuitous
 // placement on the sidewalk/road, and retain every unrelated existing box.
 const no=repairStreetPlantAccess128(network,original,[path],{blocked:()=>true});assert.deepEqual(no.plants,[b,c]);assert.equal(no.changes[0].replacement,null);
 const nothing=repairStreetPlantAccess128(network,original,[]);assert.deepEqual(nothing.plants,original);assert.equal(nothing.changes.length,0);
 console.log('PASS storefront rectangle clearance, deterministic same-side relocation, previous plan retention, bounded fallback');
})().catch(err=>{console.error(err);process.exitCode=1});
