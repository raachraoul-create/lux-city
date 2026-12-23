import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {facadeBox,architectureTrim,windowReveal,hipRoofGeometry,slatePixels} from './district-architecture-v11563.js';
import {windowGuardBoxes,MAX_GUARD_BLOCKS} from './district-window-guards-v11555.js';
import {installMasonryFinish} from './district-masonry-v11553.js';
import {makePanePixels,PANE_SIZE} from './district-window-finish-v11550.js?b=20261223v63';
import {generateDistrictLayout,streetFacingFacade} from './district-layout-v11539.js?b=2026121902';
import {shopDoorOffset,storefrontPaving} from './district-paving-v11543.js?b=2026121903';
let tries=0;
const t=setInterval(()=>{
 const W=window.LuxWorld,R=window.LuxRoadNetwork1200,C=window.LuxCollision500;
 const S=window.LuxCityServices,doors=window.LuxSystems330?.doors;
 // Wait for the settled world before reserving lots; do not generate users' property.
 if(W?.scene&&R?.roadPaths&&C&&S?.buildings&&doors&&window.LuxGraphics950){
  clearInterval(t);build(W,R,C,S,doors);
 }else if(++tries>240)clearInterval(t)
},340);
function build(W,R,C,S,doors){
 if(window.LuxDistrict11539)return;
 const lots=generateDistrictLayout({roads:R.roadPaths,houses:W.houseSites,buildings:S.buildings,obstacles:W.obstacles,doors:Object.values(doors)});
 if(!lots.length)return;
 const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
 const node=new T.Group();node.name='LuxDistrict11539';W.scene.add(node);
 // Keep architectural trim in the existing static batches, inside the lot collision margin.
 // Limestone, oxidized copper, pale sandstone, brick, ivory plaster.
 const colors=['#d9cdb7','#c1ccbd','#d0b894','#b27f69','#e2ddd1'];
 const accent=['#a59880','#778a84','#a18e73','#805e54','#a09e97'];
 const rooftop=['#454d53','#376468','#826348','#673c3e','#576368'];
 const glass=['#566c72','#637d88','#678695','#5f737b','#536979'];
 const material=new T.MeshStandardMaterial({color:0xffffff,roughness:.8,metalness:.03});
 installMasonryFinish(T,material);
 const paneFinish=new T.DataTexture(makePanePixels(),PANE_SIZE,PANE_SIZE,T.RGBAFormat);
 paneFinish.colorSpace=T.SRGBColorSpace;
 paneFinish.magFilter=T.LinearFilter;paneFinish.minFilter=T.LinearMipmapLinearFilter;paneFinish.generateMipmaps=true;
 paneFinish.needsUpdate=true;
 const reflect=new T.MeshStandardMaterial({color:0xffffff,map:paneFinish,roughness:.43,metalness:.19,emissive:0x76513a,emissiveIntensity:.07,side:T.DoubleSide});
 // Tinted shop panes read as warm interiors after dusk; blue residences keep a softer glow.
 // Reuse the pane texture already sampled by Three so its darker perimeter stays a frame.
 reflect.customProgramCacheKey=()=> 'lux-district-dusk-v1';
 reflect.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
#if defined(USE_MAP) && (defined(USE_COLOR) || defined(USE_COLOR_ALPHA))
float warmInterior = smoothstep(0.012, 0.075, vColor.r - vColor.b);
float paneCenter = smoothstep(0.25, 0.8, sampledDiffuseColor.g);
totalEmissiveRadiance *= mix(0.44, mix(0.72, 2.12, warmInterior), paneCenter);
#endif`);
 };
 const paving=new T.MeshStandardMaterial({color:0xffffff,roughness:1});
 const unit=new T.BoxGeometry(1,1,1),pane=new T.PlaneGeometry(1,1);
 const roofGeometry=hipRoofGeometry(T),roofTile=new T.DataTexture(slatePixels(),64,64,T.RGBAFormat);
 roofTile.wrapS=roofTile.wrapT=T.RepeatWrapping;roofTile.minFilter=T.LinearMipmapLinearFilter;roofTile.magFilter=T.LinearFilter;roofTile.generateMipmaps=true;roofTile.colorSpace=T.SRGBColorSpace;roofTile.needsUpdate=true;
 const roofMaterial=new T.MeshStandardMaterial({color:0xffffff,map:roofTile,roughness:.88});
 const chunks=new Map(),tmp=new T.Object3D(),col=new T.Color();
 const storefrontColors=['#286457','#995736','#2e546b','#773a42','#574668'];
 const shopGlass=['#786b53','#8d7556','#665f4e','#8b7861','#706553'];
 const stone=['#c9b68f','#adb3a6','#beb095','#c0a08a','#c5bdb0'];
 function shopfront(g,b,front,plinth,i){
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
  for(let j=0;j<bays;j++){const pos=(j-(bays-1)/2)*gap;box(g.body,pos,top-.25,gap*.76,.24,.051,.041, i%2===0?'#344b45':fascia);box(g.body,pos,top-.25,gap*.66,.034,.064,.023,metal);}
  // Keep the doorway flush and frame each bay with weathered stone at ground level.
  // Bake the sill and its cap into the existing structural instance batches.
  const plinthStone=['#746f64','#7d827b','#8b795f','#765c52','#7b776c'][i];
  box(g.body,0,top-.50,width*.86,.048,.042,.044,metal);
  for(const s of [-1,1]){
   box(g.body,s*width*.460,top*.48,width*.048,top*.94,.034,.054,stone[i]);
  }
  const mid=(top-.50+.30)/2,height=top-.81;
  for(let j=0;j<bays;j++){
   const door=j===(i%bays), offset=door?shopDoorOffset(b,alongX):(j-(bays-1)/2)*gap;
   box(g.body,offset,mid,gap*.95,height,.024,.044,rail);
   box(g.faces,offset,mid+(door?.04:.08),gap*(door?.64:.84),height*(door?.92:.82),.051,.037,door?'#667e80':shopGlass[(i+j)%shopGlass.length]);
   if(door){
    box(g.body,offset,.027,gap*.82,.045,.045,.072,'#7c7b74');
    box(g.body,offset,mid,.052,height*.92,.057,.032,metal);
    box(g.body,offset+gap*.075,mid-.08,.09,.19,.062,.025,metal);
   }else{
    box(g.body,offset,.19,gap*.91,.34,.034,.064,plinthStone);
    box(g.body,offset,.37,gap*.935,.045,.051,.098,stone[i]);
    box(g.body,offset,mid-height*.18,gap*.82,.040,.060,.028,metal);
    box(g.body,offset,mid+.08,.042,height*.80,.058,.022,rail);
   }
  }
 }
 function group(b){const k=Math.floor((b.x+87)/175)+':'+Math.floor((b.z+87)/175);if(!chunks.has(k))chunks.set(k,{body:[],faces:[],base:[],roofs:[]});return chunks.get(k)}
 function instanced(records,mat,name,cast=false){
  if(!records.length)return;
  const glazing=mat===reflect;
  const masonry=mat===material;
  const geometry=masonry?unit.clone():glazing?pane:mat===roofMaterial?roofGeometry:unit;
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
 function shell(g,x,z,w,d,y,h,b,s,style,street=null,sill=null,finish=1,guarded=false,variant=0){
  g.body.push([x,y+h/2,z,w,h,d,b,finish]);
  g.body.push([x,y+h+.13,z,w+.14,.26,d+.14,s]);
  const floors=Math.max(2,Math.round(h/(style==='tower'?3.09:2.86)));
  const maxCols=style==='tower'?8:6;
  const floor=h/floors;
  // One thin rectangular full-floor band instead of four façade boxes per floor.
  for(let k=1;k<floors;k++){if(style==='tower'&&k%(mobile?3:2)!==0)continue;if(mobile&&style!=='tower'&&k%2!==0)continue;g.body.push([x,y+k*floor+.09,z,w+.12,style==='tower'?.10:.17,d+.12,variant===3?(sill||s):s]);}
  for(const side of [-1,1]){
   const insert=(along,width,dep)=>{const count=Math.max(3,Math.min(maxCols,Math.round(width/(style==='tower'?2.45:2.7))));
    if(street?.alongX===along&&street.side===side&&(!mobile||style!=='edge'))g.body.push(...architectureTrim({alongX:along,side,x,z,width,depth:dep,baseY:y,wallHeight:h,floors,style,trim:s,stone:sill||s,variant}));
    for(let i=0;i<floors;i++){
     if(style==='tower'&&i===0)continue;
     const yy=y+(i+.66)*h/floors,wh=h/floors*(style==='tower'?.72:.64);
     for(let j=0;j<count;j++){
      const delta=-width/2+(j+.5)*width/count,ww=width/count*(style==='tower'?.66:variant%2===0?.52:.60);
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
       if(guarded&&(j===Math.floor(count/2)||j===Math.floor(count/2)-1)){
        g.body.push(...windowGuardBoxes({alongX:along,side,x,z,depth:dep,delta,sillY:sy,width:ww}));
       }
      }
     }
    }
   };
   insert(true,w,d);insert(false,d,w);
  }
 }
 const fronts=[],guardLots=[];
 for(const b of lots){
  const g=group(b),i=b.style%colors.length,x=b.x,z=b.z,w=b.w,d=b.d,h=b.h;
  const base=colors[i],trim=accent[i],roof=rooftop[i],tower=b.zone==='tower';
  const plinth=tower?4.0:b.zone==='block'?2.55:1.75;
  // Margins remain navigable. A kerb collar never extends onto the existing walkway.
  g.base.push([x,.032,z,w+1,.05,d+1,b.zone==='edge'?'#9b9b84':'#a9a49a']);
  g.body.push([x,plinth/2,z,w,plinth,d,trim]);
  const front=streetFacingFacade(b,R.roadPaths);
  const residenceFront=front||streetFacingFacade({...b,zone:"block"},R.roadPaths)||{alongX:true,side:1};
  if(front){shopfront(g,b,front,plinth,i);fronts.push({lot:b,front});}
  else if(b.zone!=='tower'){
   const f=residenceFront,dep=f.alongX?d:w;
   const add=(offset,yy,ww,hh,near,thickness,c)=>g.body.push(facadeBox(f.alongX,f.side,x,z,dep,offset,yy,ww,hh,near,thickness,c));
   add(0,Math.min(1.13,plinth*.48),1.85,Math.min(2.26,plinth*.96),.029,.056,stone[i]);
   add(0,Math.min(1.08,plinth*.45),1.48,Math.min(2.10,plinth*.89),.044,.064,['#5e493d','#35494b','#73634e','#54413b','#454c50'][i]);
   add(.48,.78,.064,.18,.062,.025,'#c7ae80');
  }
  for(const side of [-1,1]){
   if(front?.alongX&&front.side===side)continue;
   g.faces.push([x-w*.25,1.3,z+side*(d/2+.015),w*.22,1.6,.04,glass[i]]);
   g.faces.push([x+w*.21,1.3,z+side*(d/2+.015),w*.22,1.6,.04,glass[i]]);
  }
  if(tower){
   const setback=h*(i%2===0?.73:.83);
   shell(g,x,z,w,d,plinth,setback-plinth,base,trim,'tower',front,stone[i],i===3?2:1,false,i);
   shell(g,x+.22,z-.35,w*.79,d*.81,setback,h-setback,base,roof,'tower',null,stone[i],i===3?2:1,false,i);
   g.body.push([x+.4,h+.65,z-.38,w*.44,1.30,d*.37,roof]);
   if(i%2===0)g.body.push([x,h+2.25,z,.13,2.95,.13,'#6c7778']);
  }else{
   const guarded=!!front&&b.zone==='block'&&guardLots.length<MAX_GUARD_BLOCKS;
   if(guarded)guardLots.push(b);
   const pitched=b.zone==='edge'||(b.zone==='block'&&i%3!==1),rise=pitched?Math.min(b.zone==='edge'?2.25:2.5,h*.21):0,wallTop=h-rise;
   shell(g,x,z,w,d,plinth,wallTop-plinth,base,trim,b.zone,residenceFront,stone[i],i===3?2:1,guarded,i);
   if(pitched){
    g.roofs.push([x,wallTop+.11,z,w+.14,rise-.11,d+.14,roof]);
    g.body.push([x+w*.24,wallTop+rise*.66,z-d*.19,.73,rise*1.1,.78,trim]);
    g.body.push([x+w*.24,wallTop+rise*1.21,z-d*.19,.87,.13,.91,roof]);
   }else{
    // Flat urban roofs with parapet rails and discreet service penthouse.
    for(const side of [-1,1]){g.body.push([x,h+.28,z+side*(d/2-.10),w,.36,.19,roof]);g.body.push([x+side*(w/2-.1),h+.28,z,.19,.36,d-.3,roof]);}
    g.body.push([x+w*.18,h+.37,z-d*.18,w*.28,.69,d*.26,roof]);
   }
  }
 }
 const paths=storefrontPaving({roads:R.roadPaths,lots,fronts,houses:W.houseSites,buildings:S.buildings,
  obstacles:W.obstacles,doors:Object.values(doors),junctions:R.junctions});
 for(const p of paths)group(p.lot).base.push([p.x,.030,p.z,p.hx*2,.048,p.hz*2,'#acaa9f']);
 for(const q of chunks.values()){
  instanced(q.body,material,'DistrictStructures',!mobile);
  instanced(q.faces,reflect,'DistrictGlazing');
  instanced(q.base,paving,'DistrictForecourts');
  instanced(q.roofs,roofMaterial,'DistrictSlateRoofs',!mobile);
 }
 W.districtFootprints=lots.map(b=>({x:b.x,z:b.z,hx:b.w/2+.08,hz:b.d/2+.08,rot:0,house:true}));
 C.invalidate();
 let last=-1;
 W.registerTick?.(()=>{
  const h=Number(window.LuxLife?.state?.hour);if(h===last||!Number.isFinite(h))return;last=h;
  reflect.emissiveIntensity=h>=19||h<6?.46:h>=17||h<8?.18:.028;
 });
 window.LuxDistrict11539={node, lots, batches:node.children.length,shopfronts:fronts.length,guardLots,paths,architectureVersion:'11.5.63',roofCount:[...chunks.values()].reduce((n,c)=>n+c.roofs.length,0)};
}
