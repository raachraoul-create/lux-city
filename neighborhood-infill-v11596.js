import {planNeighborhoodInfill} from './neighborhood-infill-plan-v11596.js';
import {metreUV,residentialMaterialBank} from './residential-materials-v11589.js';
import {makeLocalSurfaceIndex} from './neighborhood-detail-plan-v11595.js';
import {contactRingGeometry} from './outdoor-shadow-plan-v11586.js?b=20261227v95';
import {nightFactor} from './street-furniture-plan-v11569.js';
import {batchStaticDetails} from './static-detail-batch-v1156.js';
let waited=0;
const timer=setInterval(()=>{
 const W=window.LuxWorld,G=window.LuxGraphics930,N=window.LuxNeighborhoodAccess94,D=window.LuxNeighborhoodDetail95,PG=window.LuxPremiumGardens93,C=window.LuxCollision500,R=window.LuxRoadNetwork1200;
 if(!W?.scene||!G||!N||!D||!PG||!C||!R||!window.LuxOutdoorShadows86){if(++waited>200){clearInterval(timer);if(W)W.localInfillBoxes=[];window.LuxNeighborhoodInfill96={homes:[],reason:'Prerequisites unavailable'}}return}
 clearInterval(timer);if(window.LuxNeighborhoodInfill96)return;
 try{mount(W,G,N,D,PG,C,R)}catch(e){W.localInfillBoxes=[];C.invalidate();window.LuxNeighborhoodInfill96={homes:[],reason:String(e)};console.warn('Lux residential infill skipped',e)}
},250);
function mount(W,G,N,D,PG,C,R){
 const T=W.THREE,mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
 const plan=planNeighborhoodInfill({lanes:N.lanes||[],roads:R.roadPaths,gardens:PG.plan,blocked:(x,z,r)=>C.blockedStatic(x,z,r)});
 const bank=G.residentialBank||residentialMaterialBank(T,mobile,Math.min(mobile?2:8,W.renderer.capabilities.getMaxAnisotropy?.()||1));
 const root=new T.Group();root.name='LuxNeighborhoodInfill96';
 const mat=(color,roughness=.82,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const trim=mat(0xe3ded3),dark=mat(0x454c50,.64,.12),stone=mat(0xb3ada1,.87),steel=mat(0x49545b,.49,.30),shutter=mat(0x5a6865,.76),soil=mat(0x5d4939,.96),leaf=mat(0x547449,.95);
 const darkGlass=new T.MeshStandardMaterial({map:bank.reflection,color:0x8cabbc,roughness:.22,metalness:.10,emissive:0xffc477,emissiveIntensity:.025});
 const litGlass=new T.MeshStandardMaterial({map:bank.reflection,color:0x91aabd,roughness:.23,metalness:.10,emissive:0xffc477,emissiveIntensity:.035});
 const paver=new T.MeshStandardMaterial({map:W.roadWalkTexture,color:0xbcb2a2,roughness:.94});
 const cfg=[
  {wall:'brick',wallColor:0xb7755e,roof:'tile',roofColor:0x934d37,door:'timber',doorColor:0x8b674b,base:'limestone'},
  {wall:'plaster',wallColor:0xe6d7bd,roof:'slate',roofColor:0x525a61,door:'timber',doorColor:0x70553f,base:'limestone'},
  {wall:'panel',wallColor:0xb5bdc0,roof:'membrane',roofColor:0x5c6366,door:'panel',doorColor:0x58646c,base:'plaster'},
  {wall:'limestone',wallColor:0xd9cdb7,roof:'slate',roofColor:0x3f4a51,door:'timber',doorColor:0x94734e,base:'limestone'}
 ];
 const chunks=new Map(),surfaceData={v:[],idx:[]};
 function chunk(h){const key=h.lane+':'+Math.floor((h.z+120)/90);if(!chunks.has(key)){const q=new T.Group();q.name='InfillChunk96-'+key;root.add(q);chunks.set(key,q)}return chunks.get(key)}
 function box(g,w,h,d,m,x,y,z,yaw=0,kind=null){
  let geo=new T.BoxGeometry(w,h,d);if(kind)geo=metreUV(T,geo,kind);
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=yaw;o.castShadow=false;o.receiveShadow=true;g.add(o);return o;
 }
 function meshFaces(g,faces,m,kind){
  const pos=[],idx=[];
  for(const [input,desired] of faces){
   let v=input.slice();const a=new T.Vector3(...v[0]),b=new T.Vector3(...v[1]),c=new T.Vector3(...v[2]),n=b.sub(a).cross(c.sub(a)),d=new T.Vector3(...desired);
   if(n.dot(d)<0)v=v.reverse();const j=pos.length/3;for(const p of v)pos.push(...p);for(let i=1;i<v.length-1;i++)idx.push(j,j+i,j+i+1);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();metreUV(T,geo,kind);const mesh=new T.Mesh(geo,m);mesh.receiveShadow=true;mesh.castShadow=false;g.add(mesh);
 }
 function pitchedRoof(g,h,finish,wallM,roofM){
  const x=h.w/2+.24,z=h.d/2+.24,y=h.h,r=h.roof,hip=h.style==='plaster-hip',ridge=hip?h.d*.27:z;
  const a=[-x,y,-z],b=[x,y,-z],c=[x,y,z],d=[-x,y,z],r0=[0,y+r,-ridge],r1=[0,y+r,ridge];
  const roof=[[[a,r0,r1,d],[-1,1,0]],[[b,c,r1,r0],[1,1,0]]];
  if(hip)roof.push([[a,b,r0],[0,1,-1]],[[d,r1,c],[0,1,1]]);
  // Continuous soffit/fascia closes the tiny open eaves gap of the
  // roof overhang and physically attaches gutters to the shell.
  box(g,h.w+.44,.24,h.d+.44,dark,0,y+.06,0);
  meshFaces(g,roof,roofM,finish.roof);
  function bar(a,b,width,height,m){const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A);const mesh=new T.Mesh(new T.BoxGeometry(dir.length(),height,width),m);mesh.position.copy(A.add(B).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),dir.normalize());mesh.receiveShadow=true;g.add(mesh)}
  if(!hip){for(const sign of [-1,1]){const zz=sign*(h.d/2+.22);bar([-x,y-.025,zz],[0,y+r-.035,zz],.18,.13,dark);bar([0,y+r-.035,zz],[x,y-.025,zz],.18,.13,dark)}}

  if(!hip){const wx=h.w/2,wz=h.d/2;meshFaces(g,[[[[-wx,y,-wz],[wx,y,-wz],[0,y+r,-wz]],[0,0,-1]],[[[-wx,y,wz],[0,y+r,wz],[wx,y,wz]],[0,0,1]]],wallM,finish.wall)}
  for(const s of [-1,1]){
   box(g,.12,.17,h.d+.48,dark,s*x,y-.045,0);
   bar([s*x,y-.035,h.d/2+.20],[s*(h.w/2-.17),y-.10,h.d/2+.095],.075,.075,dark);
  }
  // A real small chimney, anchored to the actual roof slope.
  const cx=.80,cz=-h.d*.16,roofY=y+r*(1-cx/x);box(g,.56,.92,.62,wallM,cx,roofY+.27,cz,0,finish.wall);box(g,.68,.12,.75,dark,cx,roofY+.79,cz);
 }
 function front(g,h,finish,index){
  const f=h.d/2,side=h.w/2,wallM=bank.get({kind:finish.wall,color:finish.wallColor}),roofM=bank.get({kind:finish.roof,color:finish.roofColor});
  box(g,h.w,h.h,h.d,wallM,0,h.h/2,0,0,finish.wall);
  box(g,h.w+.15,.36,h.d+.15,bank.get({kind:finish.base,color:0xc2b7a5}),0,.18,0,0,finish.base);
  const modern=h.style==='modern-duplex';
  if(modern){
   box(g,h.w+.35,.27,h.d+.35,roofM,0,h.h+.135,0,0,finish.roof);
   for(const s of[-1,1]){box(g,h.w+.36,.26,.18,dark,0,h.h+.33,s*(h.d/2+.055));box(g,.18,.26,h.d+.36,dark,s*(h.w/2+.055),h.h+.33,0)}
   const accent=bank.get({kind:'panel',color:0x65727a});box(g,1.18,h.h-.62,.055,accent,-h.w*.28,h.h/2+.10,f+.035,0,'panel');
   box(g,1.16,.65,.90,dark,h.w*.26,h.h+.52,-.65);
  }else pitchedRoof(g,h,finish,wallM,roofM);
  function offset(x,z,yaw,d){return[x+Math.sin(yaw)*d,z+Math.cos(yaw)*d]}
  function flat(w,hh,d,m,x,y,z,yaw,faceOffset){const q=offset(x,z,yaw,faceOffset);return box(g,w,hh,d,m,q[0],y,q[1],yaw)}
  function win(x,y,z,yaw,w,hh,light=false,slatted=false){
   flat(w+.15,hh+.14,.08,trim,x,y,z,yaw,.035);
   flat(w+.025,hh+.01,.055,dark,x,y,z,yaw,.086);
   flat(w-.11,hh-.10,.035,light?litGlass:darkGlass,x,y,z,yaw,.128);
   flat(w+.24,.08,.19,trim,x,y-hh/2-.095,z,yaw,.095);
   if(w>1.3)flat(.038,hh-.10,.034,dark,x,y,z,yaw,.154);
   if(slatted){for(const sign of [-1,1]){const u=(w/2+.18)*sign,q=[x+u*Math.cos(yaw),z-u*Math.sin(yaw)];flat(.26,hh+.10,.055,shutter,q[0],y,q[1],yaw,.074)}}
  }
  // Real coherent ground-floor entrance, with framed timber/metal glazing and latch.
  const doorM=bank.get({kind:finish.door,color:finish.doorColor}),doorX=0;
  flat(1.70,2.64,.10,trim,doorX,1.32,f,0,.052);
  flat(1.52,2.51,.085,dark,doorX,1.26,f,0,.125);
  box(g,1.42,2.43,.10,doorM,doorX,1.23,f+.181,0,finish.door);
  flat(.42,.60,.025,dark,doorX,1.88,f,0,.25);flat(.34,.52,.021,litGlass,doorX,1.88,f,0,.27);
  flat(.12,.19,.025,steel,doorX+.46,1.19,f,0,.26);flat(.18,.04,.055,steel,doorX+.39,1.23,f,0,.30);
  box(g,2.04,.14,1.02,stone,doorX,.074,f+.55);
  if(modern){
   win(h.w*.25,1.74,f,0,2.42,1.42,index%2===0);
   win(-h.w*.28,4.14,f,0,.70,1.62,index%2===1);
   win(h.w*.18,4.16,f,0,2.55,1.82,index%2===0);
   win(-h.w*.28,6.53,f,0,.70,1.10,false);
   win(h.w*.18,6.46,f,0,2.44,1.10,index%2===1);
   box(g,3.52,.15,1.02,stone,h.w*.18,3.20,f+.52);
   for(let q=-1.52;q<1.6;q+=.50)box(g,.043,.80,.043,steel,h.w*.18+q,3.68,f+1.00);
   box(g,3.36,.055,.055,steel,h.w*.18,4.10,f+1.0);
  }else{
   const narrow=h.style==='limestone-townhouse',ww=narrow?1.15:1.55,hh=narrow?1.43:1.20;
   for(const sign of[-1,1])win(sign*h.w*.29,1.80,f,0,ww,hh,(index+sign+4)%2===0,narrow);
   for(const u of[-h.w*.29,0,h.w*.29])win(u,4.45,f,0,ww,narrow?1.53:1.30,(index+Math.round(u+10))%3===0,narrow);
   if(h.style!=='plaster-hip')win(0,h.h+.74,f,0,.72,.69,false);
   if(h.style==='plaster-hip')box(g,2.52,.12,.71,stone,0,2.75,f+.39);
  }
  // Actual side and rear elevations, different room patterns rather than blank walls.
  const levels=modern?[1.85,4.18,6.50]:[1.82,4.40];
  for(const sign of [-1,1])for(let i=0;i<levels.length;i++){
   const y=levels[i],yaw=sign*Math.PI/2;
   win(sign*side,y,-h.d*.27,yaw,i===0?.81:1.07,i===0?1.04:1.25,false);
   win(sign*side,y,h.d*.25,yaw,modern?1.65:1.24,1.18,(index+i+(sign>0?1:0))%3===0);
  }
  for(let i=0;i<levels.length;i++)for(const u of [-h.w*.28,h.w*.28])win(u,levels[i],-f,Math.PI,modern?1.76:1.43,1.32,(index+i)%3===0);
  // Downpipes, understated front ground-level planter strips, actual stone threshold.
  for(const s of[-1,1])box(g,.075,h.h-.2,.075,dark,s*(h.w/2-.17),h.h/2,f+.095);
  for(const s of[-1,1])if(!(modern&&s<0)){box(g,1.72,.07,.43,soil,s*h.w*.28,.036,f+.43);for(let i=-1;i<=1;i++){const q=new T.Mesh(new T.SphereGeometry(.5,7,5),leaf);q.scale.set(.32,.23,.29);q.position.set(s*h.w*.28+i*.45,.14,f+.43);q.receiveShadow=true;g.add(q)}}
 }
 for(let i=0;i<plan.homes.length;i++){
  const h=plan.homes[i],g=new T.Group(),ch=chunk(h);g.position.set(h.x,0,h.z);g.rotation.y=h.rot;g.updateMatrix();
  front(g,h,cfg[h.styleIndex],i);
  // Flatten actual world transforms into a bounded neighborhood chunk, then
  // batch opaque details by shared material. No dynamic actors enter it.
  for(const m of [...g.children]){m.updateMatrix();const world=new T.Matrix4().multiplyMatrices(g.matrix,m.matrix);world.decompose(m.position,m.quaternion,m.scale);ch.add(m)}
  const [a,b]=h.path.points,half=h.path.half,y=.043,verts=[[a[0],y,a[1]-half],[b[0],y,b[1]-half],[b[0],y,b[1]+half],[a[0],y,a[1]+half]],j=surfaceData.v.length/3;
  for(const v of verts)surfaceData.v.push(...v);const sign=b[0]-a[0];surfaceData.idx.push(...(sign>0?[j,j+2,j+1,j,j+3,j+2]:[j,j+1,j+2,j,j+2,j+3]));
  const geo=new T.BufferGeometry(),pos=verts.flat(),uv=verts.flatMap(p=>[p[0]/2,p[2]/2]);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(surfaceData.idx.slice(-6).map(i=>i-j));geo.computeVertexNormals();const m=new T.Mesh(geo,paver);m.receiveShadow=true;ch.add(m);
 }
 let batches=0,triangles=0,merged=0;
 for(const g of chunks.values()){merged+=batchStaticDetails(T,g);for(const n of g.children){if(!n.isMesh)continue;batches++;triangles+=(n.geometry.index?.count||n.geometry.attributes.position.count)/3}}
 const records=plan.homes.map(h=>({x:h.x,z:h.z,hx:h.w/2+.08,hz:h.d/2+.08,rot:h.rot,spread:.65,alpha:.25,y:.056,kind:'infill-house'})),sh=contactRingGeometry(records,mobile),oldShadowMat=window.LuxOutdoorShadows86.staticRoot?.children[0]?.material;
 if(oldShadowMat&&sh.indices.length){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(sh.positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(sh.colors,4));geo.setIndex(sh.indices);geo.computeBoundingSphere();const m=new T.Mesh(geo,oldShadowMat);m.name='InfillContact96';m.renderOrder=2;root.add(m);batches++;triangles+=sh.indices.length/3}
 const previousHeight=W.localAccessSurfaceHeight,surfaces=makeLocalSurfaceIndex([surfaceData]);W.localAccessSurfaceHeight=(x,z)=>{const a=previousHeight?.(x,z),b=surfaces.height(x,z);return Number.isFinite(a)?Number.isFinite(b)?Math.max(a,b):a:b};
 W.localInfillBoxes=plan.homes.map(h=>h.box);C.invalidate();W.scene.add(root);
 function update(){const s=window.LuxLife?.state||{},f=nightFactor((+s.hour||0)+(+s.minute||0)/60);litGlass.emissiveIntensity=.035+.66*f;}
 let elapsed=0;update();W.registerTick(dt=>{elapsed+=dt;if(elapsed>.5){elapsed=0;update()}});
 window.LuxNeighborhoodInfill96={version:'11.5.96',root,homes:plan.homes,rejected:plan.rejected,boxes:W.localInfillBoxes,update,report:()=>({homes:plan.homes.length,paths:plan.homes.length,styles:[...new Set(plan.homes.map(h=>h.style))],batches,triangles,merged,rejected:plan.rejected.length})};
}
