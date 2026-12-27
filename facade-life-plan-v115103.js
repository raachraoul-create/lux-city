// Decorative additions to known existing .97 structures only. All coordinates
// are exact local building coordinates; no new lots, doors, or colliders.
export function planFacadeLife(homes=[]){const canopies=[],planters=[];
 for(const [index,h] of homes.entries()){
  const f=h.d/2,gf=3.45,entryW=1.86,shopW=(h.w-entryW-1.42)/2,modern=[2,5].includes(h.styleIndex);
  if(shopW>=2.1){const sides=index%3===0?[-1,1]:[index%2?-1:1];for(const side of sides){const x=side*(entryW/2+.22+shopW/2),width=shopW-.20,backZ=f-.018,frontZ=f+.66,backY=3.255,frontY=2.965,kind=modern?'glass':index%3===0?'striped':'canvas';canopies.push({id:`${h.id}-canopy-${side}`,home:h.id,x,side,width,backZ,frontZ,backY,frontY,clearance:frontY-(kind==='glass'?.045:.15),kind,color:index%4,supportY:3.26});}}
  const step=(h.h-gf)/(h.floors-1),cols=h.w>12?4:3,y=gf+step*.51,b=modern?1.86:1.28,hh=Math.min(step-.56,modern?2.12:1.61),baseY=y-hh/2-.16+.08,w=b+.52;
  for(let j=0;j<cols;j++){if(!(j===(h.w>12?1:index%3===0?0:1)||h.w>12&&j===cols-2))continue;const x=(j-(cols-1)/2)*(h.w/(cols+.25)),potW=Math.min(.76,w*.42),potD=.27,cx=x+(index%2?1:-1)*w*.19,cz=f+.52;
   if(index%5!==3)planters.push({id:`${h.id}-planter-${j}`,home:h.id,x:cx,z:cz,baseY,balconyX:x,balconyWidth:w,balconyZ:f+.39,width:potW,depth:potD,height:.22,style:index%3});
  }
 }
 return{canopies,planters};
}
