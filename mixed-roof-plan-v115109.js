// Original roof dressings. All roof coordinates use the actual .97 shell's
// exact roof top (.19 above building height) and old parapet/service enclosure.
export function roofPlan(h,index){const f=h.d/2,w=h.w/2,y=h.h+.19,parapet=h.h+.51,serviceX=h.w*(index%2?.24:-.24),serviceZ=-h.d*.18,serviceW=index%3===0?2.45:2.1,items=[];const cap=h.styleIndex===2||h.styleIndex===5?0x81949a:0xbdb6a6,steel=0x46525a,clad=0x929d9e,dark=0x323d42,base=0xa9a397;
 function box(id,x,z,by,W,H,D,col,finish='matte',support='roof',rx=0){items.push({id,shape:'box',x,y:by+H/2,z,w:W,h:H,d:D,color:col,finish,base:by,top:by+H,support,rx})}
 function cyl(id,x,z,by,r1,r2,H,col,finish='metal',support='roof'){items.push({id,shape:'cylinder',x,y:by+H/2,z,w:2*Math.max(r1,r2),h:H,d:2*Math.max(r1,r2),r1,r2,color:col,finish,base:by,top:by+H,support,rx:0})}
 // Continuous coping caps overlap actual parapet by 4mm, with a tiny real drip edge.
 for(const s of [-1,1]){box('coping-z'+s,0,s*(f-.02),parapet-.004,h.w+.19,.065,.235,cap,'matte','parapet');box('coping-x'+s,s*(w-.02),0,parapet-.004,.235,.065,h.d-.23,cap,'matte','parapet')}
 // The old closed masonry enclosure gets a mounted external louvre and two
 // roof ducts on the existing cap. No playable interior or service is implied.
 const louvZ=serviceZ+.725+.015;box('louvre-frame',serviceX,louvZ,h.h+.43,serviceW*.65,.39,.066,dark,'metal','service-wall');for(let i=0;i<5;i++)box('louvre-'+i,serviceX,louvZ+.040,h.h+.465+i*.065,serviceW*.57,.034,.025,clad,'metal','louvre-frame');
 const ventBase=h.h+1.18;for(const [i,x] of[-.30,.30].entries()){cyl('flue-base'+i,serviceX+x,serviceZ-.16,ventBase-.003,.13,.13,.055,steel,'metal','service-roof');cyl('flue'+i,serviceX+x,serviceZ-.16,ventBase+.048,.080,.080,.235,clad,'metal','flue-base'+i);cyl('flue-cap'+i,serviceX+x,serviceZ-.16,ventBase+.279,.115,.115,.042,dark,'metal','flue'+i)}
 // One compact ventilation cabinet on the opposite side of the roof, with two
 // feet and no exposed moving parts. All feet are grounded on the old roof.
 const vx=-serviceX,vz=serviceZ+.12;for(const s of[-1,1])box('vent-foot'+s,vx+s*.37,vz,y-.003,.17,.10,.65,base,'matte','roof');box('vent-body',vx,vz,y+.094,1.08,.54,.67,clad,'metal','vent-feet');box('vent-cap',vx,vz,y+.626,1.16,.045,.73,steel,'metal','vent-body');for(let i=0;i<5;i++)box('vent-slat'+i,vx,vz+.347,y+.17+i*.081,.87,.039,.025,dark,'metal','vent-body');
 // Variation: modest tilted solar pairs or planted terrace edging. These
 // are decorative and fully contained within the real roof, not a new game system.
 const solar=index%2===0||h.styleIndex===2||h.styleIndex===5;
 if(solar){const rx=.19,c=Math.cos(rx),s=Math.sin(rx),cz=h.d*.22,cy=y+.32;for(const [j,cx] of[-.69,.69].entries()){for(const sx of[-1,1])for(const sz of[-1,1]){const xx=cx+sx*.43,zz=cz+sz*.57,top=cy-Math.tan(rx)*(zz-cz)-.024/c;box('solar-foot-'+j+sx+sz,xx,zz,y-.003,.17,.038,.18,steel,'metal','roof');box('solar-leg-'+j+sx+sz,xx,zz,y+.030,.060,top-y-.026,.065,steel,'metal','solar-foot-'+j+sx+sz)}
   function pane(id,dx,dz,bw,bd,bh,col,finish,offset=.032){const yy=cy+c*offset-s*dz,zz=cz+s*offset+c*dz;items.push({id:'solar-'+j+'-'+id,shape:'box',x:cx+dx,y:yy,z:zz,w:bw,h:bh,d:bd,color:col,finish,base:yy-bh/2,top:yy+bh/2,support:'solar-frame-'+j,rx})}
   pane('frame',0,0,1.24,1.51,.060,steel,'metal',0);pane('cell',0,0,1.18,1.45,.026,0x263e57,'solar',.035);for(const tx of[-.39,0,.39])pane('grid-u'+tx,tx,0,.012,1.43,.009,0x82919b,'metal',.050);for(const tz of[-.49,-.245,0,.245,.49])pane('grid-v'+tz,0,tz,1.17,.012,.009,0x8496a1,'metal',.050);
  }}else{for(const [j,x]of[-1.28,1.28].entries()){const z=h.d*.23;box('terrace-pot'+j,x,z,y-.003,1.03,.31,.50,index%3===0?0x9a6f52:0x9d9790,'matte','roof');box('terrace-soil'+j,x,z,y+.28,.97,.035,.43,0x554d3b,'matte','terrace-pot'+j);for(let i=-1;i<=1;i++){const by=y+.30,hh=.25+(i===0?.12:0);items.push({id:'terrace-shrub'+j+'-'+i,shape:'leaf',x:x+i*.28,y:by+hh/2,z,w:.33,h:hh,d:.33,color:[0x537448,0x607d49,0x46673f][i+1],finish:'leaf',base:by,top:by+hh,support:'terrace-soil'+j,rx:0})}}}
 return{id:h.id,index,solar,roofY:y,parapetY:parapet,serviceX,serviceZ,serviceW,items};}
export function allRoofPlans(homes=[]){return homes.map(roofPlan)}
