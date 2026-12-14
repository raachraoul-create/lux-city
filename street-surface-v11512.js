// Fixed, tileable albedo sheets. Reusing the existing single diffuse map keeps
// the runtime sampler, mesh and triangle budgets identical.
export const STREET_SURFACE_SIZE=256;
function hash(x,y){
 let h=(Math.imul(x^0x73c12603,374761393)+Math.imul(y^0x9de2786b,668265263))|0;
 h=Math.imul(h^(h>>>13),1274126177);
 return ((h^(h>>>16))>>>0)/4294967296;
}
function smooth(t){return t*t*(3-2*t)}
function noise(x,y,spacing){
 const period=STREET_SURFACE_SIZE/spacing,ix=Math.floor(x/spacing),iy=Math.floor(y/spacing);
 const fx=smooth(x/spacing-ix),fy=smooth(y/spacing-iy);
 const jx=(ix+1)%period,jy=(iy+1)%period;
 const a=hash(ix,iy),b=hash(jx,iy),c=hash(ix,jy),d=hash(jx,jy);
 return (a+(b-a)*fx)*(1-fy)+(c+(d-c)*fx)*fy-.5;
}
export function streetSurfacePixels(kind){
 const n=STREET_SURFACE_SIZE,out=new Uint8ClampedArray(n*n*4),walk=kind==='walk';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const index=(y*n+x)*4,grain=hash(x,y)-.5;
  let tone,tint;
  if(walk){
   const row=y>>5,shift=(row&1)*16,u=(x+shift)&255,col=u>>5,dx=u&31,dy=y&31;
   const stone=hash(col+109,row+71)-.5;
   // Recessed mortar, a lit chamfer, and small mineral variations per stone.
   if(dx===0||dy===0||dx===31||dy===31){
    tone=131+grain*13+noise(x,y,8)*8;
    tint=2;
   }else{
    const chamfer=(dx===1||dy===1)?17:(dx===30||dy===30)?-13:0;
    tone=199+27*stone+chamfer+grain*18+noise(x,y,8)*16;
    tint=6+stone*7;
   }
   out[index]=tone+tint;out[index+1]=tone+1;out[index+2]=tone-tint;
  }else{
   // Aggregate and tonal wear: two smooth scales plus fine, sparse stone chips.
   const chip=grain>.43?12:grain<-.46?-11:0;
   tone=185+32*grain+23*noise(x,y,16)+16*noise(x,y,64)+chip;
   out[index]=tone;out[index+1]=tone+1;out[index+2]=tone+2;
  }
  out[index+3]=255;
 }
 return out;
}
