// Original, static city-style reflection lighting for close vehicles.
// This is an authored approximation, not a live cubemap or an external image.
// Equirectangular UV v=1 is north/sky in Three; DataTexture rows go south->north.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
let probe;
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export function cityCarReflection(){
 if(probe)return probe;
 const w=512,h=256,data=new Uint8Array(w*h*4);
 const buildings=Array.from({length:34},(_,i)=>({height:.10+.14*(.5+.5*Math.sin(i*1.927))+.07*(i%7===0),shade:56+30*(.5+.5*Math.sin(i*2.39)),width:.68+.2*Math.sin(i*1.3)}));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const lat=(y/(h-1)-.5)*Math.PI,a=x/w*2*Math.PI;
  const horizon=Math.exp(-(((lat-.04)/.28)**2)),sky=clamp(lat/1.3);
  const road=Math.exp(-(((lat+.30)/.45)**2)),cloud=clamp(.65*Math.sin(a*3+lat*8)+.35*Math.sin(a*8-lat*9)-.22)*.55;
  let rgb=lat>=0?[mix(210,119,sky),mix(224,167,sky),mix(232,222,sky)]:[54+road*40,57+road*44,59+road*46];
  if(lat>=0){rgb=rgb.map((v,k)=>mix(v,[244,246,247][k],cloud*(1-sky*.5)));rgb=rgb.map((v,k)=>v+horizon*[7,4,0][k])}
  // A continuous horizon with alternating stone, glass and greenish streetscape
  // silhouettes. Windows are softly lit, not a repeated studio-white bar.
  const bi=x/w*buildings.length,i=Math.floor(bi),u=bi-i,b=buildings[i];
  if(lat>-.045&&lat<b.height&&u<b.width&&!(i%9===5&&lat>b.height*.55)){
   const stone=i%3!==1,shade=b.shade+8*Math.sin(i*.7);
   const win=(u*5%1)>.25&&(u*5%1)<.70&&((lat+.04)*39%1)>.18&&((lat+.04)*39%1)<.67;
   rgb=stone?(win?[72,104,121]:[shade+31,shade+27,shade+18]):(win?[138,170,186]:[shade-1,shade+18,shade+27]);
  }else if(lat<.09&&lat>-.20&&Math.sin(a*5)> .55&&Math.sin(a*25+lat*13)>.15){
   rgb=[57,77,62];
  }
  const sun=Math.exp(-(((lat-.73)/.12)**2))*Math.pow(Math.max(0,Math.cos(a-1.1)),220);
  rgb=rgb.map((v,k)=>Math.min(255,Math.round(v+sun*[95,82,58][k])));
  const j=(y*w+x)*4;data.set([...rgb,255],j);
 }
 probe=new T.DataTexture(data,w,h,T.RGBAFormat);probe.mapping=T.EquirectangularReflectionMapping;probe.colorSpace=T.SRGBColorSpace;
 probe.minFilter=T.LinearFilter;probe.magFilter=T.LinearFilter;probe.needsUpdate=true;probe.name='OriginalCityVehicleReflection75';return probe;
}
export function normalizedFinishLabel(n=''){return n.replace(/\.\d+$/,'')}
export function paintFinish(m,condition=100){
 const wear=1-clamp(Number(condition)/100);
 // Real lacquer is dielectric over metallic-flake pigment; retain color
 // instead of making every paint surface look like polished bare metal.
 m.envMap=cityCarReflection();m.envMapIntensity=1.02;m.metalness=.26;m.roughness=.29+wear*.20;
 if(m.isMeshPhysicalMaterial){m.clearcoat=.94;m.clearcoatRoughness=.095+wear*.27}
}
export function applyHeroFinish(raw){
 const replaced=new Map(),seen=new Set(),env=cityCarReflection();
 raw.traverse(o=>{if(!o.isMesh)return;
  function convert(m){
   if(!m)return m;if(replaced.has(m))return replaced.get(m);if(seen.has(m))return m;seen.add(m);
   const n=normalizedFinishLabel(m.name);
   if(n.startsWith('Paint_')&&!m.isMeshPhysicalMaterial){
    const physical=new T.MeshPhysicalMaterial();
    T.MeshStandardMaterial.prototype.copy.call(physical,m);physical.name=m.name;replaced.set(m,physical);m=physical;seen.add(m);
   }
   if(n.startsWith('Paint_'))paintFinish(m);
   else if(/^Glass/.test(n)){
    m.envMap=env;m.envMapIntensity=1.02;m.roughness=.095;m.metalness=.12;
    // Keep source transparency and cabin; a subtle blue-grey tint gives glass
    // a Fresnel edge instead of the former flat black/white appearance.
    m.color.setHex(n.startsWith('Glass_Dark')?0x243840:0x9caeb6);
    if(m.transparent)m.opacity=n.startsWith('Glass_Dark')?.78:.35;
   }else if(/^Lens/.test(n)){
    m.envMap=env;m.envMapIntensity=.66;m.roughness=.11;m.metalness=.08;
   }else if(/^(Chrome|Alloy|Mirror|Reflector|Satin|Alu|Disc|Steel|Caliper)/.test(n)){
    m.envMap=env;m.envMapIntensity=.85;
    if(/^Chrome|^Mirror|^Reflector/.test(n))m.roughness=.16;
    else if(/^Alloy/.test(n))m.roughness=Math.max(.23,m.roughness);
   }else if(/^Tyre|^Sidewall|^Tread/.test(n)){
    // Retain original authored tread and sidewall maps; do not make rubber shiny.
    m.roughness=.90;m.metalness=0;
   }
   m.needsUpdate=true;return m
  }
  o.material=Array.isArray(o.material)?o.material.map(convert):convert(o.material)
 });
 for(const old of replaced.keys())old.dispose();
}
