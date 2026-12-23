// Original procedural architecture, no external visual assets. Architectural trim
// fits the existing 8 cm static collision margin; the lot itself is unchanged.
export function facadeBox(alongX,side,x,z,depth,offset,y,width,height,near,thickness,color,finish=0){
 const face=side*(depth/2+near);
 return alongX?[x+offset,y,z+face,width,height,thickness,color,finish]:[x+face,y,z+offset,thickness,height,width,color,finish];
}
export function architectureTrim({alongX,side,x,z,width,depth,baseY,wallHeight,floors,style,trim,stone,variant}){
 const boxes=[],floor=wallHeight/floors,add=(offset,y,w,h,near=.038,d=.064,color=stone)=>boxes.push(facadeBox(alongX,side,x,z,depth,offset,y,w,h,near,d,color));
 // The masonry floor courses and corner reveals tie the entire façade together.
 add(0,baseY+.08,width-.02,.16,.040,.072,stone);
 add(0,baseY+wallHeight-.16,width-.01,.25,.042,.070,stone);
 for(const sign of [-1,1]){
  add(sign*(width/2-.16),baseY+wallHeight*.5,.28,wallHeight-.35,.037,.066,stone);
  if(style==='tower')add(sign*width*.247,baseY+wallHeight*.5,.13,wallHeight-.35,.033,.055,trim);
 }
 return boxes;
}
export function windowReveal({alongX,side,x,z,depth,delta,y,width,height,stone,variant}){
 const out=[],add=(offset,yy,w,h,near,d,color)=>out.push(facadeBox(alongX,side,x,z,depth,offset,yy,w,h,near,d,color));
 const w=.12; // Raised surrounds leave the original wall and pane inside the reveal.
 add(delta,y+height/2+.065,width+.25,.13,.039,.069,stone);
 for(const s of [-1,1])add(delta+s*(width/2+w/2),y,w,height,.035,.060,stone);
 add(delta,y-height/2-.049,width+.31,.10,.043,.068,stone);
 if(variant%3===0)add(delta,y+height/2+.142,width+.12,.035,.041,.067,stone);
 return out;
}
export function hipRoofGeometry(T){
 const p=[[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5],[-.22,1,0],[.22,1,0]], faces=[[0,4,5],[0,5,1],[1,5,2],[2,5,4],[2,4,3],[3,4,0]];
 const positions=[],uv=[];
 for(const face of faces)for(const i of face){const v=p[i];positions.push(...v);uv.push((v[0]+.5)*5,(v[2]+.5)*4+v[1]*.8);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
export function slatePixels(size=64){
 const result=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const row=y>>3,xx=(x+(row%2)*8)%16,yy=y%8,n=((Math.imul(x+19,2531011)^Math.imul(y+27,668265263))>>>11)%13;
  const v=yy===0||xx===0?94+n:yy===1?177+n:160+n+((row*7+(x>>4)*11)%23);
  const i=(y*size+x)*4;result.set([v,v,v,255],i);
 }return result;
}
