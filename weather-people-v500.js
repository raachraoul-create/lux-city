// Umbrellas are held props, not a floating decoration. Both the lightweight
// articulated actor and the optional weighted actor use the real hand anchor.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
const NAME='LuxHeldUmbrella158';
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
function mount(W){
 const P=new T.Vector3(),Q=new T.Vector3(),axis=new T.Vector3(),up=new T.Vector3(0,1,0),inv=new T.Matrix4();
 const localPalm=new T.Vector3(0,-.24,.022),mesh=(geo,mat,name)=>{const m=new T.Mesh(geo,mat);m.name=name;m.castShadow=false;m.receiveShadow=true;return m};
 const grey=new T.MeshStandardMaterial({color:0x505456,roughness:.48,metalness:.22}),rubber=new T.MeshStandardMaterial({color:0x202124,roughness:.83});
 const fabrics=[0x293f65,0x722f39,0x39583e,0x4d4b52].map(color=>new T.MeshStandardMaterial({color,roughness:.65,side:T.DoubleSide}));
 const shaftGeo=new T.CylinderGeometry(.011,.011,1,8),gripGeo=new T.CylinderGeometry(.021,.021,.12,10),domeGeo=new T.SphereGeometry(.65,20,7,0,Math.PI*2,0,Math.PI/2);
 const rig=p=>window.LuxNpcHuman151?.active?.get(p);
 function shouldHold(p){const u=p?.userData;return window.LuxWeather470?.state==='rain'&&p?.visible!==false&&!!u?.aiHuman720&&!u.insideBusiness&&!u.insideHome880&&!u.serviceCrew147&&!u.customer740&&u.limbs?.arms?.[0]?.parent===p&&u.lowerArms720?.[0]?.parent===u.limbs.arms[0]&&(!u.lifeCup880?.visible||!!rig(p));}
 function reserve(p,i){
  // sharedActor149 can clone an existing direct child while losing userData.
  // Adopt that child rather than accidentally create two umbrellas.
  let g=p.userData.umbrella500;if(g?.parent===p&&g.name===NAME)return g;
  const existing=p.children.filter(n=>n.name===NAME);g=existing.shift();for(const n of existing)n.removeFromParent();
  if(!g){g=new T.Group();g.name=NAME;const stem=mesh(shaftGeo,grey,'UmbrellaShaft158'),grip=mesh(gripGeo,rubber,'UmbrellaGrip158'),canopy=mesh(domeGeo,fabrics[i%fabrics.length],'UmbrellaCanopy158');grip.position.y=-.022;canopy.scale.y=.35;g.add(stem,grip,canopy);p.add(g);}
  g.visible=false;p.userData.umbrella500=g;return g;
 }
 function sample(p,r){
  p.updateWorldMatrix(true,false);inv.copy(p.matrixWorld).invert();
  if(r){const hand=r.bones.get('hand_r'),middle=r.bones.get('middle_01_r');if(!hand||!middle||!r.umbrellaHeld158)return null;hand.updateWorldMatrix(true,false);P.copy(middle.position).multiplyScalar(.62).applyMatrix4(hand.matrixWorld).applyMatrix4(inv);}
  else{const a=p.userData.limbs.arms[0],l=p.userData.lowerArms720[0];a.rotation.set(-.20,0,.045);l.rotation.set(-1.38,0,0);l.updateWorldMatrix(true,true);P.copy(localPalm).applyMatrix4(l.matrixWorld).applyMatrix4(inv);}
  // The canopy is centered over the head with enough rim clearance. Scaling the
  // shaft between palm and crown also accommodates short/tall body models.
  const h=r?.height||p.userData.humanHeight||1.74;Q.set(0,h+.25,.03);axis.copy(Q).sub(P);const length=axis.length();if(!Number.isFinite(length)||length<.45||length>1.45)return null;return length;
 }
 function update(){
  const rain=window.LuxWeather470?.state==='rain';if(!rain){for(const p of W.npcs){const g=p.userData.umbrella500||p.children.find(n=>n.name===NAME);if(g)g.visible=false;}return;}
  W.npcs.forEach((p,i)=>{const existing=p.userData.umbrella500||p.children.find(n=>n.name===NAME);if(!shouldHold(p)){if(existing)existing.visible=false;return;}
   const g=reserve(p,i),r=rig(p),len=sample(p,r);if(len===null){g.visible=false;return;}
   const [stem,,canopy]=g.children;g.position.copy(P);g.quaternion.setFromUnitVectors(up,axis.multiplyScalar(1/len));stem.scale.y=len+.04;stem.position.y=(len-.04)/2;canopy.position.y=len;g.visible=true;g.updateWorldMatrix(false,true);
  });
 }
 // All animation producers have run before render; the right hand's actual
 // geometry and world transforms are final. The render callback updates only
 // existing transforms, not world simulation, routes or collision.
 const previous=W.scene.onBeforeRender;W.scene.onBeforeRender=function(renderer,scene,camera,renderTarget){previous?.call(this,renderer,scene,camera,renderTarget);if(camera===W.camera)update();};
 window.LuxWeatherPeople500={version:'11.5.158',scan:update,update,shouldHold};
}
const timer=setInterval(()=>{if(!window.LuxWorld?.scene||!window.LuxWeather470||!window.LuxAIPeople720)return;clearInterval(timer);mount(LuxWorld)},250);
