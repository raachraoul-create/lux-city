// Original, opaque glass/concrete facade. One tiled material for every tower
// section; no per-window meshes, reflection camera, texture downloads, or transparency.
export const TOWER_TILE_SIZE=256;
export function curtainWallPixels(){
 const size=TOWER_TILE_SIZE,p=new Uint8Array(size*size*4);
 const clamp=v=>Math.max(0,Math.min(255,Math.round(v)));
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(x+.5)/size,v=(y+.5)/size,blade=Math.min(x,size-1-x),joint=Math.min(y,size-1-y);
  const grain=(((Math.imul(x+33,374761393)^Math.imul(y+47,668265263))>>>12)%7)-3;
  // Crisp metal mullions, fine glass reflection gradient and low horizontal
  // bands; painted sky/urban silhouettes, no live reflection camera.
  const sheen=27*Math.max(0,1-Math.abs(u-v*.36-.28)/.17);
  const horizon=30*Math.exp(-(((v-.33)*8)**2));
  const sky=137+73*v+sheen-horizon+grain;
  let r=sky-20,g=sky+6,b=sky+24;
  if(blade<3||joint<3){r=46;g=55;b=65;}
  else if(blade===3||joint===3){r=214;g=224;b=230;}
  else if(blade<6||joint<6){r=115;g=127;b=139;}
  else if(y<25){r=92+grain;g=103+grain;b=115+grain;}
  else if(y===25||y===26){r=175;g=188;b=196;}
  else if(Math.abs(x-127.5)<1.4){r=115;g=134;b=147;}
  const i=(y*size+x)*4;p[i]=clamp(r);p[i+1]=clamp(g);p[i+2]=clamp(b);p[i+3]=255;
 }return p;
}
export function installCurtainWall(T,material,anisotropy=1){
 const tile=new T.DataTexture(curtainWallPixels(),TOWER_TILE_SIZE,TOWER_TILE_SIZE,T.RGBAFormat);
 tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.magFilter=T.LinearFilter;tile.minFilter=T.LinearMipmapLinearFilter;tile.generateMipmaps=true;tile.anisotropy=anisotropy;tile.needsUpdate=true;
 material.customProgramCacheKey=()=> 'lux-district-curtain-wall-v65';
 material.onBeforeCompile=shader=>{
  shader.uniforms.luxCurtainTile={value:tile};
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
varying vec2 luxCurtainUV;
varying float luxCurtainSide;`).replace('#include <begin_vertex>',`#include <begin_vertex>
vec3 worldFacadePoint=(instanceMatrix*vec4(position,1.0)).xyz;
luxCurtainUV=vec2(abs(normal.x)>.5?worldFacadePoint.z:worldFacadePoint.x,worldFacadePoint.y)*vec2(.435,.305);
luxCurtainSide=abs(normal.y)<.5 ? 1.0:0.0;`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D luxCurtainTile;
varying vec2 luxCurtainUV;
varying float luxCurtainSide;`).replace('#include <color_fragment>',`#include <color_fragment>
if(luxCurtainSide>.5){
 vec3 curtain=texture2D(luxCurtainTile,luxCurtainUV).rgb;
 vec2 cell=floor(luxCurtainUV);
 float tone=fract(sin(dot(cell, vec2(12.9898,78.233)))*43758.5453);
 diffuseColor.rgb*=curtain*mix(1.19,1.32,tone);
}else{diffuseColor.rgb*=.55;}`);
 };
 return tile;
}
// Tower compositions all stay inside the original safe rectangular footprint.
// A grounded podium, stepped glass masses, and dissimilar upper profiles.
export function towerComposition({x,z,w,d,h,arch=0}){
 const podiumH=Math.min(9.6,h*.17),height=h-podiumH,sections=[];
 const add=(start,end,wx,dz,ox=0,oz=0)=>sections.push({x:x+w*ox,z:z+d*oz,w:w*wx,d:d*dz,y:podiumH+height*start,h:height*(end-start)});
 switch(arch%4){
 case 0:add(0,.71,.86,.88);add(.71,.91,.68,.70,.065,-.04);add(.91,1,.48,.54,.065,-.04);break;
 case 1:add(0,.92,.79,.91,-.06,.02);add(.92,1,.62,.70,-.06,.02);break;
 case 2:add(0,.44,.91,.83);add(.44,.77,.77,.73,.045,.02);add(.77,1,.62,.57,-.04,.05);break;
 default:add(0,.61,.90,.76,0,-.05);add(.61,1,.66,.64,.035,.01);break;
 }return {podiumH,sections};
}
