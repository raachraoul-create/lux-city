// Original evergreen needle silhouettes: irregular branch tiers and hundreds
// of tapered sprays, never the former solid triangular cone.
export const PINE_SIZE=256;
export function pineAtlas(size=PINE_SIZE){
 const a=new Uint8Array(size*size*4);for(let i=0;i<a.length;i+=4)a[i]=a[i+1]=a[i+2]=185;
 let seed=0x9dab37;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const dab=(x,y,rx,ry,angle,v)=>{const co=Math.cos(angle),si=Math.sin(angle),r=Math.ceil(Math.max(rx,ry)+1);for(let j=Math.max(0,Math.floor(y)-r);j<Math.min(size,Math.ceil(y)+r);j++)for(let i=Math.max(0,Math.floor(x)-r);i<Math.min(size,Math.ceil(x)+r);i++){const dx=i+.5-x,dy=j+.5-y,u=(dx*co+dy*si)/rx,t=(-dx*si+dy*co)/ry;if(u*u+Math.abs(t)**1.5>1)continue;const q=(j*size+i)*4,tone=Math.max(0,Math.min(255,Math.round(v-13*(u*u+t*t)+7*u)));a[q]=a[q+1]=a[q+2]=tone;a[q+3]=255}};
 for(let k=0;k<12;k++){const height=.12+k*.073,width=.43*(1-height)**.82+.016,n=140-k*5;for(const side of [-1,1])for(let j=0;j<n;j++){const t=rnd()**.88;let x=(.5+side*t*width+(rnd()-.5)*.045*(1-t))*size,y=(height-.035*t+(rnd()-.5)*(.067-.015*t))*size;dab(x,y,(2.3+rnd()*3.5)*size/256,(1.0+rnd()*1.7)*size/256,side*(-.26+rnd()*.50),153+rnd()*90)}}
 for(let y=Math.floor(size*.16);y<size*.91;y++)for(let x=Math.floor(size*.491);x<size*.509;x++){const q=(y*size+x)*4;if(!a[q+3]){a[q]=a[q+1]=a[q+2]=155;a[q+3]=255}}
 return a;
}
export function pineGeometry(T,mobile){
 // Upright branch-silhouette planes preserve a conical evergreen outline.
 // Tilted broadleaf cards would make unnatural horizontal spikes on pines.
 const p=[],n=[],uv=[],ix=[],count=mobile?4:6;
 for(let k=0;k<count;k++){const a=k*Math.PI/count,c=Math.cos(a),s=Math.sin(a),base=p.length/3;
  for(const [x,y] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){p.push(x*c*2.7,y*3.2,-x*s*2.7);const nx=x*c,ny=.42+y*.25,nz=-x*s,len=Math.hypot(nx,ny,nz);n.push(nx/len,ny/len,nz/len);uv.push(x+.5,y+.5)}ix.push(base,base+1,base+2,base,base+2,base+3);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeBoundingBox();g.computeBoundingSphere();return g;
}
export function pineMaterials(T,colors,anisotropy=1){const tex=new T.DataTexture(pineAtlas(),PINE_SIZE,PINE_SIZE,T.RGBAFormat);tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=Math.min(4,anisotropy);tex.needsUpdate=true;return colors.map(color=>{const m=new T.MeshStandardMaterial({color,map:tex,roughness:.96,alphaTest:.40,side:T.DoubleSide});m.name='LuxPineFoliage83';m.customProgramCacheKey=()=> 'lux-pine-volume-normal-v83';m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal *= faceDirection;\nnonPerturbedNormal *= faceDirection;\n#endif`)};return m;});}
