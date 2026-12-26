// Pure layout safety for the older random scenery only. Buildings, traffic,
// fences, decorative gardens, gameplay obstacles and saves are untouched.
const posKey=(x,z)=>Math.round(x*1000)+':'+Math.round(z*1000);
const norm=(b,entry=false)=>({x:b.x,z:b.z,w:b.w??b.stats?.w,d:b.d??b.l??b.stats?.d,rot:b.rot||0,entry});
function segmentDistanceSquared(s,x,z){const t=Math.max(0,Math.min(1,((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.len2));return (x-s.ax-t*s.dx)**2+(z-s.az-t*s.dz)**2;}
export function makeLegacyClearance({roads=[],lots=[],houses=[],ring=[],services=[],doors=[],obstacles=[],paths=[],yards=[]}){
 const segments=[];for(const r of roads){const pts=r.pts||[],n=pts.length;if(n<2)continue;const clearance=r.width/2+(r.sidewalk?2.03:.12);for(let i=0;i<n-(r.closed?0:1);i++){const [ax,az]=pts[i],[bx,bz]=pts[(i+1)%n],dx=bx-ax,dz=bz-az,len2=dx*dx+dz*dz;if(len2<.00001)continue;segments.push({ax,az,dx,dz,len2,clearance,minX:Math.min(ax,bx),maxX:Math.max(ax,bx),minZ:Math.min(az,bz),maxZ:Math.max(az,bz)})}}
 for(const p of paths){const ax=p.ax,az=p.az,bx=p.bx,bz=p.bz,dx=bx-ax,dz=bz-az,len2=dx*dx+dz*dz;if(len2>.00001)segments.push({ax,az,dx,dz,len2,clearance:p.halfWidth,minX:Math.min(ax,bx),maxX:Math.max(ax,bx),minZ:Math.min(az,bz),maxZ:Math.max(az,bz)});}
 const buildings=[...lots.map(b=>norm(b)),...houses.map(b=>norm(b)),...services.map(b=>norm(b)),...ring.map(b=>norm(b,true)),...yards.map(b=>norm(b))].filter(b=>Number.isFinite(b.x)&&Number.isFinite(b.z)&&b.w>0&&b.d>0).map(b=>({...b,c:Math.cos(b.rot),s:Math.sin(b.rot)}));
 const solid=obstacles.filter(b=>Number.isFinite(b.x)&&Number.isFinite(b.z)&&b.r>=3&&Math.abs(b.x)<520&&Math.abs(b.z)<520);
 return (x,z,radius=0)=>{
  const r=Math.max(0,Number(radius)||0);if(!Number.isFinite(x)||!Number.isFinite(z))return 'invalid';
  for(const a of segments){const d=a.clearance+r;if(x<a.minX-d||x>a.maxX+d||z<a.minZ-d||z>a.maxZ+d)continue;if(segmentDistanceSquared(a,x,z)<d*d)return 'road';}
  for(const b of buildings){const dx=x-b.x,dz=z-b.z,u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c;
   if(Math.abs(u)<b.w/2+r+.06&&Math.abs(v)<b.d/2+r+.06)return 'building';
   if(b.entry&&Math.abs(u)<3.8+r&&v>b.d/2-.2&&v<b.d/2+17+r)return 'entrance';}
  for(const b of solid){if(Math.hypot(x-b.x,z-b.z)<b.r+r+.08)return 'building';}
  for(const d of doors){if(Number.isFinite(d.x)&&Number.isFinite(d.z)&&Math.hypot(x-d.x,z-d.z)<2.2+r)return 'entrance';}
  return null;
 };
}
export function scanLegacyScene(W,dependencies,apply=false){
 const {district,premium,nature,graphics,worldRealism,network,services=[],doors=[]}=dependencies,T=W.THREE;
 const check=makeLegacyClearance({roads:network.roadPaths,lots:district.lots,houses:W.houseSites,ring:premium.ringBlocks,services,doors,obstacles:W.obstacles,paths:W.ringFootpaths,yards:W.ringCourtyards});
 const matrix=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3(),color=new T.Color(),removed=[],counts={},reasons={};
 function add(type,x,z,reason){removed.push({type,x:+x.toFixed(3),z:+z.toFixed(3),reason});reasons[reason]=(reasons[reason]||0)+1;}
 function compact(mesh,type,radius,test=null){if(!mesh?.isInstancedMesh)return;let kept=0,old=mesh.count;for(let i=0;i<old;i++){mesh.getMatrixAt(i,matrix);matrix.decompose(v,q,scale);const reason=test?test(v.x,v.z,scale):check(v.x,v.z,radius*Math.max(scale.x,scale.z));if(reason){add(type,v.x,v.z,reason);continue;}if(apply&&kept!==i){mesh.setMatrixAt(kept,matrix);if(mesh.instanceColor){mesh.getColorAt(i,color);mesh.setColorAt(kept,color)}}kept++;}if(apply&&kept!==old){mesh.count=kept;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.computeBoundingBox();if(!kept)mesh.visible=false;}counts[type]=(counts[type]||0)+old-kept;}
 // Keep forest trunk and crown paired at the precise original X/Z. Remove
 // only a truly conflicting tree; all safe instance matrices remain intact.
 const forest=nature.root.children.filter(o=>o.isInstancedMesh),badTrees=new Map();if(forest[0])for(let i=0;i<forest[0].count;i++){forest[0].getMatrixAt(i,matrix);matrix.decompose(v,q,scale);const why=check(v.x,v.z,Math.max(scale.x,scale.z)*1.45);if(why)badTrees.set(posKey(v.x,v.z),why)}
 const treeTest=(x,z)=>badTrees.get(posKey(x,z))||null;
 for(let i=0;i<forest.length;i++){if(i===0)compact(forest[i],'forestTrunk',1.45,treeTest);else if(i<=6)compact(forest[i],i<=4?'forestCrown':'pineCrown',1.45,treeTest);else compact(forest[i],'shrub',.70);}
 for(const o of premium.root.children){if(!o.isInstancedMesh)continue;if(o.geometry?.type==='ConeGeometry'||o.name==='LuxLegacyFieldGrass83')compact(o,'grass',.08);else if(o.geometry?.type==='DodecahedronGeometry'||o.name==='LuxLegacyRocks83')compact(o,'rock',.70);}
 const trees=[...graphics.root.children.filter(g=>g.userData?.luxLegacyTree80),...worldRealism.details.filter(g=>g.userData?.luxLegacyTree80)];
 for(const g of trees){if(g.userData?.luxStaticSuppressed)continue;const reason=check(g.position.x,g.position.z,1.42);if(reason){add('streetTree',g.position.x,g.position.z,reason);counts.streetTree=(counts.streetTree||0)+1;if(apply){g.userData.luxStaticSuppressed=true;g.userData.luxSuppressionReason='legacy-clearance';g.visible=false;}}}
 return {removed,counts,reasons,affectedForestTrees:badTrees.size,groups:trees.length};
}
