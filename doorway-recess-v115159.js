// A box-shaped building shell with one real rectangular front vestibule (+Z).
// Keep the original overall dimensions, BoxGeometry footprint/parameters,
// material slots, one mesh and caller-owned collision data.
export function recessedBox(T,w,h,l,{width=3.16,height=3.76,depth=1.65}={}){
 const aperture=Math.min(width,w-.2),clearH=Math.min(height,h),recess=Math.min(depth,l-.1);
 if(![w,h,l,aperture,clearH,recess].every(v=>Number.isFinite(v)&&v>0))return new T.BoxGeometry(w,h,l);
 const parts=[],side=(w-aperture)/2;
 parts.push([w,h,l-recess,0,0,-recess/2]);
 for(const x of[-1,1])parts.push([side,h,recess,x*(aperture/2+side/2),0,l/2-recess/2]);
 if(h-clearH>.0001)parts.push([aperture,h-clearH,recess,0,clearH/2,l/2-recess/2]);
 const position=[],normal=[],uv=[],index=[]; let offset=0;
 for(const [sx,sy,sz,x,y,z] of parts){
  const g=new T.BoxGeometry(sx,sy,sz).translate(x,y,z);
  position.push(...g.attributes.position.array);normal.push(...g.attributes.normal.array);uv.push(...g.attributes.uv.array);
  for(const n of g.index.array)index.push(n+offset);
  offset+=g.attributes.position.count;g.dispose();
 }
 const result=new T.BoxGeometry(w,h,l);
 result.setAttribute('position',new T.Float32BufferAttribute(position,3));
 result.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
 result.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 result.setIndex(index);result.clearGroups();result.computeBoundingBox();result.computeBoundingSphere();
 result.userData.portalRecess={width:aperture,height:clearH,depth:recess};
 return result;
}
