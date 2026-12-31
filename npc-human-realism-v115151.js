// Compact adult NPC mesh derived from the existing CC0 Lux City MakeHuman asset.
// No new collision or identity; independently posed skeletons share geometry/textures.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const jointNames=['pelvis','spine_03','head','upperarm_l','upperarm_r','lowerarm_l','lowerarm_r','hand_l','hand_r','thigh_l','thigh_r','calf_l','calf_r','foot_l','foot_r','ball_l','ball_r'];
const skinPalette=[0xe0ad88,0xd2a079,0xb98563,0x9b6e50,0x80583f,0xc9936f],tops=[0x526d82,0x795247,0x537157,0x6d5b7f,0x866b45,0x4b5860,0x6b7378],pants=[0x29343f,0x383e45,0x443a33,0x2f3540],hair=[0x2f2018,0x6b482d,0x241d19,0x785f42,0xb39b74];
function eligible(p){return p?.visible!==false&&p?.userData?.aiHuman720&&p.userData.limbs?.arms?.length===2&&p.userData.limbs?.legs?.length===2&&!p.userData.serviceCrew147&&!p.userData.insideBusiness;}
export function cloneWeighted151(source){
 // The clone hierarchy is independent, while all original vertex buffers and textures stay shared.
 const root=source.clone(true),links=new Map(),reverse=new Map();function pair(a,b){links.set(a,b);reverse.set(b,a);for(let i=0;i<a.children.length;i++)pair(a.children[i],b.children[i]);}pair(source,root);
 const skeletons=new Map();root.traverse(o=>{if(!o.isSkinnedMesh)return;const src=reverse.get(o);let sk=skeletons.get(src.skeleton);if(!sk){const bones=src.skeleton.bones.map(b=>links.get(b));if(bones.some(b=>!b))throw Error('Missing clone bone');sk=new T.Skeleton(bones,src.skeleton.boneInverses.map(q=>q.clone()));skeletons.set(src.skeleton,sk);}o.bind(sk,src.bindMatrix);o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;});
 return{root,skeletons:[...skeletons.values()]};
}
function style(root,i){const own=new Map(),skin=new T.Color(skinPalette[i%skinPalette.length]),base=new T.Color(0xc58c66);skin.r=clamp(skin.r/base.r,.19,1.20);skin.g=clamp(skin.g/base.g,.19,1.20);skin.b=clamp(skin.b/base.b,.19,1.20);
 const tint=m=>{if(!m)return m;if(!['AvatarSkin','AvatarShirt','AvatarPants','AvatarHair','AvatarBrows','AvatarShoes'].includes(m.name))return m;if(own.has(m))return own.get(m);const n=m.clone();if(m.name==='AvatarSkin')n.color.copy(skin);else if(m.name==='AvatarShirt')n.color.setHex(tops[i%tops.length]);else if(m.name==='AvatarPants')n.color.setHex(pants[i%pants.length]);else if(m.name==='AvatarHair'||m.name==='AvatarBrows')n.color.setHex(hair[i%hair.length]);else if(m.name==='AvatarShoes')n.color.setHex([0xd9d8d2,0x90979b,0x777e85][i%3]);n.needsUpdate=true;own.set(m,n);return n;};root.traverse(o=>{if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(tint):tint(o.material);});return [...own.values()];
}
// Exact road and sidewalk ribbon triangles; the existing local-access surface
// index supplies neighborhood/shop/house walks. Build once from actual geometry,
// only walkable materials, not paint/shadows/markings or collision objects.
export function roadSurface(W){
 const root=window.LuxRoadNetwork1200?.root;if(!root)return null;const size=16,cells=new Map(),vec=new T.Vector3(),v=[];
 root.updateWorldMatrix(true,true);const ring=window.LuxRingApproach84?.mesh;if(ring)ring.updateWorldMatrix(true,false);
 for(const o of [...root.children,...(ring?[ring]:[])]){if(!o.isMesh||!o.visible||!o.geometry?.attributes?.position)continue;if(!W.roadSurfaceMaterials?.includes(o.material)&&o.material?.map!==W.roadWalkTexture)continue;
  const g=o.geometry,a=g.attributes.position;v.length=0;for(let i=0;i<a.count;i++){vec.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);v.push([vec.x,vec.y,vec.z])}
  const index=g.index?.array||Array.from({length:a.count},(_,i)=>i);
  for(let i=0;i<index.length;i+=3){const a=v[index[i]],b=v[index[i+1]],c=v[index[i+2]],den=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(den)<1e-10||Math.max(a[1],b[1],c[1])>.35)continue;
   const tri={a,b,c,den};for(let x=Math.floor(Math.min(a[0],b[0],c[0])/size);x<=Math.floor(Math.max(a[0],b[0],c[0])/size);x++)for(let z=Math.floor(Math.min(a[2],b[2],c[2])/size);z<=Math.floor(Math.max(a[2],b[2],c[2])/size);z++){const k=x+','+z;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(tri)}
  }
 }
 if(!cells.size)return null;
 return (x,z)=>{let y=0;for(const {a,b,c,den}of cells.get(Math.floor(x/size)+','+Math.floor(z/size))||[]){const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/den,w=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/den;if(u>=-1e-7&&w>=-1e-7&&u+w<=1.0000001)y=Math.max(y,u*a[1]+w*b[1]+(1-u-w)*c[1]);}return y};
}
// The skinned mesh's bindMatrixInverse is refreshed only by updateMatrixWorld, not
// updateWorldMatrix. Sample actual post-skin shader vertices in world coordinates
// after every pose; keep the lowest sole on the real surface at every stance.
export function soleSupport(W,p,r){
 p.updateWorldMatrix(true,false);r.root.updateMatrixWorld(true);
 const shoe=r.shoe,v=r.soleVertex,min=r.soleMin;min[0].y=Infinity;min[1].y=Infinity;
 for(let i=0;i<shoe.geometry.attributes.position.count;i++){shoe.getVertexPosition(i,v);v.applyMatrix4(shoe.matrixWorld);const side=shoe.geometry.attributes.position.getX(i)<0?0:1;if(v.y<min[side].y)min[side].copy(v)}
 const surface=(x,z)=>{const a=W.localAccessSurfaceHeight?.(x,z);if(!W.roadSurfaceHeight152)W.roadSurfaceHeight152=roadSurface(W);const fromRoad=W.roadSurfaceHeight152?.(x,z);return Math.max(Number.isFinite(a)?a:0,Number.isFinite(fromRoad)?fromRoad:0)};
 let correction=-Infinity;for(const m of min)correction=Math.max(correction,surface(m.x,m.z)+.004-m.y);
 if(!Number.isFinite(correction)||Math.abs(correction)>.7)throw Error('Invalid NPC sole height');
 r.root.position.y+=correction;r.root.updateMatrixWorld(true);r.ground152={y:min.map(m=>m.y+correction),surface:min.map(m=>surface(m.x,m.z)),correction};
}
function makePose(p,r){const axisX=new T.Vector3(1,0,0),qParent=new T.Quaternion(),qRoot=new T.Quaternion(),qBone=new T.Quaternion(),qDelta=new T.Quaternion(),parentInv=new T.Quaternion(),from=new T.Vector3(),to=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),v=new T.Vector3(),bone=r.bones,rest=r.rest;
 function aim(name,childName,target){const joint=bone.get(name),child=bone.get(childName);joint.quaternion.copy(rest.get(name));joint.updateWorldMatrix(true,true);joint.getWorldPosition(a);child.getWorldPosition(b);from.copy(b).sub(a).normalize();to.copy(target).normalize().applyQuaternion(qRoot);joint.parent.getWorldQuaternion(qParent);parentInv.copy(qParent).invert();from.applyQuaternion(parentInv);to.applyQuaternion(parentInv);qDelta.setFromUnitVectors(from,to);joint.quaternion.premultiply(qDelta);joint.updateWorldMatrix(false,true)}
 return ()=>{const u=p.userData,L=u.limbs,la=u.lowerArms720||[],ll=u.lowerLegs720||[],hr=u.headRoot720;if(!L?.arms?.length||!L?.legs?.length)return;const holding=!!window.LuxWeatherPeople500?.shouldHold(p);r.umbrellaHeld158=holding;p.updateWorldMatrix(true,false);p.getWorldQuaternion(qRoot);const h=bone.get('head');h.quaternion.copy(rest.get('head')).multiply(qBone.setFromEuler(new T.Euler(hr?.rotation.x||0,(hr?.rotation.y||0)*.7,(hr?.rotation.z||0)*.65)));r.root.updateWorldMatrix(true,true);
  for(let i=0;i<2;i++){const sign=i===0?-1:1,suf=i===0?'r':'l',ar=clamp(L.arms[i].rotation.x||0,-.8,.8),lr=clamp(L.legs[i].rotation.x||0,-.8,.8),el=clamp(la[i]?.rotation.x||0,-.2,1.0),kn=clamp(ll[i]?.rotation.x||0,0,1.0);
   if(i===0&&holding){aim('upperarm_r','lowerarm_r',v.set(-.10,-1,.20));aim('lowerarm_r','hand_r',v.set(.14,.08,1));}else{aim('upperarm_'+suf,'lowerarm_'+suf,v.set(sign*.15,-1,.035).applyAxisAngle(axisX,ar));aim('lowerarm_'+suf,'hand_'+suf,v.set(sign*.06,-1,.095).applyAxisAngle(axisX,ar+el));}
   aim('thigh_'+suf,'calf_'+suf,v.set(sign*.045,-1,.025).applyAxisAngle(axisX,lr));aim('calf_'+suf,'foot_'+suf,v.set(sign*.018,-1,-.04).applyAxisAngle(axisX,lr+kn));aim('foot_'+suf,'ball_'+suf,v.set(sign*.03,-.44,1));
  }
 };
}
let boot=setInterval(()=>{const W=window.LuxWorld;if(!W?.scene||!window.LuxAIPeople720||!document.body.classList.contains('game-ready'))return;clearInterval(boot);init(W)},300);
function init(W){const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900,limit=mobile?2:4,distance=mobile?13:19,active=new Map(),enabled=new URLSearchParams(location.search).get('humanDetail')!=='0';let source=null,baseBox=null,task=null,failed=null,triangles=0,draws=0,acc=0,poseAcc=0,slow=false,updateTime=0;
 function restore(p){const r=active.get(p);if(!r)return;for(const [n,old]of r.legacy)if(n.parent===p)n.visible=old;r.root.removeFromParent();for(const m of r.materials)m.dispose();for(const s of r.skeletons)s.dispose();active.delete(p);}
 function hideLegacy(p,r){for(const n of p.children)if(n!==r.root&&n!==p.userData.umbrella500){if(!r.legacy.has(n))r.legacy.set(n,n.visible);n.visible=false;}}
 function activate(p){const c=cloneWeighted151(source),root=c.root;root.name='LuxNpcHuman151';const idx=Math.max(0,W.npcs.indexOf(p)),materials=style(root,idx),bones=new Map();root.traverse(o=>{if(o.isBone)bones.set(o.name,o)});if(jointNames.some(n=>!bones.has(n)))throw Error('Incomplete actor rig');const rest=new Map([...bones].map(([n,b])=>[n,b.quaternion.clone()]));const height=clamp(p.userData.humanHeight||1.74,1.55,1.90),scale=height/(baseBox.max.y-baseBox.min.y);root.scale.multiplyScalar(scale);root.position.y-=baseBox.min.y*scale;root.visible=true;p.add(root);const r={root,materials,bones,rest,skeletons:c.skeletons,legacy:new Map(),height,shoe:null,soleVertex:new T.Vector3(),soleMin:[new T.Vector3(),new T.Vector3()]};root.traverse(o=>{if(o.isSkinnedMesh&&o.material?.name==='AvatarShoes')r.shoe=o});if(!r.shoe){root.removeFromParent();materials.forEach(m=>m.dispose());c.skeletons.forEach(s=>s.dispose());throw Error('Missing weighted shoes')};r.pose=makePose(p,r);try{r.pose();soleSupport(W,p,r)}catch(e){root.removeFromParent();materials.forEach(m=>m.dispose());c.skeletons.forEach(s=>s.dispose());throw e;}active.set(p,r);hideLegacy(p,r);}
 async function load(){if(task||source||failed)return;task=(async()=>{try{const dir=new URL('./assets/models151/',document.baseURI),r=await fetch(new URL('human-compact.parts.json',dir));if(!r.ok)throw Error('NPC manifest');const m=await r.json();if(m.bytes!==1671464||m.parts?.length!==5||!globalThis.crypto?.subtle)throw Error('NPC packaging');const all=await Promise.all(m.parts.map(async(p,i)=>{const expected='human-compact.part'+String(i+1).padStart(2,'0')+'.bin';if(p.file!==expected)throw Error('NPC part name');const f=await fetch(new URL(expected,dir));if(!f.ok)throw Error('NPC part unavailable');const b=new Uint8Array(await f.arrayBuffer());if(b.length!==p.bytes)throw Error('NPC part size');return b;}));const data=new Uint8Array(m.bytes);let off=0;for(const b of all){data.set(b,off);off+=b.length;}const digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(x=>x.toString(16).padStart(2,'0')).join('');if(off!==m.bytes||digest!==m.sha256||digest!==EXPECTED151)throw Error('NPC checksum');const {GLTFLoader}=await import('./trial-assets/trial-three/loaders/GLTFLoader.js');const raw=(await new GLTFLoader().parseAsync(data.buffer,dir.href)).scene;let tri=0,meshCount=0;const bones=new Set();raw.traverse(o=>{if(o.isBone)bones.add(o.name);if(o.isSkinnedMesh){meshCount++;tri+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;for(const mat of Array.isArray(o.material)?o.material:[o.material]){if(mat?.map)mat.map.anisotropy=mobile?1:2;if(mat?.normalMap)mat.normalMap.anisotropy=mobile?1:2;}}});if(tri>14500||meshCount<7||meshCount>10||jointNames.some(n=>!bones.has(n)))throw Error('NPC asset exceeds budget');const b=new T.Box3().setFromObject(raw,true);if(b.max.y-b.min.y<1.4||b.max.y-b.min.y>2.2)throw Error('NPC asset proportions');source=raw;baseBox=b;triangles=tri;draws=meshCount;update();}catch(e){failed=String(e);console.warn('Optional compact human mesh fallback',e);}finally{task=null;}})();}
 function update(){const now=performance.now();if(now-updateTime>2500){updateTime=now;const f=Number(window.LuxSmooth1080?.lastFps??window.LuxPerformance740?.lastFps??0);slow=Number.isFinite(f)&&f>0&&f<22;}
  const inside=!!(window.LuxHomes520?.inside||window.LuxInteriors530?.inside||window.LuxCity419?.inside),p0=W.player.position,talk=window.LuxSocial630?.target,capacity=slow?(mobile?2:3):limit;const candidates=enabled&&!inside?W.npcs.filter(eligible).map(p=>({p,d:Math.hypot(p.position.x-p0.x,p.position.z-p0.z)})).filter(a=>a.d<distance).sort((a,b)=>(a.p===talk?-100:a.d)-(b.p===talk?-100:b.d)).slice(0,capacity):[];
  if(candidates.length&&!source)load();const wanted=new Set(candidates.map(a=>a.p));for(const p of [...active.keys()])if(!wanted.has(p))restore(p);
  if(source)for(const {p}of candidates){if(!active.has(p)){try{activate(p)}catch(e){console.warn('Optional actor fit fallback',e)}}else hideLegacy(p,active.get(p));}
 }
 const api={version:'11.5.152',active,limit,distance,update,restore,get source(){return source},get state(){return source?'ready':failed?'fallback':task?'loading':'waiting'},get reason(){return failed},report:()=>({active:active.size,triangles,draws,slow,limit})};window.LuxNpcHuman151=api;
 W.registerTick?.(dt=>{acc+=dt;poseAcc+=dt;if(acc>.25){acc=0;update();}if(poseAcc<.055)return;poseAcc=0;for(const [p,r]of active){if(!eligible(p))continue;try{r.pose();soleSupport(W,p,r);hideLegacy(p,r);}catch(e){restore(p);console.warn('Optional actor pose fallback',e);}}});update();
}
const EXPECTED151='2875845e02a7914939ec5765529de2d942dd4cccf460187736bc0211210f92d6';
