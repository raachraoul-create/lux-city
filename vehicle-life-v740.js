(()=>{let q=setInterval(()=>{let A=window.LuxAccount,pc=(window.LuxPlayerCar740||window.LuxPlayerCar710),V=window.LuxVehicles;if(!pc?.car||!V)return;clearInterval(q);let last={x:pc.car.position.x,z:pc.car.position.z},lastPush=0,wearDistance=0,breakCheckDistance=0;const queues=new Map(),recent=new Map();function active(){return V.activeVehicle}
function pending(v){const id=v?.serverId;return id!=null&&(queues.has(id)||Date.now()<(recent.get(id)||0))}
async function push(v){
 if(!v)return;lastPush=Date.now();V.save?.();let sb=window.LuxAccount?.sb,uid=window.LuxAccount?.session?.user?.id,id=v.serverId;
 if(!sb||!uid||id==null)return;
 const prior=queues.get(id)||Promise.resolve();
 const job=prior.catch(()=>{}).then(async()=>{
  const {error}=await sb.from('player_vehicles').update({energy:Math.max(0,Math.min(100,v.energy)),condition:Math.max(0,Math.min(100,v.condition)),fuel_type:v.fuelType||'electric',parked_x:Number.isFinite(Number(v.parkedX))?Number(v.parkedX):null,parked_z:Number.isFinite(Number(v.parkedZ))?Number(v.parkedZ):null,parked_rot:Number.isFinite(Number(v.parkedRot))?Number(v.parkedRot):null,parking_type:v.parkingType||null}).eq('id',id).eq('owner',uid);
  if(!error)recent.set(id,Date.now()+3500);
 });queues.set(id,job);
 try{await job}finally{if(queues.get(id)===job)queues.delete(id)}
}

LuxWorld.registerTick(dt=>{let x=pc.car.position.x,z=pc.car.position.z,d=Math.hypot(x-last.x,z-last.z);last={x,z};if(!pc.driving||d>8)return;let v=active();if(!v)return;v.energy=Number(v.energy??100);v.condition=Number(v.condition??100);v.mileageKm=Math.max(0,Number(v.mileageKm??0)||0);v.mileageKm+=d/1000;let rate=v.fuelType==='electric'?.0016:v.fuelType==='diesel'?.0010:.0012;v.energy=Math.max(0,v.energy-d*rate);wearDistance+=d;breakCheckDistance+=d;if(wearDistance>=120){let wear=Math.floor(wearDistance/120);wearDistance%=120;v.condition=Math.max(0,v.condition-wear*.035)}if(breakCheckDistance>=80){breakCheckDistance%=80;window.dispatchEvent(new CustomEvent('luxcity:vehicle-wear-check',{detail:{vehicle:v,condition:v.condition,distance:d}}))}if(Date.now()-lastPush>10000)push(v)});addEventListener('pagehide',()=>push(active()));window.LuxVehicleLife650=window.LuxVehicleLife710=window.LuxVehicleLife740=window.LuxVehicleLife750=window.LuxVehicleLife800={version:'11.5.71',active,push,pending}},650)})();