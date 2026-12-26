import {makeGlazingAtlas,GLAZING_SIZE,paneSeed} from './district-glazing-v11579.js';
import {makeMasonryPixels,MASONRY_SIZE,MASONRY_REPEAT} from './district-masonry-v11553.js?b=20261223v65';
import {LIMESTONE_DATA} from './district-limestone-v11570.js';
// Older ring apartments have real existing footprints/colliders. Remodel their
// visual elevations only, using the original Lux City albedo and glazing assets.
export function ringBlockSize(i){return {w:15+i%3*2.6,d:10+i%2*2.4,h:9+i%4*1.9}};
export function paneUv(T,w,h,variant){const g=new T.PlaneGeometry(w,h),a=g.attributes.uv,v=Math.max(0,Math.min(3,Math.floor(variant))),ox=(v%2)*.5,oy=Math.floor(v/2)*.5;for(let i=0;i<a.count;i++)a.setXY(i,ox+.008+a.getX(i)*.484,oy+.008+a.getY(i)*.484);a.needsUpdate=true;return g;}
export function metricWallBox(T,w,h,d){const g=new T.BoxGeometry(w,h,d),p=g.attributes.position,n=g.attributes.normal,a=g.attributes.uv;for(let i=0;i<p.count;i++){const u=Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i),v=Math.abs(n.getY(i))>.5?p.getZ(i):p.getY(i);a.setXY(i,u*MASONRY_REPEAT,v*MASONRY_REPEAT)}a.needsUpdate=true;return g;}
function texture(T,pixels,size,anisotropy,repeat=false){const t=new T.DataTexture(pixels,size,size,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=anisotropy;t.wrapS=t.wrapT=repeat?T.RepeatWrapping:T.ClampToEdgeWrapping;t.needsUpdate=true;return t;}
export function ringBlockMaterials(T,anisotropy=1){
 const grain=makeMasonryPixels(),pixels=(channel,size)=>{const a=new Uint8Array(size*size*4);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const q=(y*size+x)*4,s=(Math.floor(y*MASONRY_SIZE/size)*MASONRY_SIZE+Math.floor(x*MASONRY_SIZE/size))*4;const tone=Math.max(0,Math.min(255,Math.round(235+(grain[s+channel]-128)*(channel===0?1.15:.8))));a[q]=a[q+1]=a[q+2]=tone;a[q+3]=255}return a;};
 const brick=texture(T,pixels(0,256),256,anisotropy,true),plaster=texture(T,pixels(2,256),256,anisotropy,true),lime=texture(T,pixels(1,512),512,anisotropy,true),atlas=texture(T,makeGlazingAtlas(),GLAZING_SIZE,anisotropy);
 lime.userData.source='procedural-fallback';if(typeof Image==='function'&&typeof document!=='undefined'){const img=new Image();img.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,512,512);const a=ctx.getImageData(0,0,512,512).data,b=lime.image.data;for(let i=0;i<b.length;i+=4){const t=Math.max(0,Math.min(255,Math.round(234+(a[i]-128)*1.0)));b[i]=b[i+1]=b[i+2]=t;b[i+3]=255}lime.needsUpdate=true;lime.userData.source='google-flow-limestone-B'}catch{}};img.src=LIMESTONE_DATA;}
 const M=(color,roughness=.82,metalness=.02,map=null)=>new T.MeshStandardMaterial({color,roughness,metalness,map});
 const walls=[M(0xb78d75,.88,.01,brick),M(0xe4d8c0,.86,.01,lime),M(0xc8d1cd,.88,.01,plaster),M(0xa6a7a5,.88,.01,lime),M(0xdac6a0,.87,.01,lime),M(0xe1dfd5,.88,.01,plaster)];
 const light=new T.MeshStandardMaterial({color:0xb5c6ca,map:atlas,roughness:.42,metalness:.12,emissive:0xd9b079,emissiveMap:atlas,emissiveIntensity:.025});
 const dark=M(0x9babb0,.44,.12,atlas);light.name='LuxRingWindowLit82';dark.name='LuxRingWindowDark82';
 return {walls,brick,plaster,lime,atlas,light,dark,stone:M(0xb9ac96,.9),base:M(0x706f68,.93),trim:M(0xe0d4c0,.82),metal:M(0x465159,.43,.28),wood:M(0x634b36,.78),roof:M(0x555d5c,.90),retail:[M(0x355d59),M(0x7d5746),M(0x495d74)],panel:M(0x768c90,.42,.17)};
}
export function buildRingBlock(T,g,m,i,mobile){
 const {w,d,h}=ringBlockSize(i),meta={w,d,h,facadeWindows:[0,0,0,0],balconies:0,retail:i%3===0};g.name='LuxLegacyRingBlock82';g.userData.ringBlock82=meta;
 const add=(geo,mat,x,y,z,yaw=0)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.y=yaw;o.castShadow=false;o.receiveShadow=true;g.add(o);return o;};
 const box=(x,y,z,ww,hh,dd,mat)=>add(new T.BoxGeometry(ww,hh,dd),mat,x,y,z);
 add(metricWallBox(T,w,h,d),m.walls[i%m.walls.length],0,h/2,0);
 // Base band stays on the three non-entry façades. A continuous front
 // band previously hid the lower door glass/threshold despite a real walk.
 // Split only that decoration, keeping the exact original outer dimensions.
 box(-w/2-.075,.29,0,.15,.58,d+.30,m.base);
 box(w/2+.075,.29,0,.15,.58,d+.30,m.base);
 box(0,.29,-d/2-.075,w,.58,.15,m.base);
 const gap=meta.retail?w*.80:2.08,span=(w-gap)/2;
 for(const side of[-1,1])box(side*(gap/2+span/2),.29,d/2+.075,span,.58,.15,m.base);
 box(0,h+.075,0,w+.20,.15,d+.20,m.stone);
 // Four facades, shared thin frame materials, larger windows than the flat
 // original. Opaque, mipmapped glass avoids transparent per-window passes.
 const sides=[{axis:'z',sign:1,width:w,depth:d},{axis:'x',sign:1,width:d,depth:w},{axis:'z',sign:-1,width:w,depth:d},{axis:'x',sign:-1,width:d,depth:w}];
 const rows=Math.max(3,Math.floor(h/2.5)),floor=(h-.6)/rows;
 for(const [sideIndex,s] of sides.entries()){
  const front=sideIndex===0,along=s.axis==='z',face=signOffset=>s.sign*(s.depth/2+signOffset),yaw=along?(s.sign===1?0:Math.PI):(s.sign===1?Math.PI/2:-Math.PI/2);
  const local=(u,y,v)=>along?[u,y,face(v)]:[face(v),y,u];
  const wallBox=(u,y,v,ww,hh,dd,mat)=>{const [x,yy,z]=local(u,y,v);return box(x,yy,z,along?ww:dd,hh,along?dd:ww,mat)};
  const glass=(u,y,ww,hh,kind=null,near=.061)=>{const [x,yy,z]=local(u,y,near),seed=paneSeed(g.position.x+x,y,g.position.z+z,kind===0?'#786b53':'#637d88');let variant=kind===null?seed.variant:kind;add(paneUv(T,ww,hh,variant),seed.occupied?m.light:m.dark,x,yy,z,yaw);meta.facadeWindows[sideIndex]++;};
  // Building corners, floor belt and upper cornice remain inside existing
  // frontage. Door and balcony positions remain visually readable.
  for(const sign of [-1,1])wallBox(sign*(s.width/2-.16),h/2,.045,.30,h-.6,.08,m.trim);
  wallBox(0,Math.min(2.85,floor+.15),.042,s.width-.20,.15,.076,m.stone);
  wallBox(0,h-.19,.041,s.width-.12,.23,.074,m.stone);
  const cols=Math.max(3,Math.floor((s.width-1.6)/2.45)),spacing=(s.width-1.6)/cols;
  for(let f=0;f<rows;f++){
   if(front&&f===0&&meta.retail)continue;
   const yy=.40+(f+.6)*floor;
   for(let j=0;j<cols;j++){
    const u=(j-(cols-1)/2)*spacing;if(front&&f===0&&Math.abs(u)<1.25)continue;
    const balcony=front&&i%2===0&&f>0&&(f===1||(!mobile&&f===rows-1))&&(j===Math.floor((cols-1)/2)||j===Math.floor((cols-1)/2)+1);
    const ww=Math.min(1.56,spacing*.70),wh=balcony?Math.min(1.85,floor*.73):Math.min(1.31,floor*.59),wy=balcony?yy-.22:yy;
    // Real shallow stone reveal, texture carries the sash detail. Side/back
    // windows omit geometry sills on mobile; the baked frame remains crisp.
    if(front||!mobile&&f===0){wallBox(u,wy,.036,ww+.20,wh+.20,.062,m.trim);wallBox(u,wy-wh/2-.07,.084,ww+.27,.10,.14,m.stone)}
    const glassPos=front||!mobile&&f===0?.080:.061;
    const [x,y,z]=local(u,wy,glassPos),seed=paneSeed(g.position.x+x,y,g.position.z+z,'#637d88');add(paneUv(T,ww,wh,seed.variant),seed.occupied?m.light:m.dark,x,y,z,yaw);meta.facadeWindows[sideIndex]++;
    if(balcony){const by=wy-wh/2-.08,span=ww+.36;wallBox(u,by,.34,span,.16,.68,m.stone);wallBox(u,by+.78,.65,span,.07,.07,m.metal);wallBox(u,by+.14,.65,span,.045,.055,m.metal);for(const k of [-.42,-.14,.14,.42])wallBox(u+k*span,by+.44,.65,.045,.62,.045,m.metal);for(const k of [-1,1])wallBox(u+k*(span/2-.04),by+.72,.34,.06,.06,.64,m.metal);meta.balconies++}
   }
  }
  if(front){
   if(meta.retail){const fascia=m.retail[Math.floor(i/3)%3];wallBox(0,2.52,.060,w*.77,.43,.12,fascia);wallBox(0,2.25,.04,w*.78,.10,.08,m.metal);
    const bays=Math.max(3,Math.floor(w/3.2)),step=w*.76/bays;
    for(let j=0;j<bays;j++){const pos=(j-(bays-1)/2)*step,door=j===Math.floor(bays/2);wallBox(pos,1.08,.031,step*.94,2.12,.052,m.metal);glass(pos,door?1.06:1.16,step*.78,door?1.93:1.48,0);if(!door)wallBox(pos,.20,.05,step*.9,.27,.11,m.base);else wallBox(pos+.27,1.03,.095,.075,.22,.055,m.stone)}
    wallBox(0,2.84,.39,w*.80,.13,.78,fascia);wallBox(0,2.76,.75,w*.80,.08,.08,m.metal);
   }else{wallBox(0,1.23,.035,1.78,2.40,.065,m.trim);wallBox(0,1.21,.075,1.52,2.25,.10,m.wood);glass(0,1.78,.74,.57,1,.132);wallBox(.55,1.13,.14,.09,.18,.07,m.metal);wallBox(0,2.54,.30,2.05,.14,.60,m.stone);wallBox(0,.08,.16,2.0,.16,.32,m.base)}
  }
 }
 // Flat roof, actual coping and restrained service volumes. No extra floor,
 // no extra exterior ground or collision shape.
 for(const s of [-1,1]){box(0,h+.27,s*(d/2-.12),w+.08,.40,.22,m.roof);box(s*(w/2-.12),h+.27,0,.22,.40,d-.44,m.roof)}
 if(i%2===1){const dx=w*.22;for(const s of [-1,1]){const panel=box(s*dx,h+.40,-d*.13,2.30,.07,1.18,m.panel);panel.rotation.x=-.14;}}
 else box(w*.20,h+.31,-d*.20,2.15,.62,1.35,m.roof);
 return meta;
}
