// Original, seamless residential surface maps with metre-scaled UVs. Stable
// per-building finishes (no simulation RNG), shared materials and textures.
export const SURFACE_SIZE=256;
const clamp=(v,a=0,b=255)=>Math.max(a,Math.min(b,v));
const mod=(a,b)=>((a%b)+b)%b;
const hash=(x,y,k=0)=>{let n=Math.imul(x+8191,374761393)^Math.imul(y+16381,668265263)^Math.imul(k+37,2246822519);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295};
function noise(x,y,cells,k){
 const u=x*cells,v=y*cells,ix=Math.floor(u),iy=Math.floor(v),fx=u-ix,fy=v-iy,tx=fx*fx*(3-2*fx),ty=fy*fy*(3-2*fy),get=(a,b)=>hash(mod(a,cells),mod(b,cells),k);
 const a=get(ix,iy)*(1-tx)+get(ix+1,iy)*tx,b=get(ix,iy+1)*(1-tx)+get(ix+1,iy+1)*tx;return a*(1-ty)+b*ty;
}
const configs={
 plaster:{tile:2,roughness:.88,bump:.018},
 brick:{tile:1.6,roughness:.90,bump:.036},
 limestone:{tile:1.6,roughness:.86,bump:.028},
 panel:{tile:2,roughness:.68,bump:.018},
 timber:{tile:1.44,roughness:.76,bump:.024},
 tile:{tile:1.68,roughness:.86,bump:.042},
 slate:{tile:1.68,roughness:.81,bump:.027},
 membrane:{tile:2,roughness:.94,bump:.010}
};
export const FINISHES=Object.freeze({
 plaster:configs.plaster,brick:configs.brick,limestone:configs.limestone,panel:configs.panel,timber:configs.timber,
 tile:configs.tile,slate:configs.slate,membrane:configs.membrane
});
function joints(u,v,cols,rows,shift=.5,gapX=.045,gapY=.075){
 const row=Math.floor(v*rows),x=u*cols+(row%2)*shift,col=Math.floor(x),fx=x-col,fy=v*rows-row;
 const a=Math.min(fx,1-fx)/gapX,b=Math.min(fy,1-fy)/gapY;
 return {edge:Math.min(a,b),fx,fy,gap:a<.5||b<.5,variation:hash(mod(col,cols),mod(row,rows),31)};
}
// RGBA color luminance + height. Each feature repeats exactly at integer UV;
// no large synthetic crack or random ungrounded imagery.
export function residentialPixels(kind,size=SURFACE_SIZE){
 if(!configs[kind]||!Number.isInteger(size)||size<16||size>512)throw Error('unknown residential finish or invalid size');
 const color=new Uint8Array(size*size*4),height=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,micro=hash(x,y,11)-.5,slow=noise(u,v,4,8)-.5,medium=noise(u,v,23,19)-.5;
  let l,h,rgb=null;
  if(kind==='plaster'){
   l=232+slow*15+medium*14+micro*18;h=170+medium*25+micro*30;
  }else if(kind==='brick'||kind==='limestone'){
   const stone=kind==='limestone',j=joints(u,v,stone?4:6,stone?8:20,.5,stone?.04:.035,stone?.045:.085);
   if(j.gap){l=stone?181:168;h=38+micro*9;rgb=(stone?[156,151,142]:[177,167,150]).map(c=>c+micro*12)}
   else{const variation=(j.variation-.5)*(stone?27:42),edge=clamp(j.edge,0,1.3)/1.3;
    l=(stone?224:220)+variation+slow*10+medium*(stone?15:22)+micro*(stone?15:20)-((1-edge)*31);h=96+edge*116+medium*20+micro*15;rgb=(stone?[218,207,187]:[174,113,89]).map(c=>c*(l/220))}
  }else if(kind==='panel'||kind==='membrane'){
   const j=joints(u,v,kind==='panel'?2:1,kind==='panel'?4:2,0,.026,.032);
   l=j.gap?120:212+(j.variation-.5)*16+slow*12+micro*7;h=j.gap?42:200+medium*3;
  }else if(kind==='timber'){
   const p=u*8,col=Math.floor(p),f=p-col,grain=Math.sin(2*Math.PI*(u*96+noise(u,v,4,77)*1.3))*.45+Math.sin(2*Math.PI*u*176)*.16;
   const seam=Math.min(f,1-f)<.035;
   l=seam?99:206+(hash(col,0,44)-.5)*29+grain*21+slow*9+micro*8;h=seam?40:188+grain*27+micro*4;
  }else{
   const j=joints(u,v,kind==='tile'?6:4,6,.5,.055,.07);
   const ridge=kind==='tile'?Math.sin(Math.PI*j.fx):0;
   l=j.gap?111:183+j.variation*24+ridge*28+micro*11+(1-j.fy)*9;
   h=j.gap?36:116+ridge*99+(1-j.fy)*20+micro*8;
  }
  const i=(y*size+x)*4;for(const k of[0,1,2]){color[i+k]=Math.round(clamp(rgb?rgb[k]:l));height[i+k]=Math.round(clamp(h))}color[i+3]=height[i+3]=255;
 }
 return {color,height};
}
export function glassReflectionPixels(size=64){
 const p=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/(size-1),v=y/(size-1),sky=0.76+0.20*v,glare=Math.pow(Math.max(0,1-Math.abs(u-v*.42-.24)*2.8),6)*.055,edge=.88+.12*Math.sin(Math.PI*u);
  const c=Math.round(clamp(255*(sky+glare)*edge));
  const i=(y*size+x)*4;p[i]=p[i+1]=p[i+2]=c;p[i+3]=255;
 }
 return p;
}
export function finishChoice(style,index){
 const k=mod(index,12);
 if(style===2||style===3){if(k%4===0)return{kind:'panel',color:0x9ca5a9};if(k%4===1)return{kind:'timber',color:0xb98d63};if(k%4===2)return{kind:'limestone',color:0xd9cdb7};return{kind:'plaster',color:0xe1e4dc}}
 if(k%4===0)return{kind:'brick',color:0xb7755e};
 if(k%4===1)return{kind:'plaster',color:0xc9d8c8};
 if(k%4===2)return{kind:'limestone',color:0xd8c8ae};
 return{kind:'plaster',color:0xe9d7c8};
}
export function roofChoice(style,index){
 if(style===2)return{kind:'membrane',color:0x50565a};
 if(style===3||index%3===1)return{kind:'slate',color:0x596068};
 return{kind:'tile',color:index%2===0?0x945743:0x72453d};
}
// Project each actual face in metres, not arbitrary house-wide UVs. Roof
// slopes follow the face tangent, so tiles retain dimensions on sloped sides.
export function metreUV(T,geometry,kind){
 const size=configs[kind]?.tile;if(!size)throw Error('unknown UV finish');
 const p=geometry.attributes.position,n=geometry.attributes.normal,uv=geometry.attributes.uv||new T.BufferAttribute(new Float32Array(p.count*2),2);
 const v=new T.Vector3(),normal=new T.Vector3(),uAxis=new T.Vector3(),vAxis=new T.Vector3(),up=new T.Vector3(0,1,0);
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);normal.fromBufferAttribute(n,i).normalize();
  if(Math.abs(normal.y)>.999){uv.setXY(i,v.x/size,v.z/size);continue}
  uAxis.crossVectors(up,normal).normalize();vAxis.crossVectors(normal,uAxis).normalize();
  uv.setXY(i,v.dot(uAxis)/size,v.dot(vAxis)/size);
 }
 geometry.setAttribute('uv',uv);uv.needsUpdate=true;return geometry;
}
export function residentialMaterialBank(T,mobile,anisotropy){
 const textures=new Map(),materials=new Map(),counts={};
 function texture(pixels,size,srgb){
  const t=new T.DataTexture(pixels,size,size,T.RGBAFormat);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=anisotropy;t.needsUpdate=true;return t;
 }
 function get(choice){
  const {kind,color}=choice,key=kind+':'+color;if(!textures.has(kind)){
   const p=residentialPixels(kind);textures.set(kind,{map:texture(p.color,SURFACE_SIZE,true),bump:mobile?null:texture(p.height,SURFACE_SIZE,false)});
  }
  if(!materials.has(key)){const q=textures.get(kind),opts={map:q.map,color:kind==="brick"||kind==="limestone"?0xffffff:color,roughness:configs[kind].roughness,metalness:kind==='panel'?.08:0};
   if(q.bump){opts.bumpMap=q.bump;opts.bumpScale=configs[kind].bump}
   const m=new T.MeshStandardMaterial(opts);m.name='LuxResidential89-'+key;materials.set(key,m);}
  return materials.get(key);
 }
 function assign(style,index){const wall=finishChoice(style,index),roof=roofChoice(style,index);counts[wall.kind]=(counts[wall.kind]||0)+1;return{wall,roof,wallMaterial:get(wall),roofMaterial:get(roof)};}
 const reflection=texture(glassReflectionPixels(),64,true);reflection.wrapS=reflection.wrapT=T.ClampToEdgeWrapping;
 return{assign,get,reflection,counts,report:()=>({textures:[...textures.keys()],uniqueSurfaceMaps:textures.size,uniqueBumpMaps:mobile?0:textures.size,materials:materials.size,textureSize:SURFACE_SIZE,reflectionSize:64,counts:{...counts},mobile})};
}
