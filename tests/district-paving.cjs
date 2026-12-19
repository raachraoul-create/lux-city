const assert=require('node:assert/strict');
(async()=>{
 const {storefrontPaving,shopDoorOffset}=await import('../district-paving-v11543.js');
 const lot={x:0,z:16,w:12,d:10,style:1,zone:'block'};
 const street={name:'straight',pts:[[-40,0],[-10,0],[10,0],[40,0]],width:9,sidewalk:true,closed:false};
 const fixture={roads:[street],lots:[lot],fronts:[{lot,front:{alongX:true,side:-1}}]};
 const [path]=storefrontPaving(fixture);
 assert.ok(path);assert.equal(path.x,0);assert.equal(shopDoorOffset(lot,true),0);
 assert.equal(path.hx,.825);assert.ok(Math.abs(path.z+path.hz-10.5)<1e-10);
 assert.ok(Math.abs(path.z-path.hz-(4.5+1.15+.875-.15))<1e-10);
 assert.ok(path.z-path.hz>street.width/2);
 assert.equal(storefrontPaving({...fixture,roads:[{...street,sidewalk:false}]}).length,0);
 assert.equal(storefrontPaving({...fixture,obstacles:[{x:1.04,z:8.5,r:.2}]}).length,0);
 assert.equal(storefrontPaving({...fixture,doors:[{x:2,z:9.5}]}).length,0);
 assert.equal(storefrontPaving({...fixture,houses:[{x:3,z:8,w:3,d:4,rot:.785}]}).length,0);
 assert.equal(storefrontPaving({...fixture,junctions:[[0,0]]}).length,0);
 assert.equal(storefrontPaving({...fixture,roads:[street,{name:'crossroad',pts:[[4,-20],[4,20]],width:8}]}).length,0);
 const mirror={...lot,x:-16,z:0};
 assert.ok(storefrontPaving({roads:[{...street,pts:street.pts.map(([x,z])=>[-z,x])}],lots:[mirror],
  fronts:[{lot:mirror,front:{alongX:false,side:1}}]})[0].x<0);
 const angled={...street,pts:[[-40,-32],[-10,-8],[10,8],[40,32]]};
 assert.equal(storefrontPaving({...fixture,roads:[angled]}).length,0);
 console.log('PASS safe exact sidewalk join; distance, angle, junction, house, road, door, obstacle and side rejection');
})().catch(err=>{console.error(err);process.exit(1)});
