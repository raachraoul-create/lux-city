const assert=require('node:assert/strict');
(async()=>{
 const {shadowAlphaPixels,outdoorShadowHeight,planOutdoorContactShadows,contactRingGeometry}=await import('../outdoor-shadow-plan-v11586.js');
 const n=64,p=shadowAlphaPixels(n),alpha=(x,y)=>p[(y*n+x)*4+3];assert(alpha(32,32)>135);assert(alpha(0,0)<4);assert(alpha(32,32)>alpha(60,32));assert.deepEqual(p,shadowAlphaPixels(n));
 const W={onRoad:(x,z,pad)=>z<10+pad,ringFootpaths:[{ax:0,az:20,bx:0,bz:30,halfWidth:1}],ringCourtyards:[{x:10,z:25,w:6,d:5,rot:Math.PI/2}]};
 assert.equal(outdoorShadowHeight(W,0,9),.119);assert.equal(outdoorShadowHeight(W,0,10.1),.175);assert.equal(outdoorShadowHeight(W,0,11),.125);assert.equal(outdoorShadowHeight(W,0,25),.067);assert.equal(outdoorShadowHeight(W,10,25),.069);assert.equal(outdoorShadowHeight(W,100,100),.037);
 const records=planOutdoorContactShadows({lots:[{x:30,z:40,w:14,d:12,rot:Math.PI/2}],houses:[{x:30,z:40,w:13.88,d:11.88,rot:0}],ring:[{x:100,z:100,rot:0,stats:{w:15,d:10}}],courts:[{kind:'bench',x:110,z:100,hx:1.2,hz:.4,rot:.3}]});
 assert.equal(records.length,3);assert.equal(records[0].kind,'district');
 for(const mobile of[false,true]){const q=contactRingGeometry(records,mobile);assert(q.positions.length/3===q.colors.length/4);assert(q.indices.length/3<=200&&q.indices.length/3>60);assert(q.indices.every(i=>i<q.positions.length/3));assert(q.positions.every(Number.isFinite));let positive=0,negative=0;for(let i=0;i<q.indices.length;i+=3){const[a,b,c]=q.indices.slice(i,i+3).map(k=>q.positions.slice(k*3,k*3+3));const y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);if(y>1e-10)positive++;if(y< -1e-10)negative++;}assert(positive>50&&negative===0,{positive,negative});assert(q.colors.every(v=>Number.isFinite(v)&&v>=0&&v<=1));}
 console.log('PASS deterministic soft alpha map, surface-height levels, duplicate-free planning, valid upward low-poly contact rings and alpha.');
})().catch(e=>{console.error(e);process.exit(1)});
