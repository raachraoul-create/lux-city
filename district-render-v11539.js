import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {installCurtainWall,towerComposition,curtainLightingAtHour} from './district-skyline-v11564.js?b=20261229v142';
import {makeBalcony,balconyRows,balconyWindows,makeDormers} from './district-elevations-v11576.js';
import {facadeBox,architectureTrim,windowReveal,hipRoofGeometry,slatePixels} from './district-architecture-v11563.js';
import {windowGuardBoxes,MAX_GUARD_BLOCKS} from './district-window-guards-v11555.js';
import {installLimestoneFinish} from './district-limestone-v11570.js';
import {makeGlazingAtlas,GLAZING_SIZE,paneSeed} from './district-glazing-v11579.js';
import {generateDistrictLayout,streetFacingFacade} from './district-layout-v11539.js?b=20261223v64';
import {shopDoorOffset,storefrontPaving} from './district-paving-v11543.js?b=2026121903';
import {planDistrictGardens,planDistrictPlazas} from './district-gardens-v11566.js?b=20261224v66';
import {planDistrictBlocks,planDistrictWalkLinks,groundRecess,podiumTerrace} from './district-blocks-v11568.js';
import {districtPlinthFinish127,districtGroundPlan127} from './district-ground-finish-v115127.js';
let tries=0,readyDeadline=0;
// All static obstacle producers have finished before reserving new city lots.
// This is an asynchronous barrier; the game itself, controls, login and traffic
// do not wait. If a separate module fails to initialize, render safe legacy lots
// after a bounded timeout rather than hang or claim unavailable new density.
export const DISTRICT_STATIC_PRODUCERS=['LuxSupermarket801','LuxPremium940','LuxCityActivity570','LuxInteriors530','LuxEmergencyVehicles980','LuxHomes520','LuxVehicleBusiness800'];
const t=setInterval(()=>{
 const W=window.LuxWorld,R=window.LuxRoadNetwork1200,C=window.LuxCollision500;
 const S=window.LuxCityServices,doors=window.LuxSystems330?.doors;
 if(W?.scene&&R?.roadPaths&&C&&S?.buildings&&doors&&window.LuxGraphics950){
  if(!readyDeadline)readyDeadline=performance.now()+20000;
  const stableStatic=DISTRICT_STATIC_PRODUCERS.every(k=>!!window[k]);
  if(stableStatic||performance.now()>=readyDeadline){clearInterval(t);build(W,R,C,S,doors,stableStatic);}
 }else if(++tries>240)clearInterval(t)
},340);
function build(W,R,C,S,doors,stableStatic){
 if(window.LuxDistrict11539)return;
 const lots=generateDistrictLayout({roads:R.roadPaths,houses:W.houseSites,buildings:S.buildings,obstacles:W.obstacles,doors:Object.values(doors),expand:stableStatic});
 if(!lots.length)return;
 const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
 const node=new T.Group();node.name='LuxDistrict11539';W.scene.add(node);
 // Keep architectural trim in the existing static batches, inside the lot collision margin.
 // Limestone, oxidized copper, pale sandstone, brick, ivory plaster.
 const colors=['#d8cbb7','#c2c7bf','#c9b797','#ad7c65','#dedbd2'];
 const accent=['#a59880','#778a84','#a18e73','#805e54','#a09e97'];
 const rooftop=['#454d53','#376468','#826348','#673c3e','#576368'];
 const glass=['#566c72','#637d88','#678695','#5f737b','#536979'];
 const anisotropy=Math.min(mobile?2:6,W.renderer?.capabilities?.getMaxAnisotropy?.()||1);
 const material=new T.MeshStandardMaterial({color:0xffffff,roughness:.8,metalness:.03});
 const masonryTile=installLimestoneFinish(T,material,anisotropy);
 const paneFinish=new T.DataTexture(makeGlazingAtlas(),GLAZING_SIZE,GLAZING_SIZE,T.RGBAFormat);
 paneFinish.colorSpace=T.SRGBColorSpace;
 paneFinish.magFilter=T.LinearFilter;paneFinish.minFilter=T.LinearMipmapLinearFilter;paneFinish.generateMipmaps=true;
 paneFinish.anisotropy=anisotropy;paneFinish.needsUpdate=true;
 const reflect=new T.MeshStandardMaterial({color:0xffffff,map:paneFinish,roughness:.35,metalness:.16,emissive:0x76513a,emissiveIntensity:.07,side:T.DoubleSide});
 // Tinted shop panes read as warm interiors after dusk; blue residences keep a softer glow.
 // Reuse the pane texture already sampled by Three so its darker perimeter stays a frame.
 // Distinct storefront glass, curtains, blinds and partially shaded windows.
 // One atlas, one lighting shader and unchanged existing chunk draw calls.
 reflect.customProgramCacheKey=()=> 'lux-district-glazing-v79';
 reflect.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
attribute vec2 luxPaneData;
varying vec2 vLuxPaneData;`).replace('#include <begin_vertex>',`#include <begin_vertex>
vLuxPaneData=luxPaneData;`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vLuxPaneData;`).replace('#include <map_fragment>',`#ifdef USE_MAP
  float paneVariant=floor(vLuxPaneData.x+0.5);
  vec2 paneOffset=vec2(mod(paneVariant,2.0),floor(paneVariant/2.0))*0.5;
  vec4 sampledDiffuseColor=texture2D(map,paneOffset+vMapUv*0.484+vec2(0.008));
  diffuseColor *= sampledDiffuseColor;
  #endif`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  #ifdef USE_MAP
  float paneCenter=smoothstep(.22,.62,sampledDiffuseColor.g);
  float lit=mix(.035,1.35,smoothstep(.4,.6,vLuxPaneData.y));
  totalEmissiveRadiance*=mix(.12,lit,paneCenter)*(paneVariant<.5?1.18:.82);
  #endif`);
 };
 const towerMaterial=new T.MeshStandardMaterial({color:0xffffff,roughness:.30,metalness:.16});const curtainTile=installCurtainWall(T,towerMaterial,anisotropy);
 const paving=new T.MeshStandardMaterial({color:0xffffff,roughness:1});
 // Reuse the already loaded sidewalk texture for true world-scale forecourt
 // pavers. No new texture upload, draw calls or geometry; UVs follow metres.
 if(W.roadWalkTexture){
  paving.customProgramCacheKey=()=> 'lux-district-forecourt-v65';
  paving.onBeforeCompile=shader=>{
   shader.uniforms.luxForecourtMap={value:W.roadWalkTexture};
   shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
varying vec2 vLuxCourtUV;
varying float vLuxCourtTop;`).replace('#include <begin_vertex>',`#include <begin_vertex>
vec3 courtPoint=(instanceMatrix*vec4(position,1.0)).xyz;
vLuxCourtUV=courtPoint.xz/2.45;vLuxCourtTop=normal.y>.5?1.0:0.0;`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D luxForecourtMap;
varying vec2 vLuxCourtUV;
varying float vLuxCourtTop;`).replace('#include <color_fragment>',`#include <color_fragment>
if(vLuxCourtTop>.5){float pavingDetail=texture2D(luxForecourtMap,vLuxCourtUV).g;diffuseColor.rgb*=.66+.63*pavingDetail;}`);
  };
 }
 const unit=new T.BoxGeometry(1,1,1),pane=new T.PlaneGeometry(1,1),plantGeometry=new T.IcosahedronGeometry(.5,0);
 const foliage=new T.MeshStandardMaterial({color:0xffffff,roughness:.92});
 const roofGeometry=hipRoofGeometry(T),roofTile=new T.DataTexture(slatePixels(),64,64,T.RGBAFormat);
 roofTile.wrapS=roofTile.wrapT=T.RepeatWrapping;roofTile.minFilter=T.LinearMipmapLinearFilter;roofTile.magFilter=T.LinearFilter;roofTile.generateMipmaps=true;roofTile.colorSpace=T.SRGBColorSpace;roofTile.anisotropy=anisotropy;roofTile.needsUpdate=true;
 const roofMaterial=new T.MeshStandardMaterial({color:0xffffff,map:roofTile,roughness:.88});
 const chunks=new Map(),tmp=new T.Object3D(),col=new T.Color();
 const storefrontColors=['#286457','#995736','#2e546b','#773a42','#574668'];
 const shopGlass=['#786b53','#8d7556','#665f4e','#8b7861','#706553'];
 const stone=['#c9b68f','#adb3a6','#beb095','#c0a08a','#c5bdb0'];
 function shopfront(g,b,front,plinth,i,recess){
  const {alongX,side}=front,width=(alongX?b.w:b.d),half=(alongX?b.d:b.w)/2;
  const box=(list,offset,y,w,h,near,thickness,color)=>{
   const step=side*(half+near);
   list.push(alongX?[b.x+offset,y,b.z+step,w,h,thickness,color]:[b.x+step,y,b.z+offset,thickness,h,w,color]);
  };
  const top=Math.min(plinth-.11,3.55), bays=b.zone==='tower'?4:3, gap=width*.84/bays;
  const rail='#25323a', metal='#c6ad83', fascia=storefrontColors[i];
  // A continuous stone lintel reads as the floor line above separate shop bays.
  box(g.body,0,plinth-.065,width*.984,.13,.048,.056,stone[i]);
  box(g.body,0,top-.24,width*.86,.46,.025,.048,fascia);
  box(g.body,0,top-.082,width*.836,.022,.053,.033,metal);
  // Street-facing canopy: slim aluminum edge, glazed fascia and structural brackets.
  box(g.body,0,top-.49,width*.91,.10,.24,.38,fascia);
  box(g.body,0,top-.53,width*.91,.075,.44,.06,rail);
  if(!mobile)for(const k of [-.38,.38])box(g.body,k*width,top-.60,.10,.22,.20,.31,rail);
  for(let j=0;j<bays;j++){const pos=(j-(bays-1)/2)*gap;box(g.body,pos,top-.25,gap*.76,.24,.051,.041, i%2===0?'#344b45':fascia);box(g.body,pos,top-.25,gap*.66,.034,.064,.023,metal);}
  // Keep the doorway flush and frame each bay with weathered stone at ground level.
  // Bake the sill and its cap into the existing structural instance batches.
  const plinthStone=['#746f64','#7d827b','#8b795f','#765c52','#7b776c'][i];
  box(g.body,0,top-.50,width*.86,.048,.042,.044,metal);
  for(const s of [-1,1]){
   box(g.body,s*width*.460,top*.48,width*.048,top*.94,.034,.054,stone[i]);
  }
  const mid=(top-.50+.30)/2,height=top-.81;
  for(let j=1;j<bays;j++){const pos=(j-bays/2)*gap;box(g.body,pos,(top-.50)/2,.23,top-.50,-recess/2,recess,stone[i]);}
  box(g.body,0,.027,width-.05,.054,-recess/2,recess,'#96938a');
  for(let j=0;j<bays;j++){
   const door=j===(i%bays), offset=door?shopDoorOffset(b,alongX):(j-(bays-1)/2)*gap;
   box(g.body,offset,mid,gap*.95,height,.024-recess,.044,rail);
   box(g.faces,offset,mid+(door?.04:.08),gap*(door?.64:.84),height*(door?.92:.82),.051-recess,.037,door?'#667e80':shopGlass[(i+j)%shopGlass.length]);
   if(door){
    box(g.body,offset,.027,gap*.82,.045,.045-recess,.072,'#7c7b74');
    box(g.body,offset,mid,.052,height*.92,.057-recess,.032,metal);
    box(g.body,offset+gap*.075,mid-.08,.09,.19,.062-recess,.025,metal);
   }else{
    box(g.body,offset,.19,gap*.91,.34,.034-recess,.064,plinthStone);
    box(g.body,offset,.37,gap*.935,.045,.051-recess,.098,stone[i]);
    box(g.body,offset,mid-height*.18,gap*.82,.040,.060-recess,.028,metal);
    box(g.body,offset,mid+.08,.042,height*.80,.058-recess,.022,rail);
   }
  }
 }
 function group(b){const k=Math.floor((b.x+87)/175)+':'+Math.floor((b.z+87)/175);if(!chunks.has(k))chunks.set(k,{body:[],faces:[],base:[],roofs:[],towers:[],plants:[]});return chunks.get(k)}
 function instanced(records,mat,name,cast=false){
  if(!records.length)return;
  const glazing=mat===reflect;
  const masonry=mat===material;
  const geometry=masonry?unit.clone():glazing?pane.clone():mat===roofMaterial?roofGeometry:mat===foliage?plantGeometry:unit;
  if(glazing)geometry.setAttribute('luxPaneData',new T.InstancedBufferAttribute(Float32Array.from(records.flatMap(([x,y,z,w,h,d,c])=>{const p=paneSeed(x,y,z,c);return [p.variant,p.occupied]})),2));
  if(masonry)geometry.setAttribute('luxMasonryMode',
    new T.InstancedBufferAttribute(Uint8Array.from(records,r=>r[7]??0),1));
  const m=new T.InstancedMesh(geometry,mat,records.length);m.name=name;m.castShadow=cast;m.receiveShadow=true;m.matrixAutoUpdate=false;
  records.forEach(([x,y,z,w,h,d,c],i)=>{
   const cross=glazing&&w<.06;
   tmp.position.set(x,y,z);tmp.rotation.y=cross?Math.PI/2:0;tmp.scale.set(cross?d:w,h,glazing?1:d);
   tmp.updateMatrix();m.setMatrixAt(i,tmp.matrix);m.setColorAt(i,col.set(c));
  });
  m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.computeBoundingSphere();node.add(m);
 }
 let balconyCount=0,dormerCount=0;
 function shell(g,x,z,w,d,y,h,b,s,style,street=null,sill=null,finish=1,guarded=false,variant=0,balconies=false){
  g.body.push([x,y+h/2,z,w,h,d,b,finish]);
  g.body.push([x,y+h+.13,z,w+.14,.26,d+.14,s]);
  const floors=Math.max(style==='edge'?1:2,Math.round(h/(style==='tower'?3.09:style==='edge'?2.65:2.86)));
  const maxCols=style==='tower'?8:style==='edge'?4:6;
  const floor=h/floors;
  const balconyLevels=balconies?balconyRows({style,y,floors,floor,mobile,variant}):[];
  // One thin rectangular full-floor band instead of four façade boxes per floor.
  for(let k=1;k<floors;k++){if(style==='tower'&&k%(mobile?3:2)!==0)continue;if(mobile&&style!=='tower'&&k%2!==0)continue;g.body.push([x,y+k*floor+.09,z,w+.12,style==='tower'?.10:.17,d+.12,variant===3?(sill||s):s]);}
  for(const side of [-1,1]){
   const insert=(along,width,dep)=>{const count=Math.max(style==='edge'?2:3,Math.min(maxCols,Math.round(width/(style==='tower'?2.45:2.7))));
    if(street?.alongX===along&&street.side===side&&(!mobile||style!=='edge'))g.body.push(...architectureTrim({alongX:along,side,x,z,width,depth:dep,baseY:y,wallHeight:h,floors,style,trim:s,stone:sill||s,variant}));
    const isFront=street?.alongX===along&&street.side===side;
    for(let i=0;i<floors;i++){
     if(style==='tower'&&i===0)continue;
     const balcony=isFront&&balconyLevels.includes(i);
     if(balcony){const detail=makeBalcony({alongX:along,side,x,z,width,depth:dep,baseY:y+i*floor,floor,count,variant,mobile,stone:sill||s,trim:s});if(detail.body.length){g.body.push(...detail.body);g.plants.push(...detail.plant);balconyCount++}}
     const doors=balcony?balconyWindows(count):[];

     for(let j=0;j<count;j++){
      const french=doors.includes(j),yy=y+(i+(french?.50:.66))*floor,wh=floor*(french?.84:style==='tower'?.72:.64);
      const delta=-width/2+(j+.5)*width/count,ww=width/count*(french?.72:style==='tower'?.66:variant%2===0?.52:.60);
      const c=glass[(j+i+count+(side>0?1:0))%glass.length];
      g.faces.push(along?[x+delta,yy,z+side*(dep/2+.011),ww,wh,.037,c]:[x+side*(dep/2+.011),yy,z+delta,.037,wh,ww,c]);
      // True geometric surrounds on street-facing residential floors; the other
      // elevations use the same detailed baked reveal without extra instances.
      if(style!=='tower'&&street?.alongX===along&&street.side===side&&i<(style==='block'&&!mobile?2:1)&&(!mobile||(j===Math.floor(count/2)||j===Math.floor(count/2)-1))){
       g.body.push(...windowReveal({alongX:along,side,x,z,depth:dep,delta,y:yy,width:ww,height:wh,stone:sill||s,variant}));
      }
      // Visible stone sills on the first residential row facing the street.
      if(street?.alongX===along&&street.side===side&&i===(style==='tower'?1:0)){
       const sy=yy-wh/2-.022,ledge=side*(dep/2+.042),sw=ww+.16;
       if(style==='tower')g.body.push(along?[x+delta,sy,z+ledge,sw,.105,.068,sill]:[x+ledge,sy,z+delta,.068,.105,sw,sill]);
       if(guarded&&!french&&(j===Math.floor(count/2)||j===Math.floor(count/2)-1)){
        g.body.push(...windowGuardBoxes({alongX:along,side,x,z,depth:dep,delta,sillY:sy,width:ww}));
       }
      }
     }
    }
   };
   insert(true,w,d);insert(false,d,w);
  }
 }
 const fronts=[],guardLots=[],groundPlans=[];
 for(const b of lots){
  const g=group(b),i=b.style%colors.length,x=b.x,z=b.z,w=b.w,d=b.d,h=b.h;
  const base=colors[i],trim=accent[i],roof=rooftop[i],tower=b.zone==='tower';
  const plinth=tower?4.0:b.zone==='block'?2.55:2.35;
  // Margins remain navigable. A kerb collar never extends onto the existing walkway.
  g.base.push([x,.032,z,w+1,.05,d+1,b.zone==='edge'?'#9b9b84':'#a9a49a']);
  const front=streetFacingFacade(b,R.roadPaths);
  const groundFinish=districtPlinthFinish127(i),recessed=groundRecess(b,front,plinth,groundFinish.color);g.body.push(...recessed.body.map(q=>[...q,groundFinish.masonry]));
  const residenceFront=front||streetFacingFacade({...b,zone:"block"},R.roadPaths)||{alongX:true,side:1};
  if(front){shopfront(g,b,front,plinth,i,recessed.depth);fronts.push({lot:b,front});}
  else if(b.zone!=='tower'){
   const f=residenceFront,dep=f.alongX?d:w;
   const add=(offset,yy,ww,hh,near,thickness,c)=>g.body.push(facadeBox(f.alongX,f.side,x,z,dep,offset,yy,ww,hh,near,thickness,c));
   add(0,1.10,1.72,2.18,.029,.056,stone[i]);
   add(0,1.03,1.39,2.04,.044,.064,['#5e493d','#35494b','#73634e','#54413b','#454c50'][i]);
   add(.43,.98,.064,.18,.062,.025,'#c7ae80');
   add(0,2.13,1.84,.13,.18,.29,stone[i]);
   for(const side of [-1,1])add(side*.89,1.87,.14,.21,.08,.14,'#5d615b');
   add(0,1.68,.78,.43,.060,.036,'#6d858e');
   if(b.zone==='edge'){
    const width=f.alongX?w:d;
    for(const side of [-1,1]){
      const pos=side*width*.29;
      add(pos,1.27,1.58,1.36,.030,.058,stone[i]);
      g.faces.push(facadeBox(f.alongX,f.side,x,z,dep,pos,1.27,1.38,1.15,.064,.037,glass[i]));
      add(pos,.63,1.70,.09,.040,.072,stone[i]);
    }
   }
  }
  if(b.zone==='edge')for(const side of [-1,1]){
   if(front?.alongX&&front.side===side||b.zone==='edge'&&residenceFront.alongX&&residenceFront.side===side)continue;
   const ww=b.zone==='edge'?Math.min(1.40,w*.18):w*.22,wh=b.zone==='edge'?1.12:1.6;
   g.faces.push([x-w*.25,1.28,z+side*(d/2+.015),ww,wh,.04,glass[i]]);
   g.faces.push([x+w*.21,1.28,z+side*(d/2+.015),ww,wh,.04,glass[i]]);
  }
  const ground= districtGroundPlan127(b,front,residenceFront,i);if(ground.windows.length){g.body.push(...ground.body);g.faces.push(...ground.faces);groundPlans.push({lot:b,front,residenceFront,windows:ground.windows,body:ground.body.length,faces:ground.faces.length})}
  if(b.zone==='edge'){
   for(const sides of [-1,1]){
    if(!residenceFront.alongX&&residenceFront.side===sides)continue;
    for(const delta of [-d*.26,d*.23]){
     g.faces.push(facadeBox(false,sides,x,z,w,delta,1.30,1.34,1.20,.029,.037,glass[i]));
     g.body.push(facadeBox(false,sides,x,z,w,delta,.66,1.52,.10,.040,.072,stone[i]));
    }
   }
   const a=residenceFront,span=a.alongX?w:d,dep=a.alongX?d:w;
   for(const delta of [-span*.29,span*.29])for(const offset of [-.88,.88])g.body.push(facadeBox(a.alongX,a.side,x,z,dep,delta+offset,1.27,.28,1.26,.040,.064,['#566754','#667b79','#785b48','#5c5050','#676b70'][i]));
  }
  if(tower){
   const variant=(b.arch??i)%4,c=['#6c9eb2','#c0ccc8','#496776','#cbb39a'][variant],frame=['#d5ded8','#e5e9e2','#79939b','#e2c6a9'][variant];
   const {podiumH,sections}=towerComposition({...b,arch:variant});
   // Taller mixed-use podium, recognizable entrance/shops and first office level.
   shell(g,x,z,w,d,plinth,podiumH-plinth,base,trim,'block',front,stone[i],1,false,i);
   g.body.push(...podiumTerrace(b,podiumH,sections,frame,roof));
   for(const [k,q] of sections.entries()){
    const high=q.y+q.h;
    g.towers.push([q.x,q.y+q.h/2,q.z,q.w,q.h,q.d,c]);
    g.body.push([q.x,high+.05,q.z,q.w+.10,.13,q.d+.10,frame]);
    // Distinct exterior piers for a vertical modern skyline rhythm. On narrow
    // screens the textured mullions remain, without higher-cost piers on each tier.
    if(!mobile||k===0)for(const side of [-1,1]){
      const p=variant%2===0?.12:.22;
      g.body.push([q.x+side*(q.w/2-p/2),q.y+q.h/2,q.z-q.d/2+p/2,p,q.h,p,frame]);
      g.body.push([q.x+side*(q.w/2-p/2),q.y+q.h/2,q.z+q.d/2-p/2,p,q.h,p,frame]);
    }
    if(variant===2||variant===3)for(let y=q.y+7;y<high-2;y+=mobile?15:9)g.body.push([q.x,y,q.z,q.w+.09,variant===3?.34:.16,q.d+.09,frame]);
    if(variant===1&&!mobile){for(const sx of [-1,1])g.body.push([q.x+sx*q.w*.31,q.y+q.h/2,q.z+q.d/2+.03,.15,q.h,.065,frame]);}
   }
   const top=sections.at(-1),crown=variant===1?2.3:variant===2?1.15:1.55;
   g.body.push([top.x,h+crown/2,top.z,top.w*.70,crown,top.d*.65,variant===1?frame:roof]);
   if(variant===1){for(const sx of [-1,1])g.body.push([top.x+sx*top.w*.35,h+1.25,top.z,.21,2.50,top.d*.86,frame]);}
   if(variant===3){g.body.push([top.x,h+.10,top.z,top.w*.92,.17,top.d*.91,'#68796e']);}
   if(variant===0||variant===1)g.body.push([top.x,h+crown+1.6,top.z,.15,3.2,.15,'#879091']);
  }else{
   const guarded=!!front&&b.zone==='block'&&guardLots.length<MAX_GUARD_BLOCKS;
   if(guarded)guardLots.push(b);
   const pitched=b.zone==='edge'||(b.zone==='block'&&i%3!==1),rise=pitched?Math.min(b.zone==='edge'?2.4:2.5,h*(b.zone==='edge'?.27:.21)):0,wallTop=h-rise;
   if(b.zone==='block'&&!pitched&&h>=15){
    const split=Math.round((h-plinth)*.66/2.86)*2.86;
    shell(g,x,z,w,d,plinth,split,base,trim,b.zone,residenceFront,stone[i],1,guarded,i,!!front);
    const inset=.86;
    shell(g,x,z,w-2*inset,d-2*inset,plinth+split,wallTop-plinth-split,base,stone[i],b.zone,residenceFront,stone[i],1,false,i);
    g.body.push(...podiumTerrace(b,plinth+split,[{z,d:d-2*inset}],trim,roof));
   }else shell(g,x,z,w,d,plinth,wallTop-plinth,base,trim,b.zone,residenceFront,stone[i],i===3?2:1,guarded,i,!!front&&b.zone==='block');
   if(pitched){
    g.roofs.push([x,wallTop+.11,z,w+.14,rise-.11,d+.14,roof]);
    const ds=makeDormers({x,z,w,d,wallTop,rise,front:residenceFront,variant:i,mobile,stone:base,roof,glass:glass[i]});
    g.body.push(...ds.body);g.roofs.push(...ds.roofs);g.faces.push(...ds.faces);dormerCount+=ds.roofs.length;
    g.body.push([x+w*.24,wallTop+rise*.66,z-d*.19,.73,rise*1.1,.78,trim]);
    g.body.push([x+w*.24,wallTop+rise*1.21,z-d*.19,.87,.13,.91,roof]);
   }else{
    // Flat urban roofs with parapet rails and discreet service penthouse.
    const rw=w-(b.zone==='block'&&h>=15?1.72:0),rd=d-(b.zone==='block'&&h>=15?1.72:0);
    for(const side of [-1,1]){g.body.push([x,h+.28,z+side*(rd/2-.10),rw,.36,.19,roof]);g.body.push([x+side*(rw/2-.1),h+.28,z,.19,.36,rd-.3,roof]);}
    g.body.push([x+w*.18,h+.37,z-d*.18,w*.28,.69,d*.26,roof]);
   }
  }
 }
 const paths=storefrontPaving({roads:R.roadPaths,lots,fronts,houses:W.houseSites,buildings:S.buildings,
  obstacles:W.obstacles,doors:Object.values(doors),junctions:R.junctions});
 for(const p of paths)group(p.lot).base.push([p.x,.030,p.z,p.hx*2,.048,p.hz*2,'#acaa9f']);
 const gardens=stableStatic?planDistrictGardens({roads:R.roadPaths,lots,houses:W.houseSites,buildings:S.buildings,obstacles:W.obstacles,doors:Object.values(doors),paths}):[];
 for(const garden of gardens){const g=group(garden.lot);g.body.push(...garden.body,...(mobile?[]:garden.fine));g.base.push(...garden.base);g.plants.push(...garden.plants);}
 const streets=stableStatic?planDistrictBlocks({roads:R.roadPaths,lots,houses:W.houseSites,buildings:S.buildings,obstacles:W.obstacles,doors:Object.values(doors),gardens}):[];
 for(const q of streets)group(q.lot).base.push([q.x,.005,q.z,q.hx*2,.026,q.hz*2,q.lot.zone==='edge'?'#9f9988':q.kind==='front'?'#b7b7ad':q.kind==='court'?'#aaa99d':q.kind==='blockwalk'?'#aaa99d':'#95978e']);
 const walkLinks=stableStatic?planDistrictWalkLinks({roads:R.roadPaths,lots,houses:W.houseSites,buildings:S.buildings,obstacles:W.obstacles,doors:Object.values(doors),gardens,junctions:R.junctions}):[];
 for(const q of walkLinks)group(q.lot).base.push([q.x,.037,q.z,q.hx*2,.022,q.hz*2,'#acaa9f']);
 W.districtDecorBoxes=gardens.flatMap(g=>g.solid);
 const plazas=stableStatic?planDistrictPlazas({roads:R.roadPaths,lots,houses:W.houseSites,buildings:S.buildings,obstacles:W.obstacles,doors:Object.values(doors),gardens}):[];
 for(const p of plazas)group(p.lot).base.push([p.x,.022,p.z,p.hx*2,.034,p.hz*2,p.lot.zone==='edge'?'#a69d87':'#b5b2a7']);
 for(const q of chunks.values()){
  instanced(q.body,material,'DistrictStructures',!mobile);
  instanced(q.faces,reflect,'DistrictGlazing');
  instanced(q.base,paving,'DistrictForecourts');
  instanced(q.roofs,roofMaterial,'DistrictSlateRoofs',!mobile);
  instanced(q.towers,towerMaterial,'DistrictCurtainTowers',!mobile);
  instanced(q.plants,foliage,'DistrictGardenPlanting');
 }
 W.districtFootprints=lots.map(b=>({x:b.x,z:b.z,hx:b.w/2+.08,hz:b.d/2+.08,rot:0,house:true}));
 C.invalidate();
 let last=-1,lastCurtain=-1;
 function updateCurtainLighting(){const life=window.LuxLife?.state,h=Number(life?.hour),min=Number(life?.minute);if(!Number.isFinite(h))return;const key=h*60+(Number.isFinite(min)?min:0);if(key===lastCurtain)return;lastCurtain=key;towerMaterial.userData.luxCurtainNight.value=curtainLightingAtHour(key/60)}
 updateCurtainLighting();
 W.registerTick?.(()=>{
  updateCurtainLighting();
  const h=Number(window.LuxLife?.state?.hour);if(h===last||!Number.isFinite(h))return;last=h;
  reflect.emissiveIntensity=h>=19||h<6?.46:h>=17||h<8?.18:.028;
 });
 window.LuxDistrict11539={node, lots, batches:node.children.length,shopfronts:fronts.length,guardLots,paths,architectureVersion:'11.5.79',groundFinishVersion:'11.5.127',groundPlans,elevations:{balconies:balconyCount,dormers:dormerCount},streets,walkLinks,gardenCount:gardens.length,gardens,plazas,finish:{anisotropy,glassTexels:GLAZING_SIZE/2,glazingAtlasTexels:GLAZING_SIZE,glazingVariants:4,curtainTexels:curtainTile.image.width,curtainLightingVersion:'11.5.110',curtainStabilityVersion:'11.5.142',get curtainNight(){return towerMaterial.userData.luxCurtainNight.value},masonryTexels:masonryTile.image.width,get masonrySource(){return masonryTile.userData.source},sharedForecourt:!!W.roadWalkTexture},stableStatic,towerCount:lots.filter(b=>b.zone==='tower').length,infillCount:lots.filter(b=>b.infill).length,roofCount:[...chunks.values()].reduce((n,c)=>n+c.roofs.length,0)-dormerCount};
}
