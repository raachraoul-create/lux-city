// Shared linear-light tone channels: staggered terracotta brick (R), lime plaster (G).
// The 2.048 m tile loops without an edge seam and its mip levels temper distant detail.
export const MASONRY_SIZE=128, MASONRY_REPEAT=1/2.048;
export function makeMasonryPixels(){
 const pixels=new Uint8Array(MASONRY_SIZE*MASONRY_SIZE*4);
 const noise=(x,y)=>(Math.imul(x+23,374761393)^Math.imul(y+71,668265263))>>>0;
 const byte=n=>Math.max(0,Math.min(255,Math.round(n)));
 for(let y=0;y<MASONRY_SIZE;y++)for(let x=0;x<MASONRY_SIZE;x++){
  const row=y>>4, cx=(x+16*(row%2))%128, dx=cx%32, dy=y%16;
  const seed=noise(cx>>5,row), fleck=((noise(x,y)>>>13)%17)-8;
  const variance=(seed%33)-16;
  const brick=dy===0||dx===0?94+fleck:dy===1||dx===1?116+fleck:
   dy===15?148+fleck+variance*.3:133+variance+fleck*.55;
  const grain=128+fleck+3*Math.sin(x*Math.PI/16)*Math.cos(y*Math.PI/16);
  const i=(y*MASONRY_SIZE+x)*4;
  pixels[i]=byte(brick);pixels[i+1]=byte(grain);pixels[i+2]=128;pixels[i+3]=255;
 }
 return pixels;
}

export function installMasonryFinish(T,material){
 const tile=new T.DataTexture(makeMasonryPixels(),MASONRY_SIZE,MASONRY_SIZE,T.RGBAFormat);
 tile.wrapS=tile.wrapT=T.RepeatWrapping;
 tile.magFilter=T.LinearFilter;tile.minFilter=T.LinearMipmapLinearFilter;tile.generateMipmaps=true;
 tile.needsUpdate=true;
 material.customProgramCacheKey=()=> 'lux-district-masonry-v1';
 material.onBeforeCompile=shader=>{
  shader.uniforms.luxMasonryTile={value:tile};
  shader.vertexShader=shader.vertexShader
   .replace('#include <common>',`#include <common>
attribute float luxMasonryMode;
varying vec2 vLuxMasonryUV;
varying float vLuxMasonryMode;`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
vec3 masonryPoint = (instanceMatrix * vec4(position, 1.0)).xyz;
vLuxMasonryUV = vec2(abs(normal.x) > 0.5 ? masonryPoint.z : masonryPoint.x, masonryPoint.y) * ${MASONRY_REPEAT};
vLuxMasonryMode = abs(normal.y) > 0.5 ? 0.0 : luxMasonryMode;`);
  shader.fragmentShader=shader.fragmentShader
   .replace('#include <common>',`#include <common>
uniform sampler2D luxMasonryTile;
varying vec2 vLuxMasonryUV;
varying float vLuxMasonryMode;`)
   .replace('#include <color_fragment>',`#include <color_fragment>
if(vLuxMasonryMode > 0.5){
 vec2 surface = texture2D(luxMasonryTile, vLuxMasonryUV).rg;
 float terracotta = step(1.5, vLuxMasonryMode);
 diffuseColor.rgb *= 1.0 + mix((surface.g - 0.502) * 0.40, (surface.r - 0.502) * 1.02, terracotta);
}`);
 };
 return tile;
}
