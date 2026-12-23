export const PANE_SIZE = 64;
// Shared opaque photographic-style painted glass: frame, bevel, two sashes,
// horizon reflection and subtle interior curtain shading. No planar render pass.
export function makePanePixels(){
 const size=PANE_SIZE,pixels=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(x+.5)/size,v=(y+.5)/size,edge=Math.min(x,y,size-1-x,size-1-y);
  const grain=(((Math.imul(x+7,374761393)^Math.imul(y+41,668265263))>>>11)%9)-4;
  const sash=Math.abs(x-31.5)<1.9||Math.abs(y-36.5)<1.3;
  const bevel=edge===2||edge===3;
  const reflection=131+93*v+15*Math.max(0,1-Math.abs(u-v*.42-.235)/.15);
  const curtains=(u<.21||u>.79)&&v<.48?12*Math.cos(x*1.5)-14:0;
  const value=edge===0?50:edge===1?234:bevel?117:sash?188:reflection+curtains+grain;
  const q=(y*size+x)*4;pixels[q]=Math.max(0,Math.min(255,value));pixels[q+1]=Math.min(255,value+5);pixels[q+2]=Math.min(255,value+11);pixels[q+3]=255;
 }return pixels;
}
