// Original seamless diffuse textures in physical existing road scale.
// 512px for 5.2m asphalt / 2.45m paving; no extra per-material sampler.
import {roadProjection} from './road-geometry-v1153.js';
export const STREET_FINISH_SIZE=512;
export const KERB_REPEAT_M=4; // four actual 1m granite/concrete blocks
function hash(x,y,seed=0){let a=(Math.imul(x+23+seed,374761393)^Math.imul(y+71-seed,668265263))>>>0;a=Math.imul(a^(a>>>13),1274126177);return ((a^(a>>>16))>>>0)/4294967296;}
const wrap=(n,p)=>((n%p)+p)%p;
function noise(x,y,spacing,seed=0){const p=512/spacing,ix=Math.floor(x/spacing),iy=Math.floor(y/spacing),u=x/spacing-ix,v=y/spacing-iy,s=u*u*(3-2*u),t=v*v*(3-2*v),a=hash(wrap(ix,p),wrap(iy,p),seed),b=hash(wrap(ix+1,p),wrap(iy,p),seed),c=hash(wrap(ix,p),wrap(iy+1,p),seed),d=hash(wrap(ix+1,p),wrap(iy+1,p),seed);return (a+(b-a)*s)*(1-t)+(c+(d-c)*s)*t-.5;}
const clamp=n=>Math.max(0,Math.min(255,Math.round(n)));
export function streetFinishPixels126(kind){
 const n=STREET_FINISH_SIZE,out=new Uint8ClampedArray(n*n*4),walk=kind==='walk';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4,g=hash(x,y,3)-.5;let tone,r=0,b=0;
  if(walk){
   // Modern staggered .41 x .31 m pavers, joints are ~7–9 mm. Contrast
   // comes from mineral grain, subtle chamfer and per-block tonal variation.
   const row=Math.floor(y/64),u=wrap(x+(row%2)*n/12,n),col=Math.floor(u*6/n),dx=(u*6/n-col)*n/6,dy=y%64,w=n/6,stone=hash(col,row,11)-.5;
   const edge=Math.min(dx,w-dx,dy,64-dy),mineral=5*noise(x,y,8,7)+9*noise(x,y,32,8);
   if(edge<1.6)tone=120+g*15+mineral;
   else {const bevel=(dx<3||dy<3)?17:(dx>w-3||dy>61)?-12:0;const pore=g<-.46?-12:g>.46?8:0;tone=200+34*stone+bevel+g*17+mineral+pore;}
   r=4+stone*6;b=-5-stone*6;
  }else{
   // Asphalt fine aggregate, coarser fragments and slow tonal weathering.
   // Subtle 1–3cm mineral chips, no artificial potholes or markings.
   const small=hash(wrap(x,512),wrap(y,512),17),cell=hash(x>>1,y>>1,19),cluster=hash(x>>2,y>>2,29);
   const chip=cell>.87?(small>.55?20:7):cell<.10?-15:0;
   const lithic=cluster>.91?9:cluster<.08?-8:0,pores=small<.036?-22:small>.97?13:0;
   tone=182+g*16+chip+lithic+pores+noise(x,y,16,30)*13+noise(x,y,64,33)*24+noise(x,y,128,39)*18;
   r=-1;b=2;
  }
  out[i]=clamp(tone+r);out[i+1]=clamp(tone);out[i+2]=clamp(tone+b);out[i+3]=255;
 }
 return out;
}
export function kerbPixels126(){
 const w=512,h=128,px=new Uint8ClampedArray(w*h*4);
 // V upper .50-1: real 20cm top; lower .0-.50: inner vertical face.
 // U repeats every four actual one-meter blocks, seamless period.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,block=x>>7,u=x&127,top=y>=64,v=y%64,grain=hash(x,y,91)-.5,stone=hash(block,1,93)-.5;
  let tone=top?198:180;tone+=stone*30+grain*21;
  const mineral=hash(x>>1,y>>1,92);if(mineral<.09)tone-=15;else if(mineral>.91)tone+=12;
  // Mortar seam lies in the same U on top and side; stone sides have
  // a gentle darkened bottom and brighter upper chamfer.
  if(u<1.5||u>126.5)tone=116+grain*16;
  else if(u<3||u>124.5)tone+=u<3?18:-13;
  if(top){if(v<4)tone-=12;if(v>58)tone+=13;}
  else {tone-=17*Math.pow(1-v/63,2);if(v>58)tone+=12;}
  px[i]=clamp(tone+5);px[i+1]=clamp(tone+3);px[i+2]=clamp(tone-4);px[i+3]=255;
 }
 return px;
}
export function makeKerbTexture126(T,mobile=false,maxAnisotropy=4){
 const t=new T.DataTexture(kerbPixels126(),512,128,T.RGBAFormat);
 t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.wrapT=T.ClampToEdgeWrapping;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;
 t.anisotropy=Math.min(mobile?2:4,maxAnisotropy||1);t.needsUpdate=true;return t;
}
export function roadArcCache126(roads){
 const m=new Map();for(const r of roads){const pts=r.closed?[...r.pts,r.pts[0]]:r.pts,dist=[0];for(let i=1;i<pts.length;i++)dist.push(dist.at(-1)+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));m.set(r.name,{pts,dist,total:dist.at(-1),closed:r.closed});}return m;
}
function arcAt(q,x,z){const p=roadProjection(q.pts,x,z);if(!p)return 0;const i=Math.min(q.pts.length-2,Math.floor(p.index));return q.dist[i]+(p.index-i)*(q.dist[i+1]-q.dist[i]);}
export function kerbSpanUV126(cache,p,face=false){
 const q=cache.get(p.road);let a=q?arcAt(q,p.a[0],p.a[1]):0,b=q?arcAt(q,p.d[0],p.d[1]):Math.hypot(p.a[0]-p.d[0],p.a[1]-p.d[1]);
 if(q?.closed&&b<a&&a-b>q.total*.5)b+=q.total;
 const repeat=q?.closed?q.total/Math.max(1,Math.round(q.total/KERB_REPEAT_M)):KERB_REPEAT_M,u=a/repeat,v=b/repeat;
 // Texture V .03–.47 on side, .53–.97 on top, same continuous seam pitch.
 return face?[u,.03,u,.47,v,.47,v,.03]:[u,.53,u,.97,v,.97,v,.53];
}
export function localKerbUV126(vertices){
 const [a,b,c,d]=vertices,face=Math.abs(a[0]-b[0])<1e-6&&Math.abs(a[2]-b[2])<1e-6;
 const us=[a[2]/KERB_REPEAT_M,b[2]/KERB_REPEAT_M,c[2]/KERB_REPEAT_M,d[2]/KERB_REPEAT_M];
 const vs=face?[.03,.47,.47,.03]:[.53,.97,.97,.53];
 return us.flatMap((u,i)=>[u,vs[i]]);
}
// Existing .07 m grass slit came from the curb inner edge offset. Move only
// the two *lower visible face* vertices towards the existing asphalt edge.
// Keep exact upper edge, all paths, footprints, indices and collision data.
export function kerbFoot126(inner,outer){
 const x=inner[0]-outer[0],z=inner[1]-outer[1],len=Math.hypot(x,z)||1;
 return [inner[0]+x/len*.073,inner[1]+z/len*.073];
}
export function localKerbVisualPositions126(source,laneX){
 const v=source.slice();
 for(let i=0;i<v.length;i+=12){const vertical=Math.abs(v[i]-v[i+3])<1e-6&&Math.abs(v[i+2]-v[i+5])<1e-6&&Math.abs(v[i+1]-v[i+4])>.02;if(!vertical)continue;
  const side=Math.sign(v[i]-laneX);v[i]-=side*.073;v[i+1]=.092;v[i+9]-=side*.073;v[i+10]=.092;
 }
 return v;
}
