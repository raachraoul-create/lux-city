// Actual curved road / private lane surface details. No obstacles or driving
// parameters: every cover, drain and asphalt patch is a flush visual decal.
import {roadProjection,roadOffset} from './road-geometry-v1153.js';
const points=r=>r.closed?[...r.pts,r.pts[0]]:r.pts;
const length=p=>p.slice(1).reduce((sum,b,i)=>sum+Math.hypot(b[0]-p[i][0],b[1]-p[i][1]),0);
const near=(x,z,q,r)=>Math.hypot(x-(q.x??q[0]),z-(q.z??q[1]))<r;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function hash(i,j,k=0){let n=Math.imul(i+8191,374761393)^Math.imul(j+16381,668265263)^Math.imul(k+37,2246822519);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295}
export function surfacePoint(f,u,v){return [f.x+f.nx*u+f.tx*v,f.z+f.nz*u+f.tz*v]}
export function surfaceSamples(f,step=.52){
 if(f.kind==='cover'){const q=[[f.x,f.z]];for(let i=0;i<12;i++){const a=i*Math.PI/6;q.push(surfacePoint(f,Math.cos(a)*f.w/2,Math.sin(a)*f.d/2))}return q}
 const a=Math.max(2,Math.ceil(f.w/step)),b=Math.max(2,Math.ceil(f.d/step)),q=[];for(let u=0;u<=a;u++)for(let v=0;v<=b;v++)q.push(surfacePoint(f,(u/a-.5)*f.w,(v/b-.5)*f.d));return q;
}
export const VERIFIED_IDS=["hauptstrasse:patch:0","hauptstrasse:patch:1","hauptstrasse:patch:2","hauptstrasse:patch:3","hauptstrasse:patch:4","hauptstrasse:cover:0","hauptstrasse:cover:2","hauptstrasse:cover:3","hauptstrasse:drain:0","hauptstrasse:drain:2","hauptstrasse:drain:4","weststrasse:patch:0","weststrasse:patch:1","weststrasse:patch:2","weststrasse:patch:3","weststrasse:cover:0","weststrasse:cover:1","weststrasse:cover:2","weststrasse:drain:0","weststrasse:drain:1","weststrasse:drain:2","weststrasse:drain:3","oststrasse:patch:0","oststrasse:patch:1","oststrasse:patch:2","oststrasse:patch:3","oststrasse:cover:0","oststrasse:cover:1","oststrasse:cover:2","oststrasse:drain:0","oststrasse:drain:1","oststrasse:drain:2","oststrasse:drain:3","suedallee:patch:0","suedallee:patch:3","suedallee:patch:4","suedallee:cover:1","suedallee:cover:2","suedallee:cover:3","suedallee:drain:0","nordallee:patch:0","nordallee:patch:1","nordallee:patch:2","nordallee:patch:3","nordallee:patch:4","nordallee:cover:0","nordallee:cover:1","nordallee:cover:2","stadtring:patch:0","stadtring:patch:1","stadtring:patch:2","stadtring:patch:3","stadtring:patch:4","stadtring:patch:5","stadtring:patch:6","stadtring:patch:7","stadtring:patch:8","stadtring:patch:9","stadtring:patch:10","stadtring:patch:11","stadtring:patch:12","stadtring:patch:13","stadtring:patch:14","stadtring:patch:15","stadtring:patch:16","stadtring:patch:17","stadtring:patch:18","stadtring:cover:0","stadtring:cover:2","stadtring:cover:3","stadtring:cover:4","stadtring:cover:5","stadtring:cover:6","stadtring:cover:7","stadtring:cover:8","stadtring:cover:9","stadtring:cover:10","stadtring:cover:11","stadtring:cover:12","stadtring:cover:13","stadtring:cover:14","stadtring:drain:0","stadtring:drain:1","stadtring:drain:2","stadtring:drain:3","stadtring:drain:4","stadtring:drain:5","stadtring:drain:6","stadtring:drain:7","stadtring:drain:8","stadtring:drain:9","stadtring:drain:10","stadtring:drain:11","stadtring:drain:12","stadtring:drain:13","stadtring:drain:14","stadtring:drain:15","stadtring:drain:16","stadtring:drain:17","stadtring:drain:18","zubringer-west:patch:0","zubringer-ost:patch:0","tankstelle-zufahrt:patch:0","wohnzufahrt-west:patch:0","wohnzufahrt-west:patch:1","wohnzufahrt-west:patch:2","wohnzufahrt-west:cover:0","wohnzufahrt-west:cover:1","wohnzufahrt-west:cover:2","wohnzufahrt-west:drain:0","wohnzufahrt-west:drain:1","wohnzufahrt-west:drain:2","wohnzufahrt-ost:patch:0","wohnzufahrt-ost:patch:1","wohnzufahrt-ost:patch:2","wohnzufahrt-ost:cover:0","wohnzufahrt-ost:cover:1","wohnzufahrt-ost:cover:2","wohnzufahrt-ost:drain:0","wohnzufahrt-ost:drain:1","wohnzufahrt-ost:drain:2"]; // common two-mode actual asphalt whitelist; reject existing object on nordallee:cover:3
export function planRoadSurfaces({roads=[],lanes=[],junctions=[],stops=[],puddles=[],blocked=()=>false,allowed=VERIFIED_IDS}={}){
 const rr=[...roads,...lanes],allowedSet=allowed?new Set(allowed):null,out=[],rejected=[],avoid=[...junctions.map(q=>({x:q[0],z:q[1],radius:19})),...lanes.flatMap(l=>l.pts.map(q=>({x:q[0],z:q[1],radius:14}))),...stops.map(q=>({x:q.x,z:q.z,radius:7.5})),...puddles.map(q=>({x:q.x,z:q.z,radius:3.0}))];
 const config=[{kind:'patch',step:124,offset:28},{kind:'cover',step:154,offset:44},{kind:'drain',step:118,offset:72}];
 for(let ri=0;ri<rr.length;ri++){
  const r=rr[ri];if(r.kind==='motorway'||r.name==='autobahn'||r.width<5.4)continue;const local=r.kind==='local-access'||lanes.includes(r),p=points(r),run=length(p);
  for(const cfg of config){
   if(cfg.kind!=='patch'&&!r.sidewalk&&!local)continue;
   const step=local?({patch:86,cover:77,drain:80}[cfg.kind]):cfg.step,start=local?({patch:32,cover:42,drain:61}[cfg.kind]):cfg.offset+(ri*3)%11;
   for(let i=0,distance=start;distance<run-(r.closed?12:22);i++,distance+=step){
    const id=r.name+':'+cfg.kind+':'+i;if(allowedSet&&!allowedSet.has(id))continue;
    const q=roadOffset(p,0,distance);if(!q){rejected.push({id,reason:'no road tangent'});continue}
    const side=(i+ri+(cfg.kind==='cover'?1:0))%2===0?1:-1,nx=q.dz,nz=-q.dx,half=r.width/2,h=hash(ri,i,cfg.kind==='patch'?1:2);
    const w=cfg.kind==='patch'?(local?1.12+h*.29:1.28+h*.64):cfg.kind==='cover'?.82:.40,
          d=cfg.kind==='patch'?2.15+hash(ri,i,4)*1.8:cfg.kind==='cover'?.82:.68;
    const lateral=cfg.kind==='drain'?half-.53:cfg.kind==='patch'?clamp(r.width*.27,.99,half-w/2-.28):clamp(r.width*.25,1.12,half-w/2-.25);
    const f={id,road:r.name,kind:cfg.kind,local,x:q.x+side*nx*lateral,z:q.z+side*nz*lateral,tx:q.dx,tz:q.dz,nx,nz,w,d,distance,side,variant:Math.floor(hash(ri,i,12)*4)},samples=surfaceSamples(f,.38);
    // Stay on actual pavement, away from centre paint, raised crossings, every
    // known junction and bus stop; avoid the alternate road wherever paths join.
    let reason='';for(const [x,z] of samples){const pr=roadProjection(p,x,z),dist=Math.sqrt(pr?.d2??Infinity);
     if(dist>half-.19||dist<(cfg.kind==='drain'?half-.98:.64)){reason='outside clear asphalt band';break}
     if(avoid.some(a=>near(x,z,a,a.radius))){reason='junction/crossing/stop/puddle';break}
     if(rr.some(other=>other!==r&&Math.sqrt(roadProjection(points(other),x,z)?.d2??Infinity)<other.width/2+1.35)){reason='road joins';break}
     if(blocked(x,z,.13)){reason='existing solid site';break}
     if(out.some(a=>Math.hypot(x-a.x,z-a.z)<Math.hypot(a.w,a.d)/2+.24)){reason='overlapping detail';break}
    }
    if(reason){rejected.push({id,reason});continue}out.push({...f,denseSamples:samples.length});
   }
  }
 }
 return{features:out,rejected};
}
