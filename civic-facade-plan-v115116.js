// Original architectural decoration, attached only to measured existing
// police and hospital building shells. No new doors, services or colliders.
const round=(x)=>Math.round(x*1e6)/1e6;
export function civicFacadePlan116({id,w,l,h}){
 if(!['police','hospital'].includes(id)||![w,l,h].every(Number.isFinite)||w<16||l<14||h<8)return null;
 const hospital=id==='hospital',parts=[],windows=[],roofParts=[];
 const facade=(name,yaw,x,z,span,rows,step)=>({name,yaw,x,z,span,rows,step});
 const floors=hospital?[1.85,4.85,7.85,10.85]:[1.65,4.25,6.75];
 const faces=[facade('east',Math.PI/2,w/2+.012,0,l,floors,3.55),facade('west',-Math.PI/2,-w/2-.012,0,l,floors,3.55),facade('rear',Math.PI,0,-l/2-.012,w,floors,3.55),facade('front',0,0,l/2+.012,w,[hospital?9.12:6.16],3.75)];
 function place(f,u,y,out,sx,sy,sz,material,color=null,key='facade'){
  const c=Math.cos(f.yaw),s=Math.sin(f.yaw),p={x:round(f.x+c*u+s*out),y:round(y),z:round(f.z-s*u+c*out),yaw:f.yaw,sx:round(sx),sy:round(sy),sz:round(sz),material,color,key,face:f.name};parts.push(p);return p;
 }
 let counter=0;
 for(const f of faces){
  const n=Math.max(3,Math.floor((f.span-2.2)/f.step)),pitch=(f.span-2.05)/n,ww=Math.min(2.40,pitch*.68),wh=hospital?1.58:1.28;
  // Actual facade axes; the front receives only a high window band so the
  // existing garage, canopy, signage and functional entrance stay visible.
  for(let row=0;row<f.rows.length;row++)for(let col=0;col<n;col++){
   const x=(col-(n-1)/2)*pitch,y=f.rows[row],hash=(row*31+col*17+counter*7+id.length*11)%23,lit=(hash%7===0||hash%11===0);
   const frame=place(f,x,y,.031,ww+.11,wh+.12,.060,'frame',null,'window-frame');
   const pane=place(f,x,y,.070,ww-.12,wh-.10,.020,lit?'windowWarm':'windowCold',lit?[0xd4d8c7,0xc0cbbb,0xe2d6c1][hash%3]:[0xa6c6d9,0x88afc6,0xb7d2df,0x789daf,0x98b9c9][hash%5],'window-pane');
   // Thin visible central division, plus attached precast sill.
   place(f,x,y,.084,.045,wh-.08,.018,'frame',null,'window-mullion');
   place(f,x,y-wh/2-.06,.063,ww+.17,.075,.070,'trim',null,'window-sill');
   windows.push({face:f.name,row,col,u:x,y,width:ww,height:wh,pane,frame,lit});counter++;
  }
  if(f.name!=='front'){
   place(f,0,.68,.032,f.span-.16,.44,.052,'trim',null,'plinth');
   // Slim horizontal stone/aluminium spandrels between actual window floors.
   for(let i=1;i<f.rows.length;i++){const y=(f.rows[i]+f.rows[i-1])/2;place(f,0,y,.024,f.span-.24,.13,.048,'trim',null,'floor-band')}
   place(f,0,h-.34,.024,f.span-.18,.21,.046,'accent',null,'roof-band');
   // Vertical corner pilasters and alternate bay joints on the existing wall.
   for(const u of[-f.span/2+.36,f.span/2-.36])place(f,u,h/2,.025,.40,h-1.05,.048,'accent',null,'corner-pier');
   if(hospital)for(let k=2;k<n-1;k+=3){const u=(k-n/2)*pitch;place(f,u,h/2,.020,.11,h-1.35,.040,'trim',null,'cladding-joint')}
  }else place(f,0,f.rows[0]-wh/2-.24,.025,f.span-1.0,.13,.050,'trim',null,'front-spandrel');
 }
 function roof(x,y,z,sx,sy,sz,material,color=null,key='roof'){const p={x,y,z,sx,sy,sz,yaw:0,material,color,key,face:'roof'};parts.push(p);roofParts.push(p)}
 const top=h+.48; // exact top of the original .48m roof box
 // Modest parapet walls, sitting on that existing roof (not sky-floating),
 // and contrasting metal caps. No additional luminous scene lights.
 for(const x of[-w/2+.17,w/2-.17]){roof(x,top+.17,0,.19,.34,l-.24,'trim',null,'parapet');roof(x,top+.355,0,.25,.045,l-.22,'frame',null,'parapet-cap')}
 for(const z of[-l/2+.17,l/2-.17]){roof(0,top+.17,z,w-.46,.34,.19,'trim',null,'parapet');roof(0,top+.355,z,w-.45,.045,.25,'frame',null,'parapet-cap')}
 // Add small original mechanical units on the free front half of roof.
 // Existing two factory units and hospital cross occupy the opposite/center:
 // no replacement or collision/roof access claim.
 for(const x of[-w*.28,w*.28]){
  const z=l*.22,uw=hospital?2.45:1.68,ud=hospital?1.75:1.30,uh=hospital?.72:.51;
  roof(x,top+.035,z,uw+.28,.07,ud+.28,'frame',null,'unit-foot');
  roof(x,top+.07+uh/2,z,uw,uh,ud,'roofMetal',null,'mechanical-unit');
  roof(x,top+.08+uh,z,uw+.08,.06,ud+.08,'trim',null,'unit-cap');
  for(let i=0;i<5;i++){const yy=top+.14+i*(uh-.14)/4;roof(x,yy,z+ud/2+.014,uw*.78,.035,.030,'frame',null,'unit-louvre')}
 }
 return{id,w,l,h,faces,windows,parts,roofParts,top,originalSideWindows:10,originalFrontWindows:2,originalDuplicateSigns:1};
}
