// Neutral decorative merchandise on the EXISTING physical display stands. No
// brands, text, service registration or objects outside the glazed niche.
export const DISPLAY_KINDS=['books','textiles','ceramics','boxes','decor'];
const palette=[0x8e584c,0x597971,0xc0ad8e,0x596573,0xd1c9b5,0xa37e59,0x687650,0x9d7064];
export function planDisplayStand({id,home,index,bay,stand,x,span,f}){const type=(index+(bay>0?2:0)+(stand>0?1:0))%5,kind=DISPLAY_KINDS[type],w=span*.90,base=.69,z=f-.33,items=[];const color=(i)=>palette[(i+index+type)%palette.length];
 function box(i,dx,by,width,height,depth,col,finish='matte',oz=0,support='plinth'){items.push({id:id+'-'+i,shape:'box',x:x+dx,y:by+height/2,z:z+oz,w:width,h:height,d:depth,color:col,finish,base:by,top:by+height,support})}
 function cylinder(i,dx,by,r1,r2,height,col,finish='ceramic',oz=0,support='plinth'){items.push({id:id+'-'+i,shape:'cylinder',x:x+dx,y:by+height/2,z:z+oz,w:2*Math.max(r1,r2),h:height,d:2*Math.max(r1,r2),r1,r2,color:col,finish,base:by,top:by+height,support})}
 // The slim backing rests on the real wooden plinth, not against the glazing.
 box('back',0,base-.002,w,.64,.035,0x9b866d,'wood',-.158);
 box('trim',0,base+.638,w,.032,.045,0x695a4c,'wood',-.151,'back');
 box('light',0,base+.607,w*.72,.018,.021,0xffe6c1,'light',-.13,'back');
 if(kind==='books'){
  const n=7,bw=w*.105;for(let i=0;i<n;i++){const dx=(i-3)*w*.121,h=.21+.055*((i+index)%4);box('book'+i,dx,base-.002,bw,h,.145,color(i),'matte',.028);box('band'+i,dx,base+h*.72,bw*.86,.019,.012,0xd9d3b9,'matte',.099,'book'+i)}
 }else if(kind==='textiles'){
  for(const s of[-1,1]){const n=s===-1?3:4;let by=base-.002;for(let k=0;k<n;k++){const ww=w*(.37-k*.018);box('fold'+s+'-'+k,s*w*.22,by,ww,.073,.226,color(k+s+3),'fabric',.018,k===0?'plinth':'fold'+s+'-'+(k-1));by+=.073}}
 }else if(kind==='ceramics'){
  const r=Math.min(w*.108,.095);for(const [i,dx] of[-w*.28,0,w*.28].entries()){const ht=.18+i*.052;cylinder('vase'+i,dx,base-.002,r*.74,r,ht,color(i+2),'ceramic',.015);cylinder('neck'+i,dx,base+ht-.004,r*.46,r*.70,.073,color(i+2),'ceramic',.015,'vase'+i)}
 }else if(kind==='boxes'){
  for(const s of[-1,1]){const bw=w*.38,hh=s<0?.29:.20;box('package'+s,s*w*.23,base-.002,bw,hh,.216,color(s+3),'matte',.02);box('lid'+s,s*w*.23,base+hh-.004,bw+.013,.032,.226,color(s+4),'matte',.02,'package'+s);if(s===1)box('top',s*w*.23,base+hh+.026,bw*.68,.105,.148,color(5),'matte',.015,'lid'+s)}
 }else{
  const r=Math.min(.096,w*.115);for(const [i,dx] of[-w*.23,w*.23].entries()){cylinder('pot'+i,dx,base-.002,r,r*.75,.142,color(i+1),'ceramic',.01);cylinder('soil'+i,dx,base+.136,r*.92,r*.92,.012,0x514532,'matte',.01,'pot'+i);for(let j of[-1,0,1]){const stem=.115+(j===0?.073:0);box('stem'+i+'-'+j,dx+j*.019,base+.146,.014,stem,.014,0x536d40,'matte',.01,'soil'+i);items.push({id:id+'-leaf'+i+'-'+j,shape:'leaf',x:x+dx+j*.035,y:base+.146+stem,z:z+.01+j*.018,w:.075,h:.085,d:.045,color:color(6+j+2),finish:'matte',base:base+.146+stem-.043,top:base+.146+stem+.043,support:'stem'+i+'-'+j,tilt:j*.46})}}
 }
 return{id,home,kind,bay,stand,x,z,span,base,glassZ:f+.016,items};}
export function allDisplayStands(homes=[]){const out=[];for(const [index,h] of homes.entries()){const f=h.d/2,shopW=(h.w-1.86-1.42)/2,span=shopW*.27;for(const bay of[-1,1]){const x=bay*(1.15+shopW/2);for(const stand of[-1,1])out.push(planDisplayStand({id:`${h.id}-display-${bay}-${stand}`,home:h.id,index,bay,stand,x:x+stand*shopW*.24,span,f}))}}return out}
