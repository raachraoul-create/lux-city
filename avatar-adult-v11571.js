// Original low-poly adult male head with integrated jaw, nose and brow.
// Dimensions in metres, intended for the existing avatar pivots and controls.
// No photo, branded or licensed likeness; character creator colors still apply.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const gauss=(x,s)=>Math.exp(-(x*x)/(s*s));
export function adultHeadGeometry(T,sides=36){
 const profile=[
  [-.116,.038,.045,.009],[-.109,.054,.062,.010],[-.091,.077,.075,.009],
  [-.070,.085,.081,.005],[-.048,.088,.083,.001],[-.026,.091,.087,-.002],
  [-.010,.094,.089,-.005],[.009,.095,.089,-.008],[.028,.093,.092,-.008],
  [.047,.091,.091,-.010],[.069,.083,.087,-.012],[.092,.069,.074,-.013],
  [.115,.040,.044,-.012],[.126,.006,.008,-.011]
 ];
 const xyz=[],colors=[],uv=[],indices=[],n=sides+1;
 for(let r=0;r<profile.length;r++){
  const [y,rx,rz,offset]=profile[r];
  for(let k=0;k<=sides;k++){
   const a=(k%sides)/sides*2*Math.PI,x=Math.cos(a)*rx,front=Math.max(0,Math.sin(a));
   // Continuous modelling: cheek planes, recessed sockets, brow crest, nose
   // bridge and tip, lower facial volume. Nose is part of the same head mesh.
   let z=Math.sin(a)*rz+offset;
   if(front>0){
    const mask=front**5,ax=Math.abs(x);
    const socket=-.007*gauss(ax-.035,.018)*gauss(y-.025,.017);
    const brow=.0075*gauss(ax-.035,.031)*gauss(y-.052,.014);
    const cheeks=.006*gauss(ax-.056,.025)*gauss(y+.020,.025);
    const bridge=.020*gauss(x,.0135)*gauss(y-.009,.048);
    const tip=.024*gauss(x,.016)*gauss(y+.026,.019);
    const muzzle=.005*gauss(x,.037)*gauss(y+.069,.019);
    z+=mask*(socket+brow+cheeks+bridge+tip+muzzle)
   }
   xyz.push(x,y,z);uv.push(k/sides,r/(profile.length-1));
   const beard=front**2*clamp((-y-.047)/.057,0,1)*(.50+.50*gauss(Math.abs(x)-.049,.030));
   const warmth=front*gauss(Math.abs(x)-.054,.031)*gauss(y+.016,.024)*.034;
   const shade=1-.12*beard;colors.push(clamp(shade+warmth,0,1),shade*(1-warmth*.35),shade*(1-warmth*.55))
  }
 }
 for(let r=0;r<profile.length-1;r++)for(let k=0;k<sides;k++){const a=r*n+k,b=a+1,c=a+n,d=c+1;indices.push(a,c,b,b,c,d)}
 // Cap both poles to avoid pinholes. The neck covers the lower cap.
 for(let k=1;k<sides-1;k++){indices.push(0,k+1,k);const a=(profile.length-1)*n;indices.push(a,a+k,a+k+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();
 const v=new T.Vector3(),w=new T.Vector3(),normal=g.attributes.normal;
 for(let r=0;r<profile.length;r++){let a=r*n,b=a+sides;v.fromBufferAttribute(normal,a).add(w.fromBufferAttribute(normal,b)).normalize();normal.setXYZ(a,v.x,v.y,v.z);normal.setXYZ(b,v.x,v.y,v.z)}
 g.computeBoundingSphere();return g;
}
export function adultHairGeometry(T,style='Kurz',sides=32){
 const p=[],col=[],indices=[],uv=[],rows=8,n=sides+1;
 for(let r=0;r<=rows;r++){
  const t=r/rows;
  for(let k=0;k<=sides;k++){
   const a=(k%sides)/sides*Math.PI*2,front=Math.sin(a),lower=front>.15?.063+.010*Math.cos(a*2):.026+.014*front;
   const line=style==='Undercut'?lower+.022:lower;
   const y=line+(.145-line)*Math.cos(t*Math.PI/2);
   const radial=Math.max(.018,Math.sin(t*Math.PI*.53)),swell=(1+.024*Math.cos(a*7+t*5)+.013*Math.sin(a*12-t*8));
   p.push(Math.cos(a)*.105*radial*swell,y,Math.sin(a)*.109*radial*swell-.013);
   uv.push(k/sides,t);const shade=.87+.13*(.5+.5*Math.sin(a*18+t*14));col.push(shade,shade,shade)
  }
 }
 for(let r=0;r<rows;r++)for(let k=0;k<sides;k++){const a=r*n+k,b=a+1,c=a+n,d=c+1;indices.push(a,b,c,b,d,c)}
 for(let k=1;k<sides-1;k++)indices.push(0,k+1,k);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g
}
// Walk/run pose from travelled distance/speed, independent of frame time and
// old NPC animation. Values are applied to existing pivots; no collision change.
export function adultGait(phase,speed){
 const run=clamp((speed-1.8)/3.4,0,1),step=clamp(speed/.8,0,1),s=Math.sin(phase),c=Math.cos(phase);
 const leg=(.43+.25*run)*s*step,arm=(.25+.28*run)*s*step;
 return {leg,arm,knees:[Math.max(0,leg)*(.58+.23*run),Math.max(0,-leg)*(.58+.23*run)],elbows:[.055+Math.max(0,-arm)*.56,.055+Math.max(0,arm)*.56],lean:.025+.055*run,bob:Math.abs(c)*(.007+.009*run)*step}
}
