// Original, low-cost architectural side and rear elevations. Panels share a
// single atlas and are spatially batched; near surrounds add actual depth.
export const TILE=128,ATLAS_WIDTH=512,ATLAS_HEIGHT=256;
const TYPES={standard:0,privacy:1,panorama:2,modern:3};
const clamp=(v,a=0,b=255)=>Math.max(a,Math.min(b,v));
const hash=(x,y,k=0)=>{let n=Math.imul(x+8191,374761393)^Math.imul(y+16381,668265263)^Math.imul(k+37,2246822519);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295};
export function elevationAtlasPixels(){
 const pixels=new Uint8Array(ATLAS_WIDTH*ATLAS_HEIGHT*4),emission=new Uint8Array(pixels.length);
 for(let row=0;row<2;row++)for(let col=0;col<4;col++)for(let y=0;y<TILE;y++)for(let x=0;x<TILE;x++){
  const u=x/(TILE-1),v=y/(TILE-1),edge=Math.min(u,v,1-u,1-v),modern=col===3,privacy=col===1;
  let rgb,glow=0;
  if(edge<.020)rgb=[48,50,48];
  else if(edge<.105){const shade=(v-.5)*16+(u-.5)*5;rgb=(modern?[74,82,86]:[224,218,203]).map(c=>c+shade)}
  else if(edge<.128)rgb=[53,63,67];
  else{
   const bar=(col===0&&(Math.abs(u-.5)<.018||Math.abs(v-.5)<.018))||(col===2&&(Math.abs(u-.5)<.012||Math.abs(v-.75)<.017))||(modern&&Math.abs(u-.5)<.012);
   if(bar)rgb=modern?[54,64,69]:[85,93,94];
   else{
    const shine=Math.pow(Math.max(0,1-Math.abs(u-v*.42-.24)*2.8),6)*9,noise=(hash(x,y,col)-.5)*(privacy?17:5),grad=(v-.5)*29;
    rgb=(privacy?[135,161,171]:[83,121,145]).map(c=>c+grad+shine+noise);
    glow=row?(privacy?150:Math.round(235+(v-.5)*15)):0;
   }
  }
  const i=((row*TILE+y)*ATLAS_WIDTH+col*TILE+x)*4;
  for(let k=0;k<3;k++){pixels[i+k]=Math.round(clamp(rgb[k]));emission[i+k]=glow}
  pixels[i+3]=emission[i+3]=255;
 }
 return{pixels,emission};
}
export function sideRearWindowPlan({w,d,h,style=0},index){
 if(![w,d,h].every(Number.isFinite)||w<4||d<4||h<5)throw Error('invalid residence dimensions');
 const ys=h>8.1?[2.15,4.45,6.65]:[2.10,4.35],rows=[];
 function win(face,u,y,ww,hh,type,floor,ordinal){
  const max=face==='rear'?w/2:d/2;if(Math.abs(u)+ww/2>max-.50||y-hh/2<.40||y+hh/2>h-.25)throw Error('window beyond building face');
  const faceNo={rear:0,left:1,right:2}[face],lit=((index*17+faceNo*13+floor*7+ordinal*5)%11+11)%11<6;
  rows.push({face,u,y,width:ww,height:hh,type,floor,lit});
 }
 ys.forEach((y,floor)=>{
  const ground=floor===0,modern=style===2||style===3;
  // Rear living-room glass can be wider, upper windows remain compatible
  // with the actual floors; no faux door/portal is introduced.
  if(modern){win('rear',-w*.27,y,ground?2.45:1.75,ground?1.55:1.42,ground?'panorama':'modern',floor,0);win('rear',w*.27,y,1.58,1.42,'modern',floor,1)}
  else{win('rear',-w*.28,y,ground&&index%3===0?2.35:1.72,1.33,ground&&index%3===0?'panorama':'standard',floor,0);win('rear',w*.28,y,1.72,1.33,'standard',floor,1)}
  // Ground floor along a garage/service side intentionally has fewer
  // openings; a small privacy window suggests bath or staircase elsewhere.
  for(const [side,sign] of [['left',-1],['right',1]]){
   const serviceGround=ground&&((style===1&&side==='left')||((index%5===1)&&side==='right'));
   if(serviceGround){win(side,sign*d*.24,y+.19,.78,1.02,'privacy',floor,0);continue}
   if(modern){win(side,-d*.25,y,1.63,1.46,'modern',floor,0);win(side,d*.26,y+.12,.84,1.10,'privacy',floor,1)}
   else if(style===1||((index+floor)%4===1)){win(side,-d*.24,y,1.58,1.32,'standard',floor,0);win(side,d*.25,y+.14,.77,1.04,'privacy',floor,1)}
   else{win(side,-d*.26,y,1.58,1.32,'standard',floor,0);win(side,d*.26,y,1.58,1.32,'standard',floor,1)}
  }
 });
 return rows;
}
function faceTransform(site,q,extra){
 const a=q.face==='rear'?Math.PI:q.face==='left'?-Math.PI/2:Math.PI/2,nx=Math.sin(a),nz=Math.cos(a),tx=Math.cos(a),tz=-Math.sin(a),half=q.face==='rear'?site.d/2:site.w/2;
 const outer=site.premium?.020:.115,d=half+outer+extra;
 return{x:nx*d+tx*q.u,z:nz*d+tz*q.u,a};
}
function atlasUV(q){
 const col=TYPES[q.type],row=q.lit?1:0,pad=1.5;
 return[(col*TILE+pad)/ATLAS_WIDTH,(row*TILE+pad)/ATLAS_HEIGHT,((col+1)*TILE-pad)/ATLAS_WIDTH,((row+1)*TILE-pad)/ATLAS_HEIGHT];
}
export function buildElevationPanels(T,entries,ox=0,oz=0){
 const pos=[],norm=[],uv=[],idx=[];
 for(const {site,windows} of entries){
  const a=site.rot||0,cs=Math.cos(a),sn=Math.sin(a);
  for(const q of windows){const p=faceTransform(site,q,.085),angle=p.a+a,tx=Math.cos(angle),tz=-Math.sin(angle),nx=Math.sin(angle),nz=Math.cos(angle),x=site.x+p.x*cs+p.z*sn-ox,z=site.z-p.x*sn+p.z*cs-oz,hw=q.width/2,hh=q.height/2,b=pos.length/3,[u0,v0,u1,v1]=atlasUV(q);
   for(const [dx,dy] of [[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]]){pos.push(x+tx*dx,q.y+dy,z+tz*dx);norm.push(nx,0,nz)}
   uv.push(u0,v0,u1,v0,u1,v1,u0,v1);idx.push(b,b+1,b+2,b,b+2,b+3);
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeBoundingBox();geo.computeBoundingSphere();return geo;
}
export function elevationManager(T,worldRoot,player,mobile=false){
 const maps=elevationAtlasPixels();
 function tex(data,srgb){const t=new T.DataTexture(data,ATLAS_WIDTH,ATLAS_HEIGHT,T.RGBAFormat);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=mobile?2:4;t.needsUpdate=true;return t}
 const color=tex(maps.pixels,true),mask=tex(maps.emission,false),mat=new T.MeshStandardMaterial({map:color,emissiveMap:mask,emissive:0xffae5c,emissiveIntensity:.025,roughness:.48,metalness:.02});mat.name='LuxElevation91-atlas';
 const surroundMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.78,metalness:.02});surroundMat.name='LuxElevation91-surround';
 const cube=new T.BoxGeometry(1,1,1),entries=[],chunks=new Map(),root=new T.Group();root.name='LuxResidentialElevations91';worldRoot.add(root);
 function add(site,group,index){entries.push({site,windows:sideRearWindowPlan(site,index),group,mesh:null,near:null});}
 function buildSurround(e){const {site,windows,group}=e,obj=new T.Object3D(),m=new T.InstancedMesh(cube,surroundMat,windows.length*2),c=new T.Color();
  let i=0;
  for(const q of windows){
   // A proper thin surround behind the textured glass plane, plus a sill
   // protruding below it. Far windows retain the baked frame in the atlas.
   const p=faceTransform(site,q,.037);obj.rotation.y=p.a;obj.position.set(p.x,q.y,p.z);obj.scale.set(q.width+.07,q.height+.07,.058);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);m.setColorAt(i++,c.setHex(q.type==='modern'?0x56636a:0xdfdace));
   const sill=faceTransform(site,q,.112);obj.position.set(sill.x,q.y-q.height/2-.055,sill.z);obj.scale.set(q.width+.25,.085,.23);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);m.setColorAt(i++,c.setHex(0xbab5a8));
  }
  m.instanceMatrix.setUsage(T.StaticDrawUsage);m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.computeBoundingBox();m.computeBoundingSphere();m.name='LuxElevation91-depth';m.castShadow=false;m.receiveShadow=true;group.add(m);e.mesh=m;
 }
 function build(){
  // The entire 1,000–1,250-panel set is only ~2,500 triangles. Four
  // coarse quadrants cap draw calls while retaining useful frustum culling.
  // Build surrounds after all previous world geometry has been authored.
  for(const e of entries){buildSurround(e);const {site}=e,ix=site.x<0?-1:0,iz=site.z<0?-1:0,key=ix+','+iz;let c=chunks.get(key);if(!c){c={x:ix<0?-160:160,z:iz<0?-160:160,entries:[]};chunks.set(key,c)}c.entries.push(e)}
  for(const [key,c] of chunks){const geo=buildElevationPanels(T,c.entries,c.x,c.z),m=new T.Mesh(geo,mat);m.position.set(c.x,0,c.z);m.name='LuxElevation91-panels-'+key;m.castShadow=false;m.receiveShadow=true;m.userData.elevationWindows=c.entries.reduce((n,e)=>n+e.windows.length,0);root.add(m);c.mesh=m}
  update(true);
 }
 let lastX=Infinity,lastZ=Infinity,last=-Infinity;
 function update(force=false){
  const {x,z}=player.position,now=performance.now();if(!force&&now-last<300&&Math.hypot(x-lastX,z-lastZ)<4)return;last=now;lastX=x;lastZ=z;
  for(const e of entries){const range=(mobile?38:52)+(e.near?6:0),near=Math.hypot(e.site.x-x,e.site.z-z)<range;if(near!==e.near){e.near=near;e.mesh.visible=near}}
 }
 function light(hour){const night=hour>=20||hour<6,dusk=(hour>=18&&hour<20)||(hour>=5.5&&hour<7.5);mat.emissiveIntensity=night?.70:dusk?.27:.025;}
 function report(){const types={},faces={},siteData=[];let total=0,lit=0,near=0;
  for(const e of entries){const count=e.windows.length;total+=count;if(e.near)near++;for(const q of e.windows){types[q.type]=(types[q.type]||0)+1;faces[q.face]=(faces[q.face]||0)+1;if(q.lit)lit++}siteData.push({x:e.site.x,z:e.site.z,w:e.site.w,d:e.site.d,h:e.site.h,rot:e.site.rot,style:e.site.style,premium:!!e.site.premium,count,near:!!e.near,windows:e.windows})}
  return{homes:entries.length,total,lit,unlit:total-lit,types,faces,near,chunks:chunks.size,panelDraws:chunks.size,nearSurroundDraws:near,atlas:[ATLAS_WIDTH,ATLAS_HEIGHT],emissiveIntensity:mat.emissiveIntensity,siteData}
 }
 return{add,build,update,light,report,root,material:mat};
}
