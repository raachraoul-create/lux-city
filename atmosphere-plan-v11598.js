// Original deterministic sky cloud map and grounded streetlight selection.
// This module is visual-only: it does not change weather, traffic, physics or saves.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mod=(x,n)=>((x%n)+n)%n;
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
function hash(x,y,k=0){let n=Math.imul(x+8191,374761393)^Math.imul(y+16381,668265263)^Math.imul(k+37,2246822519);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295}
function noise(u,v,n,k){const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),a=smooth(0,1,x-i),b=smooth(0,1,y-j),g=(x,y)=>hash(mod(x,n),mod(y,n),k);return(g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b}
export function cloudPixels(size=256){
 if(!Number.isInteger(size)||size<16||size>512)throw Error('invalid cloud tile');const p=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,n=.56*noise(u,v,4,91)+.26*noise(u,v,9,47)+.12*noise(u,v,20,23)+.06*noise(u,v,39,89),detail=noise(u,v,13,39);
  const k=(y*size+x)*4;p[k]=Math.round(255*clamp(n*.99+.02));p[k+1]=Math.round(255*detail);p[k+2]=p[k];p[k+3]=255;
 }return p;
}
export function skyState(hour,state='clear',cloudCover){
 const h=mod(Number.isFinite(+hour)?+hour:12,24),light=Math.min(smooth(5.4,8.1,h),1-smooth(17.5,20.6,h)),twilight=Math.max(smooth(4.8,6.1,h)*(1-smooth(7.5,8.5,h)),smooth(17,18.3,h)*(1-smooth(19.3,20.9,h)));
 const cover=clamp(Number.isFinite(+cloudCover)?+cloudCover/100:state==='rain'||state==='fog'?.94:state==='cloudy'||state==='snow'?.80:state==='unknown'?.50:.12),bad=state==='rain'||state==='fog'||state==='snow',overcast=clamp(cover*.55+(bad?.38:state==='cloudy'?.17:0));
 const stars=state==='clear'?(1-light)*(1-cover)*smooth(.50,.96,1-light):0;
 return{daylight:light,twilight,night:1-light,cover,overcast,stars,halo:smooth(.38,.95,1-light),cloudTint:state==='rain'?0x777f8d:state==='fog'?0xa2adb7:state==='snow'?0xc9d2dc:0xf0f0ee};
}
export function lampSources(main=[],local=[]){const result=[],seen=new Set();for(const [list,y,kind] of[[main,4.735,'road'],[local,4.695,'local']])for(const p of list){if(![p.headX,p.headZ].every(Number.isFinite))continue;const key=`${p.headX.toFixed(3)},${p.headZ.toFixed(3)},${y}`;if(seen.has(key))continue;seen.add(key);result.push({x:p.headX,z:p.headZ,y,kind})}return result}
export function closestLampSources(sources,x,z,limit=6,range=52){if(![x,z].every(Number.isFinite)||limit<=0)return[];return sources.map(s=>({s,d2:(s.x-x)**2+(s.z-z)**2})).filter(q=>q.d2<=range*range).sort((a,b)=>a.d2-b.d2||a.s.x-b.s.x||a.s.z-b.s.z).slice(0,limit).map(q=>q.s)}
