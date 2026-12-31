import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

// Shared low-resolution procedural reflection probe. No extra scene render,
// texture fetch, or per-car cube camera. The dark lower hemisphere gives
// believable paint and glazing even on mobile.
let reflection;
export function vehicleReflection(){
 if(reflection)return reflection;
 const w=256,h=128,data=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const t=y/(h-1),a=x/w*2*Math.PI;
  const horizon=Math.exp(-Math.pow((t-.49)/.065,2));
  const cloud=Math.max(0,Math.sin(a*3+Math.sin(t*13))*Math.sin(a*7-t*20))*.22;
  const sky=Math.max(0,1-t*1.65),sun=Math.exp(-Math.pow((t-.23)/.055,2))*Math.max(0,Math.cos(a-.8))**42;
  const n=(y*w+x)*4;
  data[n]=Math.min(255,32+sky*140+horizon*45+cloud*100+sun*140);
  data[n+1]=Math.min(255,39+sky*150+horizon*41+cloud*100+sun*115);
  data[n+2]=Math.min(255,47+sky*166+horizon*35+cloud*85+sun*75);
  data[n+3]=255;
 }
 reflection=new T.DataTexture(data,w,h,T.RGBAFormat);
 reflection.mapping=T.EquirectangularReflectionMapping;reflection.colorSpace=T.SRGBColorSpace;
 reflection.minFilter=T.LinearFilter;reflection.magFilter=T.LinearFilter;reflection.needsUpdate=true;
 return reflection;
}
const SHAPES={
 sedan:{cabin:.52,pos:-.02,rise:.13,fall:.15,roof:.69,height:1.47,shoulder:.88,nose:.82,tail:.81},
 hatch:{cabin:.56,pos:.075,rise:.14,fall:.065,roof:.76,height:1.47,shoulder:.87,nose:.81,tail:.83},
 suv:{cabin:.57,pos:.055,rise:.12,fall:.075,roof:.81,height:1.65,shoulder:1.03,nose:1.04,tail:.93},
 crossover:{cabin:.55,pos:.045,rise:.13,fall:.095,roof:.77,height:1.57,shoulder:.97,nose:.98,tail:.91},
 coupe:{cabin:.48,pos:-.015,rise:.145,fall:.15,roof:.69,height:1.42,shoulder:.85,nose:.79,tail:.79},
 sport:{cabin:.43,pos:-.025,rise:.14,fall:.155,roof:.66,height:1.31,shoulder:.79,nose:.73,tail:.74},
 wagon:{cabin:.65,pos:.065,rise:.13,fall:.06,roof:.78,height:1.54,shoulder:.91,nose:.84,tail:.84},
 pickup:{cabin:.38,pos:-.12,rise:.11,fall:.065,roof:.77,height:1.80,shoulder:1.06,nose:1.04,tail:.95},
 van:{cabin:.77,pos:.06,rise:.115,fall:.045,roof:.85,height:2.02,shoulder:1.13,nose:1.08,tail:1.06}
};
function mesh(p,idx,mat,name,group){
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geometry.setIndex(idx);geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const o=new T.Mesh(geometry,mat);o.name=name;o.castShadow=true;o.receiveShadow=true;group.add(o);return o;
}
function strip(rings,closed,mat,name,group){
 const p=rings.flat(2),n=rings[0].length,ix=[];
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<(closed?n:n-1);j++){
  const a=i*n+j,b=i*n+(j+1)%n,c=b+n,d=a+n;ix.push(a,b,c,a,c,d);
 }
 if(closed)for(let j=1;j<n-1;j++){
  const off=(rings.length-1)*n;ix.push(0,j+1,j,off,off+j,off+j+1);
 }
 return mesh(p,ix,mat,name,group);
}
function faceBatch(mat,name,group){
 const p=[],ix=[];
 return {
  quad(a,b,c,d){let i=p.length/3;p.push(...a,...b,...c,...d);ix.push(i,i+1,i+2,i,i+2,i+3)},
  finish(){if(p.length)return mesh(p,ix,mat,name,group)}
 };
}
function lerp(a,b,t){return a+(b-a)*t}
function widthAt(z){
 // Rounded shoulders and organically narrowed bumpers.
 const a=Math.abs(z);
 return a<.30?1-.018*(a/.30)**2:a<.43?lerp(.982,.90,(a-.30)/.13):lerp(.90,.73,((a-.43)/.07)**1.35)
}
// Legacy traffic fitment uses the same side silhouette as the actual body.
// Collision width/length and longitudinal wheelbase are not altered.
export function npcWheelFit155(width,length,wheelbase,radius,front){
 const fenderHalf=width*widthAt(wheelbase/length)*.506,halfTyre=radius*.28;
 // A small front inset gives the tyre room to steer; straight wheels remain
 // inside the physical fender instead of sitting outside the collision body.
 const track=fenderHalf-halfTyre-.018-(front?.035:0);
 return {track,halfTyre,radius,centerY:radius+.041,fenderHalf};
}
export function npcMirrorFit155(width,length,style){
 const s=SHAPES[style]||SHAPES.sedan,u=.13,v=.25;
 const f=length*(s.pos-s.cabin/2),r=length*(s.pos+s.cabin/2),rf=f+length*s.rise,rr=r-length*s.fall;
 const x=lerp(width*.43,width*s.roof*.5,v)+Math.sin(Math.PI*v)*.038+Math.sin(Math.PI*u)*.018*v;
 const y=lerp(s.shoulder-.01,s.height,v)+Math.sin(Math.PI*v)*.020+v*(Math.sin(Math.PI*u)*.06-.035);
 const z=lerp(lerp(f,r,u),lerp(rf,rr,u),v);
 return {anchor:[x-.018,y,z],housing:[width*.5-.035,y+.018,z-.024]};
}
// Rail feet meet the crowned roof geometry at the same parametric points.
export function npcRoofFit155(width,length,style){
 const s=SHAPES[style]||SHAPES.sedan,f=length*(s.pos-s.cabin/2),r=length*(s.pos+s.cabin/2),rf=f+length*s.rise,rr=r-length*s.fall,x=width*.27;
 const point=u=>{const edge=width*s.roof*.5+Math.sin(Math.PI*u)*.018,v=(x/edge+1)/2;return [x,s.height+Math.sin(Math.PI*u)*.06-.035+.05*Math.sin(Math.PI*v),lerp(rf,rr,u)]};
 return [point(.18),point(.82)];
}
export function createCarBody(width,profile,color,wheelbase=1.48,radius=.36,style='sedan',sharedPaint=null,npcFit155=null){
 const s=SHAPES[style]||SHAPES.sedan;
 const length=2*Math.max(...profile.map(p=>Math.abs(p[0])));
 const group=new T.Group();group.name='VehicleBody1200';group.userData.structuralBody=true;group.userData.bodyStyle=style;
 const env=vehicleReflection();
 const paint=sharedPaint||new T.MeshPhysicalMaterial({color,roughness:.26,metalness:.28,clearcoat:.65,clearcoatRoughness:.20});
 paint.color.setHex(color);paint.side=T.DoubleSide;paint.envMap=env;paint.envMapIntensity=.56;group.userData.bodyPaint=paint;
 const glass=new T.MeshStandardMaterial({color:0x263e50,roughness:.21,metalness:.35,envMap:env,envMapIntensity:.95,side:T.DoubleSide});
 const rubber=new T.MeshStandardMaterial({color:0x151b21,roughness:.69,metalness:.03,side:T.DoubleSide});
 const rings=[],positions=new Set();
 for(let i=0;i<=32;i++)positions.add(length*(i/32-.5));
 // Sample wheel openings at equal angle intervals, making the visible fender
 // actually follow the wheel rather than putting an arch over a solid block.
 const arch=radius*(npcFit155?1.06:1.035);
 for(const center of [-wheelbase,wheelbase])for(let i=0;i<=10;i++)positions.add(Math.max(-length/2,Math.min(length/2,center+arch*Math.cos(i*Math.PI/10))));
 const topAt=z=>{
  const a=Math.abs(z/length),end=Math.max(0,(a-.25)/.25);
  return lerp(s.shoulder,z<0?s.nose:s.tail,end*end) - .048*Math.exp(-((z/length-(z<0?-.44:.45))**2)/.002);
 };
 for(const z of [...positions].sort((a,b)=>a-b)){
  const a=z/length,w=width*widthAt(a)/2,top=topAt(z),d=Math.min(Math.abs(z-wheelbase),Math.abs(z+wheelbase));
  const cut=d<arch?Math.max(.34,Math.min(top-.065,(npcFit155?.centerY??radius+.04)+Math.sqrt(arch*arch-d*d))):.34;
  // A 14-vertex cross-section defines underbody, rounded fender, beltline,
  // bevel, and a crowned hood. The center floor remains constant under arches.
  // Upper shoulder crease, inset rocker, muscular fenders and a hood crown.
  const belt=Math.min(top-.04,Math.max(cut+.009,top-.10)),wa=d<arch+.16?w*1.012:w;
  const side=[[-w*.53,.32,z],[-w*.82,.35,z],[-w*.90,cut,z],[-wa*.99,Math.max(cut+.009,top-.27),z],[-wa,Math.max(cut+.013,top-.17),z],[-wa*.985,belt,z],[-w*.93,top-.018,z],[-w*.76,top+.018,z],[-w*.40,top+.040,z],[0,top+.045,z]];
  rings.push([...side,...side.slice(0,-1).reverse().map(([x,y,z])=>[-x,y,z])]);
 }
 strip(rings,true,paint,'BodyMetal',group);
 const f=length*(s.pos-s.cabin/2),r=length*(s.pos+s.cabin/2),rf=f+length*s.rise,rr=r-length*s.fall;
 group.userData.wiperAnchor={y:s.shoulder+.08,z:f+(rf-f)*.13};
 const y0=s.shoulder-.01,w0=width*.43,w1=width*s.roof*.5,y1=s.height;
 const edge=(side,u,v)=>{
  const base=lerp(f,r,u),roof=lerp(rf,rr,u),longCurve=Math.sin(Math.PI*u);
  return [side*(lerp(w0,w1,v)+Math.sin(Math.PI*v)*.038+longCurve*.018*v),lerp(y0,y1,v)+Math.sin(Math.PI*v)*.020+v*(longCurve*.06-.035),lerp(base,roof,v)];
 };
 const metal=faceBatch(paint,'RoofAndPillars',group),windows=faceBatch(glass,'SculptedGlazing',group),seals=faceBatch(rubber,'WindowSeals',group);
 // The greenhouse follows a continuous trapezoid, with glass inset into
 // A/B/C pillar masks; no glass planes protruding outside the body.
 const band=s.cabin<.5?[0,.075,.15,.65,.685,.83,.94,1]:[0,.07,.13,.50,.53,.85,.93,1];
 for(const side of [-1,1]){
  for(let i=0;i<band.length-1;i++){
   let a=band[i],b=band[i+1];
   const panel=(batch,v0,v1)=>{
    for(let n=0;n<4;n++)for(let m=0;m<3;m++){
      const lo=lerp(a,b,n/4),hi=lerp(a,b,(n+1)/4),v=lerp(v0,v1,m/3),vv=lerp(v0,v1,(m+1)/3);
      batch.quad(edge(side,lo,v),edge(side,hi,v),edge(side,hi,vv),edge(side,lo,vv));
    }
   };
   panel(metal,0,.14);panel(metal,.87,1);
   panel(i===2||i===4?windows:i===3?seals:metal,.14,.87);
  }
 }
 // Windshield and rear glazing use the exact same sloping cabin edges.
 for(const u of [0,1]){
  const pt=(x,v)=>{const a=edge(-1,u,v),b=edge(1,u,v);return [lerp(a[0],b[0],x),a[1]+Math.sin(Math.PI*x)*.05*v, a[2]+(u===0?-1:1)*Math.sin(Math.PI*x)*Math.sin(Math.PI*v)*.055]};
  const xx=[0,.07,.93,1],vv=[0,.12,.87,1];
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let n=0;n<4;n++)for(let m=0;m<3;m++){
   const x0=lerp(xx[i],xx[i+1],n/4),x1=lerp(xx[i],xx[i+1],(n+1)/4),v0=lerp(vv[j],vv[j+1],m/3),v1=lerp(vv[j],vv[j+1],(m+1)/3);
   (i===1&&j===1?windows:metal).quad(pt(x0,v0),pt(x1,v0),pt(x1,v1),pt(x0,v1));
  }
 }
 // Roof surface crown: multiple strips eliminate slab-like flat roof.
 for(let i=0;i<12;i++)for(let j=0;j<10;j++){
  const t=i/12,n=(i+1)/12,v=j/10,vv=(j+1)/10;
  const p=(u,x)=>{const a=edge(-1,u,1),b=edge(1,u,1);return [lerp(a[0],b[0],x),a[1]+.05*Math.sin(Math.PI*x),a[2]]};
  metal.quad(p(v,t),p(v,n),p(vv,n),p(vv,t));
 }
 // Real door shutlines follow the side panels rather than floating off the body.
 const seam=faceBatch(rubber,'DoorShutlines',group), alum=faceBatch(new T.MeshStandardMaterial({color:0x9ca5ab,metalness:.7,roughness:.27,side:T.DoubleSide}),'FlushHandles',group);
 for(const side of [-1,1]){
  const pos=(z,y)=>[side*(width*widthAt(z/length)/2*(y>topAt(z)-.07?.95:.998)+.006),y,z];
  const line=(a,b,w=.010)=>{let [z,y]=a,[zz,yy]=b;seam.quad(pos(z-w,y),pos(z+w,y),pos(zz+w,yy),pos(zz-w,yy))};
  const front=f+.10,back=r-.10,middle=(f+r)*.5;
  for(const z of [front,...(s.cabin>.49?[middle]:[]),back]){
   if(Math.min(Math.abs(z-wheelbase),Math.abs(z+wheelbase))>radius+.06)line([z,topAt(z)-.065],[z+.035,.40],.007);
  }
  for(const z of (s.cabin>.49?[middle-.19,back-.22]:[back-.22])){
   if(z<-length*.32||z>length*.32)continue;
   const y=topAt(z)-.12;
   alum.quad(pos(z-.075,y-.013),pos(z+.075,y-.013),pos(z+.075,y+.016),pos(z-.075,y+.016));
  }
 }
 metal.finish();windows.finish();seals.finish();seam.finish();alum.finish();
 // Body-integrated front/rear sculpted lens assemblies with black housings,
 // white LED segments and red inner light guides. The geometry is original.
 const blackmat=new T.MeshStandardMaterial({color:0x181d22,roughness:.45,metalness:.22,side:T.DoubleSide});
 const lens=new T.MeshStandardMaterial({color:0xd9e6ef,roughness:.17,metalness:.23,envMap:env,envMapIntensity:.5,side:T.DoubleSide});
 const led=new T.MeshStandardMaterial({color:0xf4fbff,roughness:.16,emissive:0xc8e8ff,emissiveIntensity:.42,side:T.DoubleSide});
 const red=new T.MeshStandardMaterial({color:0x8d1221,roughness:.19,metalness:.12,emissive:0xff1736,emissiveIntensity:.25,side:T.DoubleSide});
 const fascia=faceBatch(blackmat,'EndGrille',group), lenses=faceBatch(lens,'HeadlightLenses',group), lights=faceBatch(led,'DaylightGuides',group), stops=faceBatch(red,'TailLightLenses',group);
 // The face sits on the endcap. All embellishment is within original length.
 const pt=(side,x,y,offset=0)=>[x*width,y,side*(length*.5+offset)];
 const patch=(batch,side,xa,xb,ya,yb,dy=0,offset=.003)=>batch.quad(pt(side,xa,ya,offset),pt(side,xb,ya+dy,offset),pt(side,xb,yb+dy,offset),pt(side,xa,yb,offset));
 const tall=['suv','van','pickup'].includes(style),sporty=['coupe','sport'].includes(style);
 const h=topAt(-length*.5), t=topAt(length*.5), lower=tall?.48:.40, half=tall?.22:sporty?.25:.20;
 if(npcFit155)group.userData.signalMount155={x:width*.265,frontY:h-.145,rearY:t-.11,frontZ:-length*.5-.011,rearZ:length*.5+.011};
 patch(fascia,-1,-half,half,lower,lower+(tall?.20:.13));
 for(let k=0;k<4;k++)patch(lenses,-1,-half*.86,half*.86,lower+.024+k*.025,lower+.030+k*.025,0,.006);
 for(const sx of [-1,1]){
  let x0=sx*.13,x1=sx*.345;if(x0>x1)[x0,x1]=[x1,x0];
  const yy=h-.145,delta=sx*.064;
  patch(fascia,-1,x0-.008,x1+.008,yy-.041,yy+.045,delta,.004);
  patch(lenses,-1,x0,x1,yy-.028,yy+.036,delta,.008);
  patch(lights,-1,x0+.015,x1-.015,yy+.019,yy+.032,delta,.011);
  patch(fascia,-1,x0+.065,x1,lower-.008,lower+.052,0,.005);
  patch(stops,1,x0,x1,t-.16,t-.06,-delta,.006);
 }
 patch(fascia,1,-.28,.28,.40,.48,0,.004);
 fascia.finish();lenses.finish();lights.finish();const stop=stops.finish();group.userData.tailMaterial=red;
 return group;
}
