import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
let q=setInterval(()=>{if(!window.LuxWorld||!window.LuxInteriors530||!window.LuxOpeningHours500||!window.LuxSystems330||!window.LuxLife)return;clearInterval(q);
const W=LuxWorld,S=W.scene,I=LuxInteriors530,D=LuxSystems330.doors,O=LuxOpeningHours500,M=(c,r=.72)=>new T.MeshStandardMaterial({color:c,roughness:r}),people=[];let joinSeq=1;
function A(g,m,x,y,z,p){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=false;o.receiveShadow=true;p.add(o);return o}
function human(i){let g=new T.Group(),skin=M([0xd7a27d,0xc28a65,0xe0ad88,0xa67252,0x8c6048][i%5],.62),shirt=M([0x526d82,0x795247,0x537157,0x6d5b7f,0x866b45,0x4b5860][i%6],.78),pants=M([0x29343f,0x383e45,0x443a33][i%3],.82),hair=M([0x2f2018,0x6b482d,0x241d19,0x785f42][i%4],.72),L={arms:[],legs:[]};
let torso=A(new T.CapsuleGeometry(.18,.28,5,10),shirt,0,1.30,0,g);torso.scale.z=.72;let head=A(new T.SphereGeometry(.145,18,13),skin,0,1.72,0,g);head.scale.set(.90,1.02,.90);A(new T.SphereGeometry(.108,15,11),skin,0,1.63,.016,g).scale.set(.92,.68,.84);A(new T.SphereGeometry(.153,16,10,0,Math.PI*2,0,Math.PI*.56),hair,0,1.84,-.004,g).scale.set(.96,.60,.96);
for(let x of[-.048,.048]){let e=A(new T.SphereGeometry(.020,9,7),M(0xf2f0ec,.35),x,1.755,.132,g);e.scale.set(1,.62,.4);A(new T.SphereGeometry(.008,8,6),M(0x3d4a50,.28),x,1.755,.146,g)}
for(let sx of[-1,1]){let arm=new T.Group();arm.position.set(sx*.28,1.42,0);g.add(arm);A(new T.CapsuleGeometry(.045,.18,4,8),skin,0,-.14,0,arm);L.arms.push(arm);let leg=new T.Group();leg.position.set(sx*.09,.84,0);g.add(leg);A(new T.CapsuleGeometry(.064,.32,4,8),pants,0,-.20,0,leg);A(new T.BoxGeometry(.15,.08,.28),M(0x1b1d20,.5),0,-.43,.06,leg);L.legs.push(leg)}
let bag=new T.Group();A(new T.BoxGeometry(.42,.48,.22),M(0xb68a54,.78),.36,1.08,.02,bag);A(new T.TorusGeometry(.12,.022,6,14,Math.PI),M(0x7d5c38,.72),.36,1.34,.02,bag);bag.visible=false;g.add(bag);
let cup=new T.Group();A(new T.CylinderGeometry(.055,.045,.20,12),M(0xe9e2d7,.55),-.34,1.18,.06,cup);cup.visible=false;g.add(cup);
// The core's legacy walker skips city450; this module owns these NPCs' positions.
g.userData={city450:true,customer740:true,routineExcluded:true,limbs:L,phase:i*.73,state:'idle',cooldown:1+i*.9,business:null,target:null,insideBusiness:null,served:false,joined:0,bag,cup,until:0};g.visible=false;S.add(g);W.npcs.push(g);return g}
for(let i=0;i<9;i++)people.push(human(i));
function choose(){let h=(+LuxLife.state.hour||0)+(+LuxLife.state.minute||0)/60,c=[];if(O.isOpen('bakery'))c.push('bakery','bakery','bakery');if(O.isOpen('cafe'))c.push('cafe','cafe');if(O.isOpen('pub')&&(h>=16||h<1))c.push('pub','pub');return c.length?c[Math.floor(Math.random()*c.length)]:null}
function activeInside(id){return people.filter(x=>x.userData.business===id&&['insideOrder','insideCheckout','insideUse'].includes(x.userData.state)).length}
function capacity(id){return id==='bakery'?3:id==='cafe'?5:6}
function queueFor(id){return people.filter(x=>x.userData.business===id&&x.userData.state==='approach').sort((a,b)=>a.userData.joined-b.userData.joined)}
function queueTarget(p,id){let d=D[id],arr=queueFor(id),i=Math.max(0,arr.indexOf(p));return{x:d.x+(i%2?.34:-.34),z:d.z+1.3+i*.92,index:i}}
function spawn(p,id){let d=D[id];if(!d)return;let u=p.userData,side=(people.indexOf(p)%2)?1:-1,x=d.x+side*(6+Math.random()*3),z=d.z+8+Math.random()*3;if(window.LuxEmergencyTraffic118&&!window.LuxEmergencyTraffic118.npcMayAppear(W,x,z)){u.cooldown=1;return;}u.business=id;u.state='approach';u.served=false;u.insideBusiness=null;u.joined=joinSeq++;u.bag.visible=false;u.cup.visible=false;p.position.set(x,0,z);u.target={x:d.x,z:d.z+1.2};p.visible=true}
function move(p,tx,tz,sp,dt,t){let dx=tx-p.position.x,dz=tz-p.position.z,d=Math.hypot(dx,dz);if(d<.20)return true;let nx=p.position.x+dx/d*sp*dt,nz=p.position.z+dz/d*sp*dt;if(window.LuxEmergencyTraffic118&&!window.LuxEmergencyTraffic118.npcMayMove(W,p,nx,nz)){const step=window.LuxEmergencyTraffic118.npcStepAside(W,p,nx,nz);if(!step)return false;nx=step.x;nz=step.z;p.userData.emergencyStepAside118=(p.userData.emergencyStepAside118||0)+1;}p.position.x=nx;p.position.z=nz;p.rotation.y=Math.atan2(dx,dz);let sw=Math.sin(t*.006+p.userData.phase)*.40,L=p.userData.limbs;L.arms[0].rotation.x=sw;L.arms[1].rotation.x=-sw;L.legs[0].rotation.x=-sw;L.legs[1].rotation.x=sw;return false}
function orderTarget(p,id){let r=I.rooms[id],n=people.indexOf(p)%3-1;return{x:r.action.x+n*1.10,z:r.action.z+1.45}}
function useTarget(p,id){let r=I.rooms[id],n=people.indexOf(p);if(id==='cafe'){let a=[[-6,2],[-2,2],[2,2],[6,2],[-4,6],[4,6]][n%6];return{x:r.x+a[0],z:r.z+a[1]}}let a=[[-6,2],[0,2],[6,2],[-4,6],[4,6]][n%5];return{x:r.x+a[0],z:r.z+a[1]}}
function enter(p){let id=p.userData.business,r=I.rooms[id];if(!r)return;let u=p.userData;u.state='insideOrder';u.insideBusiness=id;u.until=performance.now()+1700+Math.random()*1600;I.animateDoor?.(id,true,true);setTimeout(()=>I.animateDoor?.(id,false,true),480);let t=orderTarget(p,id);p.position.set(r.entry.x+(people.indexOf(p)%3-1)*.55,0,r.entry.z-.2);u.target=t;p.visible=I.inside===id}
function served(p){
 let u=p.userData,id=u.business;if(u.served)return;u.served=true;
 if(id==='bakery'){
  const own=!!window.LuxEconomy?.isMine?.('bakery');
  const sold=O.isOpen(id)&&(!own||window.LuxBakery500?.servePhysicalCustomer?.()===true);
  u.bag.visible=sold;
  u.state='insideCheckout';
  u.until=performance.now()+(sold?1200+Math.random()*1600:700);
 }else{
  u.cup.visible=true;u.state='insideUse';u.target=useTarget(p,id);u.until=performance.now()+7000+Math.random()*7000;
 }
}
function leave(p){let id=p.userData.business,d=D[id],u=p.userData;if(window.LuxEmergencyTraffic118&&!window.LuxEmergencyTraffic118.npcMayAppear(W,d.x,d.z+1.15)){u.until=performance.now()+500;return}u.state='leave';u.insideBusiness=null;I.animateDoor?.(id,true,true);setTimeout(()=>I.animateDoor?.(id,false,true),420);p.position.set(d.x,0,d.z+1.15);let side=(people.indexOf(p)%2)?1:-1;u.target={x:d.x+side*(8+Math.random()*3),z:d.z+10};p.visible=true}
W.registerTick((dt,t)=>{for(let p of people){let u=p.userData;if(u.state==='idle'){u.cooldown-=dt;if(u.cooldown<=0){let id=choose();if(id)spawn(p,id);else u.cooldown=3}continue}let id=u.business;if(!id){u.state='idle';continue}
if(u.state==='approach'){if(!O.isOpen(id)){u.state='idle';p.visible=false;u.cooldown=4;continue}let qt=queueTarget(p,id),at=move(p,qt.x,qt.z,1.02,dt,t);if(at&&qt.index===0&&activeInside(id)<capacity(id))enter(p)}
else if(u.state==='insideOrder'){p.visible=I.inside===id;if(I.inside===id)move(p,u.target.x,u.target.z,.62,dt,t);if(performance.now()>u.until)served(p)}
else if(u.state==='insideCheckout'){p.visible=I.inside===id;if(performance.now()>u.until)leave(p)}
else if(u.state==='insideUse'){p.visible=I.inside===id;if(I.inside===id)move(p,u.target.x,u.target.z,.58,dt,t);if(performance.now()>u.until||!O.isOpen(id))leave(p)}
else if(u.state==='leave'){p.visible=true;if(move(p,u.target.x,u.target.z,1.12,dt,t)){p.visible=false;u.state='idle';u.business=null;u.cooldown=3+Math.random()*7;u.bag.visible=false;u.cup.visible=false}}}});
window.LuxCustomerLife500=window.LuxCustomerLife510=window.LuxCustomerLife740={people,queueFor,activeInside}},500);