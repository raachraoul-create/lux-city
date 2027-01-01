import {planPremiumPlacement} from './premium-placement-v115132.js';
import {elevationManager} from './residential-elevations-v11591.js';
import {residentialMaterialBank,metreUV} from './residential-materials-v11589.js';
import {houseSlot,reconcileHouseOverlays} from './house-overlay-v11588.js';
import {ridgeClearanceShift,ridgeOutside,backdropGeometry,ridgeShade} from './distant-landscape-v11581.js';
import {legacyCanopy,treeLobes} from './legacy-canopy-v11580.js';
import {batchStaticDetails} from './static-detail-batch-v1156.js';
import {registerStaticRenderBudget} from './render-budget-v1232.js?b=20270101v168';
import {VERGE_SURFACE_SIZE,vergeSurfacePixels} from './verge-surface-v11513.js?b=20261220turf51';
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

let boot=setInterval(()=>{
  const W=window.LuxWorld;
  if(!W?.scene||!W?.renderer||!W?.THREE||!W?.ground||!window.LuxCityServices?.buildings||!window.LuxRoadNetwork1200?.roadPaths)return;
  clearInterval(boot);
  init(W);
},120);

function init(W){
  const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
  const S=W.scene,R=W.renderer;
  const old=S.getObjectByName('LuxCityGraphics930');if(old)S.remove(old);
  const root=new T.Group();root.name='LuxCityGraphics930';S.add(root);

  R.outputColorSpace=T.SRGBColorSpace;
  R.toneMapping=T.ACESFilmicToneMapping;
  R.toneMappingExposure=mobile?1.04:1.10;
  S.background=new T.Color(0xa6c8df);
  S.fog=new T.FogExp2(0xa9c7d8,mobile?.00118:.00092);
  if(W.sun){
    W.sun.intensity=2.45;W.sun.shadow.bias=-.00022;W.sun.shadow.normalBias=.018;
    W.sun.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048);
    W.sun.shadow.camera.left=-470;W.sun.shadow.camera.right=470;W.sun.shadow.camera.top=470;W.sun.shadow.camera.bottom=-470;W.sun.shadow.camera.far=650;W.sun.shadow.camera.updateProjectionMatrix();
  }

  const maxAniso=Math.min(8,R.capabilities.getMaxAnisotropy?.()||1);
  let seed=932041;
  const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  const hex=n=>'#'+Number(n).toString(16).padStart(6,'0');
  function tex(base,kind='noise',size=256){
    const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');
    x.fillStyle=hex(base);x.fillRect(0,0,size,size);
    if(kind==='asphalt'){
      for(let i=0;i<8500;i++){const v=42+Math.floor(rnd()*50),a=.025+rnd()*.07;x.fillStyle=`rgba(${v},${v},${v},${a})`;const s=.5+rnd()*1.8;x.fillRect(rnd()*size,rnd()*size,s,s)}
      x.strokeStyle='rgba(24,26,27,.22)';x.lineWidth=.7;
      for(let k=0;k<18;k++){x.beginPath();let px=rnd()*size,py=rnd()*size;x.moveTo(px,py);for(let j=0;j<4;j++){px+=(rnd()-.5)*25;py+=8+rnd()*22;x.lineTo(px,py)}x.stroke()}
      x.fillStyle='rgba(17,18,19,.05)';for(let k=0;k<10;k++)x.fillRect(rnd()*size,rnd()*size,15+rnd()*50,3+rnd()*8);
    }else if(kind==='plaster'){
      for(let i=0;i<6000;i++){const a=.02+rnd()*.055;x.fillStyle=rnd()>.5?`rgba(255,255,255,${a})`:`rgba(65,55,45,${a})`;const s=.4+rnd()*1.6;x.fillRect(rnd()*size,rnd()*size,s,s)}
      x.strokeStyle='rgba(80,70,62,.06)';x.lineWidth=.6;for(let y=18;y<size;y+=34){x.beginPath();x.moveTo(0,y+rnd()*3);x.lineTo(size,y+rnd()*3);x.stroke()}
    }else if(kind==='roof'){
      x.fillStyle=hex(base);x.fillRect(0,0,size,size);x.strokeStyle='rgba(25,20,18,.22)';x.lineWidth=1;
      for(let y=0;y<size;y+=18){for(let xx=(Math.floor(y/18)%2)*12-12;xx<size;xx+=24){x.strokeRect(xx,y,24,18);x.fillStyle='rgba(255,255,255,.025)';x.fillRect(xx+1,y+1,22,3)}}
    }else if(kind==='grass'){
      // Keep the existing downstream placement/texture RNG phase unchanged.
      for(let i=0;i<11000*7;i++)rnd();
      x.putImageData(new ImageData(vergeSurfacePixels(),VERGE_SURFACE_SIZE,VERGE_SURFACE_SIZE),0,0);
    }
    const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=maxAniso;return t;
  }
  function cloneTex(base,rx=1,ry=1){const t=base.clone();t.needsUpdate=true;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=maxAniso;return t}
  // The curved road network already owns its road texture. If only legacy
  // fallback roads are visible, keep their original material; otherwise skip
  // drawing the unused asphalt and preserve the original procedural sequence.
  const legacyRoads=(W.roads||[]).filter(rd=>rd?.mesh?.visible!==false&&rd?.mesh);
  let asphaltTex=null;
  if(legacyRoads.length)asphaltTex=tex(0x34383b,'asphalt',384);
  else for(let i=0;i<8500*5+18*(2+4*2)+10*4;i++)rnd();
  for(let i=0;i<1800*3;i++)rnd();
  const grassTex=tex(0x6b8e55,'grass',VERGE_SURFACE_SIZE);
  // Keep the old plaster RNG sequence for unrelated placement. New shared, independent finish maps replace both old texture arrays.
  for(let i=0;i<6*(6000*5+14);i++)rnd();
  const residential=residentialMaterialBank(T,mobile,Math.min(mobile?2:6,maxAniso)),elevations=elevationManager(T,root,W.player,mobile);
  W.ground.material.map=cloneTex(grassTex,85,85);W.terrainGrassTexture=W.ground.material.map;W.ground.material.color.setHex(0xffffff);W.ground.material.roughness=.97;W.ground.material.needsUpdate=true;
  for(const rd of legacyRoads){const gp=rd.mesh.geometry?.parameters||{},rx=Math.max(1,(gp.width||10)/8),ry=Math.max(1,(gp.depth||40)/8);rd.mesh.material.map=cloneTex(asphaltTex,rx,ry);rd.mesh.material.color.setHex(0xffffff);rd.mesh.material.roughness=.89;rd.mesh.material.metalness=.015;rd.mesh.material.needsUpdate=true}

  const mat=(color,rough=.72,metal=.02,extra={})=>new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,...extra});
  const add=(geo,material,x,y,z,parent=root)=>{const m=new T.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m};
  const glass=new T.MeshPhysicalMaterial({color:0x96bed0,roughness:.08,metalness:.04,transmission:mobile?0:.13,transparent:true,opacity:mobile?.82:.70,clearcoat:.35,clearcoatRoughness:.12});
  const trimM=mat(0xeee9df,.74),darkTrim=mat(0x4d4b48,.63,.08),metalM=mat(0x41494d,.38,.35),woodM=mat(0x73513c,.72),hedgeM=mat(0x416c3e,.96),soilM=mat(0x60513e,.98);
  const windowGlow=new T.MeshStandardMaterial({color:0x8ca9bb,map:residential.reflection,roughness:.26,metalness:.08,emissive:0xffbf62,emissiveIntensity:.035});
  const lampBulb=new T.MeshStandardMaterial({color:0xffe1a7,roughness:.28,emissive:0xffc35f,emissiveIntensity:.25});
  const nightLights=[];

  // Fit roof eaves to the real footprint instead of a square cone on rectangular houses.
  function hipRoof(w,d,rise,material){
    const swapped=d>w;
    const x=(Math.max(w,d)+.72)/2,z=(Math.min(w,d)+.72)/2,ridge=Math.max(.08,(x-z)*.88);
    const points=[[-x,0,-z],[x,0,-z],[x,0,z],[-x,0,z],[-ridge,rise,0],[ridge,rise,0]];
    const triangles=[[0,4,5],[0,5,1],[1,5,2],[2,5,4],[2,4,3],[3,4,0]];
    const ps=[],uv=[];
    for(const face of triangles)for(const i of swapped?[face[0],face[2],face[1]]:face){
      const p=points[i];ps.push(...(swapped?[p[2],p[1],p[0]]:p));uv.push((p[0]+x)/(2*x),(p[2]+z)/(2*z));
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(ps,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
    return new T.Mesh(geo,material);
  }
  // High-detail re-skin for the original playable houses. Collision remains untouched.
  let batchedMeshes=0;
  function reskinHouse(site,i){
    if(!site)return;const {x,z,w,d,h,rot=0,style=0}=site,g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;root.add(g);
    const finish=residential.assign(style,i),wm=finish.wallMaterial,wallUV=geo=>metreUV(T,geo,finish.wall.kind),roofUV=geo=>metreUV(T,geo,finish.roof.kind);
    const front=d/2+.075,back=-d/2-.075;const slots=(slot,p)=>houseSlot(T,g,site,slot,p,"textured"),windows=slots("windows",100),entry=slots("door",100),rearSides=slots("side-rear-windows",100);elevations.add(site,rearSides,i);
    add(wallUV(new T.BoxGeometry(w-.12,h-.35,.07)),wm,0,h/2,front,g);add(wallUV(new T.BoxGeometry(w-.12,h-.35,.07)),wm,0,h/2,back,g);
    add(wallUV(new T.BoxGeometry(.07,h-.35,d-.10)),wm,w/2+.075,h/2,0,g);add(wallUV(new T.BoxGeometry(.07,h-.35,d-.10)),wm,-w/2-.075,h/2,0,g);
    add(new T.BoxGeometry(w+.28,.26,d+.28),mat(0x8d8983,.92),0,.18,0,g);
    // Corners, gutters and drain pipes.
    for(const sx of[-1,1]){add(new T.BoxGeometry(.20,h,.20),trimM,sx*(w/2+.08),h/2,front-.05,g);add(new T.CylinderGeometry(.035,.045,h-.5,7),metalM,sx*(w/2-.28),(h-.5)/2,front+.17,g)}
    add(new T.CylinderGeometry(.045,.045,w,8),metalM,0,h+.05,front+.12,g).rotation.z=Math.PI/2;
    // Better windows with frames, sill, inset glass and warm interior panel.
    const ys=h>8?[2.15,4.55,6.85]:[2.1,4.45];
    for(const yy of ys){for(const xx of[-w*.29,w*.29]){
      const ww=1.72,wh=1.33;add(new T.BoxGeometry(ww+.24,wh+.22,.08),trimM,xx,yy,front+.075,windows);add(new T.BoxGeometry(ww+.04,wh+.04,.05),darkTrim,xx,yy,front+.136,windows);const glow=add(new T.BoxGeometry(ww-.10,wh-.10,.018),windowGlow,xx,yy,front+.17,windows);glow.castShadow=false;nightLights.push(glow);add(new T.BoxGeometry(ww-.09,wh-.09,.020),glass,xx,yy,front+.191,windows);add(new T.BoxGeometry(.055,wh,.09),darkTrim,xx,yy,front+.205,windows);add(new T.BoxGeometry(ww,.055,.09),darkTrim,xx,yy,front+.205,windows);add(new T.BoxGeometry(ww+.38,.10,.32),trimM,xx,yy-wh*.56,front+.19,windows)
    }}
    // Realer front door assembly.
    add(new T.BoxGeometry(2.05,3.0,.12),trimM,0,1.5,front+.08,entry);add(new T.BoxGeometry(1.83,2.83,.10),darkTrim,0,1.43,front+.15,entry);const modern=style===2||style===3,doorKind=modern?'panel':'timber',doorM=residential.get({kind:doorKind,color:modern?0x5d686f:0x8b674b});add(metreUV(T,new T.BoxGeometry(1.72,2.72,.12),doorKind),doorM,0,1.40,front+.20,entry);add(new T.BoxGeometry(.56,.76,.035),darkTrim,0,2.20,front+.274,entry);add(new T.BoxGeometry(.47,.67,.025),windowGlow,0,2.20,front+.298,entry);add(new T.BoxGeometry(.11,.225,.025),metalM,.57,1.32,front+.284,entry);add(new T.BoxGeometry(.22,.045,.07),metalM,.50,1.37,front+.331,entry);
    add(new T.BoxGeometry(2.65,.14,1.05),mat(0xb1aba1,.92),0,.08,front+.58,entry);
    // Balcony or garage detail depending on house.
    if((i%3===0&&h>6.8)||i%6===0||i%6===4){const balcony=slots("balcony",100);add(new T.BoxGeometry(3.8,.18,1.18),mat(0xa6a39c,.83),0,3.65,front+.60,balcony);add(new T.BoxGeometry(1.7,2.18,.12),trimM,0,4.83,front+.10,balcony);add(new T.BoxGeometry(1.44,1.98,.10),glass,0,4.83,front+.20,balcony);add(new T.BoxGeometry(.06,1.98,.12),darkTrim,0,4.83,front+.265,balcony);for(const xx of[-1.65,-1.1,-.55,0,.55,1.1,1.65])add(new T.BoxGeometry(.045,.82,.045),metalM,xx,4.15,front+1.13,balcony);add(new T.BoxGeometry(3.35,.055,.055),metalM,0,4.56,front+1.13,balcony);for(const sx of[-1,1]){add(new T.BoxGeometry(.045,.055,.95),metalM,sx*1.65,4.56,front+.66,balcony);add(new T.BoxGeometry(.045,.82,.045),metalM,sx*1.65,4.15,front+.22,balcony)}}
    if(i%5===1){add(new T.BoxGeometry(3.3,2.2,.12),mat(0x62686a,.66,.18),w*.26,1.15,front+.16,g);for(let yy=.45;yy<2.0;yy+=.42)add(new T.BoxGeometry(3.0,.045,.04),darkTrim,w*.26,yy,front+.24,g)}
    // Roof overlay with textured tiles, fascia and chimney cap.
    const rm=finish.roofMaterial;
    if(style===2){add(roofUV(new T.BoxGeometry(w+.62,.52,d+.62)),rm,0,h+.25,0,g)}else{
      const roof=hipRoof(w,d,style===1?2.80:3.60,rm);roofUV(roof.geometry);roof.position.y=h;roof.castShadow=roof.receiveShadow=true;g.add(roof);
      if(site.legacyHip)site.legacyHip.visible=false;
      add(new T.BoxGeometry(w+.72,.13,.10),darkTrim,0,h+.03,-d/2-.31,g);
    }
    add(new T.BoxGeometry(w+.65,.14,.22),darkTrim,0,h+.06,front+.02,g);
    if(i%3!==1){add(new T.BoxGeometry(.78,1.65,.82),mat(0x836858,.91),w*.27,h+.86,-d*.18,g);add(new T.BoxGeometry(.96,.14,1.02),darkTrim,w*.27,h+1.72,-d*.18,g)}
    // Garden / façade grounding.
    add(new T.BoxGeometry(w+2.8,.06,1.55),soilM,0,.035,-d/2-1.25,g).castShadow=false;
    for(const sx of[-1,1]){add(new T.SphereGeometry(.50,10,8),hedgeM,sx*(w*.36),.44,front+1.45,g).scale.set(1.4,.7,.7)}
    if(!mobile&&i%4===0){const l=new T.PointLight(0xffd28a,0,7,2);l.position.set(0,2.2,front+.65);g.add(l);nightLights.push(l);add(new T.BoxGeometry(.18,.30,.16),lampBulb,0,2.23,front+.32,g)}
    for(const c of g.children)if(c.userData.luxHouseSlot88)batchedMeshes+=batchStaticDetails(T,c);batchedMeshes+=batchStaticDetails(T,g);reconcileHouseOverlays(site);
  }
  (W.houseSites||[]).forEach((s,i)=>reskinHouse(s,i));

  const premiumRoads=[]; // compatibility: the curved road module owns the active network

  // More detailed new houses around the expanded roads.
  const newObstacles=[],premiumFootprints=[],premiumLots=[];W.premiumHouseFootprints=premiumFootprints;W.premiumHouseLots=premiumLots;
  function premiumHouse(x,z,face,i){
    const g=new T.Group();g.position.set(x,0,z);g.rotation.y=face;root.add(g);
    const w=11.4+(i%4)*1.35,d=9.2+(i%3)*1.25,h=6.8+(i%4)*.72,front=d/2+.08;premiumLots.push({x,z,w,d,h,rot:face,style:i%4,garage:i%3===0});const elevationSite={x,z,w,d,h,rot:face,style:i%4,premium:true};elevations.add(elevationSite,g,i+51);
    const finish=residential.assign(i%4,i),wm=finish.wallMaterial,wallUV=geo=>metreUV(T,geo,finish.wall.kind),roofUV=geo=>metreUV(T,geo,finish.roof.kind);
    add(wallUV(new T.BoxGeometry(w,h,d)),wm,0,h/2,0,g);add(new T.BoxGeometry(w+.30,.36,d+.30),mat(0x8e8b84,.9),0,.18,0,g);
    const rm=finish.roofMaterial;
    if(i%4===2){add(roofUV(new T.BoxGeometry(w+.55,.48,d+.55)),rm,0,h+.24,0,g)}else{const roof=hipRoof(w,d,2.95+(i%2)*.55,rm);roofUV(roof.geometry);roof.position.y=h;roof.castShadow=roof.receiveShadow=true;g.add(roof)}
    for(const sx of[-1,1])add(new T.BoxGeometry(.19,h,.19),trimM,sx*(w/2+.05),h/2,front-.05,g);
    const ys=h>8.2?[2.1,4.45,6.75]:[2.1,4.45];for(const yy of ys){for(const xx of[-w*.30,0,w*.30]){if(yy<2.5&&(Math.abs(xx)<.3||(i%3===0&&xx>0)))continue;add(new T.BoxGeometry(1.55,1.24,.08),trimM,xx,yy,front+.07,g);add(new T.BoxGeometry(1.69,.105,.23),trimM,xx,yy-.65,front+.13,g);add(new T.BoxGeometry(1.38,1.08,.10),glass,xx,yy,front+.135,g);const gl=add(new T.BoxGeometry(1.18,.88,.02),windowGlow,xx,yy,front+.205,g);gl.castShadow=false;nightLights.push(gl);add(new T.BoxGeometry(.045,1.10,.12),darkTrim,xx,yy,front+.205,g);add(new T.BoxGeometry(1.40,.045,.12),darkTrim,xx,yy,front+.205,g)}}
    const modernDoor=i%4>=2,doorKind=modernDoor?'panel':'timber',doorFinish=residential.get({kind:doorKind,color:modernDoor?0x5d686f:0x8b674b});
    add(new T.BoxGeometry(2.05,2.93,.12),trimM,0,1.47,front+.08,g);add(new T.BoxGeometry(1.86,2.79,.11),darkTrim,0,1.40,front+.15,g);add(metreUV(T,new T.BoxGeometry(1.75,2.71,.12),doorKind),doorFinish,0,1.36,front+.20,g);
    add(new T.BoxGeometry(.52,.72,.035),darkTrim,0,2.14,front+.273,g);add(new T.BoxGeometry(.43,.63,.025),windowGlow,0,2.14,front+.297,g);add(new T.BoxGeometry(.12,.22,.025),metalM,.56,1.32,front+.285,g);add(new T.BoxGeometry(.22,.045,.07),metalM,.49,1.37,front+.331,g);
    add(new T.BoxGeometry(2.6,.13,1.0),mat(0xb5afa5,.91),0,.07,front+.55,g);
    if(i%2===0){add(new T.BoxGeometry(3.7,.17,1.12),mat(0xa9a69e,.84),0,3.72,front+.56,g);for(let q=-1.55;q<=1.55;q+=.52)add(new T.BoxGeometry(.04,.78,.04),metalM,q,4.10,front+1.08,g);add(new T.BoxGeometry(3.25,.05,.05),metalM,0,4.48,front+1.08,g)}
    add(new T.BoxGeometry(w+3,.72,.66),hedgeM,0,.38,-d/2-1.85,g);for(const sx of[-1,1])if(i%3!==0||sx<0)for(let q=-1;q<=1;q++){const shrub=add(new T.SphereGeometry(1,7,5),hedgeM,sx*(w*.34)+q*.61,.27,front+1.7,g);shrub.scale.set(.51,.28,.36);}
    if(i%3===0){const garageFinish=residential.get({kind:'panel',color:0x747c80});add(new T.BoxGeometry(3.78,2.36,.10),trimM,w*.26,1.20,front+.09,g);add(new T.BoxGeometry(3.55,2.21,.12),darkTrim,w*.26,1.12,front+.16,g);add(metreUV(T,new T.BoxGeometry(3.37,2.12,.11),'panel'),garageFinish,w*.26,1.08,front+.23,g);for(let y=.38;y<1.95;y+=.38)add(new T.BoxGeometry(3.26,.025,.035),darkTrim,w*.26,y,front+.30,g);add(new T.BoxGeometry(.28,.055,.065),metalM,w*.26,.27,front+.32,g);}
    // Keep the original radius for layout reservation and pre-index fallback; the actual exterior wall is the rotated box.
    premiumFootprints.push({x,z,hx:w/2+.10,hz:d/2+.10,rot:face,house:true,premiumHouse:true});if(W.obstacles){const o={x,z,r:Math.max(w,d)*.58,premiumHouseBox:true};W.obstacles.push(o);newObstacles.push(o)}
    batchedMeshes+=batchStaticDetails(T,g);
  }
  const spots=[];
  for(let z=-205,i=0;z<=205;z+=52,i++){spots.push([-222,z,-Math.PI/2,i],[-268,z,Math.PI/2,i+1],[222,z,Math.PI/2,i+2],[268,z,-Math.PI/2,i+3])}
  for(let x=-205,i=0;x<=205;x+=58,i++){spots.push([x,-222,0,i+30],[x,-268,Math.PI,i+31],[x,222,Math.PI,i+32],[x,268,0,i+33])}
  const limit=mobile?22:38,placement=planPremiumPlacement(spots,limit,W.houseSites||[],LuxCityServices.buildings,LuxRoadNetwork1200.roadPaths,LuxCityServices.state?.levels);placement.chosen.forEach(a=>premiumHouse(...a));

  // Distant green ridges: preserve the horizon without burying existing
  // houses, trees or roads. The previous visual-only hills overlapped the
  // playable ground; move their exact transformed bounds outside it.
  const hillM=[mat(0x718762,.98),mat(0x80916a,.98),mat(0x687d5c,.98),mat(0x81916b,.98)];
  for(const m of hillM)m.vertexColors=true;
  const landscapeRing=new T.Mesh(backdropGeometry(T),W.ground.material);landscapeRing.name='LuxBackdropGround81';landscapeRing.position.y=-.008;landscapeRing.castShadow=false;landscapeRing.receiveShadow=true;root.add(landscapeRing);
  W.camera.far=Math.max(W.camera.far,1800);W.camera.updateProjectionMatrix();
  const ridges=[[-485,-410,160,80],[-300,-500,145,72],[-70,-515,175,94],[180,-500,160,82],[410,-430,175,90],[505,-170,155,78],[510,150,175,95],[440,430,190,100],[170,520,175,84],[-90,525,185,94],[-360,470,195,102],[-515,165,165,88],[-510,-150,170,86]];
  const ridgeGeo=new T.SphereGeometry(1,mobile?12:24,mobile?6:12);
  const position=ridgeGeo.attributes.position,terrainColors=[];
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
    const front=Math.max(0,y),sway=1+.09*Math.sin(x*5.7+z*2.7)+.06*Math.cos(z*5.1-x*3.2);
    position.setXYZ(i,x+front*front*.18,y*sway,z-front*front*.09);terrainColors.push(...ridgeShade(x,y,z));
  }
  ridgeGeo.setAttribute('color',new T.Float32BufferAttribute(terrainColors,3));
  ridgeGeo.computeVertexNormals();
  // SphereGeometry's duplicated longitudinal seam needs matching normals.
  const normal=ridgeGeo.attributes.normal,w=mobile?12:24,h=mobile?6:12;
  const left=new T.Vector3(),right=new T.Vector3();
  for(let row=1;row<h;row++){
    const a=row*(w+1),b=a+w;
    left.fromBufferAttribute(normal,a).add(right.fromBufferAttribute(normal,b)).normalize();
    normal.setXYZ(a,left.x,left.y,left.z);normal.setXYZ(b,left.x,left.y,left.z);
  }
  for(const [row,sign] of [[0,1],[h,-1]])for(let q=0;q<=w;q++)normal.setXYZ(row*(w+1)+q,0,sign,0);
  const ridgeReport=[];
  ridges.forEach(([x,z,sx,sy],i)=>{
    const g=new T.Group();g.name='LuxDistantRidge81';g.position.set(x,0,z);g.rotation.y=Math.atan2(x,z)+Math.PI/2;root.add(g);
    const low=add(ridgeGeo,hillM[(i+1)%hillM.length],sx*.09,-sy*.19,sx*.15,g);
    low.scale.set(sx*.84,sy*.46,sx*.51);low.castShadow=false;
    const crest=add(ridgeGeo,hillM[i%hillM.length],-sx*.11,-sy*.14,-sx*.12,g);
    crest.rotation.y=(i%3-1)*.34;crest.scale.set(sx*.91,sy*(.68+(i%4)*.06),sx*.65);crest.castShadow=false;
    const before=new T.Box3().setFromObject(g),shift=ridgeClearanceShift(before,x,z);g.position.x+=shift.x;g.position.z+=shift.z;g.updateMatrixWorld(true);
    const after=new T.Box3().setFromObject(g);ridgeReport.push({original:{x,z},position:{x:g.position.x,z:g.position.z},outside:ridgeOutside(after),shift,box:{min:after.min.toArray(),max:after.max.toArray()}});
  });

  // Vegetation, street furniture and grounded small details.
  const foliage=legacyCanopy(T,W,mobile);
  const trunkM=mat(0x65482f,.95),leaf=[0x527844,0x668748,0x446d3a],binM=mat(0x3f4948,.70,.18),benchM=mat(0x76543b,.78),poleM=mat(0x343b3e,.42,.28);
  function tree(x,z,i,s=1){
    if(W.onRoad?.(x,z,8))return;
    const g=new T.Group();g.name='LuxLegacyTree80';g.userData.luxLegacyTree80=true;g.position.set(x,0,z);root.add(g);
    add(new T.CylinderGeometry(.15*s,.27*s,2.65*s,9),trunkM,0,1.30*s,0,g);
    for(const a of[0,Math.PI*.66,Math.PI*1.33]){
      const r=add(new T.CylinderGeometry(.045*s,.095*s,.72*s,7),trunkM,Math.cos(a)*.16*s,.20*s,Math.sin(a)*.16*s,g);
      r.rotation.z=Math.cos(a)*1.16;r.rotation.x=Math.sin(a)*1.16;
    }
    if(!mobile){
      for(const [a,y,l] of[[.4,1.85,.82],[2.4,2.02,.72],[4.6,2.16,.68]]){
        const br=add(new T.CylinderGeometry(.045*s,.085*s,l*s,7),trunkM,Math.cos(a)*.20*s,y*s,Math.sin(a)*.20*s,g);
        br.rotation.z=Math.cos(a)*.88;br.rotation.x=Math.sin(a)*.88;
      }
    }
    const crowns=[[0,3.05,0,1.18,.86,1.04,i],[.58,3.16,.12,.86,.72,.86,i+1],[-.52,3.28,-.18,.82,.69,.80,i+2],[.08,3.62,-.08,.76,.73,.74,i+1]];
    treeLobes(T,foliage,g,crowns.map(([cx,cy,cz,sx,sy,sz,mi])=>[cx*s,cy*s,cz*s,2*s*sx,2*s*sy,2*s*sz,leaf[mi%3]]),!mobile);
    const soil=add(new T.CylinderGeometry(.66*s,.72*s,.035,18),soilM,0,.025,0,g);soil.castShadow=false;
  }
  function streetLamp(x,z,rot,i){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;root.add(g);add(new T.CylinderGeometry(.065,.10,5.15,9),poleM,0,2.58,0,g);add(new T.BoxGeometry(1.15,.065,.065),poleM,.52,5.02,0,g);add(new T.BoxGeometry(.46,.15,.24),lampBulb,1.08,4.91,0,g);if(!mobile&&i%3===0){const l=new T.PointLight(0xffd28a,0,20,2.0);l.position.set(1.08,4.82,0);g.add(l);nightLights.push(l)}}
  function bench(x,z,rot=0){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;root.add(g);for(const zz of[-.38,.38])add(new T.BoxGeometry(2.0,.12,.22),benchM,0,.58,zz,g);add(new T.BoxGeometry(2.0,.12,.24),benchM,0,1.0,.45,g);for(const sx of[-.8,.8]){add(new T.BoxGeometry(.10,.62,.10),metalM,sx,.30,-.3,g);add(new T.BoxGeometry(.10,.72,.10),metalM,sx,.66,.42,g)}}
  function bin(x,z){add(new T.CylinderGeometry(.30,.34,.76,12),binM,x,.38,z);add(new T.CylinderGeometry(.36,.36,.08,12),darkTrim,x,.80,z)}
  let n=0;for(let z=-285;z<=285;z+=52){tree(-300,z,n++,.95);tree(300,z,n++,.95);if(n%2===0){streetLamp(-320,z,0,n);streetLamp(320,z,Math.PI,n)}}for(let x=-285;x<=285;x+=58){tree(x,-300,n++,.95);tree(x,300,n++,.95);if(n%2===0){streetLamp(x,-320,Math.PI/2,n);streetLamp(x,320,-Math.PI/2,n)}}
  for(const [x,z,r] of [[-205,-205,0],[205,-205,Math.PI],[205,205,Math.PI],[-205,205,0],[-95,225,Math.PI/2],[105,-225,-Math.PI/2]]){bench(x,z,r);bin(x+2.1,z+.4)}
  for(let z=-240;z<=240;z+=80){for(const x of[-236,236]){add(new T.CylinderGeometry(.10,.12,.72,10),mat(0xb7b3aa,.72),x,.36,z);const cap=add(new T.SphereGeometry(.14,9,7),mat(0xa83f33,.62,.08),x+.8,.36,z+1.3);cap.scale.y=.85}}

  // Procedural sky dome for more depth.
  const skyGeo=new T.SphereGeometry(900,mobile?18:28,mobile?12:18);
  const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color(0x4d8bc5)},horizon:{value:new T.Color(0xc3dce9)},ground:{value:new T.Color(0x93aeb3)}},vertexShader:`varying vec3 vP;void main(){vP=normalize(position);vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.0);gl_Position=clip.xyww;}`,fragmentShader:`varying vec3 vP;uniform vec3 top;uniform vec3 horizon;uniform vec3 ground;void main(){float h=smoothstep(-0.05,.70,vP.y);vec3 c=mix(horizon,top,h);float g=smoothstep(-.32,-.05,vP.y);c=mix(ground,c,g);gl_FragColor=vec4(c,1.0);
#include <colorspace_fragment>
}`});
  const clearTop=new T.Color(0x3679b7),clearHorizon=new T.Color(0xb4d8ec);
  const sky=new T.Mesh(skyGeo,skyMat);sky.name='LuxLegacySky920';sky.frustumCulled=false;sky.visible=!window.LuxAtmosphere780?.proceduralSky;root.add(sky);
  const fill=new T.HemisphereLight(0xdcefff,0x445640,mobile?.15:.24);S.add(fill);elevations.build();
  // All geometry and material references in this owner are authored once.
  // Per-frame lighting/color/visibility still use their original update logic.
  const renderBudget168=registerStaticRenderBudget(root);

  W.registerTick?.((dt)=>{
    const h=(window.LuxLife?.state?.hour??12)+(window.LuxLife?.state?.minute??0)/60;
    const night=h>=20||h<6,dusk=(h>=18&&h<20)||(h>=5.5&&h<7.5);
    const lamp=night?1.55:dusk?.62:0;elevations.light(h);elevations.update();
    for(const l of nightLights){if(l?.isLight)l.intensity=lamp}
    windowGlow.color.setHex(night?0xead7b0:dusk?0xa4a8a1:0x8ca9bb);windowGlow.emissiveIntensity=night?.70:dusk?.27:.025;lampBulb.emissiveIntensity=night?1.35:dusk?.65:.16;
    sky.visible=!window.LuxAtmosphere780?.proceduralSky;
    if(!sky.visible)return;
    if(h>=20||h<5.5){skyMat.uniforms.top.value.setHex(0x142440);skyMat.uniforms.horizon.value.setHex(0x435f83);skyMat.uniforms.ground.value.setHex(0x243546)}
    else if(h>=18||h<7.5){skyMat.uniforms.top.value.setHex(0x4a6d9d);skyMat.uniforms.horizon.value.setHex(0xd89876);skyMat.uniforms.ground.value.setHex(0x8a8476)}
    else{skyMat.uniforms.top.value.setHex(0x4d8bc5);skyMat.uniforms.horizon.value.setHex(0xc3dce9);skyMat.uniforms.ground.value.setHex(0x93aeb3);
      const weather=window.LuxWeather770?.state;
      const clear=weather==='clear'?Math.min(1,Math.max(0,(h-7.5)/1.5),Math.max(0,(18-h)/1.5))*.70:0;
      if(clear>0){skyMat.uniforms.top.value.lerp(clearTop,clear);skyMat.uniforms.horizon.value.lerp(clearHorizon,clear)}
    }
  });

  window.LuxGraphics920=window.LuxGraphics930=window.LuxGraphics940=window.LuxGraphics950={root,roads:premiumRoads,newObstacles,premiumFootprints,premiumLots,placement132:placement.report,batchedMeshes,renderBudget168,landscapeVersion:'11.5.81',ridgeReport,residentialMaterials:residential.report(),residentialBank:residential,legacySky:sky,elevation91:elevations,version:'9.6.0'};
}
