// Original, locally generated interior assets, all dimensions in metres.
// One coherent floor plan per dwelling; furniture is rendered in material batches.
// No network textures, external furniture models, account data or extra game state.
const SIZES = Object.freeze({ studio:[12,9], flat:[12,9], family:[18,12] });
const TAU=Math.PI*2;
function keep(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function tex(T,kind){
  const n=kind==='plaster'||kind==='cloth'?256:512, c=document.createElement('canvas');
  c.width=c.height=n;const ctx=c.getContext('2d'),im=ctx.createImageData(n,n),a=im.data,r=keep(813+kind.length*61);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let q=r(),v=214;
    if(kind==='oak'){
      const plank=Math.floor(y/(n/11)), phase=(plank%3)*n/3, u=(x+phase)%n, yy=y+Math.sin(x*.012+plank)*1.1+Math.sin(x*.071+plank*.8)*.25;
      v=226+Math.sin(yy*.22+plank*3)*3+Math.sin(yy*.91+Math.sin(x*.027)*1.8)*3+(q-.5)*8+Math.sin(plank*12.98)*6;
      if(y%(n/11)<1.4||u<1.3)v=177+(q-.5)*8;
    }else if(kind==='walnut'){
      const grain=x+Math.sin(y*.011+x*.053)*1.4+Math.sin(y*.027)*.45;v=230+3*Math.sin(grain*.21)+2*Math.sin(grain*.71+Math.sin(x*.29)*2.1)+2.4*Math.cos(grain*1.78)+(q-.5)*8;
    }else if(kind==='tile'){
      const edge=x%128<2||y%128<2;
      v=edge?164:228+3*Math.sin((x+y)*.11+Math.sin(x*.02))*Math.sin(y*.031)+(q-.5)*10;
    }else if(kind==='stone'){
      v=234+(q-.5)*8;let vein=Math.abs(Math.sin(x*.046+y*.018+Math.sin(y*.021)*1.8+Math.sin(x*.012)*1.3));
      if(vein<.10)v-=30*(1-vein/.1);
    }else if(kind==='plaster'){v=243+(q-.5)*8+3*Math.sin(x*.15)*Math.sin(y*.09)}
    else if(kind==='cloth'){v=222+8*Math.sin(x*Math.PI/2)*Math.sin(y*Math.PI/2)+(q-.5)*12}
    else if(kind==='rug'){
      v=218+8*Math.sin(x*Math.PI/2)*Math.sin(y*Math.PI/2)+(q-.5)*14;
      if(x<15||x>n-15||y<15||y>n-15)v-=40;
      else if(x<32||x>n-32||y<32||y>n-32)v-=12;
    }
    const p=(y*n+x)*4;a[p]=a[p+1]=a[p+2]=Math.max(0,Math.min(255,v));a[p+3]=255;
  }
  ctx.putImageData(im,0,0);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
}
function artTex(T,seed){
  const c=document.createElement('canvas');c.width=320;c.height=240;const g=c.getContext('2d'),rand=keep(seed);
  g.fillStyle='#efe4d5';g.fillRect(0,0,320,240);
  const palette=['#526b67','#b57958','#d4ad7e','#2f494b','#869f94'];
  for(let i=0;i<6;i++){
    g.fillStyle=palette[(i+seed)%palette.length];g.globalAlpha=.72+.22*rand();
    g.beginPath();g.ellipse(32+rand()*255,35+rand()*170,25+rand()*83,18+rand()*53,rand()*TAU,0,TAU);g.fill();
  }
  g.globalAlpha=1;g.strokeStyle='#e7d8c3';g.lineWidth=3;g.beginPath();g.moveTo(20,195);g.bezierCurveTo(85,30,190,205,300,45);g.stroke();
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}
function diffuseWindow(T){
  const c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);
  g.addColorStop(0,'#a9c5d5');g.addColorStop(.52,'#d7e5df');g.addColorStop(1,'#a3b2a1');x.fillStyle=g;x.fillRect(0,0,256,256);
  const r=keep(20261225); // hazy, abstract garden light behind privacy glazing
  for(let i=0;i<20;i++){x.fillStyle='rgba(54,91,69,'+(.03+r()*.06)+')';x.beginPath();x.ellipse(r()*256,210+r()*70,12+r()*32,25+r()*72,0,0,TAU);x.fill()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}
function roundedCube(T){
  const g=new T.BoxGeometry(1,1,1,5,5,5), p=g.attributes.position,ns=g.attributes.normal;
  const r=.14,m=.5-r;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),bx=Math.max(-m,Math.min(m,x)),by=Math.max(-m,Math.min(m,y)),bz=Math.max(-m,Math.min(m,z));
    const dx=x-bx,dy=y-by,dz=z-bz,L=Math.hypot(dx,dy,dz)||1;
    p.setXYZ(i,bx+r*dx/L,by+r*dy/L,bz+r*dz/L);ns.setXYZ(i,dx/L,dy/L,dz/L);
  }
  p.needsUpdate=ns.needsUpdate=true;g.computeBoundingSphere();return g;
}
function createBatch(T,root){
  const geos={box:new T.BoxGeometry(1,1,1),round:roundedCube(T),sphere:new T.SphereGeometry(.5,14,9),cyl:new T.CylinderGeometry(.5,.5,1,20),pot:new T.CylinderGeometry(.40,.50,1,18),cone:new T.CylinderGeometry(.30,.5,1,16),plane:new T.PlaneGeometry(1,1)};
  const bins=new Map(), dummy=new T.Object3D();
  function add(shape,x,y,z,w,h,d,m,rotY=0,rotX=0,rotZ=0){
    if(!m||Math.min(w,h,d)<=0)return;
    const geo=geos[shape],key=shape+':'+m.uuid;let bucket=bins.get(key);
    if(!bucket){bucket={geo,m,matrices:[]};bins.set(key,bucket)}
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rotX,rotY,rotZ,'YXZ');dummy.updateMatrix();bucket.matrices.push(dummy.matrix.clone());
  }
  function finish(){
    let instances=0;for(const b of bins.values()){const mesh=new T.InstancedMesh(b.geo,b.m,b.matrices.length);for(let i=0;i<b.matrices.length;i++)mesh.setMatrixAt(i,b.matrices[i]);mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=false;mesh.castShadow=false;root.add(mesh);instances+=b.matrices.length}
    return {batches:bins.size,instances,geometries:Object.values(geos)};
  }
  return {add,finish};
}
function shadowTexture(T){
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,8,32,32,32);g.addColorStop(0,'rgba(24,18,14,0.44)');g.addColorStop(1,'rgba(24,18,14,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c);
}
export function disposeInterior(root){
  const geometries=new Set(),materials=new Set(),textures=new Set(),instances=new Set();
  root.traverse(o=>{if(o.isInstancedMesh)instances.add(o);if(o.geometry)geometries.add(o.geometry);const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)if(m){materials.add(m);for(const k of ['map','normalMap','bumpMap','roughnessMap','alphaMap','aoMap'])if(m[k])textures.add(m[k])}});
  for(const g of root.userData.interiorGeometries||[])geometries.add(g);
  for(const t of root.userData.interiorTextures||[])textures.add(t);for(const m of root.userData.interiorMaterials||[])materials.add(m);
  for(const o of instances)o.dispose();for(const t of textures)t.dispose();for(const m of materials)m.dispose();for(const g of geometries)g.dispose();
  root.clear();delete root.userData.interiorGeometries;delete root.userData.interiorTextures;delete root.userData.interiorMaterials;delete root.userData.interiorDetails;
}
export function buildModernInterior(T,root,id,cfg,solid,spots) {
  const [w,d]=SIZES[id]||SIZES.flat,X=w/2,Z=d/2,family=id==='family',studio=id==='studio';
  const geom=createBatch(T,root),A=geom.add;
  let mats=[];
  const M=(color,rough=.8,metal=.02,extras={})=>{const m=new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,...extras});mats.push(m);return m};
  const plaster=tex(T,'plaster'),oak=tex(T,'oak'),walnut=tex(T,'walnut'),tile=tex(T,'tile'),stoneMap=tex(T,'stone'),cloth=tex(T,'cloth'),rugT=tex(T,'rug');
  oak.repeat.set(w/2.5,d/2.5);tile.repeat.set(1.6,1.8);
  const wall=M(cfg.wall,.92,.01,{map:plaster}),ceil=M(0xf4f3ec,.94),base=M(0xdedbd2,.85),floor=M(cfg.floor,.72,.01,{map:oak}),oakCab=M(cfg.wood,.73,.02,{map:walnut}),oakLight=M(0xc5a77e,.72,.01,{map:walnut}),linen=M(0xd9d3c7,.94,.01,{map:cloth}),white=M(0xf5f3ed,.77),cream=M(0xe1dbd0,.84),charcoal=M(0x2b3536,.50,.08),metal=M(0x9ca5a5,.32,.72),black=M(0x1d2426,.38,.28),chrome=M(0xc3c8c4,.19,.82),stone=M(0xdcdad4,.36,.04,{map:stoneMap}),tiles=M(0xbbbcb7,.67,.02,{map:tile}),top=M(0x636868,.50,.10,{map:stoneMap}),glaze=M(0xf2f2eb,.29,.03),soft=M(cfg.sofa,.91,.01,{map:cloth}),throwMat=M(0xa98266,.89,.02,{map:cloth}),pillow=M(0xd3c5a9,.94,.01,{map:cloth}),moss=M(0x697b67,.90,.01,{map:cloth}),rug=M(0xc6b7a3,.95,.01,{map:rugT}),green=M(0x476953,.78),green2=M(0x769274,.78),soil=M(0x4a3d32,.94),warm=M(0xffeed4,.49,.01,{emissive:0xffd18c,emissiveIntensity:.75}),lightWhite=M(0xf9eedc,.62,.01,{emissive:0xffe6be,emissiveIntensity:.40}),glass=M(0xc4e0e1,.17,.12,{transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide});
  const shadowMat=new T.MeshBasicMaterial({map:shadowTexture(T),transparent:true,depthWrite:false,opacity:.72});
  const winMat=new T.MeshBasicMaterial({map:diffuseWindow(T),toneMapped:false});
  const artA=new T.MeshBasicMaterial({map:artTex(T,44),toneMapped:false}),artB=new T.MeshBasicMaterial({map:artTex(T,23),toneMapped:false});
  const rect=(x,z,bw,bd)=>solid.push({x,z,w:bw/2+.23,d:bd/2+.23});
  const box=(x,y,z,bw,bh,bd,m,coll=false)=>{A('box',x,y,z,bw,bh,bd,m);if(coll)rect(x,z,bw,bd)};
  const round=(x,y,z,bw,bh,bd,m)=>A('round',x,y,z,bw,bh,bd,m);
  const cyl=(x,y,z,diam,h,m)=>A('cyl',x,y,z,diam,h,diam,m);
  const plane=(x,y,z,bw,bd,m)=>A('plane',x,y,z,bw,bd,1,m,0,-Math.PI/2);
  const shadow=(x,z,bw,bd)=>plane(x,.047,z,bw,bd,shadowMat);
  const wallH=(z,x1,x2,m=wall)=>{const a=x2-x1;if(a>.01){box((x1+x2)/2,1.42,z,a,2.84,.16,m,true);box((x1+x2)/2,.086,z-.10,a,.12,.045,base);box((x1+x2)/2,.086,z+.10,a,.12,.045,base)}};
  const wallV=(x,z1,z2,m=wall)=>{const a=z2-z1;if(a>.01){box(x,1.42,(z1+z2)/2,.16,2.84,a,m,true);box(x-.10,.086,(z1+z2)/2,.045,.12,a,base);box(x+.10,.086,(z1+z2)/2,.045,.12,a,base)}};
  const doorAt=(x,z,gap=1.65)=>{box(x-gap/2-.025,1.09,z,.09,2.18,.24,base);box(x+gap/2+.025,1.09,z,.09,2.18,.24,base);box(x,2.18,z,gap+.15,.10,.24,base);box(x,2.535,z,gap,.61,.16,wall);box(x,.031,z,gap,.045,.30,metal); // leaf is folded against wall: walk-through opening remains clear
    const leafX=x-gap/2-.045,leafZ=z+.50;box(leafX,1.07,leafZ,.065,2.12,1,oakLight);box(leafX+.047,1.02,leafZ+.29,.115,.045,.12,chrome);
  };
  function partition(z,doors){let start=-X+.1;for(const x of doors){wallH(z,start,x-.83);doorAt(x,z,1.66);start=x+.83}wallH(z,start,X-.1)}
  function rearWall(windows) {
    const z=Z-.08;rect(0,z,w,.16);let start=-X+.08;
    for(const wx of windows){
      const ww=family?2.36:2.08,lo=wx-ww/2,hi=wx+ww/2;
      if(lo>start)box((start+lo)/2,1.42,z,lo-start,2.84,.16,wall);
      box(wx,.585,z,ww,1.17,.16,wall);box(wx,2.61,z,ww,.46,.16,wall);
      const cz=Z-.15;box(wx,1.18,cz,ww+.20,.075,.29,oakLight);
      A('plane',wx,1.76,Z-.015,ww,1.20,1,winMat,Math.PI);
      for(const sx of[-1,1])box(wx+sx*ww/2,1.76,cz,.095,1.22,.11,charcoal);
      for(const y of[1.20,2.33])box(wx,y,cz,ww,.095,.11,charcoal);
      box(wx,1.76,cz,.065,1.13,.10,charcoal);
      A('plane',wx,1.76,cz-.04,ww-.12,1.12,1,glass,Math.PI);
      box(wx,2.53,Z-.31,ww+.42,.048,.045,black);
      for(const sx of[-1,1])for(let i=0;i<4;i++){const dx=wx+sx*(ww*.5+.06-i*.065);round(dx,1.74,Z-.34-(i%2?.028:0),.085,1.42,.12,linen)}
      start=hi;
    }
    if(start<X-.08)box((start+X-.08)/2,1.42,z,X-.08-start,2.84,.16,wall);
    box(0,.086,Z-.20,w-.24,.12,.045,base);
  }
  box(0,.006,0,w,.025,d,base);plane(0,.025,0,w-.12,d-.12,floor); // finished surface at ankle level
  box(0,2.87,0,w,.07,d,ceil);
  wallV(-X+.08,-Z,Z);wallV(X-.08,-Z,Z);
  wallH(-Z+.08,-X,-.65);wallH(-Z+.08,.65,X);
  box(0,1.12,-Z+.11,1.30,2.24,.15,oakLight);box(0,2.29,-Z+.11,1.42,.10,.20,base);
  for(const sx of[-1,1])box(sx*.69,1.13,-Z+.11,.075,2.27,.20,base);
  box(.44,1.05,-Z+.20,.19,.045,.08,chrome);box(.53,1.06,-Z+.22,.04,.16,.075,charcoal);
  const split=.65,bathWall=family?3.9:.7,bedDiv=family?-2.3:null;
  if(family){partition(split,[-4.7,-.15,5.25]);wallV(bedDiv,split,Z);wallV(bathWall,split,Z);rearWall([-5.8,.65,6.45]);}
  else{partition(split,[-1.60,1.96]);wallV(bathWall,split,Z);rearWall([-3.0,3.8])}
  // Kitchen: tall refrigerator beside an uninterrupted run of cabinets, worktop,
  // glass oven, induction hob, inset sink, brushed faucet and lit backsplash.
  const kZ=-Z+.49,kL=-X+.29,kR=family?-2.25:-1.85,frX=kL+.40;
  shadow((kL+kR)/2,kZ,(kR-kL)+.22,1.0);
  round(frX,1.02,kZ,.74,2.00,.78,cream);box(frX,1.45,kZ+.397,.69,1.04,.046,white);box(frX,.46,kZ+.397,.69,.83,.046,white);
  box(frX+.25,1.44,kZ+.43,.036,.58,.055,metal);box(frX+.25,.47,kZ+.43,.036,.37,.055,metal);rect(frX,kZ,.8,.82);
  spots.fridge={x:frX+.25,z:kZ+1.00,r:1.45,label:'ESSEN',icon:'🍽️'};
  const runL=frX+.46,runR=kR,runW=runR-runL,kx=(runL+runR)/2,count=family?6:5,u=runW/count;
  for(let i=0;i<count;i++){
    const x=runL+(i+.5)*u;box(x,.466,kZ,u-.025,.82,.72,cream,true);box(x,.10,kZ,u-.03,.12,.65,charcoal);
    if(i===1){
      box(x,.49,kZ+.376,u-.07,.60,.045,black);box(x,.46,kZ+.405,u-.13,.40,.025,charcoal);
      box(x,.77,kZ+.405,u-.10,.11,.025,metal);box(x,.71,kZ+.44,u-.14,.035,.065,chrome);
      for(const dx of[-.19,.18])cyl(x+dx,.782,kZ+.46,.05,.024,black);
    }else{
      box(x,.47,kZ+.375,u-.055,.75,.042,white);box(x,.706,kZ+.405,u*.49,.04,.052,metal);
      if(i===0||i===count-1)box(x,.54,kZ+.401,u-.065,.017,.018,cream);
    }
    box(x,1.91,kZ-.09,u-.025,.56,.45,oakCab);box(x,1.91,kZ+.143,u-.056,.53,.032,oakLight);
    box(x+.20*u,1.73,kZ+.17,.045,.14,.037,charcoal);
    box(x,1.61,kZ+.10,u-.04,.035,.065,warm);
  }
  box(kx,.925,kZ+.015,runW+.10,.075,.80,top);
  box(kx,1.28,-Z+.175,runW+.10,.64,.035,stone);
  for(let i=0;i<5;i++)box(kx,1.02+i*.125,-Z+.20,runW+.08,.010,.009,base);
  const hobX=runL+u*1.5,sinkX=runL+u*(count-1.22);
  box(hobX,.973,kZ,.54,.026,.55,black);
  for(const dx of[-.14,.14])for(const dz of[-.14,.14]){cyl(hobX+dx,.99,kZ+dz,.19,.014,charcoal);cyl(hobX+dx,.999,kZ+dz,.13,.008,black)}
  round(sinkX,.978,kZ,.63,.035,.53,chrome);round(sinkX,1.00,kZ,.48,.015,.39,charcoal);
  cyl(sinkX,.995,kZ,.09,.019,metal);cyl(sinkX,1.13,kZ-.24,.035,.27,chrome);
  A('cyl',sinkX,1.27,kZ-.17,.04,.17,.04,chrome,0,Math.PI/2);cyl(sinkX,1.24,kZ-.085,.037,.09,chrome);
  spots.sink={x:sinkX,z:kZ+1.02,r:1.40,label:'WASSER TRINKEN',icon:'🥤'};
  box(hobX,1.60,kZ-.06,.72,.075,.48,metal);box(hobX,1.57,kZ+.04,.60,.017,.16,warm);
  // Counter accessories, kept on the work surface.
  const boardX=runL+u*.44;round(boardX,.984,kZ+.07,.38,.035,.28,oakLight);
  for(let i=0;i<3;i++)A('sphere',boardX+(i-1)*.095,1.05,kZ+.07,.10,.105,.10,[throwMat,moss,cream][i]);
  cyl(runL+.12,1.075,kZ-.20,.15,.23,glaze);cyl(runL+.12,1.20,kZ-.20,.17,.024,oakLight);
  // Living room: sofa faces its own media wall, both clear of bath door.
  const sx=X-(family?1.90:1.65),sz=split-.80,sw=family?2.96:2.47;
  rect(sx,sz,sw,1.04);shadow(sx,sz,sw+.42,1.38);
  round(sx,.31,sz,sw,.38,.98,soft);round(sx,.67,sz+.39,sw,.60,.23,soft);
  for(let j=0;j<3;j++){const x=sx+(j-1)*(sw-.41)/3;round(x,.55,sz-.075,(sw-.40)/3-.035,.17,.68,soft);round(x,.76,sz+.27,(sw-.41)/3-.055,.42,.18,soft)}
  for(const side of[-1,1]){round(sx+side*(sw/2-.13),.64,sz,.25,.27,.87,soft);for(const oz of[-.36,.36])box(sx+side*(sw/2-.16),.075,sz+oz,.10,.14,.10,charcoal)}
  for(const [j,mat] of [[-1,pillow],[0,moss],[1,throwMat]])A('round',sx+j*(sw*.27),.75,sz+.03,.40,.34,.15,mat,0,-.17,j*-.10);
  A('round',sx+sw*.32,.57,sz-.30,.41,.035,.45,linen,0,0,.03);
  const ctZ=sz-1.49,ctW=family?1.52:1.30;plane(sx,.044,sz-1.22,sw+.42,2.38,rug);
  shadow(sx,ctZ,ctW+.18,.84);round(sx,.435,ctZ,ctW,.075,.66,oakLight);rect(sx,ctZ,ctW,.66);
  for(const ox of[-ctW*.37,ctW*.37])for(const oz of[-.22,.22])box(sx+ox,.23,ctZ+oz,.045,.41,.045,black);
  round(sx-.30,.497,ctZ,.31,.05,.22,moss);box(sx-.30,.527,ctZ,.28,.014,.19,linen);cyl(sx+.24,.50,ctZ,.20,.06,glaze);cyl(sx+.24,.54,ctZ,.10,.08,cream);
  spots.sofa={x:sx-sw/2-.63,z:sz-.12,r:1.4,label:'AUSRUHEN',icon:'🛋️'};
  const tvZ=-Z+.30,tw=family?2.75:2.45;
  const accentWall=M(0x8e9b90,.91,.01,{map:plaster}),mediaPanel=M(0x454c49,.82,.02),slatPanel=M(0xb39b7b,.72,.01,{map:walnut});
  box(sx,1.42,split-.102,sw+.20,2.40,.035,accentWall);
  box(sx,1.74,-Z+.173,tw+.32,1.79,.042,mediaPanel);
  for(const z of[-Z+.202])for(let i=0;i<11;i++){const x=sx-tw*.5-.045+i*.039;box(x,1.74,z,.024,1.78,.023,slatPanel)}
  box(sx,2.54,-Z+.217,tw+.25,.025,.025,warm);
  A('box',sx,1.66,split-.135,1.15,.80,.028,oakCab,Math.PI);A('plane',sx,1.66,split-.152,1.08,.73,1,artA,Math.PI);
  // Slim realistic floor lamp in the quiet outside corner of the lounge.
  const lx=X-.55,lz=sz-1.05;rect(lx,lz,.25,.25);cyl(lx,.048,lz,.33,.06,black);cyl(lx,.78,lz,.035,1.48,charcoal);A('cone',lx,1.52,lz,.35,.32,.35,linen);cyl(lx,1.365,lz,.28,.018,warm);
  shadow(sx,tvZ,tw+.25,.65);box(sx,.34,tvZ,tw,.48,.49,oakCab,true);box(sx,.08,tvZ,tw-.18,.12,.36,black);
  for(let j=0;j<3;j++){box(sx+(j-1)*tw/3,.36,tvZ+.258,tw/3-.035,.40,.032,oakLight);box(sx+(j-1)*tw/3,.49,tvZ+.282,.23,.028,.025,black)}
  const tvBack=M(0x111819,.25,.35);round(sx,1.39,-Z+.22,tw*.8,1.06,.08,black);box(sx,1.39,-Z+.27,tw*.77,1.02,.022,tvBack);
  box(sx,.83,-Z+.29,.85,.042,.08,black);box(sx+tw*.32,.89,-Z+.29,.016,.008,.012,warm);
  spots.tv={x:sx,z:tvZ+.82,r:1.40,label:'FERNSEHEN',icon:'📺'};
  // Dining table and leg clearance: genuinely grounded chairs; one route on
  // each side of the table remains usable.
  const dx=family?-4.6:-4.3,dz=family?-2.35:-1.42,dtW=family?1.48:1.14,dtD=family?1.04:.75;
  shadow(dx,dz,dtW+1,dtD+1);
  if(family)round(dx,.78,dz,dtW,.08,dtD,oakLight);else cyl(dx,.78,dz,1.10,.07,oakLight);
  rect(dx,dz,dtW,dtD);for(const ox of[-1,1])for(const oz of[-1,1])box(dx+ox*dtW*.36,.38,dz+oz*dtD*.34,.065,.75,.065,black);
  for(const side of[-1,1]){
    const cz=dz+side*(dtD/2+.36);rect(dx,cz,.46,.48);round(dx,.47,cz,.48,.095,.50,soft);round(dx,.70,cz+side*.20,.47,.42,.085,soft);
    for(const ox of[-.17,.17])for(const oz of[-.17,.17])box(dx+ox,.22,cz+oz,.045,.42,.045,black);
  }
  cyl(dx,.84,dz,.38,.065,glaze);for(let j=0;j<3;j++)A('sphere',dx+(j-1)*.095,.92,dz,.115,.12,.11,[throwMat,moss,cream][j]);
  // Bedrooms use individual wardrobes, layered mattresses, curved pillows
  // and quilted blankets with bedside light. Pillows correctly at the headboard.
  function bed(x,z,bw,bd,main,accent){
    rect(x,z,bw,bd+.15);shadow(x,z,bw+.30,bd+.25);
    for(const a of[-1,1])for(const b of[-1,1])box(x+a*(bw*.38),.09,z+b*(bd*.40),.10,.17,.10,black);
    round(x,.28,z,bw,.28,bd,oakCab);round(x,.48,z,bw-.06,.25,bd-.045,white);round(x,.65,z+bd/2-.06,bw+.06,.84,.14,soft);
    round(x,.65,z-.26,bw-.09,.15,bd-.58,linen);round(x,.737,z-.38,bw-.13,.08,bd*.56,accent);
    round(x,.785,z-.38+bd*.17,bw-.18,.013,.055,linen);
    for(const a of[-1,1])A('round',x+a*bw*.24,.705,z+bd*.30,bw*.42,.20,.42,white,0,.08,a*.05);
    const nightX=x+(main?-1:1)*(bw/2+.38);round(nightX,.365,z+bd*.40,.54,.58,.52,oakCab);rect(nightX,z+bd*.4,.54,.52);
    for(let j=0;j<2;j++){box(nightX,.24+j*.245,z+bd*.40-.27,.49,.225,.032,oakLight);box(nightX,.29+j*.245,z+bd*.40-.29,.17,.024,.026,black)}
    cyl(nightX,.71,z+bd*.40,.19,.12,metal);cyl(nightX,.88,z+bd*.40,.027,.29,metal);A('cone',nightX,1.035,z+bd*.40,.29,.25,.29,warm);
    if(main)spots.bed={x:x+bw/2+.74,z:z-.35,r:1.45,label:'SCHLAFEN',icon:'🛏️'};
  }
  const bx=family?-5.75:-3.24,bz=Z-(family?1.60:1.13),bw=family?2.10:1.86,bd=family?2.14:2.04;
  bed(bx,bz,bw,bd,true,studio?moss:throwMat);
  if(family)bed(.75,bz,1.54,2.05,false,moss);
  const wardX=-X+.38,wardZ=Z-2.85,wardD=family?2.75:1.64;
  box(wardX,1.12,wardZ,.63,2.23,wardD,oakCab,true);
  for(let j=0;j<3;j++){const z=wardZ+(j-1)*wardD/3;box(wardX+.328,1.12,z,.035,2.18,wardD/3-.025,oakLight);box(wardX+.355,1.05,z+.19,.032,.36,.035,black)}
  if(family){
    box(3.43,1.13,Z-2.74,.65,2.25,1.95,oakCab,true);box(3.08,1.13,Z-2.74,.035,2.20,1.89,oakLight);box(3.04,1.04,Z-2.38,.03,.35,.04,black);
  }
  // Bathroom: matte stone floor, walk-in glass shower, sanitary fixtures,
  // actual ceramic bowl and seat, vanity, mirror and tap. Dry corridor clear.
  const bmid=(bathWall+X)/2, bW=X-bathWall, bD=Z-split;
  plane(bmid,.040,(Z+split)/2,bW-.20,bD-.20,tiles);
  box(bmid,.46,Z-.21,bW-.21,.86,.035,tiles); // shallow cladding beneath window
  box(X-.19,1.12,(Z+split)/2,.035,1.86,bD-.20,tiles);
  const shX=X-1.18,shZ=Z-1.18,shW=1.63,shD=1.61;
  box(shX,.105,shZ,shW,.115,shD,glaze);box(shX,.17,shZ,shW-.17,.018,shD-.16,tiles);
  cyl(shX,.184,shZ,.13,.018,metal);
  box(shX+shW*.5-.035,1.16,shZ,.052,2.08,shD,glass);box(shX,1.16,shZ+shD*.5,.1,2.08,.037,glass);rect(shX+shW*.5-.035,shZ,.052,shD); // rear glass panel; opening from left
  for(const ox of[-1,1])box(shX+ox*shW*.5,1.16,shZ+shD*.5,.035,2.10,.035,chrome);
  box(shX+shW*.5,2.19,shZ,.05,.043,shD,chrome);
  cyl(shX+.49,1.83,shZ+.52,.035,.84,chrome);A('cyl',shX+.49,2.20,shZ+.37,.03,.30,.03,chrome,0,Math.PI/2);cyl(shX+.49,2.18,shZ+.23,.22,.038,chrome);
  cyl(shX+.49,1.12,shZ+.48,.15,.055,chrome);
  spots.shower={x:shX-1.03,z:shZ-.32,r:1.40,label:'DUSCHEN',icon:'🚿'};
  const tx=bathWall+1.0,tz=Z-.75;round(tx,.44,tz+.16,.48,.75,.23,glaze);round(tx,.25,tz-.20,.43,.42,.57,glaze);
  A('sphere',tx,.48,tz-.21,.47,.20,.68,glaze);A('sphere',tx,.574,tz-.21,.326,.028,.48,charcoal);A('round',tx,.584,tz-.21,.42,.035,.60,white);
  rect(tx,tz-.10,.51,.78);box(tx,.83,tz+.17,.10,.055,.08,chrome);
  const vx=X-.54,vz=split+1.15;
  round(vx,.46,vz,.80,.62,1.02,oakCab);rect(vx,vz,.80,1.02);
  for(let j=0;j<2;j++){box(vx-.42,.32+j*.29,vz,.032,.25,.95,oakLight);box(vx-.45,.38+j*.29,vz,.035,.035,.28,black)}
  round(vx,.83,vz,.90,.12,1.13,stone);round(vx-.07,.904,vz,.52,.025,.75,glaze);round(vx-.07,.920,vz,.38,.015,.55,cream);cyl(vx-.07,.933,vz,.06,.016,chrome);
  cyl(vx+.19,1.03,vz,.038,.23,chrome);A('cyl',vx+.11,1.14,vz,.032,.17,.032,chrome,0,0,Math.PI/2);
  box(X-.21,1.55,vz,.05,1.02,.96,charcoal);box(X-.246,1.55,vz,.024,.94,.88,M(0xaabdc1,.10,.55));
  box(X-.28,2.10,vz,.055,.045,.87,warm);
  const towX=bathWall+.19,towZ=split+.91;box(towX,1.17,towZ,.08,.04,.75,chrome);round(towX+.08,.94,towZ,.06,.43,.55,moss);
  // Furnishing accents: slender lamps, art, plants and ceiling fixtures.
  function plant(x,z,s=1){
    A('pot',x,.19*s,z,.34*s,.37*s,.34*s,cream);cyl(x,.375*s,z,.27*s,.021,soil);
    for(let j=0;j<7;j++){
      const a=j*2.399,dx=Math.sin(a)*.12*s,dz=Math.cos(a)*.12*s;
      A('cyl',x+dx*.5,.58*s,z+dz*.5,.018*s,.51*s,.018*s,green,0,Math.cos(a)*.28,Math.sin(a)*.28);
      A('sphere',x+dx,.83*s+(j%3)*.10*s,z+dz,.19*s,.46*s,.12*s,j%2?green:green2,a,.35,Math.cos(a)*.55);
    }
  }
  function picture(x,y,z,bw,bh,rot=0,map=artA){
    const zz=Math.cos(rot),xx=Math.sin(rot);
    A('box',x,y,z,bw,bh,.048,oakCab,rot);A('plane',x+xx*.032,y,z+zz*.032,bw-.085,bh-.085,1,map,rot);
  }
  if(cfg.decor>=1){plant(X-.51,-Z+1.25,1.03);picture(-X+.23,1.69, family?-1.27:-.70, .83,.96,Math.PI/2,artA);picture(X-.22,1.63,sz+.05,.99,.69,-Math.PI/2,artB)}
  if(cfg.decor>=2){plant(family?2.8:-.58,Z-.47,.62);picture(-X+.22,1.72,bz+.06,.74,.62,Math.PI/2,artB)}
  if(cfg.decor>=3)plant(family?-1.15:-.52,-Z+.71,.72);
  // ceiling and pendant lights. Baked surface variation/contact shadows remain
  // legible even with the mobile renderer's disabled shadow map.
  const insideHemi=new T.HemisphereLight(0xfff8ec,0xb6aca1,1.20);root.add(insideHemi);
  const ceilingFill=new T.DirectionalLight(0xfff0de,.50);ceilingFill.position.set(-2,3,1);ceilingFill.target.position.set(1,0,0);root.add(ceilingFill,ceilingFill.target);
  const daylight=new T.DirectionalLight(0xe4efff,.36);daylight.position.set(0,2.5,Z+2);daylight.target.position.set(0,1.1,-1.2);root.add(daylight,daylight.target);
  const points=[[(runL+runR)/2,-Z+1.55],[sx,sz-1.5],[bx,bz-.6],[bmid,(Z+split)/2]];
  const lightBudget=family?4:3;
  for(let i=0;i<points.length;i++){
    const [x,z]=points[i];
    cyl(x,2.775,z,.25,.075,black);cyl(x,2.725,z,.20,.022,lightWhite);
    if(family||i>0){const l=new T.PointLight(0xffe3c3,i===3?4.8:6.2,5.0,2);l.position.set(!family&&i===1?0.65:x,2.52,z);root.add(l)}
  }
  cyl(dx,2.68,dz,.055,.26,charcoal);A('cone',dx,2.45,dz,.42,.27,.42,linen);cyl(dx,2.31,dz,.31,.022,warm);
  // Entry runner below the floor-height player origin; clear exit location.
  plane(0,.043,-Z+1.08,1.25,1.55,rug);
  spots.exit={x:0,z:-Z+.86,r:1.35,label:'WOHNUNG VERLASSEN',icon:'🚪'};
  const report=geom.finish();root.userData.interiorGeometries=report.geometries;root.userData.interiorMaterials=[...mats,shadowMat,winMat,artA,artB];root.userData.interiorTextures=[plaster,oak,walnut,tile,stoneMap,cloth,rugT,shadowMat.map,winMat.map,artA.map,artB.map];root.userData.interiorDetails={version:'11.5.72',id,rooms:family?4:3,doors:family?3:2,materialBatches:report.batches,instances:report.instances,solidCount:solid.length,lightCount:lightBudget};return root.userData.interiorDetails;
}
