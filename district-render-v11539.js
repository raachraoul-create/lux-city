import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {generateDistrictLayout} from './district-layout-v11539.js';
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
 const colors=['#ded2ba','#aebbbb','#bdab9a','#b99786','#cccbc0'];
 const accent=['#8c8981','#5d777b','#a89b8c','#9e8874','#656c70'];
 const glass=['#28414a','#354d57','#52727d','#4b5553','#334854'];
 const material=new T.MeshStandardMaterial({color:0xffffff,roughness:.8,metalness:.03});
 const reflect=new T.MeshStandardMaterial({color:0xffffff,roughness:.43,metalness:.19,emissive:0x462e19,emissiveIntensity:.07,side:T.DoubleSide});
 const paving=new T.MeshStandardMaterial({color:0xffffff,roughness:1});
 const unit=new T.BoxGeometry(1,1,1),pane=new T.PlaneGeometry(1,1);
 const chunks=new Map(),tmp=new T.Object3D(),col=new T.Color();
 function group(b){const k=Math.floor((b.x+87)/175)+':'+Math.floor((b.z+87)/175);if(!chunks.has(k))chunks.set(k,{body:[],faces:[],base:[]});return chunks.get(k)}
 function instanced(records,mat,name,cast=false){
  if(!records.length)return;
  const glazing=mat===reflect;
  const m=new T.InstancedMesh(glazing?pane:unit,mat,records.length);m.name=name;m.castShadow=cast;m.receiveShadow=true;m.matrixAutoUpdate=false;
  records.forEach(([x,y,z,w,h,d,c],i)=>{
   const cross=glazing&&w<.06;
   tmp.position.set(x,y,z);tmp.rotation.y=cross?Math.PI/2:0;tmp.scale.set(cross?d:w,h,glazing?1:d);
   tmp.updateMatrix();m.setMatrixAt(i,tmp.matrix);m.setColorAt(i,col.set(c));
  });
  m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.computeBoundingSphere();node.add(m);
 }
 function shell(g,x,z,w,d,y,h,b,s,style){
  g.body.push([x,y+h/2,z,w,h,d,b]);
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
     }
    }
   };
   insert(true,w,d);insert(false,d,w);
  }
 }
 for(const b of lots){
  const g=group(b),i=b.style%colors.length,x=b.x,z=b.z,w=b.w,d=b.d,h=b.h;
  const base=colors[i],trim=accent[i],tower=b.zone==='tower';
  const plinth=tower?4.0:b.zone==='block'?2.55:1.75;
  // Margins remain navigable. A kerb collar never extends onto the existing walkway.
  g.base.push([x,.032,z,w+1,.05,d+1,b.zone==='edge'?'#9b9b84':'#a9a49a']);
  g.body.push([x,plinth/2,z,w,plinth,d,trim]);
  for(const side of [-1,1]){
   g.faces.push([x-w*.25,1.3,z+side*(d/2+.015),w*.22,1.6,.04,glass[i]]);
   g.faces.push([x+w*.21,1.3,z+side*(d/2+.015),w*.22,1.6,.04,glass[i]]);
  }
  if(tower){
   const setback=h*(i%2===0?.73:.83);
   shell(g,x,z,w,d,plinth,setback-plinth,base,trim,'tower');
   shell(g,x+.22,z-.35,w*.79,d*.81,setback,h-setback,base,trim,'tower');
   g.body.push([x+.4,h+.65,z-.38,w*.44,1.30,d*.37,trim]);
   if(i%2===0)g.body.push([x,h+2.25,z,.13,2.95,.13,'#6c7778']);
  }else{
   shell(g,x,z,w,d,plinth,h-plinth,base,trim,b.zone);
   if(i%2===0)g.body.push([x+w*.18,h+.45,z-d*.18,w*.36,.8,d*.38,trim]);
  }
 }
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
  reflect.emissiveIntensity=h>=19||h<6?.57:h>=17||h<8?.23:.07;
 });
 window.LuxDistrict11539={node, lots, batches:node.children.length};
}
