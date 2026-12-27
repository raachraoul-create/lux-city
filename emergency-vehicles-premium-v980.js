import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {buildFleetBody} from './emergency-fleet-visual-v115119.js';
import {cityCarReflection,paintFinish} from './vehicle-finish-v11575.js';

let wait=setInterval(()=>{
  const W=window.LuxWorld,E=window.LuxEmergency501;
  if(!W?.scene||!E?.fleet?.Polizist?.v||!E?.fleet?.Rettungsdienst?.v)return;
  clearInterval(wait);init(W,E);
},220);

function init(W,E){
  const S=W.scene,mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
  const old=S.getObjectByName('LuxEmergencyVehicles980');if(old)S.remove(old);
  const root=new T.Group();root.name='LuxEmergencyVehicles980';S.add(root);

  const M=(c,r=.38,m=.28,e=0,ei=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:ei});
  const P=(c,r=.20,m=.42,extra={})=>new T.MeshPhysicalMaterial({color:c,roughness:r,metalness:m,clearcoat:.68,clearcoatRoughness:.14,...extra});
  const A=(g,m,x,y,z,p)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!mobile;o.receiveShadow=true;p.add(o);return o};
  const dark=P(0x171c20,.24,.56),metal=P(0xaeb5b9,.17,.70),rubber=M(0x101214,.84,.01),white=P(0xf0f1ef,.18,.28);
  const blue=P(0x197dea,.10,.08,{emissive:0x1688ff,emissiveIntensity:.10});
  const red=P(0xc32832,.15,.12,{emissive:0xff2430,emissiveIntensity:.08});
  const amber=P(0xe38a24,.16,.10,{emissive:0xff9b31,emissiveIntensity:.08});
  const glass=P(0x52798a,.07,.16,{transparent:true,opacity:mobile?.80:.69,transmission:mobile?0:.10});
  const head=P(0xeaf4ff,.08,.05,{emissive:0xffffff,emissiveIntensity:.28});
  const tail=P(0x8b121c,.12,.05,{emissive:0xff1824,emissiveIntensity:.22});

  function labelTexture(text,bg='#f4f4f0',fg='#18202a',accent=null){
    const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');
    x.fillStyle=bg;x.fillRect(0,0,512,128);
    if(accent){x.fillStyle=accent;x.fillRect(0,0,24,128)}
    x.fillStyle=fg;x.font='900 54px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,66);
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
  }
  function plate(p,z,text='LC 112'){
    const o=A(new T.PlaneGeometry(.72,.17),new T.MeshBasicMaterial({map:labelTexture(text),side:T.DoubleSide}),0,.48,z,p);
    if(z>0)o.rotation.y=Math.PI;return o
  }
  function wheel(parent,x,z,r=.36){
    const w=A(new T.CylinderGeometry(r,r,.24,22),rubber,x,.40,z,parent);w.rotation.z=Math.PI/2;
    const rim=A(new T.CylinderGeometry(r*.60,r*.60,.255,18),metal,x,.40,z,parent);rim.rotation.z=Math.PI/2;
    const disc=A(new T.CylinderGeometry(r*.40,r*.40,.262,18),M(0x747c81,.30,.66),x,.40,z,parent);disc.rotation.z=Math.PI/2;
    return w
  }
  function hideLegacy(v){
    for(const c of [...v.children])c.visible=false;
  }

  const active=[];
  const navy=P(0x234d79,.18,.38),silver=P(0xc7cbcc,.22,.42),gunmetal=P(0x515e67,.27,.54),navyBlack=M(0x202c32,.48,.22);
  const env=cityCarReflection();
  for(const p of [navy,white,silver])paintFinish(p,100);
  const tinted=P(0x243b49,.13,.16,{envMap:env,envMapIntensity:1.04,clearcoat:.65,clearcoatRoughness:.14});
  for(const m of [metal,gunmetal,head,tail]){m.envMap=env;m.envMapIntensity=.66;}
  const mats={navy,silver,gunmetal,navyBlack,white,red,amber,glass:tinted,head,tail,blue,metal,rubber};
  // Shared original geometry/material batches; the four warning-light materials
  // remain independent. Models retain the existing fleet roots and colliders.
  const templates=new Map();
  function model(kind,independent){
    let record=templates.get(kind);if(!record){const source=buildFleetBody(T,kind,mats,labelTexture),ids=source.userData.blue.map(o=>source.children.indexOf(o));delete source.userData.blue;record={source,ids};templates.set(kind,record);}
    const {source,ids}=record,mesh=source.clone(true);mesh.userData={fleet119:{...source.userData.fleet119}};const lenses=[];
    for(const i of ids){const o=mesh.children[i];o.material=o.material.clone();o.material.emissiveIntensity=.10;lenses.push(o);}
    mesh.userData.blue=lenses;return mesh;
  }
  function mountVehicle(f,kind,name){
    const v=f.v,g=model(kind,true);g.name=name;hideLegacy(v);v.add(g);v.userData.blueLights117=g.userData.blue;active.push({f,g,type:kind,blue:g.userData.blue});
  }
  function policeVisual(f){mountVehicle(f,'police','PolicePremium980');}
  function ambulanceVisual(f){mountVehicle(f,'rescue','AmbulancePremium980');}
  function staticPolice(x,z){const p=model('police',false);p.name='PoliceReserve980';p.position.set(x,0,z);p.rotation.y=Math.PI;root.add(p);W.obstacles.push({x,z,r:2.45});return p;}
  function staticAmbulance(x,z){const p=model('rescue',false);p.name='AmbulanceReserve980';p.scale.z=.97; // Entire static mesh stays inside its unchanged 2.95m circular collider.
    p.position.set(x,0,z);p.rotation.y=Math.PI;root.add(p);W.obstacles.push({x,z,r:2.95});return p;}

  policeVisual(E.fleet.Polizist);
  ambulanceVisual(E.fleet.Rettungsdienst);
  staticPolice(86.4,-203.0);
  staticAmbulance(-218.0,-72.5);


  window.LuxEmergencyVehicles980={version:'11.5.119',root,active};
}
