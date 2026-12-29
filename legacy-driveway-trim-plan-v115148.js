// Clip a legacy rectangular slab at the first contact with actual road asphalt.
// Local z starts at the house; retain the continuous non-road part only.
export function* trimRows148(width,length,onRoad){
 const count=Math.ceil(width/.20),samples=Math.ceil(length/.30),half=length/2,rows=[];let changed=false;
 for(let i=0;i<=count;i++){
  const x=-width/2+i*width/count;let stop=half;
  for(let j=0;j<=samples;j++){
   const z=-half+j*length/samples;const hit=onRoad(x,z);yield;
   if(!hit)continue;
   let lo=-half+Math.max(0,j-1)*length/samples,hi=z;
   for(let q=0;q<10;q++){const mid=(lo+hi)/2;if(onRoad(x,mid))hi=mid;else lo=mid;yield;}
   stop=Math.max(-half,lo-.08);changed=true;break;
  }
  rows.push({x,z:stop});
 }
 // Conservatively account for curvature between the lateral samples, using
 // direct midpoint probes in addition to the adjacent endpoints.
 for(let i=0;i<count;i++){
  const a=rows[i],b=rows[i+1],x=(a.x+b.x)/2;let z=Math.min(a.z,b.z);
  while(z>-half&&onRoad(x,z)){z=Math.max(-half,z-.12);yield;}
  if(z+1e-8<Math.min(a.z,b.z)){a.z=Math.min(a.z,z);b.z=Math.min(b.z,z);changed=true;}
 }
 return changed?rows:null;
}
export function slabGeometry148(rows,length,height){
 const v=[],ix=[],start=-length/2;
 const quad=(a,b,c,d)=>{const i=v.length/3;v.push(...a,...b,...c,...d);ix.push(i,i+1,i+2,i,i+2,i+3)};
 const hi=height/2,lo=-hi;
 for(let i=1;i<rows.length;i++){let a=rows[i-1],b=rows[i];if(Math.max(a.z,b.z)<=start+1e-7)continue;quad([a.x,hi,start],[a.x,hi,a.z],[b.x,hi,b.z],[b.x,hi,start]);quad([a.x,hi,a.z],[a.x,lo,a.z],[b.x,lo,b.z],[b.x,hi,b.z]);quad([a.x,lo,start],[a.x,hi,start],[b.x,hi,start],[b.x,lo,start]);}
 const a=rows[0],b=rows.at(-1);quad([a.x,lo,start],[a.x,lo,a.z],[a.x,hi,a.z],[a.x,hi,start]);quad([b.x,lo,b.z],[b.x,lo,start],[b.x,hi,start],[b.x,hi,b.z]);return {v,ix};
}
