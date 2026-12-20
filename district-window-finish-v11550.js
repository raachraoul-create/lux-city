export const PANE_SIZE = 32;

// One opaque, mipmapped material tile shared by all district panes.
// This is a painted reflection and a thin reveal, not a second render pass.
export function makePanePixels(){
  const size=PANE_SIZE, pixels=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=(x+.5)/size,v=(y+.5)/size;
    const edge=Math.min(x,y,size-1-x,size-1-y);
    const rim=x===1||y===size-2;
    const bevel=(x===2||y===size-3);
    const sky=192+43*v+7*u;
    const sheen=Math.max(0,1-Math.abs(u-v*.42-.235)/.13);
    const rimValue=edge===0?102:rim?223:bevel?146:sky+18*sheen;
    const q=(y*size+x)*4;
    pixels[q]=Math.min(255,rimValue);
    pixels[q+1]=Math.min(255,rimValue+2);
    pixels[q+2]=Math.min(255,rimValue+5);
    pixels[q+3]=255;
  }
  return pixels;
}
