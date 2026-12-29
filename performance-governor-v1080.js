(()=>{
let q=setInterval(()=>{let W=window.LuxWorld;if(!W?.renderer||!W?.scene||!W?.player)return;clearInterval(q);init(W)},420);
function init(W){
 const R=W.renderer,S=W.scene,mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
 let quality=mobile?'low':'balanced',frames=0,last=performance.now(),bad=0,good=0,lodAt=0,shadowFrame=0;
 const decorativeRoots=['LuxResidentialYards1040','LuxIndustrial950','LuxCommercial790','LuxUrban810','LuxCitySquare900','LuxParkingVisual920','LuxRoadWear870','LuxEmergencyBuildings880','LuxMarketVisual940','LuxFuelVisual930','LuxDealerYard1060','LuxWorkshopYard1050'];
 // The original 12 separate recursive lookups repeat through thousands of
 // meshes every 800ms, including missing aliases. Cache only the named roots,
 // refresh on scene tree changes or once per 3 seconds, and preserve nesting.
 const rootCache=new Map();let rootsAt=-Infinity,rootCount=-1;
 function roots(names){
   if(!Array.isArray(S.children)||typeof S.traverse!=='function')return new Map(names.map(name=>[name,S.getObjectByName(name)]));
   const now=performance.now(),count=S.children.length;
   if(now-rootsAt>=3000||count!==rootCount){
     rootCache.clear();rootsAt=now;rootCount=count;
     const wanted=new Set([...decorativeRoots,...shadowless]);
     S.traverse(o=>{if(wanted.has(o.name)&&!rootCache.has(o.name))rootCache.set(o.name,o)});
   }
   for(const name of names){
     const root=rootCache.get(name);if(!root)continue;
     let parent=root;while(parent&&parent!==S)parent=parent.parent;
     if(!parent){rootCache.delete(name);rootsAt=-Infinity}
   }
   return rootCache;
 }
 const shadowless=['LuxNature830','LuxAtmosphere780','LuxIntersection820','LuxTransitVisual970','LuxArena980','LuxPremium940','LuxVisual970'];
 function ratio(level){return level==='low'?(mobile?.88:.72):level==='balanced'?(mobile?1.05:.88):(mobile?1.22:1.0)}
 function shadowSize(level){return level==='low'?(mobile?384:640):level==='balanced'?(mobile?512:1024):(mobile?768:1280)}
 // Resize can fire while Three is waiting for WebGL restoration.
 let pending=null;
 function apply(level){
   if(W.graphicsPaused){pending=level;return}
   pending=null;
   const nextRatio=Math.min(devicePixelRatio||1,ratio(level));
   quality=level;
   window.LuxGroundFinish144?.setQuality?.(level);
   if(W.resizeRenderer)W.resizeRenderer(innerWidth,innerHeight,nextRatio);
   else{R.setPixelRatio(nextRatio);R.setSize(innerWidth,innerHeight,false)}
   if(R.shadowMap){
     const enable=mobile&&level!=='low';
     if(R.shadowMap.enabled!==enable||R.shadowMap.autoUpdate!==false)R.shadowMap.needsUpdate=true;
     R.shadowMap.enabled=enable;
     R.shadowMap.autoUpdate=false;
   }
   if(W.sun)W.sun.castShadow=mobile&&level!=='low';
   if(W.sun?.shadow?.mapSize){
     const n=shadowSize(level),size=W.sun.shadow.mapSize;
     if((size.x??size.width)!==n||(size.y??size.height??size.width)!==n){
       size.set(n,n);if(W.sun.shadow.map){W.sun.shadow.map.dispose?.();W.sun.shadow.map=null}
       if(R.shadowMap)R.shadowMap.needsUpdate=true;
     }
   }
   const shadowRoots=roots(shadowless);for(const name of shadowless){
     const root=shadowRoots.get(name);if(!root)continue;
     root.traverse?.(o=>{if(o.isMesh)o.castShadow=false});
   }
 }
 function lod(now){
   if(now-lodAt<800)return;lodAt=now;
   const p=W.player.position,max=quality==='low'?92:quality==='balanced'?145:205;
   const wp={x:0,y:0,z:0};
   const lodRoots=roots(decorativeRoots);for(const name of decorativeRoots){
     const root=lodRoots.get(name);if(!root)continue;
     for(const c of root.children||[]){
       if(c.isLight)continue;
       if(c.userData?.luxStaticSuppressed){c.visible=false;continue;}
       c.updateWorldMatrix?.(true,false);if(c.matrixWorld?.elements){wp.x=c.matrixWorld.elements[12]||0;wp.z=c.matrixWorld.elements[14]||0}else{wp.x=c.position?.x||0;wp.z=c.position?.z||0}
       const d=Math.hypot(wp.x-p.x,wp.z-p.z);c.visible=d<max;
     }
   }
 }
 W.registerTick?.((_dt,_t,willRender=true)=>{
   if(!willRender||W.graphicsPaused)return;
   if(pending!==null)apply(pending);
   frames++;shadowFrame++;
   if(R.shadowMap?.enabled&&shadowFrame>=(quality==='high'?4:7)){R.shadowMap.needsUpdate=true;shadowFrame=0}
   const now=performance.now();lod(now);if(now-last<1800)return;
   const fps=frames*1000/(now-last);frames=0;last=now;
   if(fps<(mobile?34:48)){bad++;good=0}else if(fps>(mobile?52:57)){good++;bad=0}else{bad=Math.max(0,bad-1);good=Math.max(0,good-1)}
   if(bad>=2){if(quality==='high')apply('balanced');else if(quality==='balanced')apply('low');bad=0}
   else if(good>=4){if(quality==='low')apply('balanced');else if(quality==='balanced')apply('high');good=0}
   window.LuxSmooth1080.lastFps=Math.round(fps);
 });
 addEventListener('resize',()=>apply(pending??quality));
 apply(quality);
 window.LuxSmooth1080={version:'10.8.5',get quality(){return quality},lastFps:0,apply}
}
})();