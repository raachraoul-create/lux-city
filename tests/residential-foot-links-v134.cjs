const assert=require('node:assert/strict');
(async()=>{
 const {planResidentialFootLinks,validateCandidate134,footLinkGeometry134}=await import('../residential-foot-links-v115134.js');
 const homes=[{x:21,z:0,w:8,d:8,rot:-Math.PI/2}];
 const roads=[{name:'Nordallee',pts:[[0,-50],[0,50]],width:10,sidewalk:true,closed:false}];
 const noObstacle=planResidentialFootLinks(homes,[{id:0,reason:'car width'}],roads);
 assert.equal(noObstacle.chosen.length,1);const p=noObstacle.chosen[0];assert.equal(p.road,'Nordallee');assert(Math.abs(p.points.at(-1)[0]-6.92)<1e-8);
 const blocked=(x,z,r)=>Math.abs(x-10.4)<.8+r&&Math.abs(z)<.8+r;
 const alternate=planResidentialFootLinks(homes,[{id:0,reason:'car width'}],roads,{blocked});
 assert.equal(alternate.chosen.length,1);assert.notDeepEqual(alternate.chosen[0].points,p.points);
 function exhaust(g){let x;do{x=g.next()}while(!x.done);return x.value}
 assert.equal(exhaust(validateCandidate134(p,homes[0],roads)),true);
 assert.equal(exhaust(validateCandidate134(p,homes[0],roads,{blocked:(x,z,r)=>x<16})),false);
 assert.equal(exhaust(validateCandidate134(p,{...homes[0],x:22},roads)),false);
 const geo=footLinkGeometry134(p);assert(geo.v.every(Number.isFinite)&&geo.idx.every(i=>i>=0&&i<geo.v.length/3));
 for(let k=0;k<geo.idx.length;k+=3){const [a,b,c]=geo.idx.slice(k,k+3).map(i=>geo.v.slice(i*3,i*3+3));assert((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0])<0);assert(a[1]===.076&&b[1]===.076&&c[1]===.076)}
 const noPath=planResidentialFootLinks(homes,[{id:0,reason:'car width'}],roads,{blocked:(x,z,r)=>x<16});
 assert.equal(noPath.chosen.length,0);
 console.log('PASS foot access: actual sidewalk edge, obstacle detour, impossible path rejected');
})();
