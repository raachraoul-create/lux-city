import {planMixedUse,VERIFIED_IDS} from './mixed-use-lot-plan-v11597.js';
import {worldPoint} from './neighborhood-infill-plan-v11596.js';
import {metreUV,residentialMaterialBank} from './residential-materials-v11589.js';
import {makeLocalSurfaceIndex} from './neighborhood-detail-plan-v11595.js';
import {contactRingGeometry} from './outdoor-shadow-plan-v11586.js?b=20261227v95';
import {nightFactor} from './street-furniture-plan-v11569.js';
import {batchStaticDetails} from './static-detail-batch-v1156.js';
import {makeDisplayRenderer} from './shop-display-render-v115107.js';
import {allRoofPlans} from './mixed-roof-plan-v115109.js';
import {makeRoofRenderer} from './mixed-roof-render-v115109.js';
import {planStorefront125,storefrontGlassPixels125,glassGeometry125,apartmentEntryFinish125,storefrontDisplays125,storefrontBackingPixels125,storefrontPavingUV125} from './storefront-finish-v115125.js';
let waited=0;
const timer=setInterval(()=>{
 const W=window.LuxWorld,G=window.LuxGraphics930,N=window.LuxNeighborhoodAccess94,PG=window.LuxPremiumGardens93,C=window.LuxCollision500,R=window.LuxRoadNetwork1200,I=window.LuxNeighborhoodInfill96;
 if(!W?.scene||!G||!N||!PG||!C||!R||!I||!window.LuxOutdoorShadows86){if(++waited>200){clearInterval(timer);window.LuxMixedUse97={homes:[],reason:'Prerequisites unavailable'}}return}
 clearInterval(timer);if(window.LuxMixedUse97)return;
 try{mount(W,G,N,PG,C,R,I)}catch(e){window.LuxMixedUse97={homes:[],reason:String(e)};console.warn('Lux mixed-use exterior skipped',e)}
},250);
function mount(W,G,N,PG,C,R,I){
 const T=W.THREE,mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
 const plan=planMixedUse({lanes:N.lanes||[],roads:R.roadPaths,gardens:PG.plan,infill:I.homes||[],blocked:(x,z,r)=>C.blockedStatic(x,z,r)});
 const bank=G.residentialBank||residentialMaterialBank(T,mobile,Math.min(mobile?2:8,W.renderer.capabilities.getMaxAnisotropy?.()||1));
 const root=new T.Group();root.name='LuxMixedUse97';
 const mat=(color,roughness=.82,metalness=0,more={})=>new T.MeshStandardMaterial({color,roughness,metalness,...more});
 const stone=mat(0xc5c0b6),dark=mat(0x465059,.65,.1),trim=mat(0xe4ded3),frame=mat(0x333e43,.43,.33),rail=mat(0x515e61,.53,.27),interior=mat(0x6a6b63),wood=mat(0x8c7661),display=mat(0x959b97),darkInterior=mat(0x9b9586,.91,0,{emissive:0xf0dfbb,emissiveIntensity:.025}),paver=mat(0xb9b5af,.94,0,{map:W.roadWalkTexture});
 const backTex=new T.DataTexture(storefrontBackingPixels125(64),64,64,T.RGBAFormat);backTex.colorSpace=T.SRGBColorSpace;backTex.magFilter=T.LinearFilter;backTex.minFilter=T.LinearMipmapLinearFilter;backTex.generateMipmaps=true;backTex.needsUpdate=true;darkInterior.map=backTex;darkInterior.color.setHex(0xb1a995);
 const shopGlassTex=new T.DataTexture(storefrontGlassPixels125(64),64,64,T.RGBAFormat);shopGlassTex.colorSpace=T.SRGBColorSpace;shopGlassTex.magFilter=T.LinearFilter;shopGlassTex.minFilter=T.LinearMipmapLinearFilter;shopGlassTex.generateMipmaps=true;shopGlassTex.needsUpdate=true;
 const shopGlass=new T.MeshBasicMaterial({color:0xffffff,map:shopGlassTex,transparent:true,opacity:.58,depthWrite:false,side:T.FrontSide});
 const frosted=mat(0xbac7c7,.31,.05,{map:bank.reflection,emissive:0xf0dfbd,emissiveIntensity:.025});
 const upper=mat(0x8caab9,.22,.1,{map:bank.reflection,emissive:0xffe6bc,emissiveIntensity:.02});
 const lit=mat(0xa6b8bf,.25,.08,{map:bank.reflection,emissive:0xffc984,emissiveIntensity:.035});
 const ceiling=mat(0xe7d9bb,.7,0,{emissive:0xffd9a1,emissiveIntensity:.06});
 const cfg=[
 {wall:'limestone',color:0xffffff,base:'limestone',trim:stone,roof:'membrane',arch:false,modern:false,pilasters:true},
 {wall:'brick',color:0xffffff,base:'limestone',trim:trim,roof:'membrane',arch:true,modern:false,pilasters:true},
 {wall:'panel',color:0xbac8cc,base:'panel',trim:dark,roof:'membrane',arch:false,modern:true,pilasters:false},
 {wall:'brick',color:0xffffff,base:'plaster',trim:stone,roof:'slate',arch:false,modern:false,pilasters:false},
 {wall:'limestone',color:0xffffff,base:'plaster',trim:trim,roof:'membrane',arch:true,modern:false,pilasters:false},
 {wall:'panel',color:0xb4c0c6,base:'panel',trim:dark,roof:'membrane',arch:false,modern:true,pilasters:false},
 {wall:'plaster',color:0xe6d6bd,base:'limestone',trim:stone,roof:'membrane',arch:false,modern:false,pilasters:true}
 ];
 const chunks=new Map(),surfaceData={v:[],idx:[]},counts={stores:0,doors:0,windows:0,balconies:0,glazedStorefronts:0,glazingPanes:0,entryDetails:0,frenchDoors:0},displayPlan=storefrontDisplays125(plan.homes),displayById=new Map(displayPlan.map(q=>[q.id,q])),displayRenderer=makeDisplayRenderer(T);const roofPlan=allRoofPlans(plan.homes),roofById=new Map(roofPlan.map(p=>[p.id,p])),roofRenderer=makeRoofRenderer(T);let displayBatches=0,displayTriangles=0,displayMerged=0,roofBatches=0,roofTriangles=0,roofMerged=0;
 function chunk(h){const key=h.lane+':'+Math.floor((h.z+120)/64);if(!chunks.has(key)){const q=new T.Group();q.name='MixedUseChunk97-'+key;root.add(q);chunks.set(key,q)}return chunks.get(key)}
 function box(g,w,h,d,m,x,y,z,yaw=0,kind=null){const geo=new T.BoxGeometry(w,h,d);if(kind)metreUV(T,geo,kind);if(m===paver)storefrontPavingUV125(T,geo,x,y,z);const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=yaw;o.castShadow=false;o.receiveShadow=true;g.add(o);return o}
 function segment(g,A,B,thick,depth,m){const a=new T.Vector3(...A),b=new T.Vector3(...B),d=b.clone().sub(a);const m1=new T.Mesh(new T.BoxGeometry(d.length(),thick,depth),m);m1.position.copy(a.add(b).multiplyScalar(.5));m1.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),d.normalize());m1.receiveShadow=true;g.add(m1)}
 function plate(g,w,h,d,m,x,y,z,yaw=0,offset=.0){return box(g,w,h,d,m,x+Math.sin(yaw)*offset,y,z+Math.cos(yaw)*offset,yaw)}
 function win(g,x,y,z,yaw,w,h,light,onTrim=trim,shutters=false,doorLike=false){
  plate(g,w+.18,h+.18,.088,onTrim,x,y,z,yaw,.044);plate(g,w+.025,h+.025,.064,frame,x,y,z,yaw,.104);plate(g,w-.10,h-.11,.042,light?lit:upper,x,y,z,yaw,.160);
  plate(g,w+.29,.095,.23,onTrim,x,y-h/2-.095,z,yaw,.110);if(w>1.0)plate(g,.038,h-.08,.041,frame,x,y,z,yaw,.190);
  if(doorLike){plate(g,w-.10,.043,.039,frame,x,y+h*.25,z,yaw,.191);const u=.10,xx=x+u*Math.cos(yaw),zz=z-u*Math.sin(yaw);plate(g,.032,.17,.041,rail,xx,y-h*.09,zz,yaw,.208);counts.frenchDoors++;}
  if(shutters){for(const sx of[-1,1]){const u=sx*(w/2+.18),xx=x+u*Math.cos(yaw),zz=z-u*Math.sin(yaw);plate(g,.27,h+.08,.06,rail,xx,y,zz,yaw,.082)}}counts.windows++;
 }
 function balcony(g,x,y,f,w){
  box(g,w,.16,.82,stone,x,y,f+.39);for(let u=-w/2+.10;u<=w/2-.06;u+=.46){box(g,.042,.82,.043,rail,x+u,y+.48,f+.76)}
  box(g,w,.06,.053,rail,x,y+.92,f+.76);for(const s of[-1,1]){box(g,.045,.82,.045,rail,x+s*(w/2-.03),y+.48,f+.30);box(g,.045,.06,.77,rail,x+s*(w/2-.03),y+.92,f+.39)}counts.balconies++;
 }
 function arc(g,x,y,f,w,onTrim){const radius=w/2,ry=.42;let a=null;for(let i=0;i<=10;i++){const t=Math.PI*i/10,b=[x+radius*Math.cos(t),y+ry*Math.sin(t),f+.04];if(a)segment(g,a,b,.12,.19,onTrim);a=b}}
 function build(g,h,index){
  const c=cfg[h.styleIndex],f=h.d/2,gf=3.45,wall=bank.get({kind:c.wall,color:c.color}),base=bank.get({kind:c.base,color:0xd9d3c8}),roof=bank.get({kind:c.roof,color:0x5c6266});
  // Deliberately real recess: main ground wall stops behind the glazing by
  // 0.67m. Solid upper shell/structural columns form a plausible shop entrance.
  const recess=.67;
  box(g,h.w,h.h-gf,h.d,wall,0,(gf+h.h)/2,0,0,c.wall);
  box(g,h.w,gf,h.d-recess,base,0,gf/2,-recess/2,0,c.base);
  box(g,h.w,.19,h.d+.08,c.trim,0,gf+.025,0);
  box(g,h.w+.02,.17,h.d+.03,stone,0,.085,0);
  for(const s of[-1,1])box(g,.48,gf,.68,base,s*(h.w/2-.24),gf/2,f-recess/2,0,c.base);
  box(g,h.w-.07,.42,.68,base,0,gf-.24,f-recess/2,0,c.base);
  box(g,h.w-.32,.10,.65,interior,0,.13,f-.36);
  // Central closed apartment entry; two unlabelled commercial display bays.
  const entryW=1.86,entryX=0,doorFront=f-.32;
  box(g,entryW+.24,3.04,.10,c.trim,entryX,1.58,doorFront-.045);
  box(g,entryW+.03,2.88,.085,frame,entryX,1.50,doorFront+.038);
  for(const p of apartmentEntryFinish125(f)){const material=p.kind==='leaf'?dark:p.kind==='frosted'?frosted:p.kind==='glass-divider'||p.kind==='glass-rail'?frame:p.kind==='intercom'?dark:p.kind==='intercom-grille'?frame:rail;box(g,p.w,p.h,p.d,material,p.x,p.y,p.z);counts.entryDetails++;}
  box(g,entryW-.18,.20,.060,lit,entryX,2.84,doorFront+.103);counts.doors++;
  const shopW=(h.w-entryW-1.42)/2;
  for(const s of[-1,1]){
   const x=s*(entryW/2+.22+shopW/2),top=2.86,windowBottom=.48,windowH=top-windowBottom,front=f-.062;
   // Physical display well visible through translucent glass, not a fictional
   // destination or a billboard pretending an active business.
   box(g,shopW-.10,2.70,.052,darkInterior,x,1.48,f-.62);
   box(g,shopW-.14,.10,.60,interior,x,.26,f-.35);
   box(g,shopW-.14,.12,.53,ceiling,x,2.84,f-.36);
   const span=shopW*.27;
   for(const a of[-1,1]){const stock=displayById.get(`${h.id}-display-${s}-${a}`);if(stock){box(g,stock.span,.30,.38,wood,stock.x,.54,f-.33);displayRenderer.build(g,stock)}else box(g,span*.68,.40,.22,display,x+a*shopW*.24,.87,f-.40)}
   const frontPlan=planStorefront125(h,s);if(!frontPlan)throw Error('Missing valid original storefront span '+h.id);
   for(const p of frontPlan.frames)box(g,p.w,p.h,p.d,frame,p.x,p.y,p.z);
   for(const p of frontPlan.sills)box(g,p.w,p.h,p.d,stone,p.x,p.y,p.z);
   for(const p of frontPlan.metal)box(g,p.w,p.h,p.d,rail,p.x,p.y,p.z);
   // Four real pane openings, one transparent mesh per existing bay, no
   // duplicate glass behind the leaf. The interior display well remains visible.
   const pane=new T.Mesh(glassGeometry125(T,frontPlan),shopGlass);pane.name='StorefrontGlazing125:'+h.id+':'+s;pane.userData.storefront125={home:h.id,side:s,panes:frontPlan.panes,doorX:frontPlan.doorX,glassZ:frontPlan.glassZ};pane.renderOrder=2;pane.castShadow=false;pane.receiveShadow=false;g.add(pane);
   box(g,shopW*.66,.035,.043,frame,x,2.76,f-.37);
   for(const u of[-.23,.23])box(g,.14,.075,.105,ceiling,x+u*shopW,2.70,f-.37);
   counts.glazedStorefronts++;counts.glazingPanes+=frontPlan.panes.length;
   box(g,shopW+.08,.12,.34,c.trim,x,top+.28,front+.19);if(c.arch)arc(g,x,top+.07,f,shopW*.93,c.trim);
   counts.stores++;counts.doors++;
  }
  // Actual distinct upper floor patterns, no blank side elevations.
  const step=(h.h-gf)/(h.floors-1),cols=h.w>12?4:3;
  for(let floor=0;floor<h.floors-1;floor++){
   const y=gf+step*(floor+.51),isLower=floor===0;
   for(let j=0;j<cols;j++){const x=(j-(cols-1)/2)*(h.w/(cols+.25)),b=c.modern?1.86:1.28,hh=Math.min(step-.56,c.modern?2.12:1.61),light=(index+floor*3+j)%4===0,hasBalcony=isLower&&(j===(h.w>12?1:index%3===0?0:1)||h.w>12&&j===cols-2);win(g,x,y+(hasBalcony?.18:0),f,0,b,hh+(hasBalcony?.36:0),light,c.trim,!c.modern&&h.styleIndex===4&&!hasBalcony,hasBalcony);if(hasBalcony){balcony(g,x,y-hh/2-.16,f,b+.52)}}
   for(const s of[-1,1])for(const z of[-h.d*.27,h.d*.25])win(g,s*h.w/2,y,z,s*Math.PI/2,1.22,Math.min(step-.55,1.49),(index+floor+(s>0?1:0))%4===0,c.trim);
   for(let j=0;j<cols;j++){const x=(j-(cols-1)/2)*(h.w/(cols+.3));win(g,x,y,-f,Math.PI,1.24,Math.min(step-.55,1.50),(floor+j+index+2)%5===0,c.trim)}
   if(c.pilasters)box(g,h.w+.09,.12,h.d+.08,c.trim,0,gf+step*floor+.03,0);
  }
  if(h.styleIndex===6){const accent=bank.get({kind:'timber',color:0x9b7a59});box(g,.64,h.h-gf-.13,.055,accent,-h.w*.41,(gf+h.h)/2,f+.046,0,'timber')}
  if(c.pilasters)for(const s of[-1,1])box(g,.27,h.h-gf-.13,.12,c.trim,s*(h.w/2-.20),(gf+h.h)/2,f+.05);
  // Closed roof with realistic parapet and a compact service enclosure.
  box(g,h.w+.19,.19,h.d+.19,roof,0,h.h+.095,0,0,c.roof);
  for(const s of[-1,1]){box(g,h.w+.20,.36,.19,c.trim,0,h.h+.33,s*(f-.02));box(g,.19,.36,h.d+.20,c.trim,s*(h.w/2-.02),h.h+.33,0)}
  const roofX=h.w*(index%2?.24:-.24),roofZ=-h.d*.18,roofW=index%3===0?2.45:2.1;box(g,roofW,.94,1.45,base,roofX,h.h+.62,roofZ,0,c.base);box(g,roofW+.14,.12,1.59,dark,roofX,h.h+1.12,roofZ);
  const roofDetails=roofById.get(h.id);if(roofDetails)roofRenderer.build(g,roofDetails);
  for(const s of[-1,1])box(g,.068,h.h-.24,.068,rail,s*(h.w/2-.15),h.h/2,f+.035);
  // Full-width safe pedestrian forecourt, contained in the verified envelope.
  box(g,h.w-.38,.075,1.04,paver,0,.0375,f+.52);
  box(g,entryW+.24,.105,.63,stone,0,.0525,f+.16);
 }
 function pathSurface(ch,h){
  const [a,b]=h.path.points,half=h.path.half,y=.043,verts=[[a[0],y,a[1]-half],[b[0],y,b[1]-half],[b[0],y,b[1]+half],[a[0],y,a[1]+half]],j=surfaceData.v.length/3;
  for(const v of verts)surfaceData.v.push(...v);const sign=b[0]-a[0];surfaceData.idx.push(...(sign>0?[j,j+2,j+1,j,j+3,j+2]:[j,j+1,j+2,j,j+2,j+3]));
  const geo=new T.BufferGeometry(),pos=verts.flat(),uv=verts.flatMap(p=>[p[0]/2,p[2]/2]);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(surfaceData.idx.slice(-6).map(i=>i-j));geo.computeVertexNormals();const m=new T.Mesh(geo,paver);m.receiveShadow=true;ch.add(m);
  // Shadow/debris sampling includes the front paved court, but doesn't change navigation classification.
  const f=h.d/2,w=h.w/2-.19,a2=worldPoint(h,-w,f),b2=worldPoint(h,w,f),c2=worldPoint(h,w,f+1.04),d2=worldPoint(h,-w,f+1.04),j2=surfaceData.v.length/3;
  for(const [x,z] of[a2,b2,c2,d2])surfaceData.v.push(x,.075,z);surfaceData.idx.push(j2,j2+2,j2+1,j2,j2+3,j2+2);
 }
 for(let i=0;i<plan.homes.length;i++){
  const h=plan.homes[i],g=new T.Group(),ch=chunk(h);g.position.set(h.x,0,h.z);g.rotation.y=h.rot;g.updateMatrix();build(g,h,i);for(const m of[...g.children]){m.updateMatrix();const world=new T.Matrix4().multiplyMatrices(g.matrix,m.matrix);world.decompose(m.position,m.quaternion,m.scale);ch.add(m)}pathSurface(ch,h);
 }
 let batches=0,triangles=0,merged=0;
 for(const g of chunks.values()){const stock=displayRenderer.batch(g);displayBatches+=stock.batches;displayTriangles+=stock.triangles;displayMerged+=stock.saved;const roof=roofRenderer.batch(g);roofBatches+=roof.batches;roofTriangles+=roof.triangles;roofMerged+=roof.saved;merged+=batchStaticDetails(T,g);for(const n of g.children){if(!n.isMesh)continue;batches++;triangles+=(n.geometry.index?.count||n.geometry.attributes.position.count)/3}}
 const records=plan.homes.map(h=>({x:h.x,z:h.z,hx:h.w/2+.07,hz:h.d/2+.07,rot:h.rot,spread:.75,alpha:.27,y:.056,kind:'mixed-use-home'})),sh=contactRingGeometry(records,mobile),oldShadowMat=window.LuxOutdoorShadows86.staticRoot?.children[0]?.material;
 if(oldShadowMat&&sh.indices.length){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(sh.positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(sh.colors,4));geo.setIndex(sh.indices);geo.computeBoundingSphere();const m=new T.Mesh(geo,oldShadowMat);m.name='MixedUseContact97';m.renderOrder=2;root.add(m);batches++;triangles+=sh.indices.length/3}
 const previousHeight=W.localAccessSurfaceHeight,surfaces=makeLocalSurfaceIndex([surfaceData]);const existing=W.localInfillBoxes||[],boxes=plan.homes.map(h=>h.box);
 function update(){const s=window.LuxLife?.state||{},f=nightFactor((+s.hour||0)+(+s.minute||0)/60);lit.emissiveIntensity=.035+.69*f;ceiling.emissiveIntensity=.06+.13*f;shopGlass.opacity=.58-.31*f;frosted.emissiveIntensity=.025+.21*f;darkInterior.emissiveIntensity=.025+.08*f;displayRenderer.update(f)}
 // Commit the new geometry/colliders only after all calculations succeed.
 W.scene.add(root);W.localInfillBoxes=[...existing,...boxes];C.invalidate();W.localAccessSurfaceHeight=(x,z)=>{const a=previousHeight?.(x,z),b=surfaces.height(x,z);return Number.isFinite(a)?Number.isFinite(b)?Math.max(a,b):a:b};
 let elapsed=0;update();W.registerTick(dt=>{elapsed+=dt;if(elapsed>.5){elapsed=0;update()}});
 window.LuxMixedUse97={version:'11.5.97',finishVersion:'11.5.125',root,homes:plan.homes,rejected:plan.rejected,boxes,displayPlan,displayLight:displayRenderer.light,roofPlan,update,report:()=>({homes:plan.homes.length,paths:plan.homes.length,styles:[...new Set(plan.homes.map(h=>h.style))],batches,triangles,merged,rejected:plan.rejected.length,displayStands:displayPlan.length,displayItems:displayPlan.reduce((n,q)=>n+q.items.length,0),displayBatches,displayTriangles,displayMerged,roofHomes:roofPlan.length,roofItems:roofPlan.reduce((n,p)=>n+p.items.length,0),solarRoofs:roofPlan.filter(p=>p.solar).length,plantedRoofs:roofPlan.filter(p=>!p.solar).length,roofBatches,roofTriangles,roofMerged,...counts})};
}
