import {planPremiumGardens} from './premium-garden-plan-v11593.js';
let waits=0;
const timer=setInterval(()=>{
 const W=window.LuxWorld,G=window.LuxGraphics930,N=window.LuxRoadNetwork1200,C=window.LuxCollision500;
 if(!W?.scene||!G?.premiumLots||!N||!C||!window.LuxRingCourts85||!window.LuxLegacyCleanup83){if(++waits>220)clearInterval(timer);return}
 if(!window.LuxNeighborhoodAccess94&&++waits<80)return;
 clearInterval(timer);if(window.LuxPremiumGardens93)return;
 mount(W,G,N,C);
},250);
function mount(W,G,N,C){
 const T=W.THREE,plan=planPremiumGardens({lots:G.premiumLots,roads:[...N.roadPaths,...(window.LuxNeighborhoodAccess94?.lanes||[])],junctions:[...(N.junctions||[]),...(window.LuxNeighborhoodAccess94?.lanes||[]).flatMap(r=>r.pts)],blocked:(x,z,r)=>C.blockedStatic(x,z,r)}),root=new T.Group();root.name='LuxPremiumGardens93';W.scene.add(root);
 const materials={walk:new T.MeshStandardMaterial({color:0xbcb2a2,map:W.roadWalkTexture,roughness:.94}),drive:new T.MeshStandardMaterial({color:0x8d9394,map:W.roadWalkTexture,roughness:.93}),soil:new T.MeshStandardMaterial({color:0x4a392d,roughness:1}),edge:new T.MeshStandardMaterial({color:0xa69b8c,roughness:.92}),leaf:new T.MeshStandardMaterial({color:0xffffff,roughness:.93,side:T.DoubleSide}),flower:new T.MeshStandardMaterial({color:0xffffff,roughness:.82,side:T.DoubleSide})};
 // One low-cost paved/soil surface per material/quadrant; no per-tile mesh.
 const groups=new Map(),cell=110;
 const key=(x,z)=>Math.floor(x/cell)+':'+Math.floor(z/cell);
 function group(x,z){const k=key(x,z);if(!groups.has(k))groups.set(k,{surfaces:new Map(),leaves:[],flowers:[],x,z});return groups.get(k)}
 function surface(g,kind){if(!g.surfaces.has(kind))g.surfaces.set(kind,{v:[],uv:[],idx:[]});return g.surfaces.get(kind)}
 function quad(s,vertices,y){
  const n=s.v.length/3;for(const [x,z] of vertices){s.v.push(x,y,z);s.uv.push(x/2,z/2)}
  // Choose top-facing triangle winding consistently in world X/Z.
  const [a,b,c]=vertices,cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  s.idx.push(...(cross>0?[n,n+2,n+1,n,n+3,n+2]:[n,n+1,n+2,n,n+2,n+3]));
 }
 const strip=(s,a,b,half,y)=>{
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[1]-a[1])/len*half,dz=-(b[0]-a[0])/len*half;
  quad(s,[[a[0]+dx,a[1]+dz],[b[0]+dx,b[1]+dz],[b[0]-dx,b[1]-dz],[a[0]-dx,a[1]-dz]],y);
 };
 for(const s of [...plan.walks,...plan.drives]){
  const g=group(...s.house),q=surface(g,s.kind),y=s.kind==='drive'?.046:.039;
  for(let i=1;i<s.points.length;i++)strip(q,s.points[i-1],s.points[i],s.half,y);
  // Fill the small bend with a ground-level disk completely contained in the
  // checked radial footprint; shared world UV means identical seam pixels.
  if(s.points.length===3){const p=s.points[1],n=12,b=q.v.length/3;q.v.push(p[0],y,p[1]);q.uv.push(p[0]/2,p[1]/2);
   for(let i=0;i<n;i++){const a=i*Math.PI*2/n,x=p[0]+Math.cos(a)*s.half,z=p[1]+Math.sin(a)*s.half;q.v.push(x,y,z);q.uv.push(x/2,z/2)}
   for(let i=0;i<n;i++)q.idx.push(b,b+1+(i+1)%n,b+1+i);
  }
 }
 const blooms=[0xaab5d9,0xcab9db,0xdedbc8,0xacc7c0],greens=[0x4c6036,0x607a42,0x467252,0x84945b];
 for(const p of plan.beds){
  const g=group(...p.house),q=surface(g,'soil'),e=surface(g,'edge'),c=Math.cos(p.rot),s=Math.sin(p.rot);
  quad(q,p.corners,.038);
  // Narrow stone edging is flat, not a blocking wall or floating curb.
  for(let i=0;i<4;i++){const a=p.corners[i],b=p.corners[(i+1)%4],m=[(p.x-a[0])*.025,(p.z-a[1])*.025],n=[(p.x-b[0])*.025,(p.z-b[1])*.025];quad(e,[a,b,[b[0]+n[0],b[1]+n[1]],[a[0]+m[0],a[1]+m[1]]],.050)}
  const count=3;for(let i=0;i<count;i++){
   const u=(i-1)*p.w*.29,v=(i===1?.06:-.06),x=p.x+u*c+v*s,z=p.z-u*s+v*c,h=.20+((p.style+i)%3)*.035;
   g.leaves.push({x,z,h,color:greens[(p.style+i)%greens.length]});
   g.flowers.push({x:x-.045*c,z:z+.045*s,h:h+.07,color:blooms[(p.style+i)%blooms.length]});
  }
 }
 // Original tapered radial foliage, not a row of toy-like solid green balls.
 function petals(isFlower){const p=[],idx=[],n=isFlower?6:9;
  for(let i=0;i<n;i++){const a=i*Math.PI*2/n,c=Math.cos(a),s=Math.sin(a),l=isFlower?.95:.70+(i%3)*.10,h=isFlower?.2:.72+(i%4)*.08,w=isFlower?.28:.16,b=p.length/3;
   const pts=[[0,0,0],[c*l*.42-s*w,h*.63,s*l*.42+c*w],[c*l,h,s*l],[c*l*.42+s*w,h*.63,s*l*.42-c*w],[c*l*.47,h*.80,s*l*.47]];
   for(const v of pts)p.push(...v);idx.push(b,b+1,b+4,b+1,b+2,b+4,b+2,b+3,b+4,b+3,b,b+4);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();return geo;
 }
 const obj=new T.Object3D(),col=new T.Color(),plantGeometry=petals(false),flowerGeometry=petals(true);
 let triangles=0;
 for(const[k,g]of groups){
  for(const[kind,data]of g.surfaces){if(!data.idx.length)continue;const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(data.v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));geo.setIndex(data.idx);geo.computeVertexNormals();geo.computeBoundingSphere();const mesh=new T.Mesh(geo,materials[kind]);mesh.name='PremiumGarden93-'+kind+'-'+k;mesh.receiveShadow=true;mesh.castShadow=false;root.add(mesh);triangles+=data.idx.length/3}
  for(const [kind,rows,geo]of [['leaf',g.leaves,plantGeometry],['flower',g.flowers,flowerGeometry]])if(rows.length){
   const mesh=new T.InstancedMesh(geo,materials[kind],rows.length);mesh.name='PremiumGarden93-'+kind+'-'+k;mesh.receiveShadow=true;mesh.castShadow=false;
   for(let i=0;i<rows.length;i++){const p=rows[i],leaf=kind==='leaf';obj.position.set(p.x,leaf?.038:p.h+.018,p.z);obj.rotation.set(0,i*.73,0);obj.scale.set(leaf?.29:.11,leaf?p.h:.08,leaf?.26:.105);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,col.setHex(p.color))}
   mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();root.add(mesh);triangles+=(geo.index?.count||geo.attributes.position.count)/3*rows.length;
  }
 }
 window.LuxPremiumGardens93={version:'11.5.93',root,plan,triangles,report:()=>({lots:G.premiumLots.length,walks:plan.walks.length,drives:plan.drives.length,beds:plan.beds.length,connectedWalks:plan.walks.filter(x=>x.road).length,connectedDrives:plan.drives.filter(x=>x.road).length,draws:root.children.length,triangles})};
}
