// A soft, tileable meadow albedo. Every material and mesh keeps its existing
// draw path; only the 320px grass picture changes, not terrain or weather.
export const VERGE_SURFACE_SIZE=320;
function hash(x,y){
 let h=(Math.imul(x^0x36258043,374761393)+Math.imul(y^0x601eb038,668265263))|0;
 h=Math.imul(h^(h>>>13),1274126177);
 return ((h^(h>>>16))>>>0)/4294967296;
}
function makeField(cells,tag){
 const field=Array.from({length:cells*cells},(_,k)=>hash((k%cells)+tag,Math.floor(k/cells)+tag*2)-.5);
 const axes=Array.from({length:VERGE_SURFACE_SIZE},(_,p)=>{
  const t=p*cells/VERGE_SURFACE_SIZE,i=Math.floor(t),f=t-i;
  return {i,j:(i+1)%cells,f:f*f*(3-2*f)}
 });
 return (x,y)=>{
  const a=axes[x],b=axes[y],r=b.i*cells,s=b.j*cells;
  return (field[r+a.i]+(field[r+a.j]-field[r+a.i])*a.f)*(1-b.f)+
    (field[s+a.i]+(field[s+a.j]-field[s+a.i])*a.f)*b.f;
 };
}
export function vergeSurfacePixels(){
 const n=VERGE_SURFACE_SIZE,out=new Uint8ClampedArray(n*n*4),meadow=makeField(4,21),tuft=makeField(12,39);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4;
  const patch=meadow(x,y),stipple=tuft(x,y),grain=hash(x+83,y+194)-.5;
  // Patch color, low tuft stipple and fine blade flecks are all baked once.
  const tone=patch*54+stipple*33+grain*21;
  out[i]=114+tone+patch*14;
  out[i+1]=143+tone+stipple*7;
  out[i+2]=94+tone*.74-stipple*6;
  out[i+3]=255;
 }
 return out;
}
