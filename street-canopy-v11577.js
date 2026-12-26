// Original authored foliage atlas and crossed-card canopy. This asset is
// generated locally, with no external photos, logos or per-tree downloads.
// Texture is opaque alpha-tested leaves on clear gaps, rather than a solid
// polygonal "ball"; all foliage meshes retain one static batch per chunk.
export const LEAF_ATLAS_SIZE=256;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function leafAtlas(size=LEAF_ATLAS_SIZE){
 const out=new Uint8Array(size*size*4);let seed=0x5bad7e11;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 // Neutral pale values in all pixels avoid black fringe when mipmapped.
 for(let i=0;i<out.length;i+=4){out[i]=out[i+1]=out[i+2]=204}
 const clusters=[];
 for(let i=0;i<18;i++){
  const a=i/18*Math.PI*2+(rnd()-.5)*.24,r=.22+.14*rnd();
  clusters.push([.5+Math.cos(a)*r,.5+Math.sin(a)*r,.055+.035*rnd()]);
 }
 clusters.push([.5,.5,.16],[.39,.51,.12],[.63,.43,.115]);
 // Thin tapered, differently angled individual leaf silhouettes. Cluster
 // centres and leaves are seeded: repeatable, irregular and seam free.
 for(let i=0;i<740;i++){
  const [cx,cy,r]=clusters[i%clusters.length],a=rnd()*Math.PI*2,dist=r*Math.sqrt(rnd());
  const x=(cx+Math.cos(a)*dist)*size,y=(cy+Math.sin(a)*dist)*size;
  const rx=(2.0+rnd()*3.8)*size/128,ry=(1.1+rnd()*2.2)*size/128;
  const turn=a+rnd()*1.75,co=Math.cos(turn),si=Math.sin(turn);
  const maxR=Math.ceil(Math.max(rx,ry)+1),tone=clamp(168+Math.round(rnd()*74),0,255);
  for(let py=Math.max(0,Math.floor(y)-maxR);py<Math.min(size,Math.ceil(y)+maxR);py++)for(let px=Math.max(0,Math.floor(x)-maxR);px<Math.min(size,Math.ceil(x)+maxR);px++){
   const dx=px+.5-x,dy=py+.5-y,u=(dx*co+dy*si)/rx,v=(-dx*si+dy*co)/ry;
   // Convex pointed leaf with asymmetrical folded central vein.
   const edge=u*u+Math.pow(Math.abs(v),1.5);if(edge>1)continue;
   const n=(px+py*size)*4,k=clamp(Math.round(tone+8*(u-v)-((Math.abs(v)<.08)?16:0)-12*edge),0,255);
   out[n]=out[n+1]=out[n+2]=k;out[n+3]=255;
  }
 }
 return out;
}
export function canopyGeometry(T,mobile=false){
 const p=[],n=[],uv=[],ix=[];
 // Vertical leaves viewed from the street plus crossing tilted leaves that
 // keep the crown from appearing empty from balcony and aerial cameras.
 const vertical=mobile?4:6;
 const angles=Array.from({length:vertical},(_,i)=>[i*Math.PI/vertical,0]);
 angles.push([Math.PI*.31,Math.PI*.36],[Math.PI*.83,-Math.PI*.36]);
 for(const [yaw,pitch] of angles){
  const co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const right=[co,0,-si],up=[si*sp,cp,co*sp];
  const base=p.length/3,scale=.99;
  for(const [a,b] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){
   const point=right.map((r,j)=>(a*r+b*up[j])*scale);p.push(...point);
   // Approximate an outward curved crown normal, never the card normal.
   // Shared upward bias keeps intersecting planes from reading as black seams.
   const nx=point[0]*1.3,ny=.62+point[1]*.70,nz=point[2]*1.3,len=Math.hypot(nx,ny,nz);
   n.push(nx/len,ny/len,nz/len);uv.push(a+.5,b+.5);
  }
  ix.push(base,base+1,base+2,base,base+2,base+3);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeBoundingBox();g.computeBoundingSphere();return g;
}
export function canopyMaterial(T,anisotropy=1){
 const bytes=leafAtlas(),tex=new T.DataTexture(bytes,LEAF_ATLAS_SIZE,LEAF_ATLAS_SIZE,T.RGBAFormat);
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=Math.min(4,Math.max(1,anisotropy));tex.needsUpdate=true;
 const material=new T.MeshStandardMaterial({color:0xffffff,map:tex,roughness:.96,metalness:0,alphaTest:.40,side:T.DoubleSide});
 // These normals describe the volume, not the side of a flat leaf card.
 // Revert Three's normal flip on back faces; alpha-test still depth writes.
 material.customProgramCacheKey=()=> 'lux-street-canopy-volume-normal-v77';
 material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
#ifdef DOUBLE_SIDED
normal *= faceDirection;
nonPerturbedNormal *= faceDirection;
#endif`)};
 material.name='LuxCityStreetCanopy77';return material;
}
