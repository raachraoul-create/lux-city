// One close player vehicle only. No NPC asset loads, no physics/save edits.
// Hero meshes are loaded on demand, with an adaptive performance fallback.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {cityCarReflection,applyHeroFinish,paintFinish} from './vehicle-finish-v11575.js';
import {readDamage} from './vehicle-damage-v11571.js?b=parts71b';
import {updateDamageVisual} from './vehicle-damage-visual-v11571.js?b=20261227v95';
const MODELS={
 sedan:{id:'sedan',name:'Executive Sedan',file:'executive-sedan-lod.glb'},
 suv:{id:'suv',name:'Luxury SUV',file:'luxury-suv-lod.glb'},
 sport:{id:'sport',name:'Grand Tourer',file:'grand-tourer-lod.glb'},
 coupe:{id:'sport',name:'Grand Tourer',file:'grand-tourer-lod.glb'},
 sportsedan:{id:'sportsedan',name:'Sport Sedan',file:'sport-sedan-lod.glb'},
 electric:{id:'electric',name:'Electric Fastback',file:'electric-fastback-lod.glb'},
 supercar:{id:'supercar',name:'Mid-Engine Supercar',file:'mid-engine-supercar-lod.glb'},
 hatch:{id:'hatch',name:'Hot Hatchback',file:'hot-hatchback-lod.glb'},
 muscle:{id:'muscle',name:'Muscle Coupe',file:'muscle-coupe-lod.glb'},
 offroad:{id:'offroad',name:'Boxy Off-Roader',file:'boxy-off-roader-lod.glb'}
};
// Stable existing catalogue keys and explicit new entries; original saves regain the same
// visual detail through the existing name-to-key reconstruction on server reload.
const KEYS={petrol_compact:'sportsedan',diesel_compact:'sedan',ev_sport:'electric',ev_compact:'hatch',
 petrol_sport:'sport',ev_suv:'suv',petrol_suv:'suv',petrol_hatch:'hatch',
 petrol_supercar:'supercar',petrol_muscle:'muscle',diesel_offroad:'offroad'};
function getSpec(v){
 const catalogue=window.LuxVehicles?.cars||{};
 const exact=Object.keys(catalogue).find(k=>catalogue[k].name===v?.name);
 const key=v?.catalogKey||exact;
 // Test-account cars created before the catalogue do not have a model key.
 // A reconstructed ev_compact key is not proof of the original body style.
 // Preserve every stored specification; only select a modern brandless model.
 if(v?.serverId!=null&&v.type==='compact'&&v.fuelType==='electric'&&!exact&&(!key||key==='ev_compact')&&(!v.bodyStyle||['compact','hatch','sedan'].includes(v.bodyStyle)))return MODELS.electric;
 if(key==='starter_old')return null; // older bargain car retains lightweight legacy body
 if(key&&KEYS[key])return MODELS[KEYS[key]];
 const style=v?.bodyStyle||'sedan';
 if(style==='hatch'&&v?.fuelType==='electric')return MODELS.hatch;
 return MODELS[style];
}
const q=setInterval(()=>{
 const W=window.LuxWorld,P=window.LuxPlayerCar840;
 if(!W?.scene||!P?.car||!P.visual||!P.car.userData.wheels710||!document.body.classList.contains('game-ready'))return;
 clearInterval(q);
 const enabled=new URLSearchParams(location.search).get('vehicleDetail')!=='0';
 const api=window.LuxVehiclePrototype={state:enabled?'idle':'disabled',enabled,source:'Vinish.dev · CC BY 4.0'};
 const reflection=cityCarReflection();
 let hero=null,active=false,oldVisible=true,loading=null,epoch=0,lastStyle=null,lowCount=0,goodCount=0,slow=false,lastSample=0;
 const failed=new Set(),mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
 const credit=document.createElement('span');credit.id='luxVehicleTrialCredits';credit.style='position:fixed;left:8px;bottom:19px;z-index:28;font:11px Arial;background:#17202ddd;color:white;padding:5px;border-radius:4px;pointer-events:auto';credit.hidden=true;
 const sourceLink=document.createElement('a');sourceLink.href='https://vinish.dev/free-3d-models/realistic-cars';sourceLink.target='_blank';sourceLink.rel='noopener noreferrer';sourceLink.style.color='white';sourceLink.textContent='Vinish.dev';
 const licenseLink=document.createElement('a');licenseLink.href='https://creativecommons.org/licenses/by/4.0/';licenseLink.target='_blank';licenseLink.rel='noopener noreferrer';licenseLink.style.color='white';licenseLink.textContent='CC BY 4.0';
 const title=document.createTextNode('');credit.append(title,sourceLink,' · ',licenseLink,' · Mesh reduziert und angepasst');document.body.appendChild(credit);
 function fallback(){
  if(active){P.visual.visible=oldVisible;active=false;}
  if(hero)hero.model.visible=false;credit.hidden=true;window.LuxVehicleLighting560?.updateReverse?.();
 }
 function dispose(root){
  const g=new Set(),m=new Set(),t=new Set();root.traverse(n=>{if(n.geometry)g.add(n.geometry);for(const mat of Array.isArray(n.material)?n.material:[n.material])if(mat){m.add(mat);for(const v of Object.values(mat))if(v?.isTexture&&v!==reflection)t.add(v);}});
  root.removeFromParent();g.forEach(x=>x.dispose());m.forEach(x=>x.dispose());t.forEach(x=>x.dispose());
 }
 function clear(){fallback();if(hero)dispose(hero.model);hero=null;api.model=null;api.sourceNodes=[];api.sourceWheels=[];api.paint=[];api.accent=[];api.tail=[];api.front=[];api.bounds=null;api.damageStats=null;}
 function sampleFps(fps){
  if(!Number.isFinite(fps)||fps<=0)return;
  if(fps<22){lowCount++;goodCount=0;}else if(fps>=31){goodCount++;lowCount=0;}else{goodCount=lowCount=0;}
  if(lowCount>=3)slow=true;
  if(slow&&goodCount>=5){slow=false;goodCount=lowCount=0;}
  api.performanceFallback=slow;
 }
 async function load(spec){
  const ticket=epoch;loading=spec.id;api.state='loading';
  let raw;
  try{
   const {GLTFLoader}=await import('./trial-assets/trial-three/loaders/GLTFLoader.js');
   const gltf=await new GLTFLoader().loadAsync('./trial-assets/'+spec.file);raw=gltf.scene;
   if(ticket!==epoch||lastStyle!==spec.id){dispose(raw);return;}
   const box=new T.Box3().setFromObject(raw,true),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
   if(!size.toArray().every(Number.isFinite)||size.z<1||size.x<1)throw Error('Invalid vehicle bounds');
   const scale=Math.min(4.62/size.z,1.98/size.x); // reserve clearance for turning wheel extents
   const inner=new T.Group();inner.name='LuxuryVehicleFit';raw.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);raw.scale.setScalar(scale);inner.add(raw);
   const nodes=['Wheel_FL','Wheel_FR','Wheel_RL','Wheel_RR'].map(name=>raw.getObjectByName(name));if(nodes.some(n=>!n))throw Error('Missing wheel node');
   const wheelSources=P.car.userData.wheels710;
   const sources=nodes.map(n=>wheelSources.find(w=>Math.sign(w.position.x)===-Math.sign(n.position.x)&&Math.sign(w.position.z)===-Math.sign(n.position.z)));
   if(sources.some(s=>!s))throw Error('Wheel mapping incomplete');
   const initial=nodes.map(n=>n.quaternion.clone());
   applyHeroFinish(raw);
   const paint=new Set(),accent=new Set(),tail=new Set(),front=new Set(),materials=new Set();
   raw.traverse(n=>{if(n.isMesh){
    n.castShadow=false;n.receiveShadow=true;
    for(const m of Array.isArray(n.material)?n.material:[n.material]){
      if(!m||materials.has(m))continue;materials.add(m);
      const n=m.name.replace(/\.\d+$/,'');
      if(n.startsWith('Paint_')){
        // Keep original contrasting roof, body trim and racing stripes.
        const contrast=(spec.id==='offroad'&&n!=='Paint_Sand')||(spec.id==='muscle'&&n==='Paint_Black');
        (contrast?accent:paint).add(m);
        paintFinish(m);
      }
      if(n==='LED_Red')tail.add(m);
      if(n==='LED')front.add(m);
      m.needsUpdate=true;
    }
   }});
   if(!paint.size)throw Error('No paint material');
   inner.name='VinishRealisticPlayerVehicle';inner.visible=false;P.car.add(inner);
   hero={model:inner,nodes,sources,initial,paint:[...paint],accent:[...accent],tail:[...tail],front:[...front],id:spec.id};
   title.nodeValue=spec.name+' von ';
   Object.assign(api,{state:'ready',model:inner,sourceNodes:nodes,sourceWheels:sources,bounds:new T.Box3().setFromObject(inner,true).getSize(new T.Vector3()).toArray(),paint:hero.paint,accent:hero.accent,tail:hero.tail,front:hero.front,activeModel:spec.id});
  }catch(e){if(raw)dispose(raw);if(ticket===epoch){failed.add(spec.id);api.state='fallback';api.error=String(e);fallback();console.warn('Optional vehicle detail unavailable',e);}}
  finally{loading=null;update();}
 }
 function update(){
  const v=window.LuxVehicles?.activeVehicle,spec=getSpec(v),id=spec?.id||null;
  if(id!==lastStyle){epoch++;clear();lastStyle=id;api.state=api.enabled?'idle':'disabled';api.activeModel=null;}
  const near=W.camera.position.distanceTo(P.car.position)<(mobile?25:35);
  const allow=api.enabled&&!!spec&&near&&!slow&&!window.LuxDriverView1230?.active&&P.car.visible!==false;
  if(!allow){fallback();return;}
  if(!hero){if(!loading&&!failed.has(id))load(spec);return;}
  if(!active){oldVisible=P.visual.visible;P.visual.visible=false;active=true;}
  hero.model.visible=true;credit.hidden=false;
  const damage=readDamage(v);api.damageStats=updateDamageVisual(T,P.car,hero.model,v,true);if(api.damageStats?.materialRemap){for(const list of [hero.paint,hero.accent])for(let i=0;i<list.length;i++)list[i]=api.damageStats.materialRemap.get(list[i])||list[i]}window.LuxVehicleLighting560?.updateReverse?.();const hex=Number(v?.colorHex??0xf4f4f1);for(const m of hero.paint){m.color.setHex(hex);paintFinish(m,v?.condition??100);}
  for(let i=0;i<hero.nodes.length;i++){const w=hero.sources[i];hero.nodes[i].quaternion.setFromEuler(new T.Euler(-w.rotation.x,w.rotation.y,0,'YXZ')).multiply(hero.initial[i]);}
  for(const m of hero.tail){m.emissive?.setHex(0xff2233);m.emissiveIntensity=(P.car.userData.brakeLight?1.5:.25)*(1-damage.rear*.65);}
  const hour=window.LuxLife?.state?.hour??12;for(const m of hero.front)m.emissiveIntensity=(hour>=19||hour<7?.8:.25)*(1-damage.front*.65);
 }
 Object.assign(api,{update,sampleFps,credit,getSpec});Object.defineProperty(api,'modelId',{get:()=>hero?.id||null});
 // Source loader never imported while opt-out, unsupported, far, inside, or low-FPS.
 W.registerTick((_dt,_t,willRender=true)=>{
  if(willRender&&performance.now()-lastSample>2500){lastSample=performance.now();sampleFps(Number(window.LuxSmooth1080?.lastFps??window.LuxPerformance740?.lastFps??0));}
  update();
 });
 update();
},200);
