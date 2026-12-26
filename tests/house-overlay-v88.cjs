const assert=require('node:assert/strict');
(async()=>{
 const T=await import('three'),{houseSlot,reconcileHouseOverlays,houseOverlayReport}=await import('../house-overlay-v11588.js');
 const scene=new T.Scene(),base=new T.Group(),later=new T.Group(),last=new T.Group(),site={},other={};scene.add(base,later);
 const b=houseSlot(T,base,site,'door',10,'base');assert(b.visible);
 const w=houseSlot(T,later,site,'door',100,'textured');assert(w.visible&&!b.visible&&b.userData.luxStaticSuppressed);
 const p=houseSlot(T,last,site,'door',80,'fallback');assert(!p.visible&&w.visible);
 scene.add(last);reconcileHouseOverlays(site);assert(!p.visible);
 scene.remove(later);reconcileHouseOverlays(site);assert(p.visible&&!b.visible&&!p.userData.luxStaticSuppressed);
 scene.remove(last);reconcileHouseOverlays(site);assert(b.visible&&!b.userData.luxStaticSuppressed);
 const unrelated=houseSlot(T,base,other,'door',10,'other');scene.add(later);reconcileHouseOverlays(site);assert(unrelated.visible&&w.visible&&!b.visible);
 assert.equal(houseOverlayReport(site)[0].entries.filter(e=>e.visible).length,1);
 process.stdout.write('house overlay ownership, arrival order, detached fallback and site isolation PASS\n');
})().catch(e=>{console.error(e);process.exit(1)});
