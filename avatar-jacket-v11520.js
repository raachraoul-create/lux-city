// Fabric garment mesh by elliptical cross-section. No changes to avatar rig dimensions.
export function jacketGeometry(T,female,sides=20){
 const profile=[[.985,.160,.118,.001],[1.035,.166,.134,.003],[1.115,.176,.141,.003],
  [1.235,.198,.148,.004],[1.372,.222,.145,.000],[1.492,.239,.132,-.003],
  [1.551,.210,.110,-.005],[1.595,.130,.088,-.005],[1.615,.065,.060,-.002]];
 const positions=[],uv=[],indices=[],n=sides+1,pivot=1.28;
 for(let r=0;r<profile.length;r++){
  const [y,xr,zr,offset]=profile[r];
  for(let k=0;k<=sides;k++){
   const a=(k%sides)/sides*2*Math.PI,c=Math.cos(a),s=Math.sin(a);
   const fabric=1+.016*Math.sin(a*5+r*.93)+.011*Math.cos(a*3-r*1.52);
   positions.push(c*xr*fabric*(female?.91:1),y-pivot,s*zr*fabric+offset);
   uv.push(k/sides,(y-profile[0][0])/(profile.at(-1)[0]-profile[0][0]));
  }
 }
 for(let r=0;r<profile.length-1;r++)for(let k=0;k<sides;k++){
  const a=r*n+k,b=a+1,c=a+n,d=c+1;
  indices.push(a,c,b,b,c,d);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(indices);g.computeVertexNormals();
 const normal=g.attributes.normal,a=new T.Vector3(),b=new T.Vector3();
 for(let r=0;r<profile.length;r++){
  const x=r*n,y=x+sides;
  a.fromBufferAttribute(normal,x).add(b.fromBufferAttribute(normal,y)).normalize();
  normal.setXYZ(x,a.x,a.y,a.z);normal.setXYZ(y,a.x,a.y,a.z);
 }
 return g;
}

// Rounded shoe silhouette at the original ground/contact coordinates.
export function shoeGeometry(T,sole=false){
 const footprint=[[-.056,-.130],[-.068,-.111],[-.070,-.066],[-.077,.026],[-.079,.091],[-.074,.136],[-.060,.164],[-.036,.180],[0,.186],[.036,.180],[.060,.164],[.074,.136],[.079,.091],[.077,.026],[.070,-.066],[.068,-.111],[.056,-.130],[0,-.139]];
 const positions=[],indices=[],n=footprint.length;
 for(let layer=0;layer<2;layer++)for(const [x,z] of footprint){
  const upper=sole?-.034:.052-Math.max(0,z-.045)*.22-Math.max(0,-z-.06)*.06;
  const scale=sole?1.02:layer?.92:1;
  positions.push(x*scale,layer?upper:sole?-.061:-.040,z*scale);
 }
 for(let i=0;i<n;i++){
  const j=(i+1)%n;indices.push(i,j,i+n,j,j+n,i+n);
 }
 for(let i=1;i<n-1;i++){indices.push(n,n+i,n+i+1,0,i+1,i)}
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setIndex(indices);g.computeVertexNormals();return g;
}
