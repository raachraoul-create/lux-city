// Real paved local residential walks, never an old-grid road crossing.
// Route loops stay on one side of one private lane, with threshold excursions
// only along the actually built .96/.97 house walkways. No gameplay or new actors.
const EPS=1e-6;
export const walkableHeight=y=>Number.isFinite(y)&&[.043,.075,.108].some(v=>Math.abs(y-v)<.0025);
const ds=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function segmentSamples(a,b,step=.55,side=.32){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<EPS)return[{x:a[0],z:a[1],center:true}];const nx=dz/l,nz=-dx/l,n=Math.max(1,Math.ceil(l/step)),out=[];for(let i=0;i<=n;i++)for(const d of[-side,0,side])out.push({x:a[0]+dx*i/n+nx*d,z:a[1]+dz*i/n+nz*d,center:d===0});return out}
export function routeSamples(route,step=.55,side=.32){const unique=new Map();for(let i=0;i<route.length;i++)for(const q of segmentSamples(route[i],route[(i+1)%route.length],step,side)){const key=q.x.toFixed(5)+','+q.z.toFixed(5);if(!unique.has(key)||q.center)unique.set(key,q)}return [...unique.values()]}
function add(a,p){if(!a.length||ds(a.at(-1),p)>EPS)a.push(p)}
export function planNeighborhoodWalks({lanes=[],houses=[],surface=()=>.108,blocked=()=>false}={}){
 const routes=[],rejected=[],valid=q=>walkableHeight(surface(q.x,q.z))&&!blocked(q.x,q.z,q.center?.46:.12);
 for(const lane of lanes)for(const side of[-1,1]){
  const id=lane.name+':'+side,x=lane.x+side*(lane.width/2+1.15),start=lane.pts[0][1]+12,end=lane.pts.at(-1)[1]-12,n=Math.ceil((end-start)/.65),spans=[];let current=[];
  // A continuous real sidewalk interval, not a bypass through grass if blocked.
  for(let i=0;i<=n;i++){const z=start+(end-start)*i/n,ok=[-.32,0,.32].every(d=>valid({x:x+d,z,center:d===0}));if(ok)current.push(z);else if(current.length){spans.push(current);current=[]}}
  if(current.length)spans.push(current);spans.sort((a,b)=>(b.at(-1)-b[0])-(a.at(-1)-a[0]));const span=spans[0];if(!span||span.at(-1)-span[0]<42){rejected.push({id,reason:'No actual continuous sidewalk'});continue}
  const low=span[0],high=span.at(-1),possible=houses.filter(h=>h.path?.road===lane.name&&(h.x-lane.x)*side>0&&h.z>=low+5&&h.z<=high-5).sort((a,b)=>a.z-b.z),detours=[];
  for(const h of possible){if(detours.length>=3||detours.some(d=>Math.abs(d.z-h.z)<31))continue;const [a,b]=h.path.points,len=ds(a,b);if(len<2)continue;
   // Turn on the existing path, 45cm short of the house threshold. Never enter
   // a decorative house or treat its façade as an interactive destination.
   const turn=[a[0]+(b[0]-a[0])*.45/len,a[1]+(b[1]-a[1])*.45/len],join=[x,h.z],test=[join,b,turn,b,join],sample=test.slice(1).flatMap((q,i)=>segmentSamples(test[i],q,.30,.32));if(!sample.every(valid)){rejected.push({id:h.id,reason:'Unverified threshold approach'});continue}detours.push({id:h.id,z:h.z,join,walkEnd:b,turn,samples:sample.length});
  }
  const pts=[[x,low]];for(const d of detours){for(const p of[d.join,d.walkEnd,d.turn,d.walkEnd,d.join])add(pts,p)}add(pts,[x,high]);
  // Closed return on the same actual sidewalk: no crossing the roadway, no
  // diagonal segment across gardens between houses.
  const sample=routeSamples(pts,.52,.32);if(!sample.every(valid)){rejected.push({id,reason:'Full loop not physically clear'});continue}
  const total=pts.reduce((a,p,i)=>a+ds(p,pts[(i+1)%pts.length]),0);const spawnIndex=detours.length?pts.findIndex(p=>ds(p,detours[detours.length>1?1:0].join)<EPS):Math.floor(pts.length/2);
  routes.push({id,lane:lane.name,side,x,low,high,points:pts,detours,metres:total,samples:sample.length,spawnIndex:Math.max(0,spawnIndex)});
 }
 return{routes,rejected};
}
// Deliberately move only the next short physical step. On an obstruction do not
// skip waypoints or relocate; wait and retry from the same real position.
export function stepNeighborhoodWalker(state,route,dt,speed,clear=()=>true){
 if(!route?.length||!Number.isFinite(dt)||!Number.isFinite(speed)||dt<=0||speed<=0)return{...state,advanced:false,moved:0,waiting:false};
 const index=((state.index%route.length)+route.length)%route.length,next=(index+1)%route.length,q=route[next],dx=q[0]-state.x,dz=q[1]-state.z,d=Math.hypot(dx,dz),step=Math.min(.05,dt)*speed;
 if(d<EPS)return{...state,index:next,advanced:true,moved:0,waiting:false};const dist=Math.min(step,d),x=state.x+dx/d*dist,z=state.z+dz/d*dist;
 if(!clear(x,z))return{...state,index,advanced:false,moved:0,waiting:true};const reached=dist>=d-EPS;
 return{x,z,index:reached?next:index,advanced:reached,moved:dist,waiting:false,yaw:Math.atan2(dx,dz)};
}
