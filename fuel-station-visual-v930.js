import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {FUEL_POINTS} from './fuel-access-plan-v115160.js?b=20261231v166';
let q=setInterval(()=>{let F=window.LuxFuelStation710;if(!window.LuxWorld?.scene||!window.LuxWorld?.roadSurfaceMaterials?.[0]?.map||!F?.group||!window.LuxLife)return;clearInterval(q);init(F)},360);
function init(F){
 const W=LuxWorld,L=LuxLife,g=F.group;
 const root=new T.Group();root.name='LuxFuelVisual930';g.add(root);
 const M=(color,roughness=.67,metalness=.04)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const asphalt=M(0x454a4c,.96),concrete=M(0xa6a7a2,.91),kerb=M(0xb9b8ad,.93),charcoal=M(0x253137,.5,.30),steel=M(0x7d8b8d,.38,.55),white=M(0xe9e9e3,.55,.13),teal=M(0x157c7b,.53,.2),blue=M(0x1d6b98,.46,.2),black=M(0x11191c,.54,.12),line=M(0xf6f2dc,.78),green=M(0x40856e,.83),glass=new T.MeshStandardMaterial({color:0x688d9b,roughness:.16,metalness:.27,transparent:true,opacity:.48,depthWrite:false}),softLight=new T.MeshStandardMaterial({color:0xfff0d8,emissive:0xffdfaa,emissiveIntensity:.22,roughness:.4}),screens=new T.MeshStandardMaterial({color:0x153b4c,emissive:0x67b0bd,emissiveIntensity:.22,roughness:.30});
 // A single, continuous surface. No coincident asphalt boxes and no structure
 // outside the already checked 25 x 18 m service parcel. The first 0.5 m
 // overlaps the end of the actual road ribbon (.094 m) at a distinct height.
 const roadFinish=W.roadSurfaceMaterials[0];asphalt.map=roadFinish.map;asphalt.color.setHex(0x5b5e60);asphalt.normalMap=roadFinish.normalMap;asphalt.roughnessMap=roadFinish.roughnessMap;
 const A=(geo,mat,x,y,z,p=root,name='')=>{let o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=false;o.receiveShadow=true;o.name=name;p.add(o);return o};
 const box=(w,h,d,m,x,y,z,p=root,n='')=>A(new T.BoxGeometry(w,h,d),m,x,y,z,p,n);
 const polygon=(points,mat,y=.105,name='')=>{let s=new T.Shape();points.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();let geo=new T.ShapeGeometry(s);geo.rotateX(-Math.PI/2);if(mat===asphalt){const a=geo.attributes.position,u=geo.attributes.uv,v=new T.Vector3();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);g.localToWorld(v);u.setXY(i,v.x/5.2,v.z/5.2)}u.needsUpdate=true;}return A(geo,mat,0,y,0,root,name)};
 polygon([[-17.5,-3.25],[-2.8,-3.25],[-2.8,3.25],[-17.5,3.25]],asphalt,.105,'Access approach');
 polygon([[-2.8,-9],[12.5,-9],[12.5,9],[-2.8,9]],asphalt,.105,'Station service forecourt');
 // Keep house #11's established north-south surface visibly separate; the
 // station access intersects this driveway only at the two-way crossing.
 polygon([[-12.5,-7.9],[-8.75,-7.9],[-10.25,-5.35],[-12.5,-5.35]],asphalt,.105,'Pylon verge');
 polygon([[-12.5,4.35],[-9.65,4.35],[-9.65,7],[-12.5,7]],asphalt,.105,'Direction sign verge');
 // Thin painted markings share the same ground but have distinct heights.
 const strip=(x,z,w,d,m=line)=>box(w,.007,d,m,x,.114,z);
 function arrow(x,z,dir){let p=[[-1.40,-.12],[.36,-.12],[.36,-.46],[1.35,0],[.36,.46],[.36,.12],[-1.40,.12]];polygon(p.map(([a,b])=>[x+a*dir,z+b]),line,.119,'Direction arrow')}
 for(let x=-16.6;x<-10.1;x+=2.1)strip(x,0,1.1,.10);
 arrow(-15,1.7,1);arrow(-15,-1.7,-1);arrow(0,-5.7,-1);arrow(-10.8,1.2,1);
 for(let x=-2.7;x<=11.0;x+=3.4){strip(x,-7.65,.095,3.6);strip(x,1.55,.095,2.5)}
 // Wet-weather drain at the down-slope parcel edge; flat, never across pump route.
 strip(7.7,-8.7,8.4,.15,charcoal);for(let x=3.65;x<11.95;x+=.35)strip(x,-8.7,.045,.15,steel);
 function label(text,sub='',bg='#223238',fg='#ffffff',wide=1024,high=200){let c=document.createElement('canvas');c.width=wide;c.height=high;let x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,wide,high);x.textAlign='center';x.textBaseline='middle';x.fillStyle=fg;x.font=`800 ${sub?high*.39:high*.50}px Arial`;x.fillText(text,wide/2,high*(sub?.36:.50),wide*.92);if(sub){x.font=`600 ${high*.22}px Arial`;x.fillText(sub,wide/2,high*.73,wide*.90)}let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,W.renderer.capabilities.getMaxAnisotropy());return new T.MeshBasicMaterial({map:t,toneMapped:false})}
 function board(text,sub,w,h,x,y,z,rot=0,bg='#223238',fg='#fff',p=root){let m=A(new T.PlaneGeometry(w,h),label(text,sub,bg,fg),x,y,z,p);m.rotation.y=rot;return m}
 // One shared canopy spanning petrol, diesel, AC and DC exactly once.
 const canopy=new T.Group();canopy.name='Station canopy';root.add(canopy);
 box(14.55,.24,8.4,white,4.65,4.55,-2,canopy);box(14.85,.14,8.7,charcoal,4.65,4.77,-2,canopy);box(14.55,.53,.19,charcoal,4.65,4.38,2.16,canopy);box(14.55,.53,.19,charcoal,4.65,4.38,-6.16,canopy);
 for(let x of[-2.52,11.82])box(.20,.53,8.45,charcoal,x,4.38,-2,canopy);
 for(let z of[-6.27,2.27]){box(14.55,.075,.05,teal,4.65,4.11,z,canopy);board('LUX ENERGIE','',7.0,.48,4.65,4.39,z+(z>0?.025:-.025),z>0?0:Math.PI,'#253137','#fff',canopy)}
 for(let x of[-2.35,4.1,11.55]){box(.53,4.12,.53,steel,x,2.14,-2,canopy);box(.78,.28,.78,charcoal,x,.25,-2,canopy);box(.88,.16,.88,white,x,4.10,-2,canopy)}
 for(let z of[-5.0,1.0])for(let x of[-.7,2.4,5.8,9.2])box(2.40,.06,.22,softLight,x,4.39,z,canopy);
 // Four service points with one body each. All use exact interaction offsets.
 const pumpColors={petrol:teal,diesel:charcoal,ac:blue,fast:blue},pumpText={petrol:['BENZIN','95'],diesel:['DIESEL','B7'],ac:['11 kW','AC'],fast:['150 kW','DC']};
 const solids=[];
 const solid=(x,z,hx,hz,name)=>{const a=g.localToWorld(new T.Vector3(x,0,z));solids.push({x:a.x,z:a.z,hx,hz,rot:g.rotation.y,localNeighborhoodDetail:true,fuelStructure:true,name})};
 for(let x of[-2.35,4.1,11.55])solid(x,-2,.39,.39,'Canopy column');
 for(let i=0;i<FUEL_POINTS.length;i++){
  const p=FUEL_POINTS[i]; // Convert each interaction point from world to station coordinates.
  const delta=g.worldToLocal(new T.Vector3(p.x,0,p.z)),px=delta.x,pz=delta.z;
  const node=new T.Group();node.name='Fuel point '+p.id;node.position.set(px,0,pz);root.add(node);node.userData.fuelPoint=p.id;
  solid(px,pz,1.15,.36,'Pump '+p.id);
  const isEv=p.fuel==='electric',color=pumpColors[p.id],copy=pumpText[p.id];
  box(isEv?2.45:2.55,.17,1.16,kerb,0,.19,0,node);box(isEv?.78:.90,1.72,.62,charcoal,0,1.12,0,node);box(isEv?.72:.82,.64,.65,color,0,1.72,0,node);box(.86,.06,.66,white,0,2.07,0,node);
  for(let side of[-1,1]){
   board(copy[0],copy[1],.72,.36,0,1.72,side*.35,side===1?0:Math.PI,isEv?'#1d6b98':'#253137','#fff',node);
   box(.46,.29,.035,screens,0,1.17,side*.333,node);
   box(.16,.12,.038,black,.19,.91,side*.337,node);
  }
  let cable=A(new T.TorusGeometry(.35,.028,8,24,Math.PI*1.72),black,.51,.89,0,node);cable.rotation.y=Math.PI/2;cable.rotation.z=.27;box(.11,.34,.12,steel,.53,.76,.22,node);
  for(let sx of[-1,1]){box(.20,.75,.20,white,sx*1.04,.55,0,node);box(.22,.15,.22,teal,sx*1.04,.87,0,node)}
  // EV pavement tint is narrow beside the bay, not an overlapping full rectangle.
  if(isEv){strip(px-1.42,-5.17,.085,3.35,teal);strip(px+1.42,-5.17,.085,3.35,teal);strip(px,-6.83,2.84,.085,teal);polygon([[px-.37,-7.48],[px+.06,-7.48],[px-.10,-7.10],[px+.32,-7.10],[px-.35,-6.49],[px-.16,-7.03],[px-.49,-7.03]],line,.120,'Electric bay symbol')}
 }
 // Store front faces canopy (negative local z) rather than the back of parcel.
 const shop=new T.Group();shop.name='Forecourt shop';root.add(shop);const cx=5.1,z=6.55,front=4.30,back=8.80;
 solid(cx,z,6.75,2.25,'Shop shell');
 box(13.5,.20,4.55,concrete,cx,.155,z,shop);box(13.5,3.18,.24,white,cx,1.71,back-.12,shop);for(let x of[-1.53,11.73])box(.24,3.18,4.5,white,x,1.71,z,shop);
 box(13.7,.33,4.72,charcoal,cx,3.40,z,shop);box(13.7,.12,4.72,teal,cx,3.24,z,shop);box(13.7,.14,4.82,white,cx,3.61,z,shop);
 box(13.3,.30,.22,charcoal,cx,3.05,front,shop);box(13.3,.35,.22,white,cx,.37,front,shop);
 // Real window openings: no white wall hidden immediately behind glazing.
 const div=[-1.50,.62,2.74,7.38,9.50,11.70];
 for(let i=1;i<div.length;i++){
  let a=div[i-1],b=div[i],mid=(a+b)/2;if(i===3){for(let j of[-1,1]){box(2.17,2.38,.05,glass,cx+j*1.12,1.72,front-.025,shop);box(.055,2.40,.10,charcoal,cx+j*.035,1.72,front-.055,shop);box(.10,.48,.12,steel,cx+j*.18,1.45,front-.12,shop)}}else box(b-a-.09,2.38,.05,glass,mid,1.72,front-.025,shop);
 }
 for(let x of div)box(.08,2.38,.13,charcoal,x,1.72,front-.05,shop);
 // Subtle interior behind glass, with continuous shelves instead of protruding façade props.
 box(13.0,.055,4.05,charcoal,cx,.28,z,shop);box(12.9,.12,.68,white,cx,.98,7.87,shop);box(12.9,.08,.54,steel,cx,1.60,7.87,shop);for(let i=0;i<17;i++){let x=-.9+i*.72;box(.30,.46,.29,[teal,white,steel,blue][i%4],x,1.25,7.80,shop)}
 board('LUX SHOP','KAFFEE · SNACKS',4.4,.57,cx,3.06,front-.125,Math.PI,'#253137','#fff',shop);
 box(5.2,.13,.83,charcoal,cx,2.83,front-.41,shop);box(5.2,.045,.06,teal,cx,2.75,front-.83,shop);box(5.0,.06,.25,softLight,cx,2.74,front-.43,shop);
 // High sign at the entrance, inside parcel and outside access lane, two readable faces.
 const sign=new T.Group();sign.name='Price pylon';sign.position.set(-11.05,0,-6.7);root.add(sign);solid(-11.05,-6.7,.95,.20,'Price pylon');box(2.15,.20,1.25,kerb,0,.20,0,sign);box(1.86,5.25,.36,charcoal,0,2.82,0,sign);box(1.96,.14,.40,teal,0,5.51,0,sign);
 for(let side of[-1,1]){let rz=side===1?0:Math.PI;board('LUX','ENERGIE',1.72,1.13,0,4.75,side*.191,rz,'#157c7b','#fff',sign);for(let [i,p] of [['BENZIN  1,65 €',''],['DIESEL  1,55 €',''],['AC  0,35 €/kWh',''],['DC  0,49 €/kWh','']].entries())board(p[0],p[1],1.70,.57,0,3.80-i*.65,side*.191,rz,'#172227',i<2?'#fff':'#9ce5df',sign)}
 // Clear low entrance signage, no unnecessary structures extending into other lots.
 const way=new T.Group();way.name='Entrance and exit sign';way.position.set(-11.05,0,5.7);root.add(way);solid(-11.05,5.7,.10,.10,'Direction sign');box(.11,1.30,.11,steel,0,.82,0,way);box(1.18,.50,.10,charcoal,0,1.55,0,way);board('EINFAHRT / AUSFAHRT','',1.10,.38,0,1.55,.057,0,'#253137','#fff',way);board('EINFAHRT / AUSFAHRT','',1.10,.38,0,1.55,-.057,Math.PI,'#253137','#fff',way);
 W.registerTick?.(dt=>{let h=(+L.state.hour||0)+(+L.state.minute||0)/60,night=h>=19.2||h<6.2;softLight.emissiveIntensity+=((night?1.12:.22)-softLight.emissiveIntensity)*Math.min(1,dt*2);screens.emissiveIntensity+=((night?.58:.22)-screens.emissiveIntensity)*Math.min(1,dt*2)});
 W.fuelStructureBoxes=solids;window.LuxCollision500?.invalidate();
 window.LuxFuelVisual930={solids,version:'11.5.167',root};
}
