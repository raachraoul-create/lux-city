// Keep local lights out of every material shader when they cannot affect the view.
// A sealed, authored static visual subtree can supply an exact candidate list;
// dynamically built/replaced material trees retain the generic traversal.
const staticRoots=new WeakMap();
const hasPhysical=m=>!!(m?.isMeshPhysicalMaterial||m?.transmission>0);
const physicalMesh=o=>o.isMesh&&(Array.isArray(o.material)?o.material.some(hasPhysical):hasPhysical(o.material));
function isVisibleWithin(o,root){for(let p=o;p;p=p.parent){if(p.visible===false)return false;if(p===root)return true;}return false;}
export function registerStaticRenderBudget(root){
 // This contract is used only by the static city model which owns its material
 // references. Lights/material values/LOD visibility may still animate. Track
 // child additions/removals (including reparenting) via Three's native events.
 if(!root?.traverse||!root?.addEventListener)return;
 if(staticRoots.has(root))return;
 let dirty=true,watchers=[],candidates=[],scans=0,visited=0;
 function invalidate(){dirty=true;}
 function refresh(){
  for(const o of watchers){o.removeEventListener('childadded',invalidate);o.removeEventListener('childremoved',invalidate);}
  watchers=[];candidates=[];visited=0;
  root.traverse(o=>{visited++;if(o.isPointLight||o.isSpotLight||physicalMesh(o))candidates.push(o);watchers.push(o);o.addEventListener('childadded',invalidate);o.addEventListener('childremoved',invalidate);});
  dirty=false;scans++;
 }
 const index={visit(visit){if(dirty)refresh();for(const o of candidates)if(isVisibleWithin(o,root))visit(o);},get size(){return candidates.length;},get nodes(){return visited;},get scans(){return scans;}};
 staticRoots.set(root,index);
 // Build now during existing world construction rather than in the first
 // interactive drawing pass. Changed child topology will invalidate this.
 refresh();return index;
}
export function installRenderBudget(W){
 const R=W.renderer,original=R.render,position=new W.THREE.Vector3();
 const stats={localLights:0,activeLights:0,visited:0,staticNodes:0,staticCandidates:0,staticScans:0};
 const useTintedGlass=material=>{if(material?.transmission>0){material.transmission=0;material.needsUpdate=true}};
 R.render=function(scene,camera){
  const local=[],candidates=[],eye=camera.position;
  let visited=0,staticNodes=0,staticCandidates=0,staticScans=0;
  function collect(o){visited++;
   // Window glass uses its authored alpha/tint and clearcoat. A second full-screen
   // transmission pass is unnecessary for these lightweight street materials.
   if(o.isMesh&&o.material){
    if(Array.isArray(o.material))o.material.forEach(useTintedGlass);else useTintedGlass(o.material);
   }
   if(!o.isPointLight&&!o.isSpotLight)return;
   local.push(o);
   if(o.intensity<=0)return;
   o.getWorldPosition(position);
   const dx=position.x-eye.x,dy=position.y-eye.y,dz=position.z-eye.z,d2=dx*dx+dy*dy+dz*dz;
   // Retain light sources that can illuminate nearby geometry, even behind the camera.
   const reach=o.distance>0?o.distance+32:100;
   if(d2<=reach*reach)candidates.push({light:o,score:d2/(o.isSpotLight?2:1)});
  }
  function walk(o){
   if(o.visible===false)return;
   const index=staticRoots.get(o);
   if(index){index.visit(collect);staticNodes+=index.nodes;staticCandidates+=index.size;staticScans+=index.scans;return;}
   collect(o);const children=o.children;for(let i=0;i<children.length;i++)walk(children[i]);
  }
  if(Array.isArray(scene.children))walk(scene);else scene.traverseVisible(collect);
  candidates.sort((a,b)=>a.score-b.score);
  const limit=window.LuxSmooth1080?.quality==='low'?6:8;
  for(const light of local)light.visible=false;
  for(const item of candidates.slice(0,limit))item.light.visible=true;
  stats.localLights=local.length;stats.activeLights=Math.min(limit,candidates.length);
  stats.visited=visited;stats.staticNodes=staticNodes;stats.staticCandidates=staticCandidates;stats.staticScans=staticScans;
  try{return original.call(this,scene,camera)}finally{for(const light of local)light.visible=true}
 };
 window.LuxRenderBudget1232=stats;
}
