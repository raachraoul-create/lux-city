// Actual additional actors; never withdraw motorway vehicles to fill downtown.
export function extraTraffic149(capable){return capable?[6,7,8,9,6,0,1,2]:[6,8,0,1]}
export function extraUrbanRoutes149(existing,capable){
 const count=capable?4:2, originals=existing.slice(), extra=[];
 const candidates=existing.map((r,i)=>({r,i})).filter(x=>!x.r.id.includes(':mehr-')).sort((a,b)=>b.r.metres-a.r.metres);
 const make=(r,a,id,added)=>({...r,id,points:[...a,...a.slice(1,-1).reverse()],spawnIndex:Math.floor(a.length/2),metres:a.slice(1).reduce((sum,p,i)=>sum+2*Math.hypot(p[0]-a[i][0],p[1]-a[i][1]),0),newActor149:added});
 for(const {r,i}of candidates){if(extra.length>=count)break;const open=r.points.slice(0,(r.points.length+2)/2),mid=Math.floor(open.length/2),left=open.slice(0,mid-2),right=open.slice(mid+2);if(left.length<7||right.length<7)continue;originals[i]=make(r,left,r.id,false);extra.push(make(r,right,r.id+':mehr149-'+extra.length,true));}
 return [...originals,...extra];
}
// Deliberate shared immutable geometry; independent object transforms, and
// clone only mutable materials when requested. Do not copy circular userData.
export function sharedActor149(T,source,materialCopy=()=>false){
 const refs=new Map(),materials=new Map();let sharedMeshes=0;
 function mat(m){if(!m||!materialCopy(m))return m;if(!materials.has(m))materials.set(m,m.clone());return materials.get(m)}
 function visit(o){const n=o.isMesh?new T.Mesh(o.geometry,Array.isArray(o.material)?o.material.map(mat):mat(o.material)):new T.Group();refs.set(o,n);if(o.isMesh)sharedMeshes++;n.name=o.name;n.position.copy(o.position);n.quaternion.copy(o.quaternion);n.scale.copy(o.scale);n.visible=o.visible;n.castShadow=o.castShadow;n.receiveShadow=o.receiveShadow;n.renderOrder=o.renderOrder;n.frustumCulled=o.frustumCulled;n.layers.mask=o.layers.mask;for(const k of ['front','structuralBody','bodyStyle','batchedMeshCount','batchedMeshCount135','batch135'])if(o.userData[k]!==undefined)n.userData[k]=o.userData[k];for(const k of ['bodyPaint','tailMaterial'])if(o.userData[k])n.userData[k]=mat(o.userData[k]);for(const c of o.children)n.add(visit(c));return n;}
 const root=visit(source);for(const [o,n]of refs){const anchor=o.userData.wiperAnchor;if(anchor)n.userData.wiperAnchor=refs.get(anchor)||anchor.clone?.()||anchor;}
 return{root,refs,sharedMeshes,materials};
}
