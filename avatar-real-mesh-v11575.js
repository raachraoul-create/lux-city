// Original Lux City integration of a fully clothed CC0 MakeHuman/MPFB character.
// Local player's visuals only: existing collisions, controls and saved identity unchanged.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const c=(v,d)=>{try{return new T.Color(v||d)}catch{return new T.Color(d)}};
const supported=cfg=>!String(cfg.gender||'').toLowerCase().startsWith('w')&&['','Kurz','Undercut'].includes(cfg.hair||'')&&!String(cfg.shoes||'').includes('Stiefel');
export const realAvatarSupported=supported;
export async function installRealAvatar(W,cfg,shadow,legacyRoots){
 const player=W.player;if(!player||window.LuxRealAvatar11575)return;
 const api={state:'fallback',reason:'unsupported-style',version:'real-avatar-1',model:null,triangles:0,materials:[],bones:0};window.LuxRealAvatar11575=api;
 if(!supported(cfg))return;
 api.state='loading';api.reason='';let raw=null;
 const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
 function clean(root){const geo=new Set(),mats=new Set(),tex=new Set();root?.traverse(o=>{if(o.isMesh){geo.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m)continue;mats.add(m);for(const q of Object.values(m))if(q?.isTexture)tex.add(q)}}});for(const g of geo)g.dispose();for(const m of mats)m.dispose();for(const t of tex)t.dispose();}
 try{
  const {GLTFLoader}=await import('./trial-assets/trial-three/loaders/GLTFLoader.js');
  // Static packaging: each file is a byte-for-byte slice of the same CC0 GLB.
  // Reassemble only ordered, bounded pieces from our own origin; reject incomplete
  // or corrupted downloads rather than install a partial skeleton.
  const dir=new URL('./assets/avatars/',document.baseURI),prefix='lux-male-cc0-9c369b73';
  const all=await Promise.all(Array.from({length:9},(_,i)=>fetch(new URL(prefix+'.part'+String(i+1).padStart(2,'0')+'.bin',dir)).then(async r=>{if(!r.ok)throw Error('avatar part '+(i+1)+' unavailable');const bytes=await r.arrayBuffer(),expected=i===8?302012:400000;if(bytes.byteLength!==expected)throw Error('avatar part '+(i+1)+' incorrect length');return new Uint8Array(bytes)})));
  const assembled=new Uint8Array(3502012);let offset=0;for(const bytes of all){assembled.set(bytes,offset);offset+=bytes.length}
  if(offset!==assembled.length||!globalThis.crypto?.subtle)throw Error('avatar assembly verification unavailable');
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',assembled)),actual=[...digest].map(x=>x.toString(16).padStart(2,'0')).join('');
  if(actual!=='9c369b73849b109e1a4f2055dfc2f7f1472c6e16dd45436d22f53ab406b27a91')throw Error('avatar assembly checksum mismatch');
  raw=(await new GLTFLoader().parseAsync(assembled.buffer,dir.href)).scene;
  if(W.player!==player||!player.userData.avatar720)throw Error('player changed');
  const bone=new Map(),materials=new Set();let tris=0,skinned=0;
  raw.traverse(o=>{if(o.isBone)bone.set(o.name,o);if(o.isSkinnedMesh){skinned++;o.castShadow=!mobile;o.receiveShadow=true;o.frustumCulled=false;tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m)}});
  if(skinned<7||tris>34000||bone.size<45)throw Error('invalid rig or geometry budget');
  const names=['pelvis','spine_01','spine_02','spine_03','head','upperarm_l','upperarm_r','lowerarm_l','lowerarm_r','hand_l','hand_r','thigh_l','thigh_r','calf_l','calf_r','foot_l','foot_r','ball_l','ball_r'];
  if(names.some(n=>!bone.has(n)))throw Error('missing rig bones');
  const rest=new Map([...bone].map(([n,b])=>[n,b.quaternion.clone()]));
  const skinRatio=c(cfg.skin,'#c58c66'),skinBase=c('#c58c66','#c58c66');skinRatio.r/=skinBase.r;skinRatio.g/=skinBase.g;skinRatio.b/=skinBase.b;skinRatio.r=clamp(skinRatio.r,.14,1.9);skinRatio.g=clamp(skinRatio.g,.14,1.9);skinRatio.b=clamp(skinRatio.b,.14,1.9);
  for(const m of materials){
   if(m.name==='AvatarSkin')m.color.copy(skinRatio);
   else if(m.name==='AvatarShirt')m.color.copy(c(cfg.shirt,'#365f86'));
   else if(m.name==='AvatarPants')m.color.copy(c(cfg.pants,'#263746'));
   else if(m.name==='AvatarHair'||m.name==='AvatarBrows')m.color.copy(c(cfg.hairColor,'#3a2418'));
   else if(m.name==='AvatarShoes')m.color.copy(c(String(cfg.shoes||'').includes('Schwarz')?'#17191c':'#ecebe7','#ecebe7'));
   if(m.normalMap){m.normalScale.set(.66,.66);m.normalMap.anisotropy=mobile?1:2;}
   if(m.map)m.map.anisotropy=mobile?1:2;
   m.needsUpdate=true;
  }
  const originalBox=new T.Box3().setFromObject(raw,true);const h=originalBox.max.y-originalBox.min.y;
  if(!Number.isFinite(h)||h<1.4||h>2.2)throw Error('unreasonable character height '+h);
  raw.scale.setScalar(1.82/h);raw.position.y=-originalBox.min.y*raw.scale.y;
  raw.name='LuxRealMaleCC0';raw.visible=false;player.add(raw);
  // Retarget existing controller pivot rotations onto actual skin-weighted bones.
  // Converting both current and target directions to parent-local space avoids
  // assumptions about MakeHuman's bone roll and follows player yaw naturally.
  const axisX=new T.Vector3(1,0,0),qParent=new T.Quaternion(),qPlayer=new T.Quaternion(),qBone=new T.Quaternion(),qDelta=new T.Quaternion(),parentInv=new T.Quaternion(),from=new T.Vector3(),to=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),v=new T.Vector3();
  function aim(name,childName,target){const joint=bone.get(name),child=bone.get(childName);joint.quaternion.copy(rest.get(name));joint.updateWorldMatrix(true,true);joint.getWorldPosition(a);child.getWorldPosition(b);from.copy(b).sub(a).normalize();to.copy(target).normalize().applyQuaternion(qPlayer);joint.parent.getWorldQuaternion(qParent);parentInv.copy(qParent).invert();from.applyQuaternion(parentInv);to.applyQuaternion(parentInv);qDelta.setFromUnitVectors(from,to);joint.quaternion.premultiply(qDelta);joint.updateWorldMatrix(false,true)}
  function pose(){
   if(api.state!=='ready'&&api.state!=='fitting')return;
   if(player.visible===false)return; // existing vehicle camera deliberately hides player
   const old=player.userData.limbs,lowArms=player.userData.lowerArms950||[],lowLegs=player.userData.lowerLegs950||[],feet=player.userData.feet950||[],parts=player.userData.parts950;
   if(!old?.arms?.length||!old?.legs?.length)return;
   player.updateWorldMatrix(true,false);player.getWorldQuaternion(qPlayer);
   const chest=bone.get('spine_03'),head=bone.get('head');
   chest.quaternion.copy(rest.get('spine_03')).multiply(qBone.setFromEuler(new T.Euler(parts?.chest?.rotation.x||0,0,(parts?.chest?.rotation.z||0)*.7)));
   head.quaternion.copy(rest.get('head')).multiply(qBone.setFromEuler(new T.Euler((parts?.head?.rotation.x||0)*.5,(parts?.head?.rotation.y||0)*.55,(parts?.head?.rotation.z||0)*.5)));
   raw.updateWorldMatrix(true,true);
   for(let i=0;i<2;i++){
    const sign=i===0?-1:1,suf=i===0?'r':'l';const ar=clamp(old.arms[i].rotation.x,-1.3,1.3),lr=clamp(old.legs[i].rotation.x,-1.3,1.3),el=clamp(lowArms[i]?.rotation.x||0,-.7,1.3),kn=clamp(lowLegs[i]?.rotation.x||0,-.1,1.5);
    // Slight elbow flex, hands at sides; the gait passes through the same actual controls.
    aim('upperarm_'+suf,'lowerarm_'+suf,v.set(sign*.15,-1,.035).applyAxisAngle(axisX,ar));
    aim('lowerarm_'+suf,'hand_'+suf,v.set(sign*.06,-1,.095).applyAxisAngle(axisX,ar+el));
    aim('thigh_'+suf,'calf_'+suf,v.set(sign*.045,-1,.035).applyAxisAngle(axisX,lr));
    aim('calf_'+suf,'foot_'+suf,v.set(sign*.018,-1,-.04).applyAxisAngle(axisX,lr+kn));
    aim('foot_'+suf,'ball_'+suf,v.set(sign*.03,-.44,1).applyAxisAngle(axisX,clamp(feet[i]?.rotation.x||0,-.25,.25)));
   }
  }
  // Wait for existing detail module so newly added fallback cuffs/shadows don't leak.
  await new Promise(resolve=>{let attempts=0;const timer=setInterval(()=>{if(window.LuxPlayerDetail1000||++attempts>35){clearInterval(timer);resolve()}},70)});
  // All legacy avatar root geometry remains available for load failure and reuse.
  const fallback=[...new Set([...legacyRoots,...player.children.filter(o=>o.userData.legacyAvatarDetail)])].filter(o=>o!==shadow&&o!==raw);
  api.state='fitting';pose();raw.updateWorldMatrix(true,true);
  const fitted=new T.Box3().setFromObject(raw,true);const pos=player.getWorldPosition(new T.Vector3());
  if(!Number.isFinite(fitted.min.y)||Math.abs(fitted.min.y-pos.y)>.25)throw Error('bad fitted foot placement');
  raw.position.y+=pos.y-fitted.min.y;
  if(player.visible===false)raw.position.y=-originalBox.min.y*raw.scale.y;
  const visibility=new Map(fallback.map(o=>[o,o.visible]));for(const o of fallback)o.visible=false;
  raw.visible=true;api.state='ready';api.model=raw;api.bones=bone.size;api.triangles=tris;api.materials=[...materials];api.fallbackRoots=fallback.length;api.pose=pose;
  W.registerTick(()=>{try{pose()}catch(e){if(api.state!=='ready')return;api.state='fallback';api.reason='pose-error';raw.visible=false;for(const o of fallback)o.visible=visibility.get(o);}});
 }catch(e){if(raw){player.remove(raw);clean(raw)}api.state='fallback';api.reason=String(e?.message||e);console.warn('Lux City avatar mesh fallback:',api.reason)}
}
