import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {signedVerge,lineOne} from './transit-route-v1154.js';
import {protectedResidentialDrives} from './district-layout-v11539.js?b=20261223v64';
import {nightFactor} from './street-furniture-plan-v11569.js';
import {planRoadsideSigns} from './roadside-sign-plan-v115121.js';
import {mountRoadsideVisual} from './roadside-sign-visual-v115121.js';
let waited=0;
const q=setInterval(()=>{
 const W=window.LuxWorld,N=window.LuxRoadNetwork1200,S=window.LuxStreets11569,C=window.LuxCollision500,U=window.LuxUrbanPedestrians101;
 if(!W?.scene||!N?.roadPaths)return;
 if(!S?.plan||!C||!U?.routes){if(++waited<260)return;clearInterval(q);legacy(W,N,'Verified sidewalk not ready');return;}
 clearInterval(q);try{upgrade(W,N,S,C,U);}catch(e){console.warn('Original roadside signs fallback',e);legacy(W,N,String(e));}
},360);
function upgrade(W,N,S,C,U){
 const R=new T.Raycaster(),ground=[];N.root.traverse(n=>{if(n.isMesh&&n.visible&&n.material?.map===W.roadWalkTexture)ground.push(n)});W.scene.updateMatrixWorld(true);
 if(!ground.length)throw Error('Missing actual sidewalk material');
 const height=(x,z)=>{R.set(new T.Vector3(x,.26,z),new T.Vector3(0,-1,0));R.far=.36;return R.intersectObjects(ground,false)[0]?.point.y??null;};
 const drives=protectedResidentialDrives(W.houseSites||[],N.roadPaths),walks=[...(U.routes||[]),...(window.LuxNeighborhoodPedestrians100?.routes||[])],plan=planRoadsideSigns(N,{height,blocked:(x,z,r)=>C.blockedStatic(x,z,r),walks,shelters:S.plan.shelters,drives});
 if(plan.rejected.length||plan.accepted.length!==plan.targetCount){window.LuxRoadsideSignPlan121=plan;throw Error('Some original signs have no safe verified sidewalk: '+plan.rejected.map(r=>r.id).join(', '));}
 const root=new T.Group();root.name='LuxRoadsideSigns';const visual=mountRoadsideVisual(T,root,plan);W.scene.add(root);
 function update(){const t=window.LuxLife?.state||{};visual.update(nightFactor((+t.hour||0)+(+t.minute||0)/60));}let elapsed=0;update();W.registerTick?.(dt=>{elapsed+=dt;if(elapsed>.5){elapsed=0;update();}});
 // No new collision object or path modification: posts are outside the
 // validated walking centre, and the original bus platform coordinates remain exact.
 window.LuxStreetSigns590=window.LuxStreetSigns710={active:true,communeSignRemoved:true,root,version:'11.5.121',plan,visual,update};
}
function legacy(W,N,reason){
 const root=new T.Group();root.name='LuxRoadsideSigns';W.scene.add(root);
 const poleMat=new T.MeshStandardMaterial({color:0x70777b,roughness:.44,metalness:.48});
 const poles=new T.CylinderGeometry(.045,.06,2.4,8),circleBack=new T.CircleGeometry(.35,20),backMat=new T.MeshStandardMaterial({color:0x9ca5aa,roughness:.72,metalness:.2});
 function texture(label,type){
  const c=document.createElement('canvas');c.width=384;c.height=type==='speed'?384:144;const x=c.getContext('2d');
  if(type==='speed'){
   x.beginPath();x.arc(192,192,172,0,Math.PI*2);x.fillStyle='#bd1d2c';x.fill();
   x.beginPath();x.arc(192,192,140,0,Math.PI*2);x.fillStyle='#fff';x.fill();
   x.font='bold 142px Arial';x.fillStyle='#111';
  }else{
   x.fillStyle=type==='stop'?'#146283':'#18426d';x.fillRect(4,4,c.width-8,c.height-8);
   x.strokeStyle='#e3f6ff';x.lineWidth=7;x.strokeRect(7,7,c.width-14,c.height-14);
   x.font=type==='stop'?'bold 36px Arial':'bold 48px Arial';x.fillStyle='#fff';
  }
  x.textAlign='center';x.textBaseline='middle';x.fillText(label,c.width/2,c.height/2,c.width-45);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
 }
 const mats=new Map();
 function mount(label,type,p){
  if(!p)return;
  const g=new T.Group();g.name='Roadside:'+label;root.add(g);g.position.set(p.x,0,p.z);g.rotation.y=p.yaw;
  const pole=new T.Mesh(poles,poleMat);pole.position.y=1.2;g.add(pole);
  const key=type+':'+label;
  if(!mats.has(key))mats.set(key,new T.MeshBasicMaterial({map:texture(label,type),side:T.FrontSide,transparent:true}));
  const face=new T.Mesh(new T.PlaneGeometry(type==='speed'?.78:1.55,type==='speed'?.78:.58),mats.get(key));face.position.set(0,2.14,.055);g.add(face);
  const back=new T.Mesh(type==='speed'?circleBack:face.geometry,backMat);back.rotation.y=Math.PI;back.position.set(0,2.14,.047);g.add(back);
 }
 const roads=N.roadPaths,road=name=>roads.find(r=>r.name===name);
 for(const [name,x,z,d] of [
  ['hauptstrasse',0,-255,1],['hauptstrasse',0,255,-1],
  ['weststrasse',-125,-214,1],['weststrasse',-125,214,-1],
  ['oststrasse',125,-214,1],['oststrasse',125,214,-1]
 ])mount('30','speed',signedVerge(road(name),x,z,d));
 mount('↑ CENTRE','direction',signedVerge(road('hauptstrasse'),0,-155,1));
 mount('↑ CENTRE','direction',signedVerge(road('hauptstrasse'),0,157,-1));
 for(const s of lineOne(road('hauptstrasse')).stops)
   mount('H · 1  '+s.name,'stop',{x:s.platformX,z:s.platformZ,yaw:s.heading+Math.PI});
 window.LuxStreetSigns590=window.LuxStreetSigns710={active:true,communeSignRemoved:true,root,fallback:true,reason};

}
