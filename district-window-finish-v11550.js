export const PANE_SIZE = 256;
// One crisp, opaque, mipmapped glass sheet. Beveled narrow metal sash, soft
// horizon and fabric shading keep genuine depth without a separate render pass.
export function makePanePixels(){
 const size=PANE_SIZE,pixels=new Uint8Array(size*size*4),clamp=v=>Math.max(0,Math.min(255,Math.round(v)));
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(x+.5)/size,v=(y+.5)/size,edge=Math.floor(Math.min(x,y,size-1-x,size-1-y)/2);
  const grain=(((Math.imul(x+7,374761393)^Math.imul(y+41,668265263))>>>11)%7)-3;
  const sash=Math.abs(x-127.5)/2,cross=Math.abs(y-147.5)/2;
  const sheen=22*Math.max(0,1-Math.abs(u-v*.42-.235)/.13);
  const reflection=147+84*v+sheen-16*Math.exp(-(((v-.34)*8)**2));
  const curtains=(u<.21||u>.79)&&v<.48?8*Math.cos(x*.8)-18:0;
  let value=edge<2?48:edge===2?232:edge<5?112:reflection+curtains+grain+5*Math.sin(u*19)*Math.sin(v*13);
  if(edge>=5){if(sash<2.1||cross<1.6)value=93;else if(sash<3.6||cross<3.0)value=203;}
  const q=(y*size+x)*4;pixels[q]=clamp(value);pixels[q+1]=clamp(value+5);pixels[q+2]=clamp(value+12);pixels[q+3]=255;
 }return pixels;
}
