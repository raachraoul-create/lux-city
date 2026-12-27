import {planNeighborhoodWalks,stepNeighborhoodWalker,walkableHeight} from './neighborhood-walk-plan-v115100.js';
import {extendRetailWalks,onVerifiedShopPavement,APPROVED_RETAIL} from './neighborhood-retail-plan-v115106.js';
let waited=0;
const timer=setInterval(()=>{
 const W=window.LuxWorld,N=window.LuxNeighborhoodAccess94,I=window.LuxNeighborhoodInfill96,M=window.LuxMixedUse97,C=window.LuxCollision500;
 if(!W?.scene||!N?.lanes?.length||!I?.homes?.length||!M?.homes?.length||!C||!window.LuxPedestrians860||!window.LuxCitizenLife880||!window.LuxAIPeople720||!window.LuxTraffic861){if(++waited>250){clearInterval(timer);window.LuxNeighborhoodPedestrians100={version:'11.5.106',actors:[],ready:true,reason:'Sidewalks or existing people unavailable'}}return}
 clearInterval(timer);try{mount(W,N,I,M,C)}catch(e){window.LuxNeighborhoodPedestrians100={version:'11.5.106',actors:[],ready:true,reason:String(e)};console.warn('Lux neighborhood pedestrians skipped',e)}
},250);
function mount(W,N,I,M,C){
 if(window.LuxNeighborhoodPedestrians100)return;const T=W.THREE,base=planNeighborhoodWalks({lanes:N.lanes,houses:[...I.homes,...M.homes],surface:(x,z)=>W.localAccessSurfaceHeight(x,z),blocked:(x,z,r)=>C.blockedStatic(x,z,r)});let plan={...base,accepted:[]},retailPrepared=false;const upgrades=[];
 const actors=[],countBefore=W.npcs.length,spawns=[],pending=plan.routes.slice(0,4);let attempts=0,assignTimer=null,ready=false;
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),point=new T.Vector3();
 function visibleFromCamera(x,z){W.camera.updateMatrixWorld(true);matrix.multiplyMatrices(W.camera.projectionMatrix,W.camera.matrixWorldInverse);frustum.setFromProjectionMatrix(matrix);return frustum.containsPoint(point.set(x,1.05,z))}
 function spawnClear(x,z){return (window.LuxEmergencyTraffic118?.npcMayAppear(W,x,z)??true)&&walkableHeight(W.localAccessSurfaceHeight(x,z))&&!C.blocked(x,z,.46,{dynamic:false})&&!W.npcs.some(p=>p.visible!==false&&Math.hypot(p.position.x-x,p.position.z-z)<1.1)}
 function safeInitialDestination(route,gameReady){const order=[route.spawnIndex,...route.points.map((_,i)=>i).filter(i=>i!==route.spawnIndex)];for(const index of order){const [x,z]=route.points[index];if(!spawnClear(x,z))continue;if(!gameReady||Math.hypot(x-W.player.position.x,z-W.player.position.z)>62&&!visibleFromCamera(x,z))return{index,x,z,offscreen:!gameReady||!visibleFromCamera(x,z)}}return null}
 function selectExisting(gameReady){
  const p=W.player.position;return W.npcs.filter(a=>a.userData.aiHuman720&&a.userData.limbs&&!a.userData.customer500&&!a.userData.customer510&&!a.userData.customer740&&!a.userData.neighborhoodResident100&&!a.userData.insideBusiness).map(a=>({a,d:Math.hypot(a.position.x-p.x,a.position.z-p.z),visible:a.visible!==false})).filter(q=>!gameReady||(q.d>72&&(!q.visible||!visibleFromCamera(q.a.position.x,q.a.position.z)))).sort((a,b)=>b.d-a.d)[0]||null;
 }
 function assign(){
  if(ready)return;const gameReady=document.body.classList.contains('game-ready');attempts++;
  for(let i=0;i<pending.length;){const route=pending[i],dst=safeInitialDestination(route,gameReady),chosen=selectExisting(gameReady);if(!dst||!chosen){i++;continue}const p=chosen.a,u=p.userData,old={x:p.position.x,z:p.position.z,visible:p.visible!==false,playerDistance:chosen.d,cameraVisible:visibleFromCamera(p.position.x,p.position.z)};
   // One initial off-screen spawn assignment only. Runtime movement is always
   // a short physical step, never a jump on a schedule or blocked waypoint.
   p.visible=false;u.neighborhoodResident100=true;u.safePed860=true;u.safeDerived880=true;u.routineExcluded=true;u.dailyActivity880='leisure';u.insideHome880=false;u.route=route.points;u.routeIndex=dst.index;u.walkSpeed=.96+actors.length*.075;u.pause=0;
   if(u.lifeBag880)u.lifeBag880.visible=actors.length%2===1;if(u.lifeCup880)u.lifeCup880.visible=false;
   p.position.set(dst.x,W.localAccessSurfaceHeight(dst.x,dst.z),dst.z);const next=route.points[(dst.index+1)%route.points.length];p.rotation.y=Math.atan2(next[0]-dst.x,next[1]-dst.z);p.visible=true;
   const actor={person:p,route,index:dst.index,speed:u.walkSpeed,pause:.4+actors.length*.15,phase:actors.length*1.35,moved:0,waiting:false,steps:0,browsing:false,browseVisits:0,browseSeconds:0,lastBrowse:null};actors.push(actor);spawns.push({route:route.id,actorIndex:W.npcs.indexOf(p),old,spawn:[dst.x,dst.z],spawnIndex:dst.index,initialBeforeReady:!gameReady,destinationOffscreen:dst.offscreen,countBefore:W.npcs.length,countAfter:W.npcs.length});pending.splice(i,1);
  }
  if(!pending.length||attempts>=80){ready=true;if(assignTimer!==null)clearInterval(assignTimer)}
 }
 function clearStep(actor,x,z){
  const p=actor.person,cur=p.position;if(window.LuxEmergencyTraffic118&&!window.LuxEmergencyTraffic118.npcMayMove(W,p,x,z))return false;const y=W.localAccessSurfaceHeight(x,z);if(!(walkableHeight(y)||onVerifiedShopPavement(x,z,actor.route.shopPaths||[],y))||C.blockedStatic(x,z,.45)||C.blockedLocalStreet(x,z,.50)||C.blocked(x,z,.41,{ignore:p,cars:true,npcs:true}))return false;
  const indoors=!!(window.LuxInteriors530?.inside||window.LuxHomes520?.inside),pl=W.player,pc=window.LuxPlayerCar840;
  if(!indoors&&pl.visible!==false&&!pc?.driving){const d=Math.hypot(x-pl.position.x,z-pl.position.z),old=Math.hypot(cur.x-pl.position.x,cur.z-pl.position.z);if(d<.82&&d<=old+.00001)return false}
  if(pc?.car?.visible!==false&&pc?.car){const c=pc.car,api=window.LuxPlayerCollision860;if(api?.clearance){const next=api.clearance(x,z,c,.45),before=api.clearance(cur.x,cur.z,c,.45);if(next<0&&next<=before+EPS)return false}else if(Math.hypot(x-c.position.x,z-c.position.z)<2.7)return false}
  return true;
 }
 const EPS=1e-6;
 // Begin .100 and the independent .101 downtown assignment at their original
 // times. Upgrade only the same four locals, in place at an old waypoint,
 // once their already existing routes and the new surfaces are available.
 function mapWaypoints(old,next){const map=[];let cursor=0;for(const p of old.points){let i=cursor;while(i<next.points.length&&Math.hypot(p[0]-next.points[i][0],p[1]-next.points[i][1])>EPS)i++;if(i===next.points.length)return null;map.push(i);cursor=i+1}return map}
 function applyRetail(a){const next=a.pendingRetail;if(!next)return;const old=a.route.points[a.index],pos=a.person.position;if(Math.hypot(pos.x-old[0],pos.z-old[1])>.001)return;const from=a.index,to=next.map[from];if(!Number.isInteger(to))return;const x=pos.x,z=pos.z;a.route=next.route;a.index=to;a.person.userData.route=a.route.points;a.person.userData.routeIndex=to;a.pendingRetail=null;upgrades.push({route:a.route.id,from,to,x,z,delta:Math.hypot(pos.x-x,pos.z-z),atOldWaypoint:true});}
 let retailAttempts=0;const retailTimer=setInterval(()=>{if(retailPrepared){clearInterval(retailTimer);return}const P=window.LuxShopfrontWalk104,Q=window.LuxShopCourts105,U=window.LuxUrbanPedestrians101;if(!ready||!U?.ready||!P?.ready||!Q?.ready){if(++retailAttempts>=120){retailPrepared=true;clearInterval(retailTimer)}return}const result=extendRetailWalks({base,paths:P.plan.accepted,homes:M.homes,lanes:N.lanes,surface:(x,z)=>W.localAccessSurfaceHeight(x,z),blocked:(x,z,r)=>C.blockedStatic(x,z,r),roadBlocked:(x,z,r)=>C.blockedLocalStreet(x,z,r),approved:APPROVED_RETAIL});for(const a of actors){const route=result.routes.find(r=>r.id===a.route.id);if(!route?.shopPaths?.length)continue;const map=mapWaypoints(a.route,route);if(!map){result.accepted=result.accepted.filter(q=>q.route!==a.route.id);result.routes=result.routes.map(r=>r.id===a.route.id?a.route:r);result.rejected.push({id:a.route.id,reason:'Original waypoint mapping unavailable'});continue}a.pendingRetail={route,map};applyRetail(a)}plan=result;retailPrepared=true;clearInterval(retailTimer)},250);
 function tick(dt){
  const rain=window.LuxWeather770?.state==='rain';for(const a of actors){const p=a.person,u=p.userData,L=u.limbs;p.visible=true;
   if(a.pause>0){if(a.browsing){a.browseSeconds+=Math.min(a.pause,dt);if(L){const k=Math.max(0,1-dt*7);for(const limb of[...L.arms,...L.legs])limb.rotation.x*=k}}a.pause=Math.max(0,a.pause-dt);a.waiting=false;if(a.pause===0&&a.browsing){a.browsing=false;u.windowBrowse106=false}continue}
   const r=stepNeighborhoodWalker({x:p.position.x,z:p.position.z,index:a.index},a.route.points,dt,a.speed*(rain?1.06:1),(x,z)=>clearStep(a,x,z));a.waiting=r.waiting;u.neighborhoodWaiting100=r.waiting;
   if(r.moved>0){p.position.x=r.x;p.position.z=r.z;p.position.y=W.localAccessSurfaceHeight(r.x,r.z);a.moved+=r.moved;a.phase+=r.moved*5.7;const delta=Math.atan2(Math.sin(r.yaw-p.rotation.y),Math.cos(r.yaw-p.rotation.y));p.rotation.y+=delta*Math.min(1,dt*6.2);if(L){const sw=Math.sin(a.phase)*.42;L.arms[0].rotation.x=sw;L.arms[1].rotation.x=-sw;L.legs[0].rotation.x=-sw;L.legs[1].rotation.x=sw}}
   else if(L){const k=Math.max(0,1-dt*7);for(const limb of[...L.arms,...L.legs])limb.rotation.x*=k}
   a.index=r.index;u.routeIndex=r.index;if(r.advanced){a.steps++;const stop=a.route.detours.find(d=>Math.hypot(r.x-d.turn[0],r.z-d.turn[1])<.025);if(stop?.shop){a.pause=2.6+(a.speed-.96)*1.5;a.browsing=true;a.browseVisits++;a.lastBrowse={id:stop.id,x:r.x,z:r.z};u.windowBrowse106=true}else if(stop)a.pause=.75;else if(a.steps%5===0)a.pause=.38;applyRetail(a);}
  }
 }
 window.LuxNeighborhoodPedestrians100={version:'11.5.106',get routes(){return plan.routes},get rejected(){return plan.rejected},actors,spawns,upgrades,get ready(){return ready},get retailPrepared(){return retailPrepared},get retailReady(){return retailPrepared&&actors.every(a=>!a.pendingRetail)},report:()=>({retailPrepared,retailReady:retailPrepared&&actors.every(a=>!a.pendingRetail),upgrades,actors:actors.length,routeCount:plan.routes.length,metres:plan.routes.reduce((a,r)=>a+r.metres,0),detours:plan.routes.reduce((a,r)=>a+r.detours.length,0),houseDetours:plan.routes.reduce((a,r)=>a+r.detours.filter(d=>!d.shop).length,0),shopDetours:plan.accepted.length,retail:plan.accepted,countBefore,countNow:W.npcs.length,rejected:plan.rejected.length,spawns,walks:actors.map(a=>({route:a.route.id,index:a.index,moved:a.moved,waiting:a.waiting,browsing:a.browsing,browseVisits:a.browseVisits,browseSeconds:a.browseSeconds,lastBrowse:a.lastBrowse,x:a.person.position.x,y:a.person.position.y,z:a.person.position.z}))})};
 assign();if(!ready)assignTimer=setInterval(assign,250);W.registerTick(tick);
}
