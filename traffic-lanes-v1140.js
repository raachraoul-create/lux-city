import {NORMAL_PATTERN,CITY_PATTERN,cityPopulationCapacity146,trafficEligible146,pickTrafficSlot146} from './traffic-population-v115146.js';
(()=>{
let q=setInterval(()=>{let W=window.LuxWorld,R=window.LuxRoadNetwork1200,T=window.LuxTraffic861||window.LuxTraffic860;if(!W?.cars?.length||!R?.trafficRoutes?.length||!T)return;clearInterval(q);init(W,R)},220);
function init(W,R){
 const routes=R.trafficRoutes,mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900,busy=cityPopulationCapacity146(mobile,navigator.hardwareConcurrency,navigator.deviceMemory),pattern=busy?CITY_PATTERN:NORMAL_PATTERN,assigned=new WeakSet(),spawns=[];
 const report={busy,planned:0,assigned:0,failed:0,late:0,skippedExisting:0,spawns};
 function assign(v,i,initial=false,occupied=null){
   if(!v||v.userData?.emergency500||v.userData?.bus470||v.userData?.garbage510||v.userData?.delivery510||v.userData?.dailyActivity880||v.userData?.parkingManaged760)return false;
   if(!initial&&v.userData.route){report.skippedExisting++;return false;}
   let rd=routes[(v.userData.extraTraffic149?v.userData.preferredRoute149:pattern[i%pattern.length])%routes.length],rt=rd?.points;if(!rt?.length)return false;let idx=(i*19)%rt.length;
   if(busy||!initial||v.userData.extraTraffic149){report.planned++;const C=window.LuxCollision500;const positions=occupied||W.cars.filter(o=>o!==v&&o.visible!==false).map(o=>o.position);const pick=pickTrafficSlot146(rt,idx,positions,(x,z)=>C?.blockedStatic?.(x,z,.8)??false,document.body.classList.contains('game-ready')?W.player.position:null);if(pick===null){report.failed++;return false;}idx=pick;}
   v.userData.route=rt;v.userData.routeIndex=idx;v.userData.routeKind1140=rd.kind;v.userData.routeKind1200=rd.kind;v.userData.baseSpeed=rd.speed+(i%4)*.12;v.userData.speedNow=Math.min(v.userData.speedNow??v.userData.baseSpeed,v.userData.baseSpeed);v.userData.densityIndex=i;
   v.position.set(rt[idx][0],0,rt[idx][1]);let n=rt[(idx+1)%rt.length];v.rotation.y=Math.atan2(n[0]-v.position.x,n[1]-v.position.z)+Math.PI;assigned.add(v);if(v.userData.extraTraffic149)v.visible=true;report.assigned++;if(!initial)report.late++;if(initial&&occupied)occupied.push({x:v.position.x,z:v.position.z});spawns.push({index:i,kind:rd.kind,x:v.position.x,z:v.position.z,initial});return true;
 }
 const occupied=W.cars.filter(v=>!trafficEligible146(v)&&v.visible!==false).map(v=>({x:v.position.x,z:v.position.z}));W.cars.forEach((v,i)=>assign(v,i,true,occupied));
 let known=W.cars.length;setInterval(()=>{if(W.cars.length!==known){W.cars.forEach((v,i)=>{if(!assigned.has(v)&&!v.userData.route)assign(v,i,false)});known=W.cars.length}},1200);
 let acc=0;W.registerTick?.((dt)=>{acc+=dt;if(acc<.18)return;acc=0;
   for(const v of W.cars){let rt=v.userData?.route;if(!rt||v.visible===false||v.userData?.emergency500||v.userData?.garbage510||v.userData?.delivery510||v.userData?.parkingManaged760||v.userData?.dailyActivity880)continue;
     if(v.userData.emergencyYield118||(v.userData.speedNow??1)<.18||(v.userData.staticBlockUntil||0)>performance.now())continue;
     let i=v.userData.routeIndex||0,a=rt[i],b=rt[(i+1)%rt.length],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,t=((v.position.x-a[0])*dx+(v.position.z-a[1])*dz)/l2;t=Math.max(0,Math.min(1,t));
     let px=a[0]+dx*t,pz=a[1]+dz*t,ox=v.position.x-px,oz=v.position.z-pz,off=Math.hypot(ox,oz);
     if(off>1.35){let pull=Math.min(.24,.06+(off-1.35)*.06);const nx=v.position.x-ox*pull,nz=v.position.z-oz*pull,f=window.LuxRoadSafety73?.allowedFraction(W,v,nx,nz)??1;v.position.x+=(nx-v.position.x)*f;v.position.z+=(nz-v.position.z)*f}
   }
 });
 const api=window.LuxTraffic861||window.LuxTraffic860;api.laneRoutes1140=routes.map(r=>r.points);api.version='9.0.2';window.LuxTrafficLanes1140=window.LuxTrafficLanes1200={version:'12.0.1',routes,population146:report}
}
})();