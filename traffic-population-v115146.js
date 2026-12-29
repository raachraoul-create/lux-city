// Existing actor pools only. Reserve every original motorway/ring lane pattern;
// a capable desktop may place a few more of the existing cars in town.
export const NORMAL_PATTERN=[0,1,2,3,4,5,0,2,4,1,3,5,6,7,8,9,2,3,0,1,6,8,4,5,7,9];
export const CITY_PATTERN=[...NORMAL_PATTERN,0,1,2,3,0,1,2,3];
export function cityPopulationCapacity146(mobile,cores,memory){return !mobile&&Number(cores)>=6&&(!Number.isFinite(memory)||memory>=4)}
export function trafficEligible146(v){const u=v?.userData;return !!u&&!u.emergency500&&!u.bus470&&!u.garbage510&&!u.delivery510&&!u.dailyActivity880&&!u.parkingManaged760}
export function pickTrafficSlot146(rt,index,occupied=[],blocked=()=>false,player=null){
 if(!Array.isArray(rt)||!rt.length)return null;const n=rt.length;
 for(let k=0;k<n;k++){const i=(index+k)%n,a=rt[i],b=rt[(i+1)%n];if(!a||!b||Math.hypot(b[0]-a[0],b[1]-a[1])<.2)continue;const [x,z]=a;if(blocked(x,z)||occupied.some(p=>(p.x-x)**2+(p.z-z)**2<6.4**2)||player&&(player.x-x)**2+(player.z-z)**2<11**2)continue;return i;}
 return null;
}
// Two disjoint sub-loops on each already approved central sidewalk. Each
// direction turns before the other, leaving several original waypoints between
// them, rather than expecting two walkers to pass on a one-lane centerline.
export function urbanPopulation146(routes,enabled){
 if(!enabled)return routes.slice(0,8);const primary=[],extra=[];
 for(const r of routes.slice(0,8)){
  if(r.road!=='hauptstrasse'||extra.length>=2){primary.push(r);continue;}
  const open=r.points.slice(0,(r.points.length+2)/2),mid=Math.floor(open.length/2),parts=[open.slice(0,mid-1),open.slice(mid+2)];
  if(parts.some(a=>a.length<5)){primary.push(r);continue;}
  const make=(a,id)=>({...r,id,points:[...a,...a.slice(1,-1).reverse()],spawnIndex:Math.floor(a.length/2),metres:a.slice(1).reduce((sum,p,i)=>sum+2*Math.hypot(p[0]-a[i][0],p[1]-a[i][1]),0)});
  primary.push(make(parts[0],r.id));extra.push(make(parts[1],r.id+':mehr-'+extra.length));
 }
 return [...primary,...extra];
}
