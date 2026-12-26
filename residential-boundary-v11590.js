// Original visual boundary of the existing residential lot. No collision or
// navigation change: the same w+5 / d+6 lot with 3.2m clear central gate.
export const HOUSE_GATE_WIDTH=3.2;
const POST=.14;
const palettes={
 timber:{post:0x684d36,rail:0x8d6743,cap:0x78583a,plinth:0x8c806f,roughness:.88,metalness:.02},
 metal:{post:0x364247,rail:0x4d5b61,cap:0x6a7473,plinth:0xa9a199,roughness:.53,metalness:.23},
 masonry:{post:0x9d9588,rail:0x444e51,cap:0x7f7d73,plinth:0xb8afa0,roughness:.82,metalness:.03}
};
export function boundaryStyle(style,index){return style===2?'metal':style===3?'masonry':index%3===0?'masonry':'timber'}
export function residentialBoundaryPlan(w,d,style,index,mobile=false){
 if(![w,d].every(Number.isFinite)||w<4||d<4)throw Error('invalid house boundary dimensions');
 const hx=(w+5)/2,hz=(d+6)/2,gate=HOUSE_GATE_WIDTH/2+POST/2,variant=boundaryStyle(style,index),front=[],sideBack=[],postKeys=new Set();
 const emit=(out,kind,x,y,z,sx,sy,sz,color)=>out.push({kind,x,y,z,sx,sy,sz,color});
 const post=(out,x,z,frontPost=false)=>{
  const key=x.toFixed(5)+','+z.toFixed(5);if(postKeys.has(key))return;postKeys.add(key);
  const height=frontPost?.98:1.04;emit(out,'post',x,height/2,z,POST,height,POST,'post');
  if(!mobile)emit(out,'cap',x,height+.026,z,POST,.052,POST,'cap');
 };
 function line(out,axis,a,b,fixed,frontPost=false){
  const length=b-a,n=Math.max(1,Math.ceil(length/(mobile?3.0:2.55))),coord=v=>axis==='x'?[v,fixed]:[fixed,v];
  for(let k=0;k<=n;k++){const [x,z]=coord(a+length*k/n);post(out,x,z,frontPost)}
  function bar(kind,y,h,depth,color){const [x,z]=coord((a+b)/2);emit(out,kind,x,y,z,axis==='x'?length:depth,h,axis==='x'?depth:length,color)}
  if(variant==='masonry')bar('plinth',.125,.25,.13,'plinth');
  else if(variant==='metal'&&!frontPost)bar('plinth',.07,.14,.12,'plinth');
  if(frontPost){
   const lower=variant==='masonry'?.31:.14,upper=.84;
   bar('rail',lower,.075,.08,'rail');bar('rail',upper,.075,.08,'rail');
   // Narrow rails/pickets visually preserve the open gate and keep the
   // mobile mesh bound. No central fence component is ever generated.
   const spacing=mobile?.48:(variant==='timber'?.31:.26),count=Math.max(1,Math.floor(length/spacing));
   const low=variant==='masonry'?.27:.08,high=variant==='timber'?.90:.94;
   for(let j=1;j<count;j++){
    const v=a+length*j/count,[x,z]=coord(v),width=variant==='timber'?.087:.052;
    emit(out,'picket',x,(low+high)/2,z,axis==='x'?width:.062,high-low,axis==='x'?.062:width,'rail')
   }
  }else{
   const ys=mobile?(variant==='masonry'?[.46,.79]:[.30,.74]):(variant==='masonry'?[.40,.64,.88]:[.25,.55,.85]);
   for(const y of ys)bar('rail',y,variant==='timber'?.19:.14,.085,'rail');
  }
 }
 // The side and rear are deliberately registered first; shared corner posts
 // are emitted only once, and the gate inner edges remain exactly +/-1.6m.
 line(sideBack,'z',-hz,hz,-hx);line(sideBack,'z',-hz,hz,hx);line(sideBack,'x',-hx,hx,-hz);
 line(front,'x',-hx,-gate,hz,true);line(front,'x',gate,hx,hz,true);
 return{variant,mobile,halfWidth:hx,halfDepth:hz,gateWidth:HOUSE_GATE_WIDTH,front,sideBack};
}
const caches=new WeakMap(),attachedLots=new WeakMap();
function bank(T){let c=caches.get(T);if(!c){c={geometry:new T.BoxGeometry(1,1,1),materials:new Map()};caches.set(T,c)}return c}
function renderParts(T,parent,parts,variant,label,index){
 if(!parts.length)return null;
 const c=bank(T),p=palettes[variant];let mat=c.materials.get(variant);
 if(!mat){mat=new T.MeshStandardMaterial({color:0xffffff,roughness:p.roughness,metalness:p.metalness});mat.name='LuxBoundary90-'+variant;c.materials.set(variant,mat)}
 const mesh=new T.InstancedMesh(c.geometry,mat,parts.length),obj=new T.Object3D(),color=new T.Color();
 for(let i=0;i<parts.length;i++){
  const b=parts[i];obj.position.set(b.x,b.y,b.z);obj.rotation.y=b.rot||0;obj.scale.set(b.sx,b.sy,b.sz);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);
  color.setHex(p[b.color]);const tint=b.kind==='picket'||b.kind==='rail'?.96+((index*17+i*13)%7)*.012:1;color.multiplyScalar(tint);mesh.setColorAt(i,color);
 }
 mesh.name='LuxResidentialBoundary90-'+label;mesh.userData.luxBoundary90={variant,label,count:parts.length};
 mesh.instanceMatrix.setUsage(T.StaticDrawUsage);mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 mesh.computeBoundingBox();mesh.computeBoundingSphere();mesh.castShadow=false;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
export function attachResidentialBoundary(T,houseGroup,gateGroup,site,index,mobile=false){
 const {w,d,style}=site,plan=residentialBoundaryPlan(w,d,style,index,mobile),side=new T.Group();side.name='LuxResidentialBoundary90-side-back';houseGroup.add(side);
 const sideMesh=renderParts(T,side,plan.sideBack,plan.variant,'side-back',index),frontMesh=renderParts(T,gateGroup,plan.front,plan.variant,'front',index);
 attachedLots.set(site,{plan,frontMesh,sideMesh,index});return plan;
}
// Distant lots retain the rail silhouette, lot outline and open entrance,
// using static spatial chunks rather than rendering all near pickets.
export function simplifiedBoundary(plan){
 const h=plan.halfWidth,z=plan.halfDepth,q=HOUSE_GATE_WIDTH/2+POST/2,parts=[];
 const add=(kind,x,y,z,sx,sy,sz,color)=>parts.push({kind,x,y,z,sx,sy,sz,color});
 function line(axis,a,b,fixed,front=false){
  const len=b-a,mid=(a+b)/2,x=axis==='x'?mid:fixed,t=axis==='x'?fixed:mid,bar=(kind,y,sy,thick,color)=>add(kind,x,y,t,axis==='x'?len:thick,sy,axis==='x'?thick:len,color);
  if(plan.variant==='masonry')bar('plinth',.125,.25,.13,'plinth');
  bar('rail',front?.31:.28,.14,.08,'rail');bar('rail',.80,.14,.08,'rail');
 }
 line('z',-z,z,-h);line('z',-z,z,h);line('x',-h,h,-z);line('x',-h,-q,z,true);line('x',q,h,z,true);
 for(const [x,p] of [[-h,-z],[h,-z],[-h,z],[h,z],[-q,z],[q,z]])add('post',x,.50,p,POST,1.0,POST,'post');
 return parts;
}
export function installResidentialBoundaryLOD(T,scene,sites,player,mobile=false){
 const chunkSize=90,chunks=new Map(),root=new T.Group();root.name='LuxResidentialBoundary90-far-chunks';scene.add(root);
 for(const site of sites){
  const r=attachedLots.get(site);if(!r)continue;
  const ix=Math.floor(site.x/chunkSize),iz=Math.floor(site.z/chunkSize),key=ix+','+iz;
  let c=chunks.get(key);if(!c){const g=new T.Group();g.name='LuxBoundary90Chunk-'+key;g.position.set((ix+.5)*chunkSize,0,(iz+.5)*chunkSize);root.add(g);c={group:g,lots:[],parts:new Map(),near:null,farMeshes:[]};chunks.set(key,c)}
  c.lots.push({site,...r});let list=c.parts.get(r.plan.variant);if(!list)c.parts.set(r.plan.variant,list=[]);
  const a=site.rot||0,cs=Math.cos(a),sn=Math.sin(a);
  for(const p of simplifiedBoundary(r.plan))list.push({...p,x:site.x+p.x*cs+p.z*sn-c.group.position.x,z:site.z-p.x*sn+p.z*cs-c.group.position.z,rot:a})
 }
 for(const c of chunks.values())for(const [variant,parts] of c.parts){
  const mesh=renderParts(T,c.group,parts,variant,'far',0);c.farMeshes.push(mesh)
 }
 let lastX=Infinity,lastZ=Infinity,lastAt=-Infinity;
 function update(force=false){
  const {x,z}=player.position,now=performance.now();
  if(!force&&now-lastAt<300&&Math.hypot(x-lastX,z-lastZ)<4)return;
  lastX=x;lastZ=z;lastAt=now;
  for(const c of chunks.values()){
   const range=(mobile?38:50)+(c.near===true?7:0),near=c.lots.some(r=>Math.hypot(r.site.x-x,r.site.z-z)<range);
   if(near===c.near)continue;c.near=near;
   for(const r of c.lots){r.frontMesh.visible=near;r.sideMesh.visible=near}
   c.group.visible=!near;
  }
 }
 update(true);
 function report(){let nearLots=0,farLots=0,nearParts=0,farParts=0,nearChunks=0,farChunks=0,farDraws=0;
  for(const c of chunks.values()){if(c.near){nearChunks++;nearLots+=c.lots.length;for(const r of c.lots)nearParts+=r.plan.front.length+r.plan.sideBack.length}else{farChunks++;farLots+=c.lots.length;for(const m of c.farMeshes){farParts+=m.count;farDraws++}}}
  return{nearLots,farLots,nearParts,farParts,nearChunks,farChunks,farDraws,totalChunks:chunks.size}
 }
 return{root,update,report};
}
