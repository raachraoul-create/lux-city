import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {batchStaticDetails} from './static-detail-batch-v1156.js';
import {cityCarReflection,paintFinish} from './vehicle-finish-v11575.js';
let q=setInterval(()=>{let A=window.LuxCityActivity570||window.LuxCityActivity560;if(!window.LuxWorld?.scene||!A?.bus||!window.LuxLife)return;clearInterval(q);init(A.bus)},320);
function init(bus){
 const W=LuxWorld,L=LuxLife,env=cityCarReflection();
 const old=bus.getObjectByName('LuxTransitVisual970');if(old)bus.remove(old);
 const doors=bus.userData.busDoor530;
 // Remove only the bus' original eight-wheel rectangular placeholder. Keep
 // the actual route, existing door group (same animated leaves) and root size.
 for(const node of [...bus.children])if(node!==doors){node.removeFromParent();node.traverse(n=>{n.geometry?.dispose();for(const m of Array.isArray(n.material)?n.material:[n.material])m?.dispose()})}
 const root=new T.Group();root.name='LuxTransitVisual970';bus.add(root);
 const M=(c,r=.55,m=.08,e=0,ei=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:ei,envMap:env,envMapIntensity:.35});
 const paint=new T.MeshPhysicalMaterial({color:0xe9e9df,roughness:.27,metalness:.22,clearcoat:.65,envMap:env,envMapIntensity:.7});
 const accent=new T.MeshPhysicalMaterial({color:0xd9b731,roughness:.29,metalness:.18,clearcoat:.56,envMap:env,envMapIntensity:.55});
 const dark=M(0x1c252b,.33,.32),rubber=M(0x13181b,.9,.03),metal=M(0x9ca6a8,.31,.67),glass=M(0x4d7186,.15,.28),roof=M(0xd0d5d2,.45,.34),vent=M(0x373f42,.48,.36);
 paintFinish(paint);paintFinish(accent);glass.color.setHex(0x304a58);glass.envMapIntensity=1.03;glass.roughness=.12;
 const A=(g,m,x,y,z,p=root)=>{let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=false;o.receiveShadow=true;p.add(o);return o};
 function box(w,h,d,m,x,y,z,p=root){return A(new T.BoxGeometry(w,h,d),m,x,y,z,p)}
 function mesh(points,ind,m,name){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(ind);geo.computeVertexNormals();geo.computeBoundingSphere();const result=A(geo,m,0,0,0);result.name=name;return result}
 function band(zlist,profile,mat,name){
  const pts=[],idx=[],n=8;
  for(const z of zlist){const w=halfWidth(z),section=profile(z,w);for(const p of section)pts.push(p[0],p[1],z)}
  for(let i=0;i<zlist.length-1;i++)for(let j=0;j<n-1;j++){let a=i*n+j,b=a+1,c=b+n,d=a+n;idx.push(a,c,b,a,d,c)}
  return mesh(pts,idx,mat,name)
 }
 function halfWidth(z){let a=Math.abs(z);return 1.26-.16*Math.max(0,(a-3.10)/.60)**1.5}
 const sections=new Set([-3.70,-3.62,-3.48,-3.28,-2.8,-1.7,-.9,0,.9,1.7,2.8,3.28,3.48,3.62,3.70]);
 const axles=[-2.28,2.25],radius=.46;
 for(const z of axles)for(let k=0;k<=12;k++)sections.add(z+.57*Math.cos(Math.PI*k/12));
 const zs=[...sections].sort((a,b)=>a-b);
 // Integrated wheel arches: cut lower side panels only, leave central chassis.
 band(zs,(z,w)=>{const a=Math.min(...axles.map(c=>Math.abs(z-c))),cut=a<.57?Math.max(.39,radius+.025+Math.sqrt(.57*.57-a*a)):.39;
 return [[-w*.73,.38],[-w*.96,cut],[-w,Math.max(cut+.018,.80)],[-w,1.28],[w,1.28],[w,Math.max(cut+.018,.80)],[w*.96,cut],[w*.73,.38]]},paint,'RoundedLowFloorBody');
 // Narrow continuous dark glass belt with curved front/rear shoulders.
 band(zs,(z,w)=>[[-w,1.28],[-w,1.62],[-w*.99,2.33],[-w*.88,2.57],[w*.88,2.57],[w*.99,2.33],[w,1.62],[w,1.28]],glass,'PanoramicWindowBelt');
 // Crowned aerodynamic roof below HVAC.
 band(zs,(z,w)=>[[-w*.87,2.57],[-w*.83,2.65],[-w*.65,2.72],[-w*.24,2.75],[w*.24,2.75],[w*.65,2.72],[w*.83,2.65],[w*.87,2.57]],paint,'CrownedRoof');
 // Close the front/rear: glass and painted bumpers follow a shallow taper.
 const front=-3.70,rear=3.70;
 for(const z of [front,rear]){
  const frontFace=z<0;
  box(2.15,1.00,.055,glass,0,1.95,z);
  box(2.23,.20,.10,paint,0,2.60,z);
  box(2.18,.72,.10,accent,0,.93,z);
  box(2.20,.20,.15,dark,0,.46,z);
  if(frontFace){
   box(1.12,.18,.018,vent,0,.63,z-.084);
   for(let i=0;i<6;i++)box(.125,.022,.021,metal,(i-2.5)*.165,.65,z-.098)
  }else{
   for(let i=0;i<7;i++)box(1.48,.022,.028,vent,0,1.07+i*.030,z+.047)
  }
 }
 // Pillars and thin body seams have restrained trim; yellow skirt runs only
 // across lower panels, not glass. Right-side entrance panels animate.
 for(const sx of [-1,1]){
  const x=sx*1.268;
  box(.028,.12,6.45,accent,x,.95,0);
  box(.024,.045,6.62,dark,x,1.28,0);
  box(.025,.055,6.51,roof,x,2.49,0);
  for(const z of [-3.02,-1.70,-.82,.85,1.78,3.03])box(.04,1.16,.068,dark,x,1.90,z);
  for(const z of [-2.9,-1.34,1.30,2.93]){
   box(.018,.035,.43,metal,x,.87,z);
   box(.022,.31,.033,dark,x,.85,z+.64)
  }
  for(const z of axles){let arch=A(new T.TorusGeometry(.56,.022,6,24,Math.PI),dark,x,.48,z);arch.rotation.set(0,Math.PI/2,0)}
  // Mirror pods deliberately kept compact: their positions stay within group width.
  box(.21,.045,.095,dark,sx*1.25,2.10,-3.22);
  box(.115,.34,.15,dark,sx*1.35,2.06,-3.24);
 }
 // Correct two-axle arrangement; rear dual tires mounted within the shell.
 // Front windshield seals, paired pantograph-style wiper blades and the
 // lower fascia's service panel, all inside the existing bus silhouette.
 for(const sx of [-1,1]){
  const arm=box(.026,.55,.033,dark,sx*.52,1.77,front-.038);arm.rotation.z=sx*.56;
  const blade=box(.032,.42,.045,dark,sx*.66,1.98,front-.055);blade.rotation.z=sx*.80;
  box(.022,.82,.039,dark,sx*1.065,1.96,front-.032);
 }
 box(.031,1.01,.035,dark,0,1.95,front-.035);
 box(1.34,.028,.020,metal,0,1.225,front-.053);
 const wheels=[];
 for(const sx of [-1,1])for(const z of axles){
  const g=new T.Group();g.position.set(sx*1.135,.48,z);root.add(g);wheels.push(g);
  let t=A(new T.CylinderGeometry(radius,radius,.235,24),rubber,0,0,0,g);t.rotation.z=Math.PI/2;
  const disk=A(new T.CylinderGeometry(.314,.314,.065,22),metal,sx*.120,0,0,g);disk.rotation.z=Math.PI/2;
  const rim=A(new T.TorusGeometry(.292,.022,8,28),metal,sx*.15,0,0,g);rim.rotation.y=Math.PI/2;
  const hub=A(new T.CylinderGeometry(.095,.095,.075,16),dark,sx*.151,0,0,g);hub.rotation.z=Math.PI/2;
  for(let i=0;i<8;i++){const a=i*Math.PI/4;let b=A(new T.CylinderGeometry(.024,.024,.021,8),dark,sx*.156,Math.cos(a)*.222,Math.sin(a)*.222,g);b.rotation.z=Math.PI/2}
  batchStaticDetails(T,g);
 }
 // Use the existing doors and their existing open/close state instead of
 // drawing fake opaque slabs in front of other bus parts.
 if(doors){
  for(const [i,leaf] of doors.children.entries()){leaf.geometry?.dispose();leaf.geometry=new T.BoxGeometry(.035,1.65,.96);leaf.material=glass;leaf.position.x=1.285;leaf.position.y=1.45;leaf.position.z=i? .62:-.62;
   const panel=box(.045,.68,.94,accent,0,-.52,0,leaf);const edge=box(.05,1.65,.025,dark,0,0,i===0?.455:-.455,leaf);
   box(.065,.19,.04,metal,.01,-.02,i===0?.35:-.35,leaf);
  }
  box(.14,.08,2.23,dark,1.26,.55,0);
 }
 const head=M(0xe4f0fc,.16,.13,0xeaf7ff,.2),tail=M(0x9d2834,.23,.09,0xff293a,.15),turn=M(0xa06424,.24,.1,0xffb032,.05);
 for(const sx of [-1,1]){
  box(.34,.18,.029,dark,sx*.80,.80,front-.082);box(.29,.057,.032,head,sx*.80,.85,front-.109);box(.19,.084,.032,head,sx*.79,.75,front-.11);
  box(.16,.27,.030,dark,sx*.89,.93,rear+.065);box(.09,.21,.03,tail,sx*.89,.95,rear+.087);
  box(.10,.055,.028,turn,sx*.98,.72,front-.085);box(.09,.05,.03,turn,sx*.89,.79,rear+.087);
 }
 box(1.85,.26,1.44,roof,0,2.89,.60);
 for(let i=0;i<7;i++)box(1.60,.028,.028,vent,0,3.032,.22+i*.13);
 // Legible original fictional transit signage on correctly facing surfaces.
 function sign(main,sub=''){
  const c=document.createElement('canvas');c.width=640;c.height=180;const x=c.getContext('2d');x.fillStyle='#13201c';x.fillRect(0,0,640,180);x.fillStyle='#f8c857';x.textAlign='center';x.font='800 65px Arial';x.fillText(main,320,85);if(sub){x.font='700 30px Arial';x.fillText(sub,320,135)}
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:tx,toneMapped:false})
 }
 const route=sign('1  ZENTRUM','LUX CITY · STADTVERKEHR'),rearSign=sign('LINIE 1'),plate=sign('LC 001');
 A(new T.PlaneGeometry(1.95,.36),route,0,2.35,front-.041).rotation.y=Math.PI;
 A(new T.PlaneGeometry(1.47,.31),rearSign,0,2.28,rear+.042);
 A(new T.PlaneGeometry(.61,.16),plate,0,.63,rear+.094);
 A(new T.PlaneGeometry(.61,.16),plate,0,.59,front-.095).rotation.y=Math.PI;
 const side=sign('1   ZENTRUM');A(new T.PlaneGeometry(1.05,.26),side,1.291,2.27,-1.28).rotation.y=Math.PI/2;
 batchStaticDetails(T,root);
 const before={x:bus.position.x,z:bus.position.z};W.registerTick?.(dt=>{
  const h=(+L.state.hour||0)+(+L.state.minute||0)/60,night=h>=19||h<6.4,open=!!bus.userData.busStopOpen,dist=Math.hypot(bus.position.x-before.x,bus.position.z-before.z);
  before.x=bus.position.x;before.z=bus.position.z;if(dist<2)for(const w of wheels)w.rotation.x-=dist/radius;
  head.emissiveIntensity+=( (night?1.6:.16)-head.emissiveIntensity)*Math.min(1,dt*3);
  tail.emissiveIntensity+=( ((bus.userData.speedNow??0)<.1?1.25:night?.50:.12)-tail.emissiveIntensity)*Math.min(1,dt*3);
  turn.emissiveIntensity+=((open?.95:.04)-turn.emissiveIntensity)*Math.min(1,dt*5);
 });
 window.LuxTransitVisual970={version:'11.5.75',root,bus,wheels}
}
