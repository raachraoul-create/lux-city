// Reuse existing grass detail as a subtle snow-cover appearance; no new geometry.
export function snowSurfacePixels(rgba){
 if(!rgba||rgba.length%4!==0)throw Error('invalid surface pixels');const out=new Uint8ClampedArray(rgba.length);
 for(let i=0;i<rgba.length;i+=4){const luminance=.2126*rgba[i]+.7152*rgba[i+1]+.0722*rgba[i+2];const shade=Math.max(202,Math.min(236,220+(luminance-115)*.30));out[i]=shade-2;out[i+1]=shade+1;out[i+2]=shade+5;out[i+3]=255}return out;
}
