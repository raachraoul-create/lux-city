import {serviceAccessPlans} from './emergency-access-plan-v115115.js';
import {roadProjection} from './road-geometry-v1153.js';
import {makeLocalSurfaceIndex} from './neighborhood-detail-plan-v11595.js';
let tries=0;
const timer=setInterval(()=>{
 const W=window.LuxWorld,R=window.LuxRoadNetwork1200,D=window.LuxDistrict11539,C=window.LuxCollision500,S=window.LuxStreetscape11570,E=window.LuxEmergency501;
 if(!W?.scene||!R?.roadPaths||!D?.stableStatic||!C||!S?.applyServiceCrossings115||!E?.fleet||!window.LuxEmergencyBuildings880||!window.LuxNeighborhoodAccess94||!window.LuxNeighborhoodInfill96||!window.LuxMixedUse97||!window.LuxNeighborhoodDetail95||!window.LuxShelterAccess108?.ready||!window.LuxShopCourts105?.ready){if(++tries>240){clearInterval(timer);window.LuxEmergencyAccess115={ready:false,lanes:[],rejected:[{reason:'Existing world prerequisites unavailable'}]}}return}
 clearInterval(timer);if(window.LuxEmergencyAccess115)return;mount(W,R,D,C,S,E);
},250);
function mount(W,R,D,C,S,E){
 const guards=(D.gardens||[]).map(g=>g.box).filter(Boolean);
 function nearGarden(x,z,r){return guards.some(b=>{const rot=b.rot||0,dx=x-b.x,dz=z-b.z,c=Math.cos(rot),s=Math.sin(rot),u=Math.abs(dx*c-dz*s)-(b.hx||0),v=Math.abs(dx*s+dz*c)-(b.hz||0);return Math.hypot(Math.max(0,u),Math.max(0,v))<r})}
 const plan=serviceAccessPlans({roads:R.roadPaths,blocked:(x,z,r)=>C.blockedStatic(x,z,r),protectedGarden:nearGarden});
 if(plan.lanes.length!==2){window.LuxEmergencyAccess115={ready:false,lanes:[],rejected:plan.rejected};return}
 // Reject the whole release-time visual plan if the exact existing fleet
 // bays are different. No arbitrary location resets.
 if(plan.lanes.some(l=>{const f=E.fleet[l.job];return !f||Math.hypot(f.base.x-l.base[0],f.base.z-l.base[1])>.001})){window.LuxEmergencyAccess115={ready:false,lanes:[],rejected:[{reason:'Existing station bay shifted'}]};return}
 const T=W.THREE,root=new T.Group();root.name='LuxEmergencyAccess115';const asphalt=W.roadSurfaceMaterials[0],paint=new T.MeshStandardMaterial({color:0xe8e5d7,roughness:.63,metalness:.015});
 const surfaces=[],roadMeshes=[],markingMeshes=[];let triangles=0;
 const data=()=>({v:[],uv:[],idx:[]});
 function geometry(d,material,name){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.v,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));g.setIndex(d.idx);g.computeVertexNormals();g.computeBoundingSphere();const m=new T.Mesh(g,material);m.name=name;m.castShadow=false;m.receiveShadow=true;root.add(m);triangles+=d.idx.length/3;return m}
 for(const lane of plan.lanes){
  const road=R.roadPaths.find(r=>r.name===lane.road),half=lane.width/2,p=lane.pts;
  function ground(x,z){const q=roadProjection(road.pts,x,z),d=Math.sqrt(q.d2),edge=road.width/2;return d>=edge+3.4?.105:d>=edge+2.7?.105+(.132-.105)*(edge+3.4-d)/.7:d>=edge+.2?.132:d<=edge-.45?.087:.087+(.132-.087)*(d-edge+.45)/.65}
  function side(i,off){const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[p[i][0]+dz/l*off,p[i][1]-dx/l*off]}
  function vertex(d,p,extra=0){const[x,z]=p;d.v.push(x,ground(x,z)+extra,z);d.uv.push(x/5.2,z/5.2)}
  function pairQuad(d,i,off1,off2,extra){const j=d.v.length/3,a=side(i,off1),b=side(i,off2),c=side(i+1,off2),e=side(i+1,off1);for(const q of[a,b,c,e])vertex(d,q,extra);const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);d.idx.push(...(cross>0?[j,j+2,j+1,j,j+3,j+2]:[j,j+1,j+2,j,j+2,j+3]))}
  // Continuous indexed cross-sections (not overlapping box segments).
  // The actual public street remains above the final flush connection.
  const rd=data();for(let i=0;i<p.length-1;i++){pairQuad(rd,i,-half,half,0);
    for(const sign of[-1,1]){const a=side(i,sign*half),b=side(i+1,sign*half),j=rd.v.length/3;for(const [q,y]of[[a,ground(...a)],[a,.008],[b,.008],[b,ground(...b)]]){rd.v.push(q[0],y,q[1]);rd.uv.push(q[0]/5.2,q[1]/5.2)}rd.idx.push(...(sign>0?[j,j+2,j+1,j,j+3,j+2]:[j,j+1,j+2,j,j+2,j+3]))}
  }
  roadMeshes.push(geometry(rd,asphalt,'EmergencyAccessRoad115-'+lane.id));surfaces.push(rd);
  const md=data();let cumulative=0;for(let i=0;i<p.length-1;i++){cumulative+=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);const q=roadProjection(road.pts,...p[i]);if(cumulative<3.6||Math.sqrt(q.d2)<road.width/2+2.6)continue;for(const sign of[-1,1])pairQuad(md,i,sign*(half-.19),sign*(half-.115),.012)}
  markingMeshes.push(geometry(md,paint,'EmergencyAccessEdge115-'+lane.id));
 }
 const surface=makeLocalSurfaceIndex(surfaces),cut=S.applyServiceCrossings115(plan.lanes.map(l=>l.crossing));W.scene.add(root);
 const oldHeight=W.localAccessSurfaceHeight;W.localAccessSurfaceHeight=(x,z)=>{const a=oldHeight?.(x,z),b=surface.height(x,z);return Number.isFinite(a)?Number.isFinite(b)?Math.max(a,b):a:b};
 // Shared geometry and physical collision map are not edited. These two
 // actual access surfaces are only added to the existing height lookup.
 window.LuxEmergencyAccess115={ready:true,lanes:plan.lanes,root,roadMeshes,markingMeshes,triangles,cut,report:()=>({lanes:plan.lanes.map(l=>({id:l.id,length:l.length,samples:l.samples,entry:l.entry})),triangles,draws:root.children.length,cut}),rejected:[]};
}
