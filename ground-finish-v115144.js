import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
// Local CC0 PBR assets. The three existing diffuse canvases are repainted, not
// duplicated. Only a desktop high-quality setting may attach one 256px map.
const prefix='./assets/surface/';
const files={asphalt:'asphalt-diffuse-v144.jpg',paving:'paving-diffuse-v144.jpg',grass:'grass-color-v144.jpg',normal:'asphalt-normal-v144.png'};
let q=setInterval(()=>{const W=window.LuxWorld;if(!W?.roadSurfaceMaterials?.[0]?.map||!W.roadWalkTexture||!W.terrainGrassTexture)return;clearInterval(q);init(W)},180);
function init(W){
 if(window.LuxGroundFinish144)return;
 const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900,roads=W.roadSurfaceMaterials,road=roads[0].map,walk=W.roadWalkTexture,grass=W.terrainGrassTexture;
 const loaded={asphalt:false,paving:false,grass:false,normal:false},errors={};let normal=null,normalLoading=false,normalAttached=false,quality=window.LuxSmooth1080?.quality||'balanced',weather=window.LuxWeather770?.state||'unknown';
 function image(key){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Textur nicht geladen'));img.src=prefix+files[key]})}
 function paint(key,tex,size,repeat=null){return image(key).then(img=>{const c=tex.image;if(img.naturalWidth!==size||img.naturalHeight!==size||c?.width!==size||c?.height!==size||!c.getContext)throw Error('Texturgröße');const ctx=c.getContext('2d',{alpha:false});ctx.drawImage(img,0,0,size,size);if(repeat!==null)tex.repeat.set(repeat,repeat);tex.needsUpdate=true;loaded[key]=true;if(key==='grass')window.LuxWeather770?.refreshGroundTexture?.();return true}).catch(e=>{errors[key]=String(e.message||e);return false})}
 function normalStrength(){return weather==='snow'?.16:weather==='rain'?.28:.45}
 function setWeather(next){weather=next;if(normalAttached)for(const m of roads)m.normalScale.setScalar(normalStrength())}
 function detach(){if(!normalAttached)return;for(const m of roads){if(m.normalMap===normal){m.normalMap=null;m.needsUpdate=true}}normalAttached=false;normal?.dispose()}
 function attach(){if(!normal||normalAttached||mobile||quality!=='high')return;normal.needsUpdate=true;for(const m of roads){m.normalMap=normal;m.normalScale.setScalar(normalStrength());m.needsUpdate=true}normalAttached=true}
 function setQuality(level){quality=level;if(mobile||level!=='high'){detach();return}if(normal){attach();return}if(normalLoading)return;normalLoading=true;image('normal').then(img=>{if(img.naturalWidth!==256||img.naturalHeight!==256)throw Error('Normalmap-Größe');normal=new T.Texture(img);normal.wrapS=normal.wrapT=T.RepeatWrapping;normal.magFilter=T.LinearFilter;normal.minFilter=T.LinearMipmapLinearFilter;normal.generateMipmaps=true;normal.anisotropy=Math.min(4,W.renderer.capabilities.getMaxAnisotropy?.()||1);normal.colorSpace=T.NoColorSpace;normal.needsUpdate=true;loaded.normal=true;attach()}).catch(e=>{errors.normal=String(e.message||e)}).finally(()=>{normalLoading=false})}
 window.LuxGroundFinish144={version:'11.5.144',setQuality,setWeather,report(){return{loaded:{...loaded},errors:{...errors},mobile,quality,normalAttached,normalStrength:normalStrength(),sizes:[road.image.width,walk.image.width,grass.image.width],grassRepeat:[grass.repeat.x,grass.repeat.y],normalSize:normal?[normal.image.width,normal.image.height]:null}}};
 // The old canvases remain as a seamless offline fallback. Do not retain the
 // decoded source Image objects; the three existing canvases are the textures.
 Promise.all([paint('asphalt',road,512),paint('paving',walk,512),paint('grass',grass,320,250)]).then(()=>setQuality(window.LuxSmooth1080?.quality||quality));
 setQuality(quality);
}
