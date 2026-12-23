import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {windowGuardBoxes,MAX_GUARD_BLOCKS} from './district-window-guards-v11555.js';
import {installMasonryFinish} from './district-masonry-v11553.js';
import {makePanePixels,PANE_SIZE} from './district-window-finish-v11550.js';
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
 const colors=['#ead8b4','#9dbdb7','#d8b27b','#bc725d','#e4dfcd'];
 const accent=['#64605b','#395c62','#827058','#68444a','#4d5b68'];
 const rooftop=['#454d53','#376468','#826348','#673c3e','#576368'];
 const glass=['#233943','#345865','#497789','#365664','#2d4357'];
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
 function group(b){const k=Math.floor((b.x+87)/175)+':'+Math.floor((b.z+87)/175);if(!chunks.has(k))chunks.set(k,{body:[],faces:[],base:[]});return chunks.get(k)}
 function instanced(records,mat,name,cast=false){
  if(!records.length)return;
  const glazing=mat===reflect;
  const masonry=mat===material;
  const geometry=masonry?unit.clone():glazing?pane:unit;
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
 function shell(g,x,z,w,d,y,h,b,s,style,street=null,sill=null,finish=1,guarded=false){
  g.body.push([x,y+h/2,z,w,h,d,b,finish]);
  g.body.push([x,y+h+.13,z,w+.18,.26,d+.18,s]);
  const floors=Math.max(2,Math.round(h/(style==='tower'?3.09:2.86)));
  const maxCols=style==='tower'?8:6;
  for(const side of [-1,1]){
   const insert=(along,width,dep)=>{const count=Math.max(3,Math.min(maxCols,Math.round(width/(style==='tower'?2.45:2.4))));
    for(let i=0;i<floors;i++){
     if(style==='tower'&&i===0)continue;
     const yy=y+(i+.66)*h/floors,wh=h/floors*(style==='tower'?.65:.52);
     for(let j=0;j<count;j++){
      const delta=-width/2+(j+.5)*width/count,ww=width/count*(style==='tower'?.76:.59);
      const c=glass[(j+i+count+(side>0?1:0))%glass.length];
      g.faces.push(along?[x+delta,yy,z+side*(dep/2+.011),ww,wh,.037,c]:[x+side*(dep/2+.011),yy,z+delta,.037,wh,ww,c]);
      // Masonry lintels and jambs around the two lowest apartment floors.
      // Keep every trim inside the 8 cm collision shell. Reuse the stone batch.
      if(style==='block'&&street?.alongX===along&&street.side===side&&i<2){
       const face=side*(dep/2+.033),trimWidth=.095,trimDepth=.056;
       const head=yy+wh/2+.056;
       g.body.push(along?[x+delta,head,z+face,ww+.24,.112,trimDepth,sill]:[x+face,head,z+delta,trimDepth,.112,ww+.24,sill]);
       for(const edge of [-1,1]){
        const v=delta+edge*(ww/2+trimWidth/2);
        g.body.push(along?[x+v,yy,z+face,trimWidth,wh,trimDepth,sill]:[x+face,yy,z+v,trimDepth,wh,trimWidth,sill]);
       }
      }
      // Visible stone sills on the first residential row facing the street.
      if(street?.alongX===along&&street.side===side&&i===(style==='tower'?1:0)){
       const sy=yy-wh/2-.022,ledge=side*(dep/2+.042),sw=ww+.16;
       g.body.push(along?[x+delta,sy,z+ledge,sw,.105,.068,sill]:[x+ledge,sy,z+delta,.068,.105,sw,sill]);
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
  if(front){shopfront(g,b,front,plinth,i);fronts.push({lot:b,front});}
  for(const side of [-1,1]){
   if(front?.alongX&&front.side===side)continue;
   g.faces.push([x-w*.25,1.3,z+side*(d/2+.015),w*.22,1.6,.04,glass[i]]);
   g.faces.push([x+w*.21,1.3,z+side*(d/2+.015),w*.22,1.6,.04,glass[i]]);
  }
  if(tower){
   const setback=h*(i%2===0?.73:.83);
   shell(g,x,z,w,d,plinth,setback-plinth,base,trim,'tower',front,stone[i],i===3?2:1);
   shell(g,x+.22,z-.35,w*.79,d*.81,setback,h-setback,base,roof,'tower',null,null,i===3?2:1);
   g.body.push([x+.4,h+.65,z-.38,w*.44,1.30,d*.37,roof]);
   if(i%2===0)g.body.push([x,h+2.25,z,.13,2.95,.13,'#6c7778']);
  }else{
   const guarded=!!front&&b.zone==='block'&&guardLots.length<MAX_GUARD_BLOCKS;
   if(guarded)guardLots.push(b);
   shell(g,x,z,w,d,plinth,h-plinth,base,trim,b.zone,front,stone[i],i===3?2:1,guarded);
   if(i%2===0)g.body.push([x+w*.18,h+.45,z-d*.18,w*.36,.8,d*.38,roof]);
  }
 }
 const paths=storefrontPaving({roads:R.roadPaths,lots,fronts,houses:W.houseSites,buildings:S.buildings,
  obstacles:W.obstacles,doors:Object.values(doors),junctions:R.junctions});
 for(const p of paths)group(p.lot).base.push([p.x,.030,p.z,p.hx*2,.048,p.hz*2,'#acaa9f']);
 for(const q of chunks.values()){
  instanced(q.body,material,'DistrictStructures',!mobile);
  instanced(q.faces,reflect,'DistrictGlazing');
  instanced(q.base,paving,'DistrictForecourts');
 }
 W.districtFootprints=lots.map(b=>({x:b.x,z:b.z,hx:b.w/2+.08,hz:b.d/2+.08,rot:0,house:true}));
 C.invalidate();
 let last=-1;
 W.registerTick?.(()=>{
  const h=Number(window.LuxLife?.state?.hour);if(h===last||!Number.isFinite(h))return;last=h;
  reflect.emissiveIntensity=h>=19||h<6?.46:h>=17||h<8?.18:.028;
 });
 window.LuxDistrict11539={node, lots, batches:node.children.length,shopfronts:fronts.length,guardLots,paths};
}
