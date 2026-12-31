import {jacketGeometry,shoeGeometry} from './avatar-jacket-v11520.js';
import {adultHeadGeometry,adultHairGeometry,adultGait} from './avatar-adult-v11571.js?b=20261231walk158';
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

let q=setInterval(()=>{
  if(!window.LuxWorld?.player)return;
  clearInterval(q);
  build(window.LuxWorld);
},180);

function build(W){
  const p=W.player;let cfg={};try{cfg=window.LuxAvatar||JSON.parse(localStorage.getItem('luxcity_avatar_current')||'{}')}catch{}
  const C=(v,d)=>{try{return new T.Color(v||d)}catch{return new T.Color(d)}};
  const female=(cfg.gender||'').toLowerCase().startsWith('w');
  const skinC=C(cfg.skin,'#c58c66'),shirtC=C(cfg.shirt,'#365f86'),pantsC=C(cfg.pants,'#263746'),hairC=C(cfg.hairColor,'#3a2418');
  const shoeC=C((cfg.shoes||'').includes('Schwarz')?'#17191c':(cfg.shoes||'').includes('Stiefel')?'#3b2a21':'#ecebe7','#ecebe7');
  const phys=(c,r=.62,m=.01,extra={})=>new T.MeshPhysicalMaterial({color:c,roughness:r,metalness:m,clearcoat:.018,clearcoatRoughness:.82,...extra});
  const skin=phys(skinC,.50,0,{sheen:.04,sheenRoughness:.9,sheenColor:new T.Color(skinC)}),shirt=phys(shirtC,.77),pants=phys(pantsC,.82),hair=phys(hairC,.68),shoe=phys(shoeC,.45,.035),white=phys(0xf3f2ed,.60),dark=phys(0x181b1e,.48,.08),lip=phys(0x9c5c5b,.46),eyeWhite=phys(0xf1f0eb,.32),iris=phys(0x526c79,.28),metal=phys(0xa6a9aa,.28,.55);
  for(const ch of [...p.children])p.remove(ch);
  const L={arms:[],legs:[]},lowerArms=[],lowerLegs=[],feet=[],eyes=[],parts={};
  function A(g,m,x,y,z,parent=p){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
  function cap(r,l,m,x,y,z,parent=p,seg=8){return A(new T.CapsuleGeometry(r,l,seg,16),m,x,y,z,parent)}
  function sph(r,m,x,y,z,parent=p,sx=1,sy=1,sz=1){const o=A(new T.SphereGeometry(r,28,20),m,x,y,z,parent);o.scale.set(sx,sy,sz);return o}

  // Grounded contact shadow helps the character sit in the scene instead of floating.
  const sh=A(new T.CircleGeometry(.36,24),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.20,depthWrite:false}),0,.008,0,p);sh.rotation.x=-Math.PI/2;sh.castShadow=false;sh.receiveShadow=false;

  // Torso with layered anatomy and clothing.
  const pelvis=cap(female?.155:.175,.18,pants,0,.83,0);pelvis.scale.set(female?1.00:1.06,.59,.73);parts.pelvis=pelvis;
  const chest=A(jacketGeometry(T,female),shirt,0,1.28,0);
  chest.name='PlayerFittedJacket';parts.chest=parts.abdomen=chest;
  // Shirt/jacket collar and seam details.
  if(female){
    const collarL=A(new T.BoxGeometry(.18,.055,.055),white,-.085,1.59,.11);collarL.rotation.z=-.42;collarL.rotation.x=.25;
    const collarR=A(new T.BoxGeometry(.18,.055,.055),white,.085,1.59,.11);collarR.rotation.z=.42;collarR.rotation.x=.25;
    A(new T.BoxGeometry(.012,.39,.012),dark,0,1.36,.145);for(let y=1.22;y<=1.50;y+=.09)sph(.010,metal,.018,y,.154,p,.8,.8,.45);
    for(const sx of[-1,1]){sph(.078,shirt,sx*.225,1.49,0);const shoulder=A(new T.CapsuleGeometry(.040,.13,5,10),shirt,sx*.232,1.47,.005);shoulder.rotation.z=sx*.72}
  }else{
    // A fitted textile collar and zipper rather than oversized blocks or
    // separate shoulder balls. The upper sleeves now meet the jacket directly.
    const collar=phys(new T.Color(shirtC).multiplyScalar(.71),.90);
    for(const sx of [-1,1]){
     const lapel=A(new T.BoxGeometry(.095,.023,.024),collar,sx*.05,1.586,.076);lapel.rotation.z=sx*.32;lapel.rotation.x=.25;
    }
    const zipper=A(new T.TubeGeometry(new T.CatmullRomCurve3([
     new T.Vector3(0,1.04,.138),new T.Vector3(0,1.19,.151),new T.Vector3(0,1.36,.153),new T.Vector3(0,1.49,.136),new T.Vector3(0,1.57,.097)
    ]),16,.0036,5,false),dark,0,0,0);
    A(new T.BoxGeometry(.013,.025,.008),metal,0,1.50,.138);
  }
  cap(.052,.07,skin,0,1.65,0);
  // Clothing construction details: hem, belt, buckle and shallow pocket seams.
  A(new T.BoxGeometry(female?.31:.35,.024,.018),dark,0,1.00,.142);
  A(new T.BoxGeometry(female?.33:.37,.035,.19),dark,0,.91,.02);
  A(new T.BoxGeometry(.055,.050,.022),metal,0,.91,.123);
  for(const sx of[-1,1]){
    const pocket=A(new T.BoxGeometry(.085,.055,.012),dark,sx*.095,.98,.143);pocket.rotation.z=-sx*.16;
  }

  // Head / face.
  const head=new T.Group();const headY=female?1.80:1.715;head.position.set(0,headY,0);p.add(head);parts.head=head;
  const style=cfg.hair||'Kurz';
  if(!female){
    const faceMaterial=skin.clone();faceMaterial.vertexColors=true;faceMaterial.roughness=.61;
    const face=A(adultHeadGeometry(T),faceMaterial,0,0,0,head);face.name='AdultMaleFace71';parts.skull=face;
    const naturalLip=phys(new T.Color(skinC).multiplyScalar(.83),.69),shade=phys(new T.Color(skinC).multiplyScalar(.70),.75);
    const curved=(pts,r,m)=>A(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),10,r,5,false),m,0,0,0,head);
    for(const sx of [-1,1]){
      sph(.016,skin,sx*.096,-.005,-.006,head,.67,1.36,.63);sph(.009,shade,sx*.103,-.006,-.003,head,.28,1.15,.59);
      const x=sx*.035,y=.027,z=.079;const ew=sph(.0154,eyeWhite,x,y,z,head,1,.39,.36);eyes.push(ew);
      sph(.0064,iris,x,y,z+.005,head,1,.83,.31);sph(.0031,dark,x,y,z+.008,head,1,.85,.31);sph(.0013,white,x-.002,y+.0025,z+.009,head);
      curved([[x-.018,y+.001,z],[x-.009,y+.009,z+.004],[x+.009,y+.009,z+.004],[x+.018,y+.001,z]],.0018,shade);
      curved([[x-.018,y-.003,z],[x,y-.006,z+.008],[x+.018,y-.003,z]],.0015,skin);
      curved([[x-.019,.048,.083],[x-.007,.053,.086],[x+.007,.052,.086],[x+.019,.047,.082]],.0026,hair);
      sph(.004,shade,sx*.010,-.041,.103,head,.74,.46,.54);
    }
    curved([[-.026,-.074,.079],[-.012,-.071,.088],[0,-.073,.092],[.012,-.071,.088],[.026,-.074,.079]],.0023,naturalLip);
    sph(.016,naturalLip,0,-.077,.086,head,1.34,.25,.24);
    const hairMat=hair.clone();hairMat.vertexColors=true;hairMat.roughness=.83;
    const N=64,grain=new Uint8Array(N*N*4);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(x+y*N)*4,a=Math.round(199+24*Math.sin(x*1.72+y*.22)+13*Math.cos(x*3.1+y*.07));grain[i]=grain[i+1]=grain[i+2]=a;grain[i+3]=255}
    const hairTile=new T.DataTexture(grain,N,N,T.RGBAFormat);hairTile.wrapS=hairTile.wrapT=T.RepeatWrapping;hairTile.repeat.set(3,1);hairTile.magFilter=T.LinearFilter;hairTile.minFilter=T.LinearMipmapLinearFilter;hairTile.generateMipmaps=true;hairTile.needsUpdate=true;hairMat.map=hairTile;
    const scalp=A(adultHairGeometry(T,style),hairMat,0,0,0,head);scalp.name='AdultHair71';
    if(style==='Lang'){const back=cap(.061,.20,hair,0,-.12,-.068,head,5);back.scale.x=1.35;for(const sx of [-1,1])cap(.029,.17,hair,sx*.086,-.072,-.033,head,5)}
    else if(style==='Lockig'){for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const curl=A(new T.IcosahedronGeometry(.025,1),hair,Math.cos(a)*.067,.093+(i%3)*.008,Math.sin(a)*.067-.013,head);curl.scale.set(1,.72,1)}}
    p.userData.avatarMale71=true;
  }else{
  const skull=sph(.148,skin,0,.028,0,head,.90,1.04,.91);parts.skull=skull;
  sph(.118,skin,0,-.075,.020,head,.91,.73,.86); // jaw
  sph(.053,skin,-.105,-.010,.070,head,.70,.86,.72);sph(.053,skin,.105,-.010,.070,head,.70,.86,.72); // cheeks
  for(const sx of[-1,1]){
    sph(.024,skin,sx*.142,.005,0,head,.82,1.0,.70); // ears
    const ew=sph(.0255,eyeWhite,sx*.050,.044,.137,head,1,.62,.38);eyes.push(ew);
    sph(.011,iris,sx*.050,.044,.154,head,1,.75,.42);sph(.0051,dark,sx*.050,.044,.163,head,1,.80,.50);
    const lid=A(new T.BoxGeometry(.054,.006,.007),skin,sx*.050,.063,.157,head);lid.rotation.z=sx*.035;
    const brow=A(new T.BoxGeometry(.061,.009,.010),hair,sx*.050,.091,.149,head);brow.rotation.z=sx*.07;
  }
  const bridge=cap(.012,.036,skin,0,.012,.139,head,5);bridge.rotation.x=Math.PI/2;
  const nose=A(new T.ConeGeometry(.0135,.045,10),skin,0,-.010,.160,head);nose.rotation.x=Math.PI/2;
  sph(.0105,skin,-.017,-.033,.162,head);sph(.0105,skin,.017,-.033,.162,head);
  const upperLip=A(new T.BoxGeometry(.060,.008,.008),lip,0,-.071,.149,head);upperLip.rotation.x=.08;
  const lowerLip=A(new T.BoxGeometry(.047,.007,.007),phys(0xb06d6a,.42),0,-.082,.150,head);lowerLip.rotation.x=-.06;
  sph(.016,skin,0,-.116,.108,head,1.0,.74,.82);
  // Tiny nostril and philtrum shading keeps the face readable at close camera distance.
  const faceShade=phys(new T.Color(skinC).multiplyScalar(.72),.64);
  for(const sx of[-1,1])sph(.0048,faceShade,sx*.016,-.034,.170,head,.9,.65,.55);
  A(new T.BoxGeometry(.007,.024,.004),faceShade,0,-.050,.158,head);
  // Subtle jaw shadow / stubble without forcing a beard.
  const jawShade=phys(new T.Color(skinC).multiplyScalar(.83),.64);const js=sph(.108,jawShade,0,-.086,.004,head,.91,.56,.86);js.material.transparent=true;js.material.opacity=.13;js.material.depthWrite=false;

  // Hair volume with style-specific silhouette.
  const hc=A(new T.SphereGeometry(.160,30,20,0,Math.PI*2,0,Math.PI*.58),hair,0,.128,-.004,head);hc.scale.set(.97,.69,.97);
  // Soft hairline and sideburns prevent the hairstyle from reading like a single helmet shape.
  const hairline=A(new T.BoxGeometry(.205,.018,.010),hair,0,.112,.149,head);hairline.rotation.x=-.10;
  for(const sx of[-1,1]){const sideburn=A(new T.BoxGeometry(.018,.070,.016),hair,sx*.132,.060,.112,head);sideburn.rotation.z=-sx*.05}
  if(style==='Lang'){
    const back=cap(.092,.33,hair,0,-.16,-.100,head);back.scale.x=1.35;
    for(const sx of[-1,1]){const lock=cap(.040,.27,hair,sx*.120,-.10,-.055,head,5);lock.rotation.z=sx*.08}
  }else if(style==='Lockig'){
    for(let a=0;a<Math.PI*2;a+=Math.PI/10){sph(.039,hair,Math.cos(a)*.125,.118+Math.sin(a*.5)*.020,Math.sin(a)*.115,head)}
  }else if(style==='Undercut'){
    hc.scale.y=.43;A(new T.BoxGeometry(.205,.085,.165),hair,0,.148,-.012,head);
    const fade=hair.clone();fade.color.lerp(skinC,.33);for(const sx of[-1,1]){const side=A(new T.SphereGeometry(.078,14,9),fade,sx*.126,.073,-.015,head);side.scale.set(.23,.90,1.14)}
  }

  }
  const shoeUpper=shoeGeometry(T),shoeSole=shoeGeometry(T,true);
  // Arms, hands and legs with better joints and shoe details.
  for(const sx of[-1,1]){
    const upper=new T.Group();upper.position.set(sx*(female?.268:.253),1.49,0);p.add(upper);
    cap(female?.052:.061,female?.195:.171,shirt,0,-.085,0,upper);sph(.051,skin,0,-.248,0,upper);
    const la=new T.Group();la.position.set(0,-.248,0);upper.add(la);cap(female?.042:.045,.19,skin,0,-.108,.006,la);
    const hand=sph(.047,skin,0,-.262,.027,la,.73,1.04,.64);
    for(let fi=0;fi<4;fi++){const f=A(new T.CapsuleGeometry(.0065,.036,3,6),skin,(fi-1.5)*.015,-.294,.045,la);f.rotation.x=.10}
    const thumb=A(new T.CapsuleGeometry(.007,.030,3,6),skin,sx*.029,-.272,.045,la);thumb.rotation.z=-sx*.75;
    L.arms.push(upper);lowerArms.push(la);

    const leg=new T.Group();leg.position.set(sx*.098,.81,0);p.add(leg);cap(female?.073:.079,.30,pants,0,-.145,0,leg);sph(.067,pants,0,-.382,0,leg);
    const ll=new T.Group();ll.position.set(0,-.382,0);leg.add(ll);cap(female?.057:.063,.28,pants,0,-.135,.018,ll);
    const ft=new T.Group();ft.position.set(0,-.335,.067);ll.add(ft);A(shoeUpper,shoe,0,0,0,ft);A(shoeSole,dark,0,0,0,ft);A(new T.BoxGeometry(.120,.010,.13),dark,0,.050,.055,ft);for(let z=-.01;z<=.09;z+=.05)A(new T.BoxGeometry(.11,.010,.008),white,0,.052,z,ft);
    A(new T.BoxGeometry(.158,.025,.060),dark,0,.008,-.135,ft);
    for(const xx of[-.050,0,.050])A(new T.BoxGeometry(.016,.012,.18),dark,xx,-.061,.025,ft);
    L.legs.push(leg);lowerLegs.push(ll);feet.push(ft);
  }

  p.userData.limbs=L;p.userData.avatar720=true;p.userData.avatar930=true;p.userData.avatar950=true;p.userData.humanHeight=1.82;p.userData.headRoot950=head;p.userData.lowerArms950=lowerArms;p.userData.lowerLegs950=lowerLegs;p.userData.feet950=feet;p.userData.parts950=parts;
  let prev={x:p.position.x,z:p.position.z},phase=0,idle=0,blink=0,nextBlink=2.1;
  W.registerTick(dt=>{
    const dx=p.position.x-prev.x,dz=p.position.z-prev.z,dist=Math.hypot(dx,dz);const sp=p.visible===false||dist>1.8?0:Math.min(11,dist/Math.max(dt,.001));prev={x:p.position.x,z:p.position.z};idle+=dt;phase+=dt*Math.min(10.5,sp*4.0);
    const moving=sp>.16,run=Math.max(0,Math.min(1,(sp-1.8)/3.4)),breath=Math.sin(idle*1.25)*.0042;
    parts.chest.scale.y=1+breath;parts.chest.rotation.x+=((moving?.045*run:0)-parts.chest.rotation.x)*Math.min(1,dt*6);
    const torso=moving?Math.sin(phase)*.012:Math.sin(idle*.64)*.0035;parts.chest.rotation.z+=(torso-parts.chest.rotation.z)*Math.min(1,dt*5);parts.pelvis.position.y=.83+(moving?Math.abs(Math.sin(phase*2))*.009:Math.sin(idle*.8)*.002);
    parts.pelvis.rotation.y+=((moving?Math.sin(phase)*.024:0)-parts.pelvis.rotation.y)*Math.min(1,dt*6);
    parts.head.position.y=headY+(moving?Math.abs(Math.sin(phase*2))*.004:breath*.5);const look=moving?0:Math.sin(idle*.26)*.042;parts.head.rotation.y+=(look-parts.head.rotation.y)*Math.min(1,dt*3);parts.head.rotation.z+=((moving?Math.sin(phase)*.005:Math.sin(idle*.41)*.003)-parts.head.rotation.z)*Math.min(1,dt*5);parts.head.rotation.x+=((moving?0:Math.sin(idle*.23)*.018)-parts.head.rotation.x)*Math.min(1,dt*2.8);
    nextBlink-=dt;if(nextBlink<0){blink=.105;nextBlink=2.4+Math.random()*4.4}if(blink>0)blink-=dt;for(const e of eyes){const t=blink>0?.055:female?.62:.39;e.scale.y+=(t-e.scale.y)*Math.min(1,dt*30)}
    for(let i=0;i<2;i++){
      if(!moving){let idleArm=(i===0?1:-1)*Math.sin(idle*.31)*.025;L.arms[i].rotation.z+=(idleArm-L.arms[i].rotation.z)*Math.min(1,dt*2.6);L.arms[i].rotation.x+=(Math.sin(idle*.21+i)*.020-L.arms[i].rotation.x)*Math.min(1,dt*2.2);L.legs[i].rotation.x+=(0-L.legs[i].rotation.x)*Math.min(1,dt*7)}
      if(moving){const gait=adultGait(phase,sp),sign=i===0?1:-1;L.legs[i].rotation.x=-sign*gait.leg;L.arms[i].rotation.x=sign*gait.arm;L.arms[i].rotation.z=sign*(.025+run*.02)}
      const ls=L.legs[i].rotation.x,as=L.arms[i].rotation.x,k=moving?Math.max(0,-ls)*(.62+.14*run):0,el=moving?Math.max(0,-as)*(.28+.07*run):.035,fo=moving?Math.max(-.14,Math.min(.19,ls*.15)):0;
      lowerLegs[i].rotation.x+=(k-lowerLegs[i].rotation.x)*Math.min(1,dt*9);lowerArms[i].rotation.x+=(el-lowerArms[i].rotation.x)*Math.min(1,dt*8);feet[i].rotation.x+=(fo-feet[i].rotation.x)*Math.min(1,dt*9);
    }
    sh.material.opacity=.16+Math.min(.08,sp*.006);
  });
  window.LuxAvatar720=window.LuxAvatar930=window.LuxAvatar940=window.LuxAvatar950={config:cfg,player:p,version:'11.5.71'};
  const legacyRoots=[...p.children];
  import('./avatar-real-mesh-v11575.js').then(m=>m.installRealAvatar(W,cfg,sh,legacyRoots)).catch(()=>{});
}
