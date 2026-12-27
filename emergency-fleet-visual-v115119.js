import {mergeGeometries} from './trial-assets/trial-three/utils/BufferGeometryUtils.js';
import {profileAt,archFloor,loft,bodySections,surface} from './emergency-body-v115119.js';
// Static procedural surfaces, no vendor marks, no extra runtime lights.
export function buildFleetBody(T,kind,mat,labelTexture){
 const g=new T.Group(),parts=new Map(),lenses=[],rescue=kind==='rescue';
 function add(geo,m,matrix){if(matrix)geo.applyMatrix4(matrix);if(geo.index)geo=geo.toNonIndexed();if(!geo.attributes.uv)geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(geo.attributes.position.count*2),2));if(!parts.has(m))parts.set(m,[]);parts.get(m).push(geo);}
 function obj(x,y,z,rx=0,ry=0,rz=0){const o=new T.Object3D();o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.updateMatrix();return o.matrix;}
 const box=(m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>add(new T.BoxGeometry(w,h,d),m,obj(x,y,z,rx,ry,rz));
 const quad=(m,p,n)=>add(surface(T,p,n),m);
 const cyl=(m,x,y,z,r,depth,segments=16,rotation=Math.PI/2)=>add(new T.CylinderGeometry(r,r,depth,segments),m,obj(x,y,z,0,0,rotation));
 const body=rescue?mat.white:mat.navy,accent=rescue?mat.red:mat.silver;
 add(loft(T,bodySections(kind)),body);
 // Four actual exposed curved tyre wells; wheels do not pierce a box body.
 const wheels=rescue?[-1.60,1.60]:[-1.45,1.45],r=rescue?.39:.35,wx=rescue?1.045:.91;
 for(const sx of [-1,1])for(const z of wheels){
  cyl(mat.rubber,sx*wx,.40,z,r,.23,24);cyl(mat.gunmetal,sx*(wx+.10),.40,z,r*.72,.045,20);cyl(mat.metal,sx*(wx+.124),.40,z,r*.58,.017,20);cyl(mat.navyBlack,sx*(wx+.136),.40,z,r*.24,.025,12);
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5,yy=.40+Math.cos(a)*r*.35,zz=z+Math.sin(a)*r*.35;box(mat.silver,sx*(wx+.136),yy,zz,.022,r*.44,.027,a,0,0);}
  // thin wheel-arch trim follows the genuine cutout over each tyre.
  const rr=rescue?.467:.425;for(let i=0;i<18;i++){const a=i*Math.PI/18,b=(i+1)*Math.PI/18,za=z-rr*Math.cos(a),zb=z-rr*Math.cos(b),ya=.40+rr*Math.sin(a),yb=.40+rr*Math.sin(b),wa=profileAt(kind,za).w*.925,wb=profileAt(kind,zb).w*.925;quad(mat.navyBlack,[[sx*wa,ya,za],[sx*wb,yb,zb],[sx*(wb+.018),yb+.034,zb],[sx*(wa+.018),ya+.034,za]],[sx,0,0]);}
 }
 // Integrate glazing into slanted roof and structural pillars.
 if(!rescue){
  const cabin=[[-1.30,.81,.94],[-.66,.72,1.54],[.58,.72,1.54],[1.44,.83,.94]];
  const [a,b,c,d]=cabin;
  const row=(q,s)=>[s*q[1],q[2],q[0]];
  quad(body,[row(b,-1),row(b,1),row(c,1),row(c,-1)],[0,1,0]);
  // Roof rails and realistic glass taper toward top rather than a vertical box.
  quad(mat.glass,[row(a,-1),row(a,1),row(b,1),row(b,-1)],[0,.65,-1]);
  quad(mat.glass,[row(c,-1),row(c,1),row(d,1),row(d,-1)],[0,.65,1]);
  for(const s of [-1,1]){
   quad(mat.glass,[[s*.81,.95,-1.30],[s*.72,1.54,-.66],[s*.72,1.54,.58],[s*.83,.95,1.44]],[s,0,0]);
   for(const z of [-.45,.24,.68])box(mat.navyBlack,s*.775,1.24,z,.038,.54,.065,0,0,s*.14);
   // sill and rail sit within original car silhouette.
   box(mat.navyBlack,s*.845,.94,.06,.045,.055,2.65);
   box(body,s*.72,1.537,-.035,.068,.07,1.24);
   box(mat.navyBlack,s*.88,1.13,-1.02,.16,.09,.10);
   box(body,s*1.04,1.14,-1.02,.20,.15,.28,0,.12*s);
   box(mat.metal,s*1.105,1.145,-.935,.075,.09,.035);
  }
  box(mat.navyBlack,0,1.61,-.06,1.29,.135,.21);
 }else{
  // Distinct sloping van cab and tall, rounded patient compartment.
  const cab=[[-2.40,.99,1.08],[-1.64,1.03,1.94],[-.72,1.05,1.94],[-.56,1.10,1.20]];
  const row=(q,s)=>[s*q[1],q[2],q[0]], [a,b,c,d]=cab;
  quad(mat.glass,[row(a,-1),row(a,1),row(b,1),row(b,-1)],[0,.68,-1]);quad(body,[row(b,-1),row(b,1),row(c,1),row(c,-1)],[0,1,0]);
  for(const s of[-1,1]){
   quad(mat.glass,[[s*.99,1.09,-2.39],[s*1.03,1.94,-1.64],[s*1.05,1.94,-.77],[s*1.10,1.18,-.60]],[s,0,0]);
   box(mat.navyBlack,s*1.055,1.53,-1.44,.07,.63,.075);box(mat.navyBlack,s*1.07,1.19,-1.45,.045,.059,1.55);
   box(body,s*1.15,1.38,-1.96,.21,.18,.29,0,.13*s);box(mat.metal,s*1.24,1.39,-1.86,.045,.10,.045);
  }
  const module=[[-.70,1.08],[-.52,1.16],[2.52,1.17],[2.70,1.10],[2.79,1.02]];
  const sections=module.map(([z,w])=>({z,ring:[[0,1.13],[-w*.92,1.13],[-w,1.24],[-w,2.01],[-w*.92,2.19],[-w*.72,2.24],[0,2.25],[w*.72,2.24],[w*.92,2.19],[w,2.01],[w,1.24],[w*.92,1.13]]}));add(loft(T,sections),body);
  for(const s of[-1,1]){quad(mat.glass,[[s*1.179,1.56,1.38],[s*1.179,1.56,2.18],[s*1.179,1.95,2.18],[s*1.179,1.95,1.38]],[s,0,0]);box(mat.navyBlack,s*1.179,1.38,1.16,.024,.035,.23);box(mat.navyBlack,s*1.176,1.63,.02,.025,.02,.77);}
  for(const x of[-.51,.51])quad(mat.glass,[[x-.37,1.56,2.805],[x+.37,1.56,2.805],[x+.37,2.02,2.805],[x-.37,2.02,2.805]],[0,0,1]);
  box(mat.navyBlack,0,1.63,2.81,.028,1.05,.025);box(mat.navyBlack,-.13,1.19,2.816,.10,.16,.035);box(mat.metal,0,2.17,.71,.92,.065,.63);
  for(let i=0;i<5;i++)box(mat.navyBlack,0,2.207,.55+i*.08,.68,.018,.02);
  box(body,0,2.045,-1.37,1.58,.22,.85);box(mat.navyBlack,0,2.185,-1.42,1.46,.09,.28);
 }
 // Discrete neutral livery fitted to body contour; no fake brand badge.
 for(const sx of[-1,1]){
  const begin=rescue?-1.08:-.80,end=rescue?1.12:1.10;
  for(let i=0;i<8;i++){const a=begin+(end-begin)*i/8,b=begin+(end-begin)*(i+1)/8,pa=profileAt(kind,a),pb=profileAt(kind,b),wa=pa.w*.99+.008,wb=pb.w*.99+.008,y=rescue?1.00:.80,h=rescue?.15:.12;quad(accent,[[sx*wa,y-h/2,a],[sx*wb,y-h/2,b],[sx*wb,y+h/2,b],[sx*wa,y+h/2,a]],[sx,0,0]);}
  // Recessed lower sill and real door separation (keeps original footprint).
  box(mat.navyBlack,sx*(rescue?1.13:.98),.355,0,.04,.055,rescue?2.45:1.90);
  for(const z of (rescue?[-.71,.97]:[-.47,.56])){const q=profileAt(kind,z);box(mat.navyBlack,sx*(q.w*.985),rescue?.96:.74,z,.022,rescue?.52:.32,.018);box(mat.metal,sx*(q.w*.985+.008),rescue?1.145:.87,z+.13,.018,.042,.19);}
 }
 // Faceted light lenses, integrated bumpers, radiator grille and smaller air intakes.
 const zf=rescue?-2.64:-2.30,zr=rescue?2.85:2.29,hf=rescue?.82:.74,hr=rescue?.85:.70;
 for(const sx of[-1,1]){
  // Fitted light assemblies sit entirely in front of the cap surface
  // (not clipped into the curved body), within the original bumper limits.
  const edge=rescue?.83:.68;
  quad(mat.navyBlack,[[sx*.34,hf-.07,zf-.034],[sx*edge,hf-.02,zf-.034],[sx*edge,hf+.12,zf-.034],[sx*.34,hf+.115,zf-.034]],[0,0,-1]);
  quad(mat.head,[[sx*.38,hf-.025,zf-.046],[sx*(edge-.025),hf+.008,zf-.046],[sx*(edge-.025),hf+.095,zf-.046],[sx*.38,hf+.086,zf-.046]],[0,0,-1]);
  if(rescue){box(mat.navyBlack,sx*.78,1.02,zr+.018,.17,.48,.034);box(mat.tail,sx*.78,1.08,zr+.04,.115,.25,.017);box(mat.amber,sx*.78,.89,zr+.04,.115,.08,.017);box(mat.head,sx*.78,.775,zr+.04,.115,.075,.017);}
  else{quad(mat.navyBlack,[[sx*.32,hr-.07,zr+.024],[sx*.69,hr-.04,zr+.024],[sx*.69,hr+.105,zr+.024],[sx*.32,hr+.11,zr+.024]],[0,0,1]);quad(mat.tail,[[sx*.36,hr-.035,zr+.039],[sx*.665,hr-.01,zr+.039],[sx*.665,hr+.07,zr+.039],[sx*.36,hr+.075,zr+.039]],[0,0,1]);}
  box(mat.navyBlack,sx*.62,hf-.22,zf+.025,.35,.095,.08);box(mat.amber,sx*.83,hf-.08,zf+.082,.09,.055,.05);
 }
 box(mat.navyBlack,0,hf-.08,zf-.021,rescue?1.14:.84,.24,.06);
 for(let k=0;k<4;k++)box(mat.metal,0,hf-.154+k*.045,zf-.055,rescue?1.03:.74,.013,.028);
 box(mat.navyBlack,0,.39,zf+.024,rescue?1.52:1.38,.13,.10);box(mat.gunmetal,0,.43,zr-.018,rescue?1.58:1.43,.14,.08);
 const labelMat=(txt,bg,fg)=>new T.MeshBasicMaterial({map:labelTexture(txt,bg,fg),side:T.DoubleSide});
 const plate=labelMat(rescue?'LC R112':'LC P112','#f4f4ef','#233442');for(const end of[-1,1]){const mesh=new T.Mesh(new T.PlaneGeometry(.56,.145),plate);mesh.position.set(0,.52,end<0?zf-.045:zr+.045);if(end<0)mesh.rotation.y=Math.PI;g.add(mesh)}
 const text=labelMat(rescue?'RETTUNG 112':'POLICE','#e9edeb',rescue?'#aa2830':'#1c4368');
 for(const sx of[-1,1]){const m=new T.Mesh(new T.PlaneGeometry(rescue?1.28:1.13,rescue?.26:.18),text);m.position.set(sx*(rescue?1.186:1.036),rescue?1.44:.80,rescue?.60:.08);m.rotation.y=sx*Math.PI/2;g.add(m);}
 // Preserve warning lens count, original mounting footprint and independent active material.
 function lens(x,y,z,w,h,d){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat.blue.clone());mesh.material.emissive.setHex(0x0755ff);mesh.material.emissiveIntensity=.10;mesh.position.set(x,y,z);g.add(mesh);lenses.push(mesh);}
 if(rescue){lens(0,2.31,-1.42,1.54,.16,.30);for(const x of[-.78,.78])lens(x,2.30,1.58,.28,.16,.10);}else lens(0,1.75,-.05,1.40,.15,.28);
 let triangles=0,batches=0;for(const [m,source]of parts){const merged=mergeGeometries(source,false);if(!merged)throw Error('Emergency geometry merge');source.forEach(q=>q.dispose());merged.computeBoundingSphere();const mesh=new T.Mesh(merged,m);mesh.name='Fleet119-body-'+batches++;mesh.castShadow=false;mesh.receiveShadow=true;g.add(mesh);triangles+=merged.attributes.position.count/3;}
 g.userData.fleet119={kind,triangles,batches,lensCount:lenses.length,brandless:true};g.userData.blue=lenses;return g;
}
