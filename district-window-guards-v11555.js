// Fixed architectural guards, not walkable balconies. The deepest bar
// stays .078 m from the wall, inside the existing .08 m district margin.
export const GUARD_PARTS=7;
export const MAX_GUARD_BLOCKS=3;
export function windowGuardBoxes({alongX,side,x,z,depth,delta,sillY,width,color='#323938'}){
 const railW=width+.07, out=[];
 const bar=(offset,y,w,h,near,thickness)=>{
  const p=side*(depth/2+near);
  out.push(alongX?[x+delta+offset,y,z+p,w,h,thickness,color]:[x+p,y,z+delta+offset,thickness,h,w,color]);
 };
 bar(0,sillY+.72,railW,.065,.060,.036);
 bar(0,sillY+.14,railW,.042,.063,.029);
 for(const k of [-.46,-.23,0,.23,.46])bar(k*railW,sillY+.42,.042,.55,.063,.029);
 return out;
}
