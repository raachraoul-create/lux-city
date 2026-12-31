(()=>{let q=setInterval(()=>{let A=window.LuxAccount,pc=(window.LuxPlayerCar740||window.LuxPlayerCar710),V=window.LuxVehicles;if(!pc?.car||!V)return;clearInterval(q);let last={x:pc.car.position.x,z:pc.car.position.z,yaw:pc.car.rotation?.y||0,speed:0,vehicle:null,driving:false},lastPush=0,dirty=false;const queues=new Map(),recent=new Map();function active(){return V.activeVehicle}
function pending(v){const id=v?.serverId;return id!=null&&(queues.has(id)||Date.now()<(recent.get(id)||0))}
async function push(v){
 if(!v)return;lastPush=Date.now();V.save?.();let sb=window.LuxAccount?.sb,uid=window.LuxAccount?.session?.user?.id,id=v.serverId;
 if(!sb||!uid||id==null)return;
 const prior=queues.get(id)||Promise.resolve();
 const job=prior.catch(()=>{}).then(async()=>{
  const {error}=await sb.from('player_vehicles').update({energy:Math.max(0,Math.min(100,v.energy)),condition:Math.max(0,Math.min(100,v.condition)),fuel_type:v.fuelType||'electric',parked_x:v.parkedX!=null&&v.parkedX!==''&&Number.isFinite(Number(v.parkedX))?Number(v.parkedX):null,parked_z:v.parkedZ!=null&&v.parkedZ!==''&&Number.isFinite(Number(v.parkedZ))?Number(v.parkedZ):null,parked_rot:v.parkedRot!=null&&v.parkedRot!==''&&Number.isFinite(Number(v.parkedRot))?Number(v.parkedRot):null,parking_type:v.parkingType||null}).eq('id',id).eq('owner',uid);
  if(!error)recent.set(id,Date.now()+3500);
 });queues.set(id,job);
 try{await job}finally{if(queues.get(id)===job)queues.delete(id)}
}

LuxWorld.registerTick(dt=>{
 const v=active(),x=pc.car.position.x,z=pc.car.position.z,d=Math.hypot(x-last.x,z-last.z),yaw=pc.car.rotation?.y||0,speed=Number(pc.speed||0);
 const prev=last;last={x,z,yaw,speed,vehicle:v,driving:!!pc.driving};
 if(dirty&&prev.vehicle&&(!pc.driving||v!==prev.vehicle)){dirty=false;Promise.resolve(push(prev.vehicle)).catch(()=>{})}
 // Vehicle switches, teleport, first driving frame, standing still and
 // parked vehicles cannot create mileage or wear. Real travelled metres only.
 if(!pc.driving||!prev.driving||!v||v!==prev.vehicle||d>8||d<=.000001)return;
 v.energy=Number(v.energy??100);v.condition=Number(v.condition??100);
 const rate=v.fuelType==='electric'?.0016:v.fuelType==='diesel'?.0010:.0012;
 v.energy=Math.max(0,v.energy-d*rate);
 let turn=yaw-prev.yaw;while(turn>Math.PI)turn-=2*Math.PI;while(turn<-Math.PI)turn+=2*Math.PI;
 const t=Math.max(.016,Math.min(.10,Number(dt)||.033)),maintenance=window.LuxVehicleMaintenance78;
 const update=maintenance?.advance(v,{km:d/1000,speed,acceleration:(speed-prev.speed)/t,turnRate:turn/t});
 if(!maintenance)v.mileageKm=Math.max(0,Number(v.mileageKm??0)||0)+d/1000;
 if(update?.failure)window.dispatchEvent(new CustomEvent('luxcity:vehicle-wear-check',{detail:{vehicle:v,failure:update.failure,distanceKm:update.checkKm}}));
 dirty=true;if(Date.now()-lastPush>10000){dirty=false;Promise.resolve(push(v)).catch(()=>{})}
});
addEventListener('pagehide',()=>push(active()));window.LuxVehicleLife650=window.LuxVehicleLife710=window.LuxVehicleLife740=window.LuxVehicleLife750=window.LuxVehicleLife800={version:'11.5.78',active,push,pending}},650)})();