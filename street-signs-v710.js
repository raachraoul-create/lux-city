import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {signedVerge,lineOne} from './transit-route-v1154.js';
const q=setInterval(()=>{
 const W=window.LuxWorld,N=window.LuxRoadNetwork1200;
 if(!W?.scene||!N?.roadPaths)return;
 clearInterval(q);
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
 window.LuxStreetSigns590=window.LuxStreetSigns710={active:true,communeSignRemoved:true,root};
},360);
