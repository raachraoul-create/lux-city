import * as T from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";
import {civicWindowPlan165} from './civic-window-plan-v115165.js';
import {batchStaticDetails} from './static-detail-batch-v1156.js';
import {recessedBox} from "./doorway-recess-v115159.js";
const wait=setInterval(()=>{if(window.LuxWorld){clearInterval(wait);init()}},150);
function init(){
 const W=LuxWorld,S=W.scene,M=(c,r=.72,m=.03)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),doorMeshes={};
 const add=(g,mat,x,y,z,p=S)=>{let o=new T.Mesh(g,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
 const state=(()=>{try{return JSON.parse(localStorage.getItem("luxcity_city_v200")||"{}")}catch{return{}}})(); state.levels??={};
 const save=()=>localStorage.setItem("luxcity_city_v200",JSON.stringify(state));
 function sign(text,w=9){let cv=document.createElement("canvas");cv.width=512;cv.height=96;let c=cv.getContext("2d");c.fillStyle="#f3f0e8";c.fillRect(0,0,512,96);c.fillStyle="#111";c.font="bold 35px Arial";c.textAlign="center";c.textBaseline="middle";c.fillText(text,256,48);let tx=new T.CanvasTexture(cv);return new T.Mesh(new T.PlaneGeometry(w,1.7),new T.MeshBasicMaterial({map:tx,side:T.DoubleSide}))}
 function building(d){
  let yaw=d.yaw||0,c=Math.cos(yaw),sn=Math.sin(yaw);
  const local=(x,z)=>({x:d.x+x*c+z*sn,z:d.z-x*sn+z*c});
  let g=new T.Group(),lv=state.levels[d.id]||1,scale=1+(lv-1)*.16,w=d.w*scale,l=d.l*scale,h=d.h+(lv-1)*1.2,wall=M(d.color,.72,.02),dark=M(0x3d4245,.48,.22),glass=M(0x7098aa,.12,.16);
  // Cut a real entrance recess in the old solid body and base. The shell
  // footprint and perimeter collision stay exactly where they were.
  const entranceWidth=3.16,entranceDepth=1.65;
  add(recessedBox(T,w,h,l,{width:entranceWidth,depth:entranceDepth}),wall,0,h/2,0,g);
  add(recessedBox(T,w+.5,.42,l+.5,{width:entranceWidth,depth:entranceDepth+.25}),dark,0,.21,0,g);
  add(new T.BoxGeometry(entranceWidth,.08,entranceDepth+.35),M(0x847f73,.9),0,.04,l/2-entranceDepth/2+.1,g);add(new T.BoxGeometry(w+.6,.48,l+.6),M(0x44494c,.45,.2),0,h+.24,0,g);
  const civic=['bank','jobs','housing'].includes(d.id);
  if(d.factory){for(let i=-1;i<=1;i++)add(new T.CylinderGeometry(.55,.7,h*.7,14),M(0x8e9498,.5,.38),i*2.1,h+.9,-l*.18,g);for(let x=-w*.36;x<=w*.36;x+=3.2)add(new T.BoxGeometry(2,1.25,.14),glass,x,h*.62,l/2+.1,g)}
  else if(d.garage){const bw=w/(d.garage+1)-.45,mat=M(0x353b40,.35,.28),gap=entranceWidth/2+.03;
   for(let i=0;i<d.garage;i++){
    let x=(i-(d.garage-1)/2)*(w/(d.garage+1)),lo=x-bw/2,hi=x+bw/2;
    // Decorative closed garage fronts must never cover the central
    // animated pedestrian door. Keep only the portions beside its jambs.
    for(const [a,b] of[[lo,Math.min(hi,-gap)],[Math.max(lo,gap),hi]])if(b-a>.12)add(new T.BoxGeometry(b-a,h*.55,.16),mat,(a+b)/2,h*.3,l/2+.09,g);
   }for(let x of[-w*.39,w*.39])add(new T.BoxGeometry(1.6,1.35,.16),glass,x,h*.7,l/2+.1,g)}
  else if(!civic){for(let x of[-w*.3,w*.3])for(let y of[h*.38,h*.67])add(new T.BoxGeometry(2.1,1.35,.14),glass,x,y,l/2+.1,g)}
  if(!civic)for(let z of[-l*.27,l*.27])for(let y of[h*.38,h*.67]){add(new T.BoxGeometry(.14,1.25,1.8),glass,w/2+.1,y,z,g);add(new T.BoxGeometry(.14,1.25,1.8),glass,-w/2-.1,y,z,g)}
  if(!civic)for(let x of[-w*.28,w*.28])add(new T.BoxGeometry(1.9,1.25,.14),glass,x,h*.56,-l/2-.1,g);
  let hinge=new T.Group();hinge.position.set(-1.45,0,l/2+.13);let door=add(new T.BoxGeometry(2.9,3.65,.18),M(0x4c3428,.6,.05),1.45,1.825,0,hinge);let glassDoor=add(new T.BoxGeometry(1.85,2.35,.035),glass,1.45,2.05,.105,hinge);let handle=add(new T.BoxGeometry(.08,.55,.09),dark,2.55,1.82,.14,hinge);g.add(hinge);doorMeshes[d.id]={hinge,door,open:false};
  add(new T.BoxGeometry(5.4,.2,2.35),M(0x4c5154,.5,.3),0,3.35,l/2+1.0,g);for(let x of[-2.35,2.35])add(new T.CylinderGeometry(.055,.07,3.5,8),dark,x,1.75,l/2+2.05,g);
  if(civic){
   const stone=M(d.id==='bank'?0xb8b8b0:0xc2c5bd,.68,.04),trim=M(0x424c50,.38,.28),warm=M(0xd8c8a9,.58,.02);
   // Larger stone/glass civic storefront, grounded at the real navigable entrance.
   add(new T.BoxGeometry(w+.22,.50,.30),stone,0,.25,l/2+.24,g);
   add(new T.BoxGeometry(w+.35,.22,.33),trim,0,3.98,l/2+.24,g);
   // Every bay is drawn exactly once, in the same frame and glass palette.
   // Static frame/pane/sill components are batched by material per building.
   const winRoot=new T.Group();winRoot.name='LuxCivicWindows165';g.add(winRoot);
   const glazing=M(0x7394a6,.18,.20),plan=civicWindowPlan165({w,l,h});
   function piece(b,du,y,out,sx,sy,sz,mat){
    const cc=Math.cos(b.yaw),ss=Math.sin(b.yaw),u=b.u+du;
    const o=add(new T.BoxGeometry(sx,sy,sz),mat,b.x+cc*u+ss*out,y,b.z-ss*u+cc*out,winRoot);o.rotation.y=b.yaw;
   }
   for(const b of plan){
    const ww=b.width,hh=b.height;
    piece(b,0,b.y,.10,ww,hh,.14,trim);
    piece(b,0,b.y,.192,ww-.22,hh-.22,.08,glazing);
    for(const o of[-ww*.29,0,ww*.29])piece(b,o,b.y,.24,.055,hh-.22,.045,trim);
    piece(b,0,b.y-hh/2-.035,.195,ww+.12,.105,.23,stone);
   }
   winRoot.userData.windows=plan;winRoot.userData.merged=batchStaticDetails(T,winRoot);
   for(let x of[-2.2,2.2]){add(new T.BoxGeometry(.47,3.75,.28),stone,x,1.87,l/2+.23,g);add(new T.BoxGeometry(.20,.44,.17),warm,x,2.60,l/2+.40,g)}
  }
  if(['bakery','cafe','pub'].includes(d.id)){let aw=add(new T.BoxGeometry(7,.18,1.55),M(d.id==='bakery'?0x9b392f:d.id==='cafe'?0x355a48:0x493b36),0,3.65,l/2+.78,g);aw.rotation.x=-.08}
  if(!d.factory){for(let x of[-w*.22,w*.22])add(new T.BoxGeometry(1.7,.7,1.5),M(0x70767a,.35,.45),x,h+.82,-l*.12,g)}
  let sg=sign(d.name,Math.min(13,Math.max(7,w*.72)));sg.position.set(0,h-.8,l/2+.14);g.add(sg);g.position.set(d.x,0,d.z);g.rotation.y=yaw;S.add(g);
  // perimeter collision with a real gap at the front door
  const obstacle=(x,z)=>({...local(x,z),r:1.05});
  for(let zz=-l/2;zz<=l/2;zz+=2)W.obstacles.push(obstacle(-w/2,zz),obstacle(w/2,zz));for(let xx=-w/2;xx<=w/2;xx+=2)W.obstacles.push(obstacle(xx,-l/2));for(let xx=-w/2;xx<=w/2;xx+=2)if(Math.abs(xx)>2.65)W.obstacles.push(obstacle(xx,l/2));
  // Square bank footprint stays unchanged. Its street-facing front path meets
  // the existing Weststrasse sidewalk, not the carriageway.
  const length=d.id==='bank'?7:4.8,p=local(0,l/2+length/2);
  let apron=add(new T.BoxGeometry(Math.min(w*.72,14),.08,length),M(d.garage?0x777b7d:0xa9a39a,.9),p.x,.07,p.z,S);apron.rotation.y=yaw;apron.receiveShadow=true;return g
 }
 const defs=[
 {id:"bakery",name:"BÄCKEREI",x:-92,z:-92,w:13,l:11,h:7,color:0xd5b48c},
 {id:"cafe",name:"CAFÉ",x:91,z:-91,w:14,l:11,h:7,color:0xd7c4a2},
 {id:"pub",name:"KNEIPE",x:-91,z:91,w:14,l:12,h:7,color:0xa77962},
 {id:"mill",name:"MÜHLE",x:91,z:91,w:24,l:19,h:11,color:0xb7b0a4,factory:true},
 {id:"sugar",name:"ZUCKERBETRIEB",x:-92,z:218,w:28,l:22,h:11,color:0xd5d2c9,factory:true},
 {id:"bottler",name:"WASSER & GETRÄNKE",x:92,z:218,w:34,l:25,h:12,color:0xaabfc8,factory:true},
 {id:"post",name:"POST & LOGISTIK",x:-92,z:-218,w:31,l:23,h:10,color:0xd8b24d,garage:3},
 {id:"police",name:"POLIZEI",x:92,z:-218,w:22,l:18,h:9,color:0x9eb3c8,garage:2},
 {id:"fire",name:"FEUERWEHR",x:210,z:92,w:25,l:34,h:10,color:0xb65b4e,garage:3},
 {id:"rescue",name:"RETTUNGSWACHE",x:210,z:-92,w:22,l:27,h:9,color:0xe2ded6,garage:2},
 {id:"hospital",name:"KRANKENHAUS",x:-210,z:-92,w:34,l:30,h:13,color:0xe7e7e2,garage:2},
 // Civic landmarks: their real exterior entrances align with the interior portals.
 {id:"bank",name:"LUX CITY BANK",x:-108,z:-22,w:14,l:14,h:8,yaw:-Math.PI/2,color:0xc9c9c4},
 {id:"jobs",name:"ARBEITSAMT",x:-88,z:35,w:14,l:14,h:7,color:0xc6c8c8},
 {id:"housing",name:"WOHNUNGSAMT",x:-143,z:63,w:14,l:14,h:7,color:0xc7c8b7}
 ];defs.forEach(building);
 const emergency=[];
 function ui(){let m=document.querySelector("#modal"),b=document.querySelector("#modalBody");if(!m||!b)return;m.hidden=false;m.style.display="block";b.innerHTML="<h2>🏭 Firmen & Ausbau</h2><p>Firmen können mit ihrem Erfolg vergrößert werden. Ausbau wird vom Firmenkonto bezahlt und erhöht sichtbar die Gebäudestufe.</p>"+defs.filter(d=>["bakery","cafe","pub","mill","sugar","bottler","post"].includes(d.id)&&window.LuxEconomy?.isMine?.(d.id)).map(d=>{let lv=state.levels[d.id]||1,cost=lv*75000;return '<div class="row"><b>'+d.name+'</b> · Stufe '+lv+'<br>Nächster Ausbau: '+cost.toLocaleString("de-DE")+' € <button data-up="'+d.id+'">AUSBAUEN</button></div>'}).join("");b.querySelectorAll("[data-up]").forEach(x=>x.onclick=()=>{let id=x.dataset.up,lv=state.levels[id]||1,cost=lv*75000,R=window.LuxBusinessRisk;if(!R||R.state.status!=='active')return alert('Du brauchst eine aktive Firma.');if(R.state.businessCash<cost)return alert('Firmenkonto reicht nicht.');R.expense(cost);state.levels[id]=lv+1;save();alert('Ausbau bezahlt: '+cost.toLocaleString('de-DE')+' € vom Firmenkonto. Die neue Gebäudestufe erscheint beim nächsten Start.');location.reload()})}
 window.LuxCityServices=window.LuxCityServices442=window.LuxCityServices443=window.LuxCityServices450=window.LuxCityServices520={state,buildings:defs,doorMeshes,emergency,dispatch:(x,z,type='ambulance')=>{let job=type==='fire'?'Feuerwehr':type==='police'?'Polizist':'Rettungsdienst';return window.LuxEmergency416?.dispatch?.(job)||false},returnToBase:(type)=>{let job=type==='fire'?'Feuerwehr':type==='police'?'Polizist':'Rettungsdienst',f=window.LuxEmergency416?.fleet?.[job];if(!f)return false;f.state='return';return true},open:ui};
}
