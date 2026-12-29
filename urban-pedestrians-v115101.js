import {extraUrbanRoutes149,sharedActor149} from './population-expansion-v115149.js';
import {cityPopulationCapacity146,urbanPopulation146} from './traffic-population-v115146.js';
import {stepNeighborhoodWalker} from './neighborhood-walk-plan-v115100.js';
import {verifiedUrbanWalks} from './urban-walk-plan-v115101.js';
import {roadProjection} from './road-geometry-v1153.js';
let waited=0;
const timer=setInterval(()=>{
 const W=window.LuxWorld,R=window.LuxRoadNetwork1200,N=window.LuxNeighborhoodPedestrians100,C=window.LuxCollision500;
 if(!W?.scene||!R?.roadPaths?.length||!N?.ready||!C||!window.LuxPedestrians860||!window.LuxCitizenLife880||!window.LuxAIPeople720||!window.LuxTraffic861){if(++waited>250){clearInterval(timer);window.LuxUrbanPedestrians101={version:'11.5.101',actors:[],ready:true,reason:'Sidewalks or existing people unavailable'}}return}
 clearInterval(timer);try{mount(W,R,C)}catch(e){window.LuxUrbanPedestrians101={version:'11.5.101',actors:[],ready:true,reason:String(e)};console.warn('Lux urban pedestrians skipped',e)}
},250);
function mount(W,R,C){
 if(window.LuxUrbanPedestrians101)return;const T=W.THREE,roadClear=(r,x,z)=>!R.roadPaths.some(q=>q!==r&&q.kind==='city'&&(roadProjection(q.pts,x,z)?.d2??Infinity)<(q.width/2+1.6)**2),plan=verifiedUrbanWalks({roads:R.roadPaths,blocked:(x,z,r)=>C.blockedStatic(x,z,r),roadClear});
 const busyCity=cityPopulationCapacity146(matchMedia('(pointer:coarse)').matches||innerWidth<900,navigator.hardwareConcurrency,navigator.deviceMemory),actors=[],countBefore=W.npcs.length,spawns=[],pending=extraUrbanRoutes149(urbanPopulation146(plan.routes,busyCity),busyCity);let attempts=0,assignTimer=null,ready=false;
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),point=new T.Vector3();
 function visibleFromCamera(x,z){W.camera.updateMatrixWorld(true);matrix.multiplyMatrices(W.camera.projectionMatrix,W.camera.matrixWorldInverse);frustum.setFromProjectionMatrix(matrix);return frustum.containsPoint(point.set(x,1.05,z))}
 function spawnClear(x,z){return (window.LuxEmergencyTraffic118?.npcMayAppear(W,x,z)??true)&&!C.blockedStatic(x,z,.46)&&!C.blocked(x,z,.46,{dynamic:false})&&!W.npcs.some(p=>p.visible!==false&&Math.hypot(p.position.x-x,p.position.z-z)<1.1)}
 function safeInitialDestination(route,gameReady){const order=[route.spawnIndex,...route.points.map((_,i)=>i).filter(i=>i!==route.spawnIndex)];for(const index of order){const [x,z]=route.points[index];if(!spawnClear(x,z))continue;if(!gameReady||Math.hypot(x-W.player.position.x,z-W.player.position.z)>62&&!visibleFromCamera(x,z))return{index,x,z,offscreen:!gameReady||!visibleFromCamera(x,z)}}return null}
 function selectExisting(gameReady){
  const p=W.player.position;return W.npcs.filter(a=>a.userData.aiHuman720&&a.userData.limbs&&!a.userData.customer500&&!a.userData.customer510&&!a.userData.customer740&&!a.userData.neighborhoodResident100&&!a.userData.insideBusiness).map(a=>({a,d:Math.hypot(a.position.x-p.x,a.position.z-p.z),visible:a.visible!==false})).filter(q=>!gameReady||(q.d>72&&(!q.visible||!visibleFromCamera(q.a.position.x,q.a.position.z)))).sort((a,b)=>b.d-a.d)[0]||null;
 }
 function assign(){
  if(ready)return;const gameReady=document.body.classList.contains('game-ready');attempts++;
  for(let i=0;i<pending.length;){const route=pending[i],dst=safeInitialDestination(route,gameReady);if(!dst){i++;continue;}const fresh=route.newActor149,chosen=fresh?null:selectExisting(gameReady);let p,old;if(fresh){const models=W.npcs.filter(a=>a.userData.aiHuman720&&a.userData.limbs&&a.userData.headRoot720&&a.userData.lowerArms720&&!a.userData.extraPed149&&!a.userData.customer740&&!a.userData.emergencyCrew147);const source=models[(actors.length*5+2)%models.length];if(!source){i++;continue;}const {root,refs,sharedMeshes}=sharedActor149(T,source),u=source.userData;p=root;p.userData={aiHuman720:true,extraPed149:true,city440:true,city450:true,limbs:{arms:u.limbs.arms.map(n=>refs.get(n)),legs:u.limbs.legs.map(n=>refs.get(n))},headRoot720:refs.get(u.headRoot720),lowerArms720:u.lowerArms720.map(n=>refs.get(n)),lowerLegs720:u.lowerLegs720.map(n=>refs.get(n)),baseHeadY720:u.baseHeadY720,humanHeight:u.humanHeight,idlePhase720:actors.length*.8,citizenName:['Lina M.','Noah S.','Emma K.','Leo B.'][actors.filter(a=>a.route.newActor149).length%4],citizenJob:'Passant',sharedGeometry149:sharedMeshes,routineExcluded:true,neighborhoodResident100:true};if(u.phone720)p.userData.phone720=refs.get(u.phone720);p.visible=false;W.scene.add(p);W.npcs.push(p);old={newActor:true,visible:false,playerDistance:null,cameraVisible:false};}else{if(!chosen){i++;continue;}p=chosen.a;old={x:p.position.x,z:p.position.z,visible:p.visible!==false,playerDistance:chosen.d,cameraVisible:visibleFromCamera(p.position.x,p.position.z)};}const u=p.userData;
   // One initial off-screen spawn assignment only. Runtime movement is always
   // a short physical step, never a jump on a schedule or blocked waypoint.
   p.visible=false;u.neighborhoodResident100=true;u.urbanResident101=true;u.safePed860=true;u.safeDerived880=true;u.routineExcluded=true;u.dailyActivity880='leisure';u.insideHome880=false;u.route=route.points;u.routeIndex=dst.index;u.walkSpeed=.96+(actors.length%4)*.075;u.pause=0;
   if(u.lifeBag880)u.lifeBag880.visible=actors.length%2===1;if(u.lifeCup880)u.lifeCup880.visible=false;
   p.position.set(dst.x,.105,dst.z);const next=route.points[(dst.index+1)%route.points.length];p.rotation.y=Math.atan2(next[0]-dst.x,next[1]-dst.z);p.visible=true;
   const actor={person:p,route,index:dst.index,speed:u.walkSpeed,pause:.4+actors.length*.15,phase:actors.length*1.35,moved:0,waiting:false,steps:0};actors.push(actor);spawns.push({route:route.id,actorIndex:W.npcs.indexOf(p),old,spawn:[dst.x,dst.z],spawnIndex:dst.index,initialBeforeReady:!gameReady,destinationOffscreen:dst.offscreen,countBefore:W.npcs.length-(fresh?1:0),countAfter:W.npcs.length});pending.splice(i,1);
  }
  if(!pending.length||attempts>=80){ready=true;if(assignTimer!==null)clearInterval(assignTimer)}
 }
 function clearStep(actor,x,z){
  const p=actor.person,cur=p.position;if(window.LuxEmergencyTraffic118&&!window.LuxEmergencyTraffic118.npcMayMove(W,p,x,z))return false;if(C.blockedStatic(x,z,.45)||C.blockedLocalStreet(x,z,.50)||C.blocked(x,z,.41,{ignore:p,cars:true,npcs:true}))return false;
  const indoors=!!(window.LuxInteriors530?.inside||window.LuxHomes520?.inside),pl=W.player,pc=window.LuxPlayerCar840;
  if(!indoors&&pl.visible!==false&&!pc?.driving){const d=Math.hypot(x-pl.position.x,z-pl.position.z),old=Math.hypot(cur.x-pl.position.x,cur.z-pl.position.z);if(d<.82&&d<=old+.00001)return false}
  if(pc?.car?.visible!==false&&pc?.car){const c=pc.car,api=window.LuxPlayerCollision860;if(api?.clearance){const next=api.clearance(x,z,c,.45),before=api.clearance(cur.x,cur.z,c,.45);if(next<0&&next<=before+EPS)return false}else if(Math.hypot(x-c.position.x,z-c.position.z)<2.7)return false}
  return true;
 }
 const EPS=1e-6;
 function tick(dt){
  const rain=window.LuxWeather770?.state==='rain';for(const a of actors){const p=a.person,u=p.userData,L=u.limbs;p.visible=true;
   if(a.pause>0){a.pause=Math.max(0,a.pause-dt);a.waiting=false;continue}
   const r=stepNeighborhoodWalker({x:p.position.x,z:p.position.z,index:a.index},a.route.points,dt,a.speed*(rain?1.06:1),(x,z)=>clearStep(a,x,z));a.waiting=r.waiting;u.urbanWaiting101=r.waiting;
   if(r.moved>0){p.position.x=r.x;p.position.z=r.z;p.position.y=.105;a.moved+=r.moved;a.phase+=r.moved*5.7;const delta=Math.atan2(Math.sin(r.yaw-p.rotation.y),Math.cos(r.yaw-p.rotation.y));p.rotation.y+=delta*Math.min(1,dt*6.2);if(L){const sw=Math.sin(a.phase)*.42;L.arms[0].rotation.x=sw;L.arms[1].rotation.x=-sw;L.legs[0].rotation.x=-sw;L.legs[1].rotation.x=sw}}
   else if(L){const k=Math.max(0,1-dt*7);for(const limb of[...L.arms,...L.legs])limb.rotation.x*=k}
   a.index=r.index;u.routeIndex=r.index;if(r.advanced){a.steps++;if(r.index===0||r.index===a.route.points.length/2)a.pause=.55;else if(a.steps%7===0)a.pause=.38;}
  }
 }
 window.LuxUrbanPedestrians101={version:'11.5.101',routes:plan.routes,rejected:plan.rejected,actors,spawns,get ready(){return ready},report:()=>({actors:actors.length,busyCity,extraActors:actors.filter(a=>a.route.id.includes(':mehr-')).length,routeCount:plan.routes.length,metres:plan.routes.reduce((a,r)=>a+r.metres,0),countBefore,countNow:W.npcs.length,rejected:plan.rejected.length,spawns,walks:actors.map(a=>({route:a.route.id,index:a.index,moved:a.moved,waiting:a.waiting,x:a.person.position.x,y:a.person.position.y,z:a.person.position.z}))})};
 assign();if(!ready)assignTimer=setInterval(assign,250);W.registerTick(tick);
}
