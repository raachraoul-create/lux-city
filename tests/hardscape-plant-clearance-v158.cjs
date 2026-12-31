const assert=require('node:assert/strict');
(async()=>{
 const T=await import('three'),{clearHardscapePlants158}=await import('../hardscape-plant-clearance-v115158.js');
 const S=new T.Scene(),group=()=>{const r=new T.Group();S.add(r);return r},W={THREE:T,scene:S,houseSites:[],roadSurfaceMaterials:[],ringFootpaths:[],localAccessSurfaceHeight:(x,z)=>Math.abs(x-50)<2&&Math.abs(z)<2?.045:null};
 const road=new T.MeshStandardMaterial(),paveTex=new T.Texture(),walk=new T.MeshStandardMaterial({map:paveTex});W.roadSurfaceMaterials=[road];W.roadWalkTexture=paveTex;
 const R={root:group(),roadPaths:[{pts:[[-100,0],[100,0]],width:10,sidewalk:true}]},D={lots:[],streets:[{x:0,z:30,hx:5,hz:5}],paths:[],walkLinks:[],plazas:[]},V={root:group()},P={root:group()},N={root:group()};
 const mesh=new T.InstancedMesh(new T.ConeGeometry(.05,.4,4),new T.MeshStandardMaterial(),6);mesh.name='LuxLegacyVergeGrass158';V.root.add(mesh);const tmp=new T.Object3D();
 const points=[[0,0],[0,30],[50,1],[80,30],[30,40],[33,11]],colors=[0x112211,0x334433,0x556655,0x778877,0x99aa99,0xbbccbb];
 points.forEach(([x,z],i)=>{tmp.position.set(x,.18,z);tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix);mesh.setColorAt(i,new T.Color(colors[i]))});
 const legacy=new T.Mesh(new T.BoxGeometry(4,.05,12),road);legacy.userData.residentialAccess=true;legacy.position.set(33,.05,10);S.add(legacy);
 const slot={x:30,z:40,rot:Math.PI/2};
 const E={LuxDistrict11539:D,LuxRoadNetwork1200:R,LuxVisual970:V,LuxPremium940:P,LuxNature830:N,LuxParking750:{slots:[slot]}};
 const y=clearHardscapePlants158(W,E,false);assert.equal(mesh.count,6);assert.equal(y.removed,5);const v=clearHardscapePlants158(W,E,true);assert.equal(v.removed,5);assert.equal(mesh.count,1);
 let m=new T.Matrix4();mesh.getMatrixAt(0,m);assert.equal(m.elements[12],80);assert.equal(m.elements[14],30);let c=new T.Color();mesh.getColorAt(0,c);assert.equal(c.getHex(),colors[3]);assert.equal(clearHardscapePlants158(W,E,false).removed,0);assert.equal(legacy.visible,true);assert.equal(S.children.includes(legacy),true);
 console.log('PASS exact visible old drive, road verge, district/parking/local paths removed; safe instance matrix and color retained; no geometry changed');
})().catch(e=>{console.error(e);process.exit(1)})
