// Reserve existing valid premium homes first; relocate only intersecting homes.
// A visual decoration can never occupy a playable house or service building.
import {clearsRoadRectangle} from './district-layout-v11539.js?b=20261223v64';
export function premiumDims(i){return {w:11.4+(i%4)*1.35,d:9.2+(i%3)*1.25,h:6.8+(i%4)*.72}}
const box=(x,z,w,d,rot=0)=>({x,z,hx:w/2,hz:d/2,rot});
function axes(b){return [[Math.cos(b.rot),-Math.sin(b.rot)],[Math.sin(b.rot),Math.cos(b.rot)]]}
export function overlaps(a,b,pad=.08){
 const u=axes(a),v=axes(b),d=[b.x-a.x,b.z-a.z],dot=(x,y)=>x[0]*y[0]+x[1]*y[1];
 return [...u,...v].every(n=>Math.abs(dot(d,n))<a.hx*Math.abs(dot(u[0],n))+a.hz*Math.abs(dot(u[1],n))+b.hx*Math.abs(dot(v[0],n))+b.hz*Math.abs(dot(v[1],n))+pad)
}
export function planPremiumPlacement(spots,limit,houses,services,roads,levels={}){
 const fixed=houses.map(h=>box(h.x,h.z,h.w,h.d,h.rot||0)).concat(services.map(b=>{const scale=1+Math.max(0,(levels[b.id]||1)-1)*.16;return box(b.x,b.z,b.w*scale+.6,b.l*scale+.6,0)}));
 const toBox=([x,z,rot,i])=>{const {w,d}=premiumDims(i);return box(x,z,w,d,rot)};
 const valid=(p,reserved)=>![...fixed,...reserved].some(q=>overlaps(toBox(p),q,1.1));
 const clearRoad=p=>{const b=toBox(p),u=axes(b),w=2*(Math.abs(u[0][0])*b.hx+Math.abs(u[1][0])*b.hz),d=2*(Math.abs(u[0][1])*b.hx+Math.abs(u[1][1])*b.hz);return clearsRoadRectangle({x:b.x,z:b.z,w,d},roads,1)};
 const chosen=[],bad=[],report=[];
 // First keep every original lot that is already safe. This keeps most existing
 // landmarks and private lane layouts untouched.
 for(const p of spots.slice(0,limit)){if(valid(p,chosen.map(toBox)))chosen.push(p);else bad.push(p)}
 for(const p of bad){
  const [x,z,r,i]=p,alongZ=Math.abs(Math.sin(r))>.5;
  let next=null;
  for(const delta of [8,-8,12,-12,16,-16,20,-20,24,-24,28,-28,32,-32,36,-36]){
   const q=[x+(alongZ?0:delta),z+(alongZ?delta:0),r,i];
   if(valid(q,chosen.map(toBox))&&clearRoad(q)){next=q;break}
  }
  if(next)chosen.push(next);
  report.push({from:[x,z],to:next?[next[0],next[1]]:null,style:i});
 }
 // Preserve original iteration order, important for stable per-house art.
 const order=new Map(spots.slice(0,limit).map((p,i)=>[p,i]));
 const byOld=new Map(bad.map((p,i)=>[report[i].to?.join(','),order.get(p)]));
 chosen.sort((a,b)=>(order.get(a)??byOld.get(a.slice(0,2).join(',')))-(order.get(b)??byOld.get(b.slice(0,2).join(','))));
 return {chosen,report}
}
