// One visual owner for overlapping legacy house layers; never changes sites,
// obstacles or collision. Lower-priority art is retained as a fallback.
const sites=new WeakMap();
function attached(g){for(let p=g;p;p=p.parent)if(p.isScene)return true;return false}
export function reconcileHouseOverlays(site){
 const slots=sites.get(site);if(!slots)return;
 for(const entries of slots.values()){
  const active=entries.filter(e=>attached(e.group));
  const winner=(active.length?active:entries).reduce((a,b)=>!a||a.priority>b.priority?a||b:b,null);
  for(const entry of entries){const g=entry.group;g.visible=entry===winner;
   if(g.visible){delete g.userData.luxStaticSuppressed;delete g.userData.luxHouseOverlaySuppressed}
   else{g.userData.luxStaticSuppressed=true;g.userData.luxHouseOverlaySuppressed=true}
  }
 }
}
export function houseSlot(T,parent,site,slot,priority,owner){
 let slots=sites.get(site);if(!slots)sites.set(site,slots=new Map());
 let entries=slots.get(slot);if(!entries)slots.set(slot,entries=[]);
 const group=new T.Group();group.name='LuxHouseSlot88-'+slot+'-'+owner;
 group.userData.luxHouseSlot88=slot;group.userData.luxHouseOverlayOwner=owner;
 parent.add(group);entries.push({group,priority,owner});reconcileHouseOverlays(site);return group;
}
export function houseOverlayReport(site){
 return [...(sites.get(site)||[])].map(([slot,entries])=>({slot,entries:entries.map(e=>({owner:e.owner,priority:e.priority,attached:attached(e.group),visible:e.group.visible,suppressed:!!e.group.userData.luxHouseOverlaySuppressed}))}));
}
