// Original low-poly, rounded traffic-light shell: static geometry only.
export const SIGNAL_DIMENSIONS122={ground:.105,scale:1.16,lampY:[2.98,2.72,2.46],lensRadius:.067,lensZ:.408,lensDepth:.40,caseZ:.195,caseThickness:.17,visorZ:.438,visorDepth:.095};
export function roundedRect(T,w,h,r){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;}
export function lensGeometry122(T){const d=SIGNAL_DIMENSIONS122,g=new T.SphereGeometry(d.lensRadius,24,10,0,Math.PI*2,0,Math.PI/2);g.rotateX(Math.PI/2);g.scale(1,1,d.lensDepth);return g;}
export function signalShellParts122(T){const d=SIGNAL_DIMENSIONS122,metal=[],shell=[];function add(list,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);list.push(g);}
 const ground=d.ground/d.scale;
 add(metal,new T.CylinderGeometry(.036,.054,3.05-ground,12),0,(3.05+ground)/2);
 add(metal,new T.CylinderGeometry(.091,.091,.045,12),0,ground+.0225);
 add(metal,new T.CylinderGeometry(.057,.072,.16,12),0,ground+.08);
 add(metal,new T.BoxGeometry(.061,.060,.30),0,2.72,.12);
 add(metal,new T.BoxGeometry(.10,.105,.068),0,2.72,.17);
 // Formed case with radiused edges and a genuine recessed face, not three discs
 // attached to a box. No additional light source or physical obstacle.
 const c=new T.ExtrudeGeometry(roundedRect(T,.29,.92,.035),{depth:d.caseThickness,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.012,bevelThickness:.012,curveSegments:5});c.translate(0,2.72,d.caseZ);shell.push(c);
 for(const y of d.lampY){
  add(shell,new T.RingGeometry(.066,.095,24),0,y,.392);
  // Upper half-arc visor open at both sides; a deep but safe hood instead
  // of a solid cylinder intersecting the actual colored lens.
  add(shell,new T.CylinderGeometry(.102,.102,d.visorDepth,18,1,true,Math.PI/2,Math.PI),0,y,d.visorZ,Math.PI/2);
  add(shell,new T.RingGeometry(.093,.102,18,1,0,Math.PI),0,y,d.visorZ+d.visorDepth/2);
 }
 add(shell,new T.BoxGeometry(.19,.035,.025),0,2.263,.29);
 return{metal,shell,ground};
}
