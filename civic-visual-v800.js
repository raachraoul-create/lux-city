import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {batchStaticDetails} from './static-detail-batch-v1156.js';
let q=setInterval(()=>{if(!window.LuxWorld?.scene||!window.LuxTownHall423?.group||!window.LuxSystems330?.doors||!window.LuxLife)return;clearInterval(q);init()},350);
function init(){
 const W=LuxWorld,S=W.scene,L=LuxLife,mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
 const old=S.getObjectByName('LuxCivicVisual800');if(old)S.remove(old);
 const root=new T.Group();root.name='LuxCivicVisual800';root.position.set(-150,0,20);S.add(root);
 const M=(c,r=.72,m=.04,e=0,ei=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:ei});
 const A=(geo,mat,x,y,z,p=root,tag)=>{let o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=!mobile;o.receiveShadow=true;if(tag){o.name=tag;o.userData.civicTag=tag}p.add(o);return o};
 const B=(w,h,d,m,x,y,z,p=root,tag)=>A(new T.BoxGeometry(w,h,d),m,x,y,z,p,tag);
 const stone=M(0xc3b9a8,.88),trim=M(0xdbd1be,.87),dark=M(0x3f474c,.42,.38),bronze=M(0x877355,.39,.45),warm=M(0xffe6be,.37,.04,0xffb95c,0);
 // Narrow central entrance canopy. Its footprint does not cross the lateral window bays.
 for(const x of[-2.4,2.4]){
  A(new T.CylinderGeometry(.17,.21,4.1,14),stone,x,2.05,8.94);
  B(.44,.16,.44,trim,x,4.17,8.94);B(.48,.16,.48,trim,x,.12,8.94);
 }
 B(6.2,.22,2.42,trim,0,4.40,8.12);
 B(6.3,.12,2.5,dark,0,4.57,8.12);
 B(5.9,.10,2.7,stone,0,.05,8.44);
 for(const x of[-2.34,2.34]){
  B(.23,.44,.17,dark,x,3.02,7.29);
  B(.16,.33,.09,warm,x,3.02,7.41);
 }
 // An actual circular analogue clock, seated on the blank upper masonry and separated from the title.
 const c=document.createElement('canvas');c.width=c.height=256;
 const cx=c.getContext('2d'),texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
 function drawClock(h,m){
  cx.fillStyle='#eee9dd';cx.fillRect(0,0,256,256);cx.save();cx.translate(128,128);
  cx.strokeStyle='#514d42';cx.fillStyle='#514d42';cx.lineCap='round';
  for(let i=0;i<60;i++){let a=i*Math.PI/30,r=i%5?111:107;cx.lineWidth=i%5?2.2:4.7;cx.beginPath();cx.moveTo(Math.sin(a)*r,-Math.cos(a)*r);cx.lineTo(Math.sin(a)*119,-Math.cos(a)*119);cx.stroke()}
  cx.font='600 23px Arial';cx.textAlign='center';cx.textBaseline='middle';for(let i=1;i<=12;i++){let a=i*Math.PI/6;cx.fillText(String(i),Math.sin(a)*86,-Math.cos(a)*86)}
  function hand(a,r,lw){cx.lineWidth=lw;cx.beginPath();cx.moveTo(-Math.sin(a)*10,Math.cos(a)*10);cx.lineTo(Math.sin(a)*r,-Math.cos(a)*r);cx.stroke()}
  hand(((h%12)+m/60)*Math.PI/6,51,7.5);hand(m*Math.PI/30,80,4.4);cx.beginPath();cx.arc(0,0,5,0,2*Math.PI);cx.fill();cx.restore();texture.needsUpdate=true;
 }
 A(new T.CircleGeometry(.65,48),new T.MeshBasicMaterial({map:texture}),0,7.23,7.19,root,'townhall-clock-face');
 A(new T.TorusGeometry(.68,.045,12,48),bronze,0,7.23,7.20,root,'townhall-clock-rim');
 let prev=-1;function updateClock(){let h=+L.state.hour||0,m=+L.state.minute||0,t=Math.floor(h*60+m);if(t!==prev){prev=t;drawClock(h,m)}}
 updateClock();W.registerTick?.(dt=>{updateClock();let h=(+L.state.hour||0)+(+L.state.minute||0)/60,n=h>=19.2||h<6.4,d=(h>=18&&h<19.2)||(h>=6.4&&h<7.4);warm.emissiveIntensity+=((n?.95:d?.35:0)-warm.emissiveIntensity)*Math.min(1,dt*2.4)});
 batchStaticDetails(T,root,{preserveTagged:true});
 window.LuxCivicVisual800={version:'8.0.1',root}
}
