(()=>{
let q=setInterval(()=>{let W=window.LuxWorld,C=window.LuxCollision500||window.LuxCollision471;if(!W?.player||!W.registerTick||!C)return;clearInterval(q);init(W,C)},180);
function init(W,C){
 let base=W.hit;
 function vehicles(){const pc=window.LuxPlayerCar840||window.LuxPlayerCar750||window.LuxPlayerCar710;return [...(W.cars||[]),...pc?.car&&!pc.driving?[pc.car]:[]].filter(c=>c&&c.visible!==false)}
 function clearance(x,z,c,pad=.42,metric=false){
  const u=c.userData||{},hw=(u.halfW||1.05)*Math.abs(c.scale?.x||1)+pad,hl=(u.halfL||(u.bus470?3.8:u.delivery510||u.garbage510?2.9:2.25))*Math.abs(c.scale?.z||1)+pad;
  let dx=x-c.position.x,dz=z-c.position.z,a=c.rotation?.y||0,cs=Math.cos(a),sn=Math.sin(a);
  const lx=dx*cs-dz*sn,lz=dx*sn+dz*cs;return metric?Math.hypot(lx/hw,lz/hl):Math.max(Math.abs(lx)-hw,Math.abs(lz)-hl)
 }
 function vehicleHit(x,z){return vehicles().some(c=>clearance(x,z,c)<0)}
 function walkHit(x,z,fallback=base){
  if(window.LuxPlayerCar840?.driving||window.LuxHomes520?.inside||window.LuxCity419?.inside||window.LuxTransit800?.riding)return fallback(x,z);
  const p=W.player.position;
  // Once inside a vehicle due to an older save, spawning or a teleport, each
  // step must lead away from penetration. Never teleport a walking player.
  let escaping=false;
  for(const c of vehicles()){
   const next=clearance(x,z,c);if(next>=0)continue;
   const now=clearance(p.x,p.z,c);
   if(now>=0||next<now-1e-6||(next<=now+1e-6&&clearance(x,z,c,.42,true)<=clearance(p.x,p.z,c,.42,true)+1e-6))return true;
   escaping=true
  }
  return escaping?C.blocked(x,z,.43,{cars:false,npcs:true}):fallback(x,z)
 }
 W.hit=(x,z)=>walkHit(x,z,base);
 window.LuxPlayerCollision860={vehicleHit,clearance,walkHit,version:'11.5.73'}
}})();
