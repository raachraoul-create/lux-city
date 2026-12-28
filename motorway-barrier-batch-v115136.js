// Identical rigid guardrails, grouped in short sections for spatial frustum culling.
// This only replaces the visual boxes; road paths, route and collision logic are untouched.
export function addMotorwayBarriers(T,root,points,material,mobile){
 const stride=mobile?5:3,perChunk=8,geometry=new T.BoxGeometry(.15,.45,2.1);
 const pieces=[];
 for(let i=0;i<points.length;i+=stride){const p=points[i],j=points[(i+1)%points.length];pieces.push({x:p[0],z:p[1],yaw:Math.atan2(j[0]-p[0],j[1]-p[1])})}
 const dummy=new T.Object3D(),chunks=[];
 for(let i=0;i<pieces.length;i+=perChunk){const block=pieces.slice(i,i+perChunk),a=block[0];
  const mesh=new T.InstancedMesh(geometry,material,block.length);mesh.name='LuxMotorwayBarrier136';mesh.position.set(a.x,0,a.z);mesh.castShadow=false;mesh.receiveShadow=true;
  for(let k=0;k<block.length;k++){const p=block[k];dummy.position.set(p.x-a.x,.32,p.z-a.z);dummy.rotation.set(0,p.yaw,0);dummy.updateMatrix();mesh.setMatrixAt(k,dummy.matrix)}
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();mesh.userData.railPieces=block.length;root.add(mesh);chunks.push(mesh)
 }
 return {pieces:pieces.length,chunks:chunks.length,group:chunks};
}
