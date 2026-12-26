// Decorative hillside clearance: hills must be wholly outside the playable
// 1000m-square ground, legacy tree margin AND off-map interior rooms. No collision or road data.
export const LANDSCAPE_CLEARANCE=720, BACKDROP_OUTER=1200;
export function ridgeClearanceShift(box,x,z,margin=LANDSCAPE_CLEARANCE){
 const axis=Math.abs(x)>=Math.abs(z)?'x':'z',direction=Math.sign(axis==='x'?x:z)||1;
 const edge=direction>0?box.min[axis]:-box.max[axis];
 const shift=Math.max(0,margin-edge)+.02;
 return {x:axis==='x'?direction*shift:0,z:axis==='z'?direction*shift:0,axis,direction,before:edge,after:edge+shift};
}
export function ridgeOutside(box,margin=LANDSCAPE_CLEARANCE){return box.min.x>=margin||box.max.x<=-margin||box.min.z>=margin||box.max.z<=-margin}
// Extend only the visual ground surrounding the map. UVs are the original
// 1000m-square ground mapping, continued through the seam at +/-500m.
export function backdropGeometry(T,inner=500,outer=BACKDROP_OUTER){
 const innerCorners=[[-inner,-inner],[inner,-inner],[inner,inner],[-inner,inner]],outerCorners=[[-outer,-outer],[outer,-outer],[outer,outer],[-outer,outer]];
 const pos=[],uv=[],norm=[],ix=[];
 for(const [x,z] of [...innerCorners,...outerCorners]){pos.push(x,0,z);uv.push((x+inner)/(inner*2),(inner-z)/(inner*2));norm.push(0,1,0)}
 for(let i=0;i<4;i++){const j=(i+1)%4;ix.push(i,4+j,4+i,i,j,4+j)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeBoundingBox();g.computeBoundingSphere();return g;
}
// Deterministic broad grass/woodland patches in world-normalized ridge space.
// This vertex shading reuses existing mesh vertices; no texture or extra pass.
export function ridgeShade(x,y,z){
 const snowline=Math.max(0,y),patch=.5+.24*Math.sin(x*5.2+z*2.7)+.19*Math.cos(z*4.1-y*3.4),sun=.5+.5*Math.sin(x*3.2-y*2.4+z*.8);
 return [Math.max(.66,Math.min(1.13,.77+patch*.19+sun*.07+snowline*.05)),Math.max(.70,Math.min(1.13,.80+patch*.20+sun*.04+snowline*.03)),Math.max(.63,Math.min(1.10,.71+patch*.19+sun*.08+snowline*.08))];
}
