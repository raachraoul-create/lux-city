import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {batchStaticDetails} from './static-detail-batch-v1156.js';
let q=setInterval(()=>{if(!window.LuxWorld?.scene||!window.LuxTownHall423?.group||!window.LuxLife)return;clearInterval(q);init()},360);
function init(){
 const W=LuxWorld,S=W.scene,L=LuxLife,mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
 const old=S.getObjectByName('LuxCitySquare900');if(old)S.remove(old);
 const root=new T.Group();root.name='LuxCitySquare900';root.position.set(-150,0,20);S.add(root);
 const M=(c,r=.72,m=.04,e=0,ei=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:ei});
 const A=(g,m,x,y,z,p=root,tag)=>{let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!mobile;o.receiveShadow=true;if(tag){o.name=tag;o.userData.civicTag=tag}p.add(o);return o};
 const B=(w,h,d,m,x,y,z,p=root,tag)=>A(new T.BoxGeometry(w,h,d),m,x,y,z,p,tag);
 const stone=M(0xb4ada1,.88),recess=M(0x938d82,.91),coping=M(0xcbc4b8,.79),dark=M(0x374047,.46,.39),wood=M(0x866043,.84),green=M(0x517045,.96),green2=M(0x42633e,.96),earth=M(0x685647,.97),trunk=M(0x64513c,.92),metal=M(0x776b55,.4,.49),warm=M(0xffe2ae,.28,.03,0xffbd62,0);
 // Stone unit paving with unobtrusive grout texture instead of overlapping elevated white lines.
 const cv=document.createElement('canvas');cv.width=cv.height=256;let ctx=cv.getContext('2d'),seed=14;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 ctx.fillStyle='#9e988e';ctx.fillRect(0,0,256,256);
 for(let j=0;j<4;j++)for(let i=-1;i<4;i++){let x=i*85+(j%2?42:0),y=j*64,q=185+Math.floor(rnd()*16);ctx.fillStyle='rgb('+q+','+(q-4)+','+(q-11)+')';ctx.fillRect(x+1,y+1,83,62);for(let n=0;n<65;n++){ctx.globalAlpha=.09;ctx.fillStyle=rnd()>.5?'#5e5549':'#ffffff';ctx.fillRect(x+rnd()*84,y+rnd()*62,1+rnd()*3,1)}ctx.globalAlpha=1}
 let pavementMap=new T.CanvasTexture(cv);pavementMap.colorSpace=T.SRGBColorSpace;pavementMap.wrapS=pavementMap.wrapT=T.RepeatWrapping;pavementMap.repeat.set(7,4.5);pavementMap.anisotropy=4;
 const pavement=new T.MeshStandardMaterial({map:pavementMap,roughness:.96});
 const plaza=B(28,.06,18,stone,0,.03,18.2);plaza.material=[stone,stone,pavement,stone,stone,stone];
 const fountain=new T.Group();fountain.name='TownHallFountain';fountain.position.set(0,0,18.6);root.add(fountain);
 // Low floor and hollow granite rim: water occupies the basin rather than a solid blue cylinder.
 A(new T.CylinderGeometry(3.25,3.25,.16,48),recess,0,.08,0,fountain);
 A(new T.CylinderGeometry(3.09,3.2,.13,48),stone,0,.205,0,fountain);
 const ringMat=new T.MeshStandardMaterial({color:0xb6aea1,roughness:.86,side:T.DoubleSide});
 A(new T.CylinderGeometry(3.10,3.10,.32,48,1,true),ringMat,0,.42,0,fountain);
 A(new T.CylinderGeometry(2.83,2.83,.32,48,1,true),recess,0,.42,0,fountain).material=ringMat;
 let rim=A(new T.RingGeometry(2.78,3.18,48),coping,0,.59,0,fountain,'fountain-coping');rim.rotation.x=-Math.PI/2;
 let roll=A(new T.TorusGeometry(3.12,.055,8,48),coping,0,.595,0,fountain);roll.rotation.x=Math.PI/2;
 const wc=document.createElement('canvas');wc.width=wc.height=256;const wx=wc.getContext('2d'),gradient=wx.createRadialGradient(128,128,5,128,128,181);gradient.addColorStop(0,'#487f8d');gradient.addColorStop(.63,'#7b9fa6');gradient.addColorStop(1,'#476b77');wx.fillStyle=gradient;wx.fillRect(0,0,256,256);
 wx.strokeStyle='rgba(215,237,235,.30)';wx.lineWidth=2;for(let i=1;i<9;i++){wx.beginPath();wx.ellipse(128,128,15*i,14*i,0,Math.PI*.22,Math.PI*1.95);wx.stroke()}
 const wt=new T.CanvasTexture(wc);wt.colorSpace=T.SRGBColorSpace;
 let surface=A(new T.CircleGeometry(2.82,48),new T.MeshStandardMaterial({map:wt,roughness:.16,metalness:.18}),0,.50,0,fountain,'fountain-water-surface');surface.rotation.x=-Math.PI/2;surface.castShadow=false;
 A(new T.CylinderGeometry(.68,.74,.15,32),coping,0,.57,0,fountain);
 A(new T.CylinderGeometry(.38,.57,.60,32),stone,0,.94,0,fountain);
 A(new T.CylinderGeometry(.74,.49,.17,36),coping,0,1.325,0,fountain);
 A(new T.CylinderGeometry(.13,.25,.15,16),metal,0,1.485,0,fountain);
 const jetMat=new T.MeshStandardMaterial({color:0xb6dce1,roughness:.12,metalness:.15,transparent:true,opacity:.80});
 for(let i=0;i<6;i++){let a=i*Math.PI/3,dx=Math.sin(a),dz=Math.cos(a),curve=new T.QuadraticBezierCurve3(new T.Vector3(dx*.1,1.55,dz*.1),new T.Vector3(dx*.9,2.44,dz*.9),new T.Vector3(dx*2.14,.51,dz*2.14));let jet=A(new T.TubeGeometry(curve,mobile?9:15,.018,5,false),jetMat,0,0,0,fountain,'fountain-jet');jet.castShadow=false;}
 batchStaticDetails(T,fountain,{preserveTagged:true});
 // The local bench front is -Z. Orient all seats toward the fountain.
 const benches=[];
 function bench(x,z,rot){
  const g=new T.Group();g.name='TownHallBench';g.position.set(x,0,z);g.rotation.y=rot;root.add(g);benches.push(g);
  for(const z0 of[-.25,-.08,.09,.26])B(2.48,.065,.137,wood,0,.52,z0,g);
  for(const y of[.81,.98,1.15])B(2.48,.125,.075,wood,0,y,.31+(y-.8)*.16,g);
  for(const s of[-1,1]){B(.07,.49,.07,dark,s*.93,.25,-.24,g);B(.07,.93,.07,dark,s*.93,.61,.31,g);B(.07,.065,.62,dark,s*.93,.49,.02,g);B(.075,.075,.42,dark,s*1.08,.78,-.01,g);B(.062,.26,.062,dark,s*1.08,.65,-.18,g)}
  batchStaticDetails(T,g);
 }
 bench(-5.8,18.5,-Math.PI/2);bench(5.8,18.5,Math.PI/2);bench(0,12.5,Math.PI);bench(0,24.7,0);
 // Existing planter positions; bevel-like coping and textured foliage rather than a bright toy cube.
 function planter(x,z,s=1){
  A(new T.CylinderGeometry(.73,.84,.47,18),recess,x,.235,z);
  A(new T.CylinderGeometry(.78,.76,.10,18),coping,x,.50,z);
  A(new T.CylinderGeometry(.65,.65,.025,18),earth,x,.555,z);
  A(new T.CylinderGeometry(.08,.14,2.2*s,11),trunk,x,1.66*s,z);
  const canopy=[[0,.25,0,.73],[-.34,0,.05,.57],[.31,.04,.12,.59],[.04,.01,-.34,.57]];
  for(let i=0;i<canopy.length;i++){let [a,b,c,r]=canopy[i],o=A(new T.IcosahedronGeometry(r*s,mobile?1:2),i%2?green2:green,x+a*s,3.03*s+b*s,z+c*s);o.scale.set(1,.86,1)}
 }
 for(const p of[[-10.4,12.2],[10.4,12.2],[-10.4,24.6],[10.4,24.6]])planter(p[0],p[1],.76);
 const flowerMats=[M(0xd9c176,.83),M(0xa64d63,.83)];
 for(const x of[-8.2,8.2]){B(3.2,.34,1.15,recess,x,.17,18.6);B(3.25,.09,1.20,coping,x,.37,18.6);B(2.94,.09,.91,green2,x,.46,18.6);for(let i=-4;i<=4;i++){let flower=A(new T.IcosahedronGeometry(.075,1),flowerMats[Math.abs(i%2)],x+i*.29,.54,18.6+(i%2?.13:-.13));flower.scale.y=.7}}
 function lamp(x,z){A(new T.CylinderGeometry(.055,.085,4.3,10),dark,x,2.15,z);B(.58,.07,.07,dark,x+.22,4.22,z);B(.32,.08,.24,dark,x+.50,4.21,z);B(.28,.11,.21,warm,x+.50,4.115,z);}
 for(const p of[[-12,10.7],[12,10.7],[-12,25.7],[12,25.7]])lamp(...p);
 // Keep the board as a public map label, without inventing misleading arrow directions.
 const c=document.createElement('canvas');c.width=512;c.height=244;let cx=c.getContext('2d');cx.fillStyle='#283b48';cx.fillRect(0,0,512,244);cx.fillStyle='#b9a980';cx.fillRect(0,0,512,18);cx.fillStyle='#fff';cx.font='700 36px Arial';cx.textAlign='center';cx.fillText('LUX CITY',256,90);cx.font='22px Arial';cx.fillText('RATHAUSPLATZ',256,136);cx.font='18px Arial';cx.fillText('GEMEINDE · BÜRGERBÜRO',256,180);let tt=new T.CanvasTexture(c);tt.colorSpace=T.SRGBColorSpace;
 B(2.1,1.45,.12,dark,-11.3,1.4,18.4);A(new T.PlaneGeometry(1.92,1.25),new T.MeshBasicMaterial({map:tt}),-11.3,1.4,18.465);
 W.registerTick?.(dt=>{let h=(+L.state.hour||0)+(+L.state.minute||0)/60,n=h>=19.2||h<6.3,d=(h>=18&&h<19.2)||(h>=6.3&&h<7.3);warm.emissiveIntensity+=((n?1.05:d?.42:.03)-warm.emissiveIntensity)*Math.min(1,dt*2.4)});
 batchStaticDetails(T,root,{preserveTagged:true});
 window.LuxCitySquare900={version:'9.0.1',root,benches,fountain}
}
