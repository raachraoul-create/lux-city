// Civilian simulation only. Walk from the stopped vehicle's actual door side
// to the existing, ray-/collision-verified residential driveway and front pad.
const LEN=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const point=(p,t)=>[p.origin[0]+p.dir[0]*t,p.origin[1]+p.dir[1]*t];
export function crewPath147(p,car,valid){
 if(!p?.origin||!p?.dir||!p?.join||p.edgeLength<7||!car||!Number.isFinite(car.yaw))return null;
 const target=point(p,2.7),resident=point(p,1.15),orient=[Math.cos(car.yaw),-Math.sin(car.yaw)],forward=[Math.sin(car.yaw),Math.cos(car.yaw)],toward=[p.join[0]-car.x,p.join[1]-car.z];
 const side=toward[0]*orient[0]+toward[1]*orient[1]>=0?1:-1;
 function clean(arr){return arr.filter((q,i,a)=>i===0||LEN(q,a[i-1])>.05)}
 function safe(arr){for(let i=1;i<arr.length;i++){const a=arr[i-1],b=arr[i],n=Math.max(1,Math.ceil(LEN(a,b)/.20));for(let j=0;j<=n;j++){const t=j/n;if(!valid(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))return false}}return true}
 for(const lon of [0,.9,-.9]){
  const start=[car.x+orient[0]*side*(car.halfW+.64)+forward[0]*lon,car.z+orient[1]*side*(car.halfW+.64)+forward[1]*lon],out=clean([start,p.join,target]),back=out.slice().reverse(),patient=clean([resident,...back]);
  const doorReturn=[resident,point(p,.65)];if(safe(out)&&safe(patient)&&safe(doorReturn))return{out,back,patient,doorReturn,start,resident,target,dist:out.slice(1).reduce((n,q,i)=>n+LEN(out[i],q),0),houseId:p.id,road:p.road};
 }
 return null;
}
export function walkCrew147(pos,route,index,dt,speed,clear){
 if(!route.length||index>=route.length-1)return{pos,index,done:true,moved:0};
 let a=[pos[0],pos[1]],next=route[index+1],d=LEN(a,next);if(d<.045)return clear(next[0],next[1])?{pos:next.slice(),index:index+1,done:index+1>=route.length-1,moved:d}:{pos:a,index,done:false,moved:0,waiting:true};const amount=Math.min(d,Math.max(0,dt)*speed),q=[a[0]+(next[0]-a[0])*amount/d,a[1]+(next[1]-a[1])*amount/d];
 if(!clear(q[0],q[1]))return{pos:a,index,done:false,moved:0,waiting:true};return{pos:q,index:amount>=d-1e-6?index+1:index,done:amount>=d-1e-6&&index+1>=route.length-1,moved:amount,yaw:Math.atan2(next[0]-a[0],next[1]-a[1])};
}
