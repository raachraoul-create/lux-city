import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {batchPedestrianParts} from './pedestrian-mesh-batch-v115102.js';
function shouldDrawPedestrianFace(depth,focalHeight,wasShown){
 return depth>0&&depth*(wasShown?24:29)<=focalHeight
}
let q=setInterval(()=>{if(!window.LuxWorld?.npcs?.length)return;clearInterval(q);const W=LuxWorld,skins=[0xe0ad88,0xd2a079,0xb98563,0x9b6e50,0x80583f,0xc9936f],tops=[0x526d82,0x795247,0x537157,0x6d5b7f,0x866b45,0x4b5860,0x6b7378],pants=[0x29343f,0x383e45,0x443a33,0x2f3540],hairC=[0x2f2018,0x6b482d,0x241d19,0x785f42,0xb39b74],M=(c,r=.72)=>new T.MeshStandardMaterial({color:c,roughness:r});
const facialDetail=[],viewForward=new T.Vector3(),batch102={people:0,drawsRemoved:0,triangles:0,vertices:0,faceDrawsRemoved:0};
let viewportHeight=innerHeight;addEventListener('resize',()=>{viewportHeight=innerHeight});
function A(g,m,x,y,z,p){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=false;o.receiveShadow=true;p.add(o);return o}function cap(r,l,m,x,y,z,p){return A(new T.CapsuleGeometry(r,l,5,10),m,x,y,z,p)}
W.npcs.forEach((p,i)=>{if(p.userData.customer740)return;for(let ch of [...p.children])p.remove(ch);let female=i%3===1,h=1.64+(i%8)*.035,skin=M(skins[i%skins.length],.62),top=M(tops[i%tops.length],.78),pant=M(pants[i%pants.length],.82),hair=M(hairC[i%hairC.length],.7),shoe=M(i%3?0x191b1d:0xe8e7e3,.5),L={arms:[],legs:[]},la=[],ll=[],hr=new T.Group(),face=[];
function detail(geo,mat,x,y,z){const mesh=A(geo,mat,x,y,z,hr);face.push(mesh);return mesh}
let pelvis=cap(female?.145:.16,.18,pant,0,.82,0,p);pelvis.scale.z=.76;let torso=cap(female?.165:.185,.30,top,0,1.27,0,p);torso.scale.set(female?.96:1.04,1,.72);A(new T.BoxGeometry(female?.40:.46,.06,.18),top,0,1.45,0,p);cap(.048,.06,skin,0,1.57,0,p);
hr.position.set(0,h-.18,0);p.add(hr);let head=A(new T.SphereGeometry(.145,18,13),skin,0,.02,0,hr);head.scale.set(.90,1.02,.90);let jaw=A(new T.SphereGeometry(.108,16,12),skin,0,-.065,.016,hr);jaw.scale.set(.92,.68,.84);
for(let sx of[-1,1]){A(new T.SphereGeometry(.022,9,7),skin,sx*.137,0,0,hr);let ew=detail(new T.SphereGeometry(.022,9,7),M(0xf3f1ed,.35),sx*.048,.035,.134);ew.scale.set(1,.62,.4);detail(new T.SphereGeometry(.009,8,6),M(i%2?0x475e68:0x5f4938,.28),sx*.048,.035,.149);let br=detail(new T.BoxGeometry(.055,.007,.008),hair,sx*.048,.078,.143);br.rotation.z=sx*.06}
let nose=detail(new T.ConeGeometry(.011,.035,8),skin,0,-.008,.148);nose.rotation.x=Math.PI/2;detail(new T.BoxGeometry(.052,.008,.008),M(0x8b5150,.42),0,-.063,.140);let hc=A(new T.SphereGeometry(.153,16,10,0,Math.PI*2,0,Math.PI*.56),hair,0,.118,-.004,hr);hc.scale.set(.96,(i%4===0)?.45:.64,.96);if(i%6===1){let back=cap(.085,.26,hair,0,-.15,-.085,hr);back.scale.x=1.22}
for(let sx of[-1,1]){let arm=new T.Group();arm.position.set(sx*(female?.255:.285),1.39,0);p.add(arm);cap(.048,.18,top,0,-.075,0,arm);A(new T.SphereGeometry(.047,9,7),skin,0,-.225,0,arm);let low=new T.Group();low.position.set(0,-.225,0);arm.add(low);cap(.039,.17,skin,0,-.10,.008,low);A(new T.SphereGeometry(.043,9,7),skin,0,-.24,.022,low);L.arms.push(arm);la.push(low);let leg=new T.Group();leg.position.set(sx*.09,.78,0);p.add(leg);cap(.068,.27,pant,0,-.13,0,leg);A(new T.SphereGeometry(.062,9,7),pant,0,-.35,0,leg);let lower=new T.Group();lower.position.set(0,-.35,0);leg.add(lower);cap(.054,.25,pant,0,-.12,.018,lower);A(new T.BoxGeometry(.15,.08,.285),shoe,0,-.30,.06,lower);L.legs.push(leg);ll.push(lower)}
if(i%5===0)A(new T.BoxGeometry(.31,.38,.14),M(0x6d4a36,.75),0,1.10,-.16,p);if(i%7===2){for(let sx of[-1,1])detail(new T.TorusGeometry(.038,.006,5,10),M(0x24282b,.35),sx*.048,.035,.154)}
if(i%4===0&&la[1]){let phone=A(new T.BoxGeometry(.065,.115,.012),M(0x11151a,.28),0,-.245,.052,la[1]);phone.visible=false;p.userData.phone720=phone}p.userData.limbs=L;p.userData.aiHuman720=true;p.userData.headRoot720=hr;p.userData.baseHeadY720=h-.18;p.userData.lowerArms720=la;p.userData.lowerLegs720=ll;p.userData.idlePhase720=i*.73;p.userData.humanHeight=h;p.userData.prevPos720={x:p.position.x,z:p.position.z};// Only the freshly built rigid components in each animated joint. Face LOD
// stays separately toggleable; the phone and all later clothing/props remain.
const facial=new Set(face);for(const joint of[p,hr,...L.arms,...L.legs,...la,...ll]){const parts=joint.children.filter(m=>m.isMesh&&!facial.has(m)&&m!==p.userData.phone720);const b=batchPedestrianParts(T,joint,parts);batch102.drawsRemoved+=b.drawsRemoved;batch102.triangles+=b.triangles;batch102.vertices+=b.vertices}const fb=batchPedestrianParts(T,hr,face);batch102.drawsRemoved+=fb.drawsRemoved;batch102.faceDrawsRemoved+=fb.drawsRemoved;batch102.triangles+=fb.triangles;batch102.vertices+=fb.vertices;batch102.people++;facialDetail.push({person:p,height:h,face:fb.meshes,shown:true})});
W.registerTick(dt=>{for(let p of W.npcs){if(p.visible===false)continue;let L=p.userData.limbs,hr=p.userData.headRoot720,la=p.userData.lowerArms720,ll=p.userData.lowerLegs720;if(!L||!hr)continue;let idle=p.userData.idlePhase720=(p.userData.idlePhase720||0)+dt,prev=p.userData.prevPos720||{x:p.position.x,z:p.position.z},sp=Math.hypot(p.position.x-prev.x,p.position.z-prev.z)/Math.max(.001,dt),moving=sp>.08;p.userData.prevPos720={x:p.position.x,z:p.position.z};hr.position.y=p.userData.baseHeadY720+(moving?Math.sin(idle*6)*.002:Math.sin(idle*.8)*.0022);let look=moving?0:Math.sin(idle*.34)*.075;hr.rotation.y+=(look-hr.rotation.y)*Math.min(1,dt*3);hr.rotation.z+=((moving?0:Math.sin(idle*.27)*.012)-hr.rotation.z)*Math.min(1,dt*2.8);let activity=p.userData.dailyActivity880||'',phoneOn=!!p.userData.phone720&&!moving&&['commute','commuteHome','leisure'].includes(activity)&&((Math.floor(idle/6)+(p.userData.densityIndex||0))%3===0);if(p.userData.phone720)p.userData.phone720.visible=phoneOn;for(let i=0;i<2;i++){let targetArm=0,targetLeg=0;if(!moving){targetArm=(i===1&&phoneOn)?-.48:Math.sin(idle*.31+i)*.026;L.arms[i].rotation.x+=(targetArm-L.arms[i].rotation.x)*Math.min(1,dt*5);L.arms[i].rotation.z+=(((i?1:-1)*Math.sin(idle*.23)*.018)-L.arms[i].rotation.z)*Math.min(1,dt*3.2);L.legs[i].rotation.x+=(targetLeg-L.legs[i].rotation.x)*Math.min(1,dt*7)}let as=L.arms[i].rotation.x,ls=L.legs[i].rotation.x,el=phoneOn&&i===1?.52:(moving?Math.max(0,-as)*.25:.045),k=moving?Math.max(0,-ls)*.58:0;la[i].rotation.x+=(el-la[i].rotation.x)*Math.min(1,dt*8);ll[i].rotation.x+=(k-ll[i].rotation.x)*Math.min(1,dt*8)}}});// Below approximately four pixels of face height, just the facial marks vanish.
 // Keep the head, hair, ears, clothing and every animated body group in all views.
 function refreshFaceDetail(){
  const {position,fov,quaternion}=W.camera;
  viewForward.set(0,0,-1).applyQuaternion(quaternion);
  const focal=viewportHeight/(2*Math.tan(fov*Math.PI/360));
  let hiddenFaces=0,hiddenMeshes=0;
  for(const entry of facialDetail){
   const {person,height,face,shown}=entry,p=person.position;
   const dx=p.x-position.x,dy=p.y+height*.9-position.y,dz=p.z-position.z;
   const depth=dx*viewForward.x+dy*viewForward.y+dz*viewForward.z;
   const show=shouldDrawPedestrianFace(depth,focal*height,shown);
   if(show!==shown){for(const o of face)o.visible=show;entry.shown=show}
   if(!show){hiddenFaces++;hiddenMeshes+=face.length}
  }
  return {hiddenFaces,hiddenMeshes};
 }
 const beforeRender=W.scene.onBeforeRender;
 W.scene.onBeforeRender=function(renderer,scene,camera,renderTarget){
  beforeRender?.call(this,renderer,scene,camera,renderTarget);
  if(camera===W.camera)refreshFaceDetail();
 };
 window.LuxAIPeople720=window.LuxAIPeople730={version:'7.3.0',count:W.npcs.length,refreshFaceDetail,batch102}},420);