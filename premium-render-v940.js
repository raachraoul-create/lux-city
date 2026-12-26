import {ringBlockMaterials,buildRingBlock,ringBlockSize} from './legacy-ring-block-v11582.js?b=20261226v85';
import {batchStaticDetails} from './static-detail-batch-v1156.js';
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

let q=setInterval(()=>{if(!window.LuxWorld?.scene||!window.LuxWorld?.player)return;clearInterval(q);init(window.LuxWorld)},220);

function init(W){
  const S=W.scene,R=W.renderer,mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
  const old=S.getObjectByName('LuxPremium940');if(old)S.remove(old);
  const root=new T.Group();root.name='LuxPremium940';S.add(root);

  R.toneMapping=T.ACESFilmicToneMapping;
  R.toneMappingExposure=mobile?1.02:1.07;
  if(W.sun){
    W.sun.shadow.mapSize.set(mobile?768:1536,mobile?768:1536);
    W.sun.shadow.bias=-.00016;W.sun.shadow.normalBias=.014;
    W.sun.shadow.camera.left=-250;W.sun.shadow.camera.right=250;W.sun.shadow.camera.top=250;W.sun.shadow.camera.bottom=-250;
    W.sun.shadow.camera.updateProjectionMatrix();
  }

  let seed=940271,batchedMeshes=0;
  const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  const M=(c,r=.72,m=.02,e=0,ei=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:ei});
  const A=(g,m,x,y,z,p=root)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};

  // Lightweight environment reflection for glass and vehicle paint.
  function face(top,bottom){
    const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,128);
    g.addColorStop(0,top);g.addColorStop(1,bottom);x.fillStyle=g;x.fillRect(0,0,128,128);return c;
  }
  const env=new T.CubeTexture([
    face('#9dc3da','#738a77'),face('#a7c9dc','#758a75'),face('#76a9cf','#d6e2e6'),
    face('#6c7866','#586550'),face('#9fc4db','#758a78'),face('#a8cadc','#748b78')
  ]);env.colorSpace=T.SRGBColorSpace;env.needsUpdate=true;S.environment=env;

  const glassTargets=[];
  S.traverse(o=>{
    if(!o.isMesh||!o.material)return;
    const mats=Array.isArray(o.material)?o.material:[o.material];
    for(const m of mats){
      if(!m||!m.isMaterial)continue;
      if('envMapIntensity' in m)m.envMapIntensity=Math.max(m.envMapIntensity||0,.48);
      if(m.transparent&&m.opacity<.9)glassTargets.push(m);
    }
  });

  // Contact shadows: cheap but strong grounding improvement.
  const shCanvas=document.createElement('canvas');shCanvas.width=shCanvas.height=128;
  const sx=shCanvas.getContext('2d'),grad=sx.createRadialGradient(64,64,6,64,64,60);
  grad.addColorStop(0,'rgba(0,0,0,.42)');grad.addColorStop(.45,'rgba(0,0,0,.18)');grad.addColorStop(1,'rgba(0,0,0,0)');
  sx.fillStyle=grad;sx.fillRect(0,0,128,128);
  const shTex=new T.CanvasTexture(shCanvas),shMat=new T.MeshBasicMaterial({map:shTex,transparent:true,depthWrite:false,opacity:.62});
  function contactShadow(target,w,l,y=.018){
    const p=new T.Mesh(new T.PlaneGeometry(w,l),shMat.clone());p.rotation.x=-Math.PI/2;p.position.y=y;p.renderOrder=1;root.add(p);
    return()=>{if(!target?.position)return;p.position.x=target.position.x;p.position.z=target.position.z;p.rotation.z=-(target.rotation?.y||0)}
  }
  const shadowTicks=[contactShadow(W.player,1.25,.82,.022)];
  for(const c of (W.cars||[]).slice(0,mobile?14:28))shadowTicks.push(contactShadow(c,(c.userData?.halfW||1.05)*2.05,(c.userData?.halfL||2.2)*1.88,.021));

  // Richer façades on existing houses without touching collision or doors.
  const stone=M(0xb8b1a5,.9),metal=M(0x3d464b,.36,.38),wood=M(0x70503b,.78),green=M(0x426c3d,.97),terracotta=M(0x8a5b47,.88);
  const warm=M(0xffe2b0,.34,.02,0xffb95c,.16),details=[];
  function facade(site,i){
    const {x,z,w,d,h,rot=0}=site,g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;root.add(g);details.push(g);
    const front=d/2+.29;
    // foundation blocks
    for(let xx=-w/2+.55;xx<w/2;xx+=1.1)A(new T.BoxGeometry(.9,.28,.18),stone,xx,.18,front,g).castShadow=false;
    // lintels and window planters
    const rows=h>8?[2.15,4.45,6.7]:[2.15,4.45];
    for(const yy of rows)for(const xx of[-w*.29,w*.29]){
      A(new T.BoxGeometry(2.0,.13,.30),stone,xx,yy+.78,front+.03,g);
      if((i+Math.round(yy))%2===0){
        A(new T.BoxGeometry(1.65,.18,.36),terracotta,xx,yy-.82,front+.22,g);
        for(let k=-2;k<=2;k++)A(new T.SphereGeometry(.11,7,5),green,xx+k*.28,yy-.62,front+.25,g);
      }
    }
    // shutters on selected houses
    if(i%3===1)for(const yy of rows)for(const xx of[-w*.29,w*.29]){
      for(const s of[-1,1]){const sh=A(new T.BoxGeometry(.38,1.28,.10),wood,xx+s*1.06,yy,front+.18,g);sh.rotation.y=s*.08}
    }
    // porch canopy, mailbox, wall lamp and downpipe
    const canopy=A(new T.BoxGeometry(2.5,.13,1.12),metal,0,2.82,front+.62,g);canopy.rotation.x=-.05;
    A(new T.BoxGeometry(.42,.55,.24),M(0x2e485d,.5,.24),w*.31,1.12,front+.34,g);
    A(new T.CylinderGeometry(.045,.055,h-.4,8),metal,-w*.46,(h-.4)/2,front+.16,g);
    A(new T.BoxGeometry(.16,.32,.16),warm,.76,2.22,front+.26,g);
    // garden fence/posts
    if(i%2===0){
      for(let xx=-w*.46;xx<=w*.46;xx+=1.35)A(new T.BoxGeometry(.10,.78,.10),wood,xx,.39,front+2.45,g);
      A(new T.BoxGeometry(w*.92,.08,.08),wood,0,.68,front+2.45,g);
    }
    batchedMeshes+=batchStaticDetails(T,g);
  }
  (W.houseSites||[]).forEach(facade);

  // Renovate the original ring apartments: original centres, dimensions
  // and collision radius remain unchanged, all four elevations are finished.
  W.ringBuildingFootprints=[];
  const blockM=ringBlockMaterials(T,Math.min(mobile?2:6,R.capabilities?.getMaxAnisotropy?.()||1)),ringBlocks=[];
  function block(x,z,rot,i){
    const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;root.add(g);
    const {w,d}=ringBlockSize(i),stats=buildRingBlock(T,g,blockM,i,mobile);
    W.ringBuildingFootprints.push({x,z,hx:w/2+.15,hz:d/2+.15,rot,house:true,ringBlock:true});
    if(W.obstacles)W.obstacles.push({x,z,r:Math.max(w,d)*.52,ringBlockBox:true});
    const merged=batchStaticDetails(T,g);batchedMeshes+=merged;ringBlocks.push({x,z,rot,stats,batches:g.children.length,merged});
  }
  const blocks=[
    [-392,-220,Math.PI/2],[-392,-120,Math.PI/2],[-392,-20,Math.PI/2],[-392,80,Math.PI/2],[-392,180,Math.PI/2],
    [392,-220,-Math.PI/2],[392,-120,-Math.PI/2],[392,-20,-Math.PI/2],[392,80,-Math.PI/2],[392,180,-Math.PI/2],
    [-190,-392,0],[-80,-392,0],[30,-392,0],[140,-392,0],[250,-392,0],
    [-190,392,Math.PI],[-80,392,Math.PI],[30,392,Math.PI],[140,392,Math.PI],[250,392,Math.PI]
  ];
  blocks.slice(0,mobile?12:20).forEach((b,i)=>block(b[0],b[1],b[2],i));

  // Grass clusters and rocks at the town edge using instancing.
  const grassGeo=new T.ConeGeometry(.05,.55,5),grassMat=M(0x4e783f,.98),grassCount=mobile?240:560,grassInst=new T.InstancedMesh(grassGeo,grassMat,grassCount),dummy=new T.Object3D();
  for(let i=0;i<grassCount;i++){
    let x=(rnd()-.5)*900,z=(rnd()-.5)*900;
    if(Math.abs(x)<330&&Math.abs(z)<330){i--;continue}
    dummy.position.set(x,.27,z);dummy.rotation.y=rnd()*Math.PI;const s=.55+rnd()*1.15;dummy.scale.set(s,s,s);dummy.updateMatrix();grassInst.setMatrixAt(i,dummy.matrix)
  }grassInst.name='LuxLegacyFieldGrass83';grassInst.castShadow=false;grassInst.receiveShadow=false;root.add(grassInst);

  const rockGeo=new T.DodecahedronGeometry(.65,0),rockMat=M(0x777a70,.96),rockCount=mobile?45:90,rocks=new T.InstancedMesh(rockGeo,rockMat,rockCount);
  for(let i=0;i<rockCount;i++){const a=rnd()*Math.PI*2,r=360+rnd()*120;dummy.position.set(Math.sin(a)*r,.28,Math.cos(a)*r);dummy.rotation.set(rnd(),rnd()*Math.PI,rnd()*.5);const s=.35+rnd()*.85;dummy.scale.set(s,.55*s,s);dummy.updateMatrix();rocks.setMatrixAt(i,dummy.matrix)}
  rocks.name='LuxLegacyRocks83';rocks.castShadow=true;rocks.receiveShadow=true;root.add(rocks);

  // Dynamic look: slight wet-road/reflection response and stronger dusk.
  W.registerTick?.((dt)=>{
    for(const fn of shadowTicks)fn();
    const weather=(window.LuxWeather560||window.LuxWeather470)?.state,h=(window.LuxLife?.state?.hour??12)+(window.LuxLife?.state?.minute??0)/60;
    const rain=weather==='rain',night=h>=20||h<6,dusk=(h>=18&&h<20)||(h>=5.5&&h<7.5);
    blockM.light.emissiveIntensity=night?.58:dusk?.22:.025;
    for(const m of glassTargets)if('envMapIntensity' in m)m.envMapIntensity+=( (night?.75:.52)-m.envMapIntensity)*Math.min(1,dt);
    if(W.sun){const target=night?.10:dusk?1.35:2.20;W.sun.intensity+=(target-W.sun.intensity)*Math.min(1,dt*.55)}
    const roadMeshes=[...(W.roads||[]).map(x=>x.mesh).filter(Boolean)];
    for(const m of roadMeshes.map(o=>o.material).filter(Boolean)){m.roughness+=( (rain?.48:.88)-m.roughness)*Math.min(1,dt*.7);if('envMapIntensity' in m)m.envMapIntensity=rain?.58:.22}
  });

  window.LuxCollision500?.invalidate?.();
  window.LuxPremium940={root,version:'9.4.0',blocks:blocks.length,facades:details.length,batchedMeshes,ringVersion:'11.5.82',ringBlocks,ringMaterials:blockM};
}
