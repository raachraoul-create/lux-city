const assert=require('node:assert/strict');
(async()=>{
 const T=await import('three'),{ringBlockMaterials,buildRingBlock}=await import('../legacy-ring-block-v11582.js'),m=ringBlockMaterials(T);
 for(let i=0;i<20;i++)for(const mobile of[false,true]){
  const g=new T.Group(),b=buildRingBlock(T,g,m,i,mobile),base=g.children.filter(o=>o.material===m.base),bays=Math.max(3,Math.floor(b.w/3.2)),doorU=b.retail?(Math.floor(bays/2)-(bays-1)/2)*b.w*.76/bays:0;
  // The actual solid dark decorative band no longer overlaps the visible
  // threshold even for an offset retail door. Side/back foundation stays.
  for(const height of[.20,.35,.47])assert(!base.some(o=>new T.Box3().setFromObject(o).containsPoint(new T.Vector3(doorU,height,b.d/2+.08))),{i,mobile,height});
  assert(base.some(o=>new T.Box3().setFromObject(o).containsPoint(new T.Vector3(0,.35,-b.d/2-.08))));
  assert(base.some(o=>new T.Box3().setFromObject(o).containsPoint(new T.Vector3(b.w/2+.08,.35,0))));
 }
 console.log('PASS 20 ring block types on both budgets: 40 true door thresholds clear, original side/back foundation intact.');
})().catch(e=>{console.error(e);process.exit(1)});
