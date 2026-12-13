import {roadProjection,roadOffset} from './road-geometry-v1153.js';

export function signedVerge(road,hintX,hintZ,direction=1){
 const p=roadProjection(road.pts,hintX,hintZ);
 if(!p)return null;
 const fx=p.dx*direction,fz=p.dz*direction,offset=road.width*.5+1.15;
 return {x:p.x-fz*offset,z:p.z+fx*offset,yaw:Math.atan2(-fx,-fz)};
}

export function lineOne(road){
 const p=road.pts,route=[],stops=[],lane=road.width*.25;
 const destinations=[[-106,'Zentrum Süd'],[106,'Zentrum Nord']];
 for(const dir of [1,-1]){
  const list=p.map((_,i)=>({i}));
  for(const [z,name] of destinations){
   const proj=roadProjection(p,0,z);
   if(proj)list.push({i:proj.index,name,id:name+':'+dir});
  }
  list.sort((a,b)=>(a.i-b.i)*dir);
  for(const entry of list){
   const sample=sampleLane(p,entry.i,dir,lane);
   if(!sample)continue;
   if(entry.name){
    const platform=road.width*.5+1.15-lane;
    const stop={id:entry.id,name:entry.name,x:sample.x,z:sample.z,platformX:sample.x-sample.dz*platform,platformZ:sample.z+sample.dx*platform,heading:Math.atan2(sample.dx,sample.dz)};
    sample.stop=stop;stops.push(stop);
   }
   route.push(sample);
  }
 }
 return {route,stops};
}
function sampleLane(p,i,dir,lane){
 // Sample a little into the segment so the local heading remains defined at either end.
 i=Math.min(p.length-1.0001,Math.max(.0001,i));
 const a=roadOffset(p,i,0);
 if(!a)return null;
 const dx=a.dx*dir,dz=a.dz*dir;
 return {x:a.x-dz*lane,z:a.z+dx*lane,dx,dz};
}
