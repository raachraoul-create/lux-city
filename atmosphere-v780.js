import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {cloudPixels,skyState,lampSources,closestLampSources} from './atmosphere-plan-v11598.js?b=20261229v143';
let q=setInterval(()=>{if(!window.LuxWorld?.scene||!window.LuxLife||!(window.LuxWeather770||window.LuxWeather560))return;clearInterval(q);try{init()}catch(e){console.warn('Lux atmospheric sky unavailable',e)}},260);
function init(){
 const W=LuxWorld,S=W.scene,L=LuxLife,weather=window.LuxWeather770||window.LuxWeather560,mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
 const old=S.getObjectByName('LuxAtmosphere780');if(old)S.remove(old);const root=new T.Group();root.name='LuxAtmosphere780';S.add(root);
 const size=mobile?128:256,cloudTex=new T.DataTexture(cloudPixels(size),size,size,T.RGBAFormat);cloudTex.colorSpace=T.NoColorSpace;cloudTex.wrapS=cloudTex.wrapT=T.RepeatWrapping;cloudTex.generateMipmaps=true;cloudTex.minFilter=T.LinearMipmapLinearFilter;cloudTex.magFilter=T.LinearFilter;cloudTex.needsUpdate=true;
 // A single camera-centred sky surface: no expensive postprocessing, reflection
 // renderer, or per-pixel noise loops. The original cloud tile is sampled once.
 const uniform={uHorizon:{value:new T.Color(0xa6c9df)},uZenith:{value:new T.Color(0x507faf)},uCloudTint:{value:new T.Color(0xf0f0ee)},uSun:{value:new T.Vector3(0,1,0)},uCloud:{value:cloudTex},uCover:{value:.1},uOvercast:{value:0},uLight:{value:1},uTwilight:{value:0},uWind:{value:0}};
 const skyMat=new T.ShaderMaterial({uniforms:uniform,side:T.BackSide,depthWrite:false,depthTest:false,toneMapped:false,
 vertexShader:`varying vec3 vDirection;void main(){vDirection=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.0);}`,
 fragmentShader:`varying vec3 vDirection;uniform vec3 uHorizon,uZenith,uCloudTint,uSun;uniform sampler2D uCloud;uniform float uCover,uOvercast,uLight,uTwilight,uWind;
 void main(){vec3 d=normalize(vDirection);float h=clamp(d.y,0.0,1.0),vertical=smoothstep(0.0,0.78,h);vec3 c=mix(uHorizon,uZenith,vertical);float sd=max(0.0,dot(d,uSun));float sunHeight=smoothstep(-0.035,0.09,uSun.y),clear=1.0-uOvercast;
 float warm=pow(sd,9.0)*(1.0-smoothstep(0.05,0.60,h))*uTwilight*clear;
 c+=vec3(0.18,0.075,0.025)*warm;float sunsetBelt=uTwilight*clear*smoothstep(0.0,0.045,h)*(1.0-smoothstep(0.08,0.64,h));c=mix(c,vec3(0.60,0.30,0.18),sunsetBelt*0.52);float glow=pow(sd,40.0)*sunHeight*clear;float disk=smoothstep(0.99963,0.99990,sd)*sunHeight*clear;
 c+=vec3(0.30,0.22,0.15)*glow;vec2 uv=0.25*d.xz/(h+0.32)+vec2(uWind,uWind*0.41);vec2 n=texture2D(uCloud,uv).rg;float threshold=0.75-uCover*0.51,detail=(n.g-0.5)*0.08;float layer=smoothstep(threshold-0.07,threshold+0.12,n.r+detail)*smoothstep(0.012,0.11,h);
 vec3 shaded=mix(uCloudTint*0.15,uCloudTint*(0.43+0.40*n.r+0.22*n.g),uLight);shaded+=vec3(0.15,0.075,0.03)*uTwilight*pow(sd,6.0);shaded=mix(shaded,uHorizon,0.10+0.22*(1.0-h));c=mix(c,shaded,layer*(0.66+0.29*uOvercast));c+=vec3(1.0,0.82,0.54)*disk*(1.0-layer);
 gl_FragColor=vec4(clamp(c,0.0,1.0),1.0);#include <colorspace_fragment>
 }`.replace(';#include',';\n#include')});
 const sky=new T.Mesh(new T.SphereGeometry(720,mobile?24:32,mobile?12:16),skyMat);sky.name='LuxProceduralSky98';sky.frustumCulled=false;sky.renderOrder=-9999;root.add(sky);
 // Fixed points on the distant sky, camera-centred rather than stars located
 // a few hundred metres from the player in the old city geometry.
 // Keep the previous initialization's random-draw count, so later legacy
 // procedural modules retain their established terrain sequence.
 const starCount=mobile?90:220,starPos=new Float32Array(starCount*3);for(let i=0;i<starCount;i++){const a=Math.random()*Math.PI*2,y=.12+.87*Math.random(),radius=655+Math.random()*20,r=radius*Math.sqrt(1-y*y);starPos.set([Math.cos(a)*r,y*radius,Math.sin(a)*r],i*3)}
 const starGeo=new T.BufferGeometry();starGeo.setAttribute('position',new T.BufferAttribute(starPos,3));const starMat=new T.PointsMaterial({color:0xeef4ff,size:mobile?1.0:1.35,transparent:true,opacity:0,depthWrite:false,sizeAttenuation:false,fog:false});const stars=new T.Points(starGeo,starMat);stars.name='LuxStars98';stars.frustumCulled=false;root.add(stars);
 // Actual emitting heads only. A tiny shared sprite pool follows the nearest
 // real lamps; no fixed-position halo can be left floating over an old road.
 const haloCanvas=document.createElement('canvas');haloCanvas.width=haloCanvas.height=64;const hx=haloCanvas.getContext('2d'),hg=hx.createRadialGradient(32,32,1,32,32,31);hg.addColorStop(0,'rgba(255,235,191,.85)');hg.addColorStop(.24,'rgba(255,214,133,.25)');hg.addColorStop(1,'rgba(255,190,103,0)');hx.fillStyle=hg;hx.fillRect(0,0,64,64);
 const haloTex=new T.CanvasTexture(haloCanvas);haloTex.colorSpace=T.SRGBColorSpace;const haloMat=new T.SpriteMaterial({map:haloTex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});const halos=[];for(let i=0;i<(mobile?3:6);i++){const sp=new T.Sprite(haloMat);sp.scale.set(2.0,2.0,1);sp.visible=false;sp.name='LuxActualLampGlow98';root.add(sp);halos.push(sp)}
 // The old straight wet strips have been removed: road surfaces already use
 // the live weather material, including the actual curved/private lanes.
 // Ripples are restricted to actual aligned visible curb puddles.
 const rippleGeo=new T.RingGeometry(.105,.13,mobile?12:18),rippleMat=new T.MeshBasicMaterial({color:0xb8d3df,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}),ripples=[];for(let i=0;i<(mobile?6:14);i++){const angle=Math.random()*Math.PI*2,phase=Math.random()*1.2;if(i>=(mobile?4:8))continue;const r=new T.Mesh(rippleGeo,rippleMat.clone());r.rotation.x=-Math.PI/2;r.visible=false;r.name='LuxPuddleRipple98';r.userData.phase=phase;r.userData.angle=angle;root.add(r);ripples.push(r)}
 let wind=0,age=.5,available=[],nearest=[],lampRows=[],puddleRows=[];
 const zenithDay=new T.Color(0x528cc4),zenithNight=new T.Color(0x101b36),zenithOvercast=new T.Color(0x8496a7),temp=new T.Color(),local=new T.Vector3();
 function update(dt=0){
  const h=(+L.state.hour||0)+(+L.state.minute||0)/60,state=weather.state||'clear',p=skyState(h,state,weather.current?.cloud_cover),inside=!!(window.LuxInteriors530?.inside||window.LuxInteriors520?.inside||window.LuxHomes520?.inside);
  root.visible=!inside;sky.visible=!inside;const legacy=window.LuxGraphics930?.legacySky;if(legacy)legacy.visible=false;uniform.uHorizon.value.copy(S.fog?.color||S.background);uniform.uZenith.value.copy(zenithNight).lerp(zenithDay,p.daylight);temp.copy(zenithOvercast).multiplyScalar(.20+.80*p.daylight);uniform.uZenith.value.lerp(temp,p.overcast*.98);uniform.uCloudTint.value.setHex(p.cloudTint);uniform.uLight.value=p.daylight;uniform.uTwilight.value=p.twilight;uniform.uCover.value=p.cover;uniform.uOvercast.value=p.overcast;uniform.uSun.value.copy(W.sun?.position||{x:0,y:1,z:0}).normalize();wind=(wind+dt*(.002+.00015*(+weather.current?.wind_speed_10m||5)))%1;uniform.uWind.value=wind;
  stars.position.copy(W.camera.position);starMat.opacity=p.stars*.86;stars.visible=!inside&&starMat.opacity>.01;
  age+=dt;if(age>=.28||dt===0){age=0;available=lampSources(window.LuxStreets11569?.plan?.lamps||[],window.LuxNeighborhoodDetail95?.plan?.lamps||[]);nearest=closestLampSources(available,W.player.position.x,W.player.position.z,halos.length,52);lampRows=nearest.map(q=>({...q}));
   puddleRows=weather.puddlesAligned?(weather.visual?.puddles||[]).filter(q=>q.visible&&Math.hypot(q.position.x-W.player.position.x,q.position.z-W.player.position.z)<24).sort((a,b)=>a.position.distanceToSquared(W.player.position)-b.position.distanceToSquared(W.player.position)):[];
  }
  haloMat.opacity=p.halo*(state==='fog'?.30:state==='rain'?.25:.19);for(let i=0;i<halos.length;i++){const r=nearest[i],s=halos[i];s.visible=!!r&&!inside&&haloMat.opacity>.012;if(r)s.position.set(r.x,r.y,r.z)}
  for(let i=0;i<ripples.length;i++){
   const r=ripples[i];if(inside||state!=='rain'||!puddleRows.length){r.visible=false;continue}const p0=puddleRows[i%puddleRows.length];if(!p0.visible){r.visible=false;continue}
   r.userData.phase=(r.userData.phase+dt)%1.2;const phase=r.userData.phase/1.2,a=r.userData.angle;p0.updateMatrixWorld(true);local.set(.21*Math.cos(a),.21*Math.sin(a),0);p0.localToWorld(local);r.position.set(local.x,p0.position.y+.003,local.z);r.scale.setScalar(Math.max(.12,Math.min(.70,Math.abs(p0.scale.x),Math.abs(p0.scale.y)))*(.6+phase*.75));r.material.opacity=.32*(1-phase);r.visible=true;
  }
 }
 window.LuxAtmosphere780={version:'11.5.98',root,sky,proceduralSky:true,stars,halos,wetStrips:[],ripples,update,report:()=>({skyTriangles:sky.geometry.index.count/3,cloudSize:size,visibleSky:sky.visible&&root.visible,legacySkyVisible:window.LuxGraphics930?.legacySky?.visible??null,starOpacity:starMat.opacity,haloOpacity:haloMat.opacity,realLampSources:available.length,halos:halos.filter(s=>s.visible).map(s=>({x:s.position.x,y:s.position.y,z:s.position.z})),nearest:lampRows,puddles:puddleRows.map(p=>({x:p.position.x,y:p.position.y,z:p.position.z,sx:p.scale.x,sy:p.scale.y})),ripples:ripples.filter(r=>r.visible).map(r=>({x:r.position.x,y:r.position.y,z:r.position.z})),wetStrips:0})};
 weather.apply?.();update(0);W.registerTick(update);
}
