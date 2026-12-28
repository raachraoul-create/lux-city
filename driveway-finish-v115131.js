// Private approach paving on the exact previously validated driveway surface.
// No terrain expansion, added collider, new raster or traffic interaction.
const PALETTES=[
  {field:[.66,.645,.60],trim:[.31,.30,.275],joint:[.18,.19,.19]},
  {field:[.54,.56,.58],trim:[.27,.295,.31],joint:[.17,.19,.20]},
  {field:[.65,.57,.49],trim:[.35,.30,.25],joint:[.19,.18,.17]}
];
const point=(p,t,u)=>[p.origin[0]+p.dir[0]*t+p.normal[0]*u,.076,p.origin[1]+p.dir[1]*t+p.normal[1]*u];
const repeat=1.65;
export function drivewayFinish131(p){
  const ends=p.rows.at(-1).ends,finish=PALETTES[p.id%PALETTES.length],out={v:[],idx:[],uv:[],colors:[]};
  const end=u=>u<=0?ends[0]+(ends[1]-ends[0])*(u+2.1)/2.1:ends[1]+(ends[2]-ends[1])*u/2.1;
  function quad(l,r,a,b,c,d,shade){
    const verts=[[l,a],[r,b],[r,c],[l,d]],j=out.v.length/3,positions=verts.map(([u,t])=>point(p,t,u));
    out.v.push(...positions.flat());
    // Texture rows follow the actual driveway direction (including angled
    // homes), not the global axis. Every join and band stays on the old plane.
    for(const [u,t] of verts){out.uv.push((u+2.1)/repeat,t/repeat);out.colors.push(...shade)}
    const [v,w,x]=positions,cross=(w[0]-v[0])*(x[2]-v[2])-(w[2]-v[2])*(x[0]-v[0]);
    out.idx.push(...(cross>0?[j,j+2,j+1,j,j+3,j+2]:[j,j+1,j+2,j,j+2,j+3]));
  }
  // 18 cm charcoal edging, three domestic stone tones and an understated
  // dark transverse expansion seam where the private approach meets paving.
  const widths=[-2.1,-1.92,0,1.92,2.1],joint=.09;
  for(let i=0;i<widths.length-1;i++){
    const l=widths[i],r=widths[i+1],e=end(l),f=end(r);
    const shade=i===0||i===3?finish.trim:finish.field;
    quad(l,r,0,0,f-joint,e-joint,shade);
    quad(l,r,e-joint,f-joint,f,e,finish.joint);
  }
  return out;
}
