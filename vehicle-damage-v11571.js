// Fictional civil driving simulation: bounded cosmetic body damage and service
// condition. No new server columns; optional per-vehicle data lives in the
// existing vehicle save object, old saves start with an undamaged shell.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const finite=(v,f=0)=>v!=null&&Number.isFinite(Number(v))?Number(v):f;
export function readDamage(v){const d=v?.bodyDamage71;return {front:clamp(finite(d?.front)),rear:clamp(finite(d?.rear))}}
export function vehicleCondition(v){return clamp(finite(v?.condition,100),0,100)}
export function applyVehicleImpact(v,speed,reverse=false){
 if(!v||!Number.isFinite(speed)||speed<3)return null;
 const sp=clamp(speed,3,28),old=readDamage(v),part=reverse?'rear':'front',condition=vehicleCondition(v);
 // Low-speed parking contact is a scuff; faster impacts progressively bend
 // the end bodywork and reduce service condition. Repeated scraping saturates.
 const energy=clamp((sp-3)/17,.025,.78),delta=Math.min(22,Math.max(.4,(sp-3)**2*.095));
 old[part]=clamp(old[part]+(1-old[part])*energy);
 v.bodyDamage71={front:+old.front.toFixed(3),rear:+old.rear.toFixed(3)};
 v.condition=+Math.max(0,condition-delta).toFixed(2);
 return {part,speed:sp,conditionLoss:condition-v.condition,damage:readDamage(v)};
}
export function conditionSpeedFactor(v){
 const c=vehicleCondition(v),d=readDamage(v);
 // Normal used cars are unaffected; significant damage/poor service condition
 // progressively limits acceleration and speed, without changing collision size.
 const mechanical=c>=35?1:.55+.45*c/35;
 const body=1-.18*Math.max(d.front,d.rear);
 return Math.max(.48,Math.min(mechanical,body));
}
export function repairQuote(v,full=true){
 const condition=vehicleCondition(v),need=100-condition,d=readDamage(v);
 const damage=d.front+d.rear,improve=full?need:Math.min(12,need);
 if(!full&&v?.breakdown)return {allowed:false,cost:0,improve:0,reason:'Panne: vollständige Reparatur erforderlich.'};
 if(need<.5&&(!full||damage<.005)&&!v?.breakdown)return {allowed:false,cost:0,improve:0,reason:'Das Fahrzeug ist bereits in Ordnung.'};
 return {allowed:true,cost:Math.max(full?90:60,Math.ceil(improve*(full?16:13)+(full?damage*650:0))),improve};
}
export function repairVehicle(v,full=true){
 const quote=repairQuote(v,full);if(!v||!quote.allowed)return false;
 v.condition=full?100:+Math.min(100,vehicleCondition(v)+quote.improve).toFixed(2);
 if(full){delete v.bodyDamage71;delete v.breakdown}
 return true;
}
export function damageLabel(v){const d=readDamage(v),word=n=>n<.2?'leicht':n<.55?'mittel':'stark';return [d.front>.005?'Front '+word(d.front):'',d.rear>.005?'Heck '+word(d.rear):''].filter(Boolean).join(' · ')||'Kein Karosserieschaden'}
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export function deformBodyPoint(x,y,z,bounds,damage){
 const length=Math.max(.2,bounds.halfLength),width=Math.max(.2,bounds.halfWidth),height=Math.max(.2,bounds.height),xn=clamp(x/width,-1,1),yn=clamp(y/height),end=z>=0?1:-1,n=Math.abs(z)/length;
 const strength=end>0?damage.front:damage.rear;
 // Front/rear panels only: roof, passenger cell, wheels and ground stay intact.
 const zone=smooth(.52,.98,n)*smooth(.08,.22,yn)*(1-smooth(.70,.94,yn));
 if(!strength||zone<.0001)return {x,y,z,shade:1,amount:0};
 const asym=.78+.22*Math.cos(xn*2.8+end*.62),ridge=.76+.24*Math.cos(xn*8.2+n*13);
 const amount=strength*zone*asym;
 // Bend inward, not beyond the original body/collider. A small creased hood
 // ridge is bounded below the original roof maximum.
 const zz=z-end*Math.min(length*.20,.44)*amount*ridge;
 const xx=x*(1-amount*.045);
 const yy=Math.max(.03,Math.min(height-.025,y+amount*.095*Math.sin(xn*7+n*14)));
 const scrape=.55+.45*Math.sin(xn*26+n*38)*Math.sin(yn*29+xn*13);
 return {x:xx,y:yy,z:zz,shade:clamp(1-amount*(.36+.32*scrape),.37,1),amount};
}
