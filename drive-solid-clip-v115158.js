// Exact positive footprint overlap for already rejected decorative driveways.
const eps=1e-8;
export function clipHalf(poly,axis,c,sign){const out=[];if(!poly.length)return out;
 for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=(a[axis]-c)*sign,db=(b[axis]-c)*sign,inside=da>=-eps,after=db>=-eps;
  if(inside)out.push(a);if(inside!==after){const t=da/(da-db);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}
 return out;
}
export function localSolidPolygons(T,o,solids){
 const inverse=new T.Matrix4().copy(o.matrixWorld).invert(),v=new T.Vector3(),out=[];
 for(const b of solids){if(!(b.hx>0&&b.hz>0))continue;const c=Math.cos(b.rot||0),s=Math.sin(b.rot||0);
  const corners=[[-b.hx,-b.hz],[b.hx,-b.hz],[b.hx,b.hz],[-b.hx,b.hz]].map(([u,w])=>{v.set(b.x+u*c+w*s,0,b.z-u*s+w*c).applyMatrix4(inverse);return [v.x,v.z]});out.push(corners)}
 return out;
}
const signedArea=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0]},0)/2;
function intersectionArea(subject,clip){
 const orient=Math.sign(signedArea(clip))||1;let v=subject;
 for(let i=0;i<clip.length;i++){if(!v.length)break;const a=clip[i],b=clip[(i+1)%clip.length],dist=p=>orient*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])),next=[];
  for(let j=0;j<v.length;j++){const h=v[j],k=v[(j+1)%v.length],d=dist(h),e=dist(k),inside=d>=-1e-9,after=e>=-1e-9;
   if(inside)next.push(h);if(inside!==after){const f=d/(d-e);next.push([h[0]+(k[0]-h[0])*f,h[1]+(k[1]-h[1])*f]);}}v=next;
 }
 return Math.abs(signedArea(v));
}
// Evaluate only the area actually retained by the original road clipping;
// a mere edge touch does not justify removing decoration.
export function positiveSolidOverlap158(width,length,roadRows,polygons){
 const start=-length/2,end=length/2,half=width/2;
 const rows=roadRows||[{x:-half,z:end},{x:half,z:end}];let area=0;
 for(let i=1;i<rows.length;i++){const a=rows[i-1],b=rows[i],quad=[[a.x,start],[a.x,a.z],[b.x,b.z],[b.x,start]];
  if(Math.abs(signedArea(quad))<=1e-9)continue;
  for(const p of polygons)area+=intersectionArea(quad,p);
 }
 return area;
}
