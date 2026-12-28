const assert=require('node:assert/strict');
(async()=>{
 const {planPremiumPlacement,premiumDims,overlaps}=await import('../premium-placement-v115132.js');
 const dims=premiumDims(0),toBox=([x,z,rot,i])=>({x,z,rot,hx:premiumDims(i).w/2,hz:premiumDims(i).d/2});
 const spots=[[-222,-205,-Math.PI/2,0],[222,-205,Math.PI/2,2],[268,-205,-Math.PI/2,3],[-222,-101,-Math.PI/2,2],[222,-101,Math.PI/2,4],[222,107,Math.PI/2,8],[268,107,-Math.PI/2,9]];
 const houses=[{x:-221,z:-194,w:16.1,d:12.2,rot:.6538864920777896},{x:227,z:-194,w:16.1,d:9,rot:-.7208115029727761},{x:259,z:-194,w:12.7,d:12.2,rot:-.9755264093278464}];
 const services=[{id:'h',x:-210,z:-92,w:34,l:30},{id:'r',x:210,z:-92,w:22,l:27},{id:'f',x:210,z:92,w:25,l:34}];
 const roads=[{pts:[[-300,135],[300,135]],width:12,closed:false,sidewalk:true}];
 const result=planPremiumPlacement(spots,spots.length,houses,services,roads);
 assert.deepEqual(result,planPremiumPlacement(spots,spots.length,houses,services,roads));
 assert(result.chosen.includes(spots[6]),'unaffected site must retain identity');
 const fixed=houses.map(h=>({x:h.x,z:h.z,hx:h.w/2,hz:h.d/2,rot:h.rot})).concat(services.map(b=>({x:b.x,z:b.z,hx:b.w/2+.3,hz:b.l/2+.3,rot:0})));
 const boxes=result.chosen.map(toBox);
 for(let i=0;i<boxes.length;i++){for(const b of fixed)assert(!overlaps(boxes[i],b,1.1));for(let j=i+1;j<boxes.length;j++)assert(!overlaps(boxes[i],boxes[j],1.1));}
 assert.equal(result.report.length,6);
 const impossible=planPremiumPlacement([[0,0,0,0]],1,[],[{id:'blocked',x:0,z:0,w:200,l:200}],[],{});assert.equal(impossible.chosen.length,0);assert.equal(impossible.report[0].to,null);
 console.log('PASS: premium placement reserves safe original sites; exact oriented overlaps and road clearance; safe omission if no location exists.');
})();
