// Adapt already-licensed Vinish.dev assets to nearby AI traffic. The source
// files are also used by player vehicles. This module creates new compact
// geometry (shared among NPCs) and independent paint/light materials.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {cityCarReflection,paintFinish,normalizedFinishLabel} from './vehicle-finish-v11575.js';
import {mergeGeometries} from './trial-assets/trial-three/utils/BufferGeometryUtils.js';
const specs={sedan:'sedan-compact.glb',hatch:'hatch-compact.glb',suv:'suv-compact.glb',sport:'sport-compact.glb',electric:'electric-compact.glb'};
function spec(v){
 const u=v.userData||{};if(!u.detail720||u.bus470||u.garbage510||u.emergency500||u.delivery510||u.vehicleClass==='van'||u.vehicleClass==='pickup')return null;
 if(u.vehicleClass==='hatch')return 'hatch';
 if(['suv','crossover'].includes(u.vehicleClass))return 'suv';
 if(['sport','coupe'].includes(u.vehicleClass))return 'sport';
 if(u.fuelType==='electric')return 'electric';
 return 'sedan';
}
function category(name='',wheel=false){name=normalizedFinishLabel(name);if(wheel){if(/^Tyre|^Tread|^Sidewall|^Rubber/.test(name))return'tyre';if(/^Chrome|^Alloy|^Disc|^Reflector|^Metal|^Bolt|^Satin|^Steel|^Alu|^Cap/.test(name))return'metal';return'dark';}
 if(name.startsWith('Paint_'))return'paint';
 if(/^Glass_Dark/.test(name))return'tinted';if(/^Glass|^Window/.test(name))return'glass';
 if(/^Lens_Red|^Lens_Smoke/.test(name))return'rearLens';if(/^Lens/.test(name))return'frontLens';
 if(/^LED_Red|^Tail/.test(name))return'rearLed';if(/^LED|^Projector/.test(name))return'frontLed';if(/^Lamp_Amber/.test(name))return'mirrorBlink';if(/^Lamp_RedDark/.test(name))return'rearHousing';
 if(/^Alloy_Dark|^Alloy_Black|^Disc_Hat/.test(name))return'gunmetal';
 if(/^Chrome|^Alloy|^Mirror|^Disc|^Reflector|^Metal|^Bolt|^Satin|^Steel|^Alu/.test(name))return'metal';
 if(/^Tyre|^Tread|^Sidewall|^Rubber/.test(name))return'tyre';
 if(/^Seat|^Leather/.test(name))return'leather';
 return'dark'}

// The old collider-end proxy boxes extended beyond the actual body. Instead,
 // preserve the source lens and mirror geometry and assign independently lit
 // materials to its real left/right sides; no external lamp geometry.
export function splitSides(geo){
 const p=geo.attributes.position,source=geo.index.array,parts=[[],[]];
 for(let i=0;i<source.length;i+=3){const a=source[i],b=source[i+1],c=source[i+2];parts[p.getX(a)+p.getX(b)+p.getX(c)>=0?0:1].push(a,b,c)}
 return parts.map((ix,i)=>{if(!ix.length)return null;const old=new Map(),pos=[],nor=[],ind=[];for(const j of ix){if(!old.has(j)){old.set(j,old.size);pos.push(p.getX(j),p.getY(j),p.getZ(j));const n=geo.attributes.normal;nor.push(n.getX(j),n.getY(j),n.getZ(j))}ind.push(old.get(j))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(ind);return{side:i===0?'left':'right',g}})
}
function compactParts(root){
 root.updateMatrixWorld(true);
 const wheelNames=['Wheel_FL','Wheel_FR','Wheel_RL','Wheel_RR'],nodes=wheelNames.map(n=>root.getObjectByName(n));if(nodes.some(n=>!n))throw Error('Missing NPC wheel');
 const inverse=root.matrixWorld.clone().invert(),wheelSet=new Set(nodes),anchors=[root,...nodes],all=[];
 const bounds=new T.Box3().setFromObject(root,true); // root identity in source file
 const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
 if(size.x<1||size.z<1||!size.toArray().every(Number.isFinite))throw Error('Bad NPC geometry');
 for(const anchor of anchors){
  const inv=anchor.matrixWorld.clone().invert(),buckets=new Map();
  function visit(o){
   if(o!==anchor&&wheelSet.has(o))return;
   if(o.isMesh&&o.geometry?.attributes?.position&&o.geometry.attributes.normal){
    const material=Array.isArray(o.material)?o.material[0]:o.material,g=o.geometry;
    // Keep actual detailed silhouette and smooth vertex normals. Material
    // categories reduce dozens of source primitive draw calls to a handful.
    // Source is not deformed or modified in place.
    if(!Array.isArray(o.material)){
     const geo=new T.BufferGeometry();
     geo.setAttribute('position',g.attributes.position.clone());geo.setAttribute('normal',g.attributes.normal.clone());
     geo.setIndex(g.index?g.index.clone():new T.BufferAttribute(Uint32Array.from({length:g.attributes.position.count},(_,i)=>i),1));
     geo.applyMatrix4(inv.clone().multiply(o.matrixWorld));
     const k=category(material?.name,anchor!==root);
     // Keep the original housing, but use the outer fitted lenses as active lights.
     // Tiny internal rear LEDs may protrude past reduced housing; retain the inset
     // front emitter/projector behind its original transparent lens.
     if(k==='rearLed'){geo.dispose();}
     else if(['frontLens','rearLens','mirrorBlink','frontLed'].includes(k)){for(const p of splitSides(geo)){if(!p)continue;const key=k+':'+p.side;if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(p.g)}geo.dispose();}
     else{if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(geo)}
    }
   }
   for(const c of o.children)visit(c)
  }
  visit(anchor);
  const parts=[];
  for(const [key,items] of buckets){const g=mergeGeometries(items,false);items.forEach(x=>x.dispose());if(!g)throw Error('NPC merge failed');g.computeBoundingSphere();parts.push({key,g})}
  const matrix=inverse.clone().multiply(anchor.matrixWorld);all.push({parts,matrix})
 }
 const triangles=all.reduce((n,a)=>n+a.parts.reduce((s,p)=>s+(p.g.index?.count||p.g.attributes.position.count)/3,0),0),draws=all.reduce((s,a)=>s+a.parts.length,0);if(triangles>12500||draws>32)throw Error('Compact NPC geometry budget');return {bounds,size,center,anchors:all,triangles,draws};
}
function sourceDispose(root){
 const gs=new Set(),ms=new Set(),ts=new Set();root.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])if(m){ms.add(m);for(const x of Object.values(m))if(x?.isTexture)ts.add(x)}});
 gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());
}
let boot=setInterval(()=>{const W=window.LuxWorld;if(!W?.scene||!window.LuxVehicleRebuild720?.active||!document.body.classList.contains('game-ready'))return;clearInterval(boot);init(W)},300);
function init(W){
 const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
 const env=cityCarReflection(),limit=mobile?5:8,distance=mobile?60:92,enabled=new URLSearchParams(location.search).get('vehicleDetail')!=='0';
 const cache=new Map(),failed=new Set(),active=new Map();
 let loading=null,lowCount=0,goodCount=0,slow=false,acc=0,lastSample=0;
 const base=new Map();
 const mk=(key,color,roughness,metalness,extra={})=>base.set(key,new T.MeshStandardMaterial({color,roughness,metalness,envMap:env,envMapIntensity:.35,...extra}));
 mk('glass',0x395b69,.10,.18,{envMapIntensity:1.04});mk('tinted',0x243b45,.13,.18,{envMapIntensity:.92});mk('metal',0xb7bdc2,.24,.68,{envMapIntensity:.92});mk('gunmetal',0x353c44,.34,.65);mk('dark',0x22282e,.58,.10,{polygonOffset:true,polygonOffsetFactor:.7,polygonOffsetUnits:1});
 mk('leather',0x272d32,.72,.05);mk('tyre',0x191b1d,.93,0);mk('rearHousing',0x54202a,.34,.08);
 const credit=document.createElement('span');credit.id='luxTrafficModelCredit73';credit.style='position:fixed;left:8px;bottom:40px;z-index:28;font:11px Arial;background:#17202ddd;color:white;padding:5px;border-radius:4px;pointer-events:auto';credit.hidden=true;
 const source=document.createElement('a');source.href='https://vinish.dev/free-3d-models/realistic-cars';source.target='_blank';source.rel='noopener noreferrer';source.style.color='white';source.textContent='Vinish.dev';
 const license=document.createElement('a');license.href='https://creativecommons.org/licenses/by/4.0/';license.target='_blank';license.rel='noopener noreferrer';license.style.color='white';license.textContent='CC BY 4.0';
 credit.append('Verkehr: ',source,' · ',license,' · Mesh/Material angepasst');document.body.appendChild(credit);
 function restore(v){const r=active.get(v);if(!r)return;for(const [n,was] of r.legacy)if(n.parent===v)n.visible=was;r.root.removeFromParent();for(const m of r.own)m.dispose();active.delete(v)}
 function activate(v,data,id){
  const size=data.size,center=data.center,hw=v.userData.halfW||1.05,hl=v.userData.halfL||2.25;
  const scale=Math.min((hw*2-.035)/size.x,(hl*2-.035)/size.z);
  const root=new T.Group();root.name='NPCVehicle73';root.rotation.y=Math.PI;const inner=new T.Group();root.add(inner);
  inner.scale.setScalar(scale);inner.position.set(-center.x*scale,-data.bounds.min.y*scale+.015,-center.z*scale);
  const paint=new T.MeshPhysicalMaterial({color:Number(v.userData.bodyColor??0xd4d8dc),roughness:.27,metalness:.4,clearcoat:.68,clearcoatRoughness:.19,envMap:env,envMapIntensity:.78});
  paintFinish(paint);
  const lampMaterials=new Map(),indicators=[],wheelNodes=[],wheelInitial=[],wheelSource=[],own=[paint];
  for(const side of ['left','right'])for(const kind of ['rearLens','frontLens','mirrorBlink','frontLed']){
   const color=kind==='rearLens'?0xa51e2d:kind==='frontLens'?0xc5d2d8:kind==='frontLed'?0xf0f6ff:0xa96a1a,emissive=kind==='rearLens'?0xff2030:kind==='frontLens'||kind==='frontLed'?0xe6f4ff:0xffa014;
   const m=new T.MeshStandardMaterial({color,emissive,emissiveIntensity:kind==='mirrorBlink'?.04:.20,roughness:.19,metalness:.1,envMap:env,envMapIntensity:.55,...(kind==='frontLens'?{transparent:true,opacity:.22,depthWrite:false,envMapIntensity:.68}:{})});lampMaterials.set(kind+':'+side,{m,kind,side,color,emissive});own.push(m);
  }
  for(let i=0;i<data.anchors.length;i++){
   const a=data.anchors[i],group=new T.Group();a.matrix.decompose(group.position,group.quaternion,group.scale);inner.add(group);
   if(i){wheelNodes.push(group);wheelInitial.push(group.quaternion.clone());wheelSource.push(v.userData.wheels720?.find(w=>Math.sign(w.position.x)===-Math.sign(group.position.x)&&Math.sign(w.position.z)===-Math.sign(group.position.z)))}
   for(const part of a.parts){const lamp=lampMaterials.get(part.key),mat=part.key==='paint'?paint:lamp?.m||base.get(part.key)||base.get('dark');const mesh=new T.Mesh(part.g,mat);mesh.castShadow=false;mesh.receiveShadow=true;group.add(mesh);if(lamp&&lamp.kind!=='frontLed')indicators.push({n:mesh,side:lamp.side,kind:lamp.kind})}
  }
  const legacy=new Map();for(const c of v.children){legacy.set(c,c.visible);c.visible=false}v.add(root);
  active.set(v,{id,root,own,legacy,wheelNodes,wheelInitial,wheelSource,lampMaterials,indicators})
 }
 function hideLegacy(v,r){
  for(const n of v.children)if(n!==r.root){if(!r.legacy.has(n))r.legacy.set(n,n.visible);n.visible=false}
 }
 async function load(id){
  if(loading||cache.has(id)||failed.has(id))return;loading=id;let raw;
  try{
   const {GLTFLoader}=await import('./trial-assets/trial-three/loaders/GLTFLoader.js');raw=(await new GLTFLoader().loadAsync('./assets/models151/'+specs[id])).scene;
   const data=compactParts(raw);cache.set(id,data);
  }catch(e){failed.add(id);console.warn('Optional nearby traffic model unavailable',e)}
  finally{if(raw)sourceDispose(raw);loading=null;update()}
 }
 function sampleFps(fps){if(!Number.isFinite(fps)||fps<=0)return;if(fps<22){lowCount++;goodCount=0}else if(fps>=31){goodCount++;lowCount=0}else{lowCount=goodCount=0}if(lowCount>=3)slow=true;if(slow&&goodCount>=5){slow=false;lowCount=goodCount=0}}
 function update(){
  const p=W.player.position;
  const near=enabled&&!window.LuxHomes520?.inside&&!window.LuxCity419?.inside;const capacity=slow?(mobile?3:5):limit;
  const choices=near?W.cars.filter(v=>v.visible!==false&&spec(v)).map(v=>({v,id:spec(v),d:Math.hypot(v.position.x-p.x,v.position.z-p.z)})).filter(o=>o.d<distance).sort((a,b)=>a.d-b.d).slice(0,capacity):[];
  const wanted=new Set(choices.map(o=>o.v));for(const v of [...active.keys()])if(!wanted.has(v))restore(v);
  for(const {v,id} of choices){const r=active.get(v);if(r&&r.id!==id)restore(v);
   if(!active.has(v)){if(cache.has(id))activate(v,cache.get(id),id);else if(!loading&&!failed.has(id))load(id)}
  }
  const h=window.LuxLife?.state?.hour??12;
  for(const [v,r] of active){hideLegacy(v,r);for(let i=0;i<r.wheelNodes.length;i++){
    const w=r.wheelSource[i];if(w)r.wheelNodes[i].quaternion.setFromEuler(new T.Euler(-w.rotation.x,w.rotation.y,0,'YXZ')).multiply(r.wheelInitial[i])
   }const braking=(v.userData.speedNow??1)<.25,night=h>=19||h<7||window.LuxWeather770?.state==='rain',signal=v.userData.signal510;
   for(const lamp of r.lampMaterials.values()){const strength=signal?.[lamp.side]?.[0]?.material?.emissiveIntensity||0,blinking=strength>.5;const amber=blinking?0xffa014:lamp.emissive;lamp.m.emissive.setHex(amber);lamp.m.color.setHex(blinking?0xe6962c:lamp.color);lamp.m.emissiveIntensity=blinking?strength:lamp.kind==='rearLens'?(braking?1.35:.20):(lamp.kind==='frontLens'||lamp.kind==='frontLed')?(night?.8:.12):.04;if(lamp.kind==='frontLens')lamp.m.opacity=blinking?.78:night?.4:.22;}

  }
  credit.hidden=active.size===0
 }
 const api={version:'11.5.152',limit,distance,update,sampleFps,active,cache,restore,report:()=>({active:active.size,triangles:[...active.values()].reduce((s,r)=>s+(cache.get(r.id)?.triangles||0),0),draws:[...active.values()].reduce((s,r)=>s+(cache.get(r.id)?.draws||0),0),families:[...cache.entries()].map(([id,a])=>({id,triangles:a.triangles,draws:a.draws})),slow}),get loading(){return loading},get slow(){return slow},credit};
 window.LuxNPCTraffic73=api;
 W.registerTick?.((dt,t,willRender)=>{
  if(willRender&&performance.now()-lastSample>2500){lastSample=performance.now();sampleFps(Number(window.LuxSmooth1080?.lastFps??window.LuxPerformance740?.lastFps??0))}
  acc+=dt;if(acc>.18){acc=0;update()}
  else for(const [v,r] of active)hideLegacy(v,r); // later legacy LOD cannot display duplicate shell
 });update()
}
