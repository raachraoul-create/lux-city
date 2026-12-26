// Original deterministic glazing atlas. Four distinct window treatments from
// the same 512² mipmapped texture, and an instance seed for occupancy at dusk.
export const GLAZING_SIZE=512, TILE=256;
const clamp=v=>Math.max(0,Math.min(255,Math.round(v)));
export function paneSeed(x,y,z,color){
 // World metre coordinates and height make windows independent, reproducible.
 const h=(Math.imul(Math.round(x*37),73856093)^Math.imul(Math.round(y*37),19349663)^Math.imul(Math.round(z*37),83492791))>>>0;
 const n=typeof color==='string'&&/^#[a-f0-9]{6}$/i.test(color)?parseInt(color.slice(1),16):0;
 const warm=((n>>16)&255)-(n&255)>13;
 return {variant:warm?0:1+h%3,occupied:((h>>>7)%100)<(warm?82:54)?1:0};
}
export function makeGlazingAtlas(){
 const size=GLAZING_SIZE,p=new Uint8Array(size*size*4);
 for(let k=0;k<4;k++)for(let y=0;y<TILE;y++)for(let x=0;x<TILE;x++){
  const u=(x+.5)/TILE,v=(y+.5)/TILE,e=Math.min(x,y,TILE-1-x,TILE-1-y);
  const noise=(((Math.imul(x+17,374761393)^Math.imul(y+63,668265263))>>>11)%9)-4;
  const sheen=16*Math.max(0,1-Math.abs(u-v*.42-.235)/.18),horizon=11*Math.exp(-(((v-.42)*8)**2));
  let value=135+86*v+sheen-horizon+noise, rgb=[value,value+8,value+14];
  // Reflected sky and subtle low street silhouettes; the glass is opaque.
  if(k===0){const lower=v<.35?22+10*Math.sin(x*.038):0;rgb=[value-9-lower,value-14-lower,value-17-lower];}
  if(k===1){const side=u<.20||u>.80;if(side){let fabric=136+19*Math.sin(u*115)+10*Math.sin(v*5);rgb=[fabric+13,fabric+8,fabric];}}
  if(k===2&&v>.44){let slat=146+20*Math.cos(v*152)+noise;rgb=[slat+8,slat+5,slat-2];}
  if(k===3&&u>.52){let shade=122+10*Math.sin(u*95)+16*v;rgb=[shade+2,shade+7,shade+8];}
  // Physical gasket and pale sash. Each tile has a dark overscan border.
  const sash=k===0?Math.abs(x-127.5):Math.abs(x-(k===3?123:127.5));
  const cross=k===0?Math.abs(y-196):k===2?Math.abs(y-130):Math.abs(y-147);
  let frame=null;if(e<4)frame=47;else if(e<8)frame=170;else if(e<12)frame=86;else if(sash<2.8||cross<2.2)frame=70;else if(sash<5.4||cross<4.2)frame=180;
  if(frame!==null)rgb=[frame,frame+4,frame+8];
  const i=((y+(k>=2?TILE:0))*size+x+(k%2?TILE:0))*4;
  p[i]=clamp(rgb[0]);p[i+1]=clamp(rgb[1]);p[i+2]=clamp(rgb[2]);p[i+3]=255;
 }return p;
}
