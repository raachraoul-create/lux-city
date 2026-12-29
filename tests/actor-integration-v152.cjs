const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
(async()=>{
 const T=await import('three'),modulePath=pathToFileURL(path.resolve('node_modules/three/build/three.module.js')).href;global.setInterval=()=>0;
 const adapt=s=>s.replace('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js',modulePath);
 const imp=async s=>import('data:text/javascript;base64,'+Buffer.from(s).toString('base64'));
 const {roadSurface,soleSupport}=await imp(adapt(fs.readFileSync('npc-human-realism-v115151.js','utf8')));
 const mod=adapt(fs.readFileSync('npc-vehicle-realism-v11573.js','utf8')).replace(/import \{cityCarReflection,paintFinish,normalizedFinishLabel\} from .*?;/,'').replace(/import \{mergeGeometries\} from .*?;/,'');
 const {splitSides}=await imp(mod);
 const road=new T.Group(),mat=new T.MeshStandardMaterial(),pave=new T.BufferGeometry();pave.setAttribute('position',new T.Float32BufferAttribute([0,.105,0,0,.105,2,2,.105,0],3));pave.setIndex([0,1,2]);road.add(new T.Mesh(pave,mat));global.window={LuxRoadNetwork1200:{root:road}};
 const W={roadSurfaceMaterials:[mat],localAccessSurfaceHeight:()=>null};const surface=roadSurface(W);assert(Math.abs(surface(.2,.2)-.105)<1e-6);assert.equal(surface(2,2),0);
 // A weighted synthetic shoe pair and translated actor, reproducing the need
 // to refresh the skinned mesh inverse matrix before actual pose correction.
 const p=new T.Group();p.position.set(.5,.105,.5);const root=new T.Group(),bone=new T.Bone();root.add(bone);const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([-.1,-.12,0,-.2,.1,0,.1,-.12,0,.2,.1,0],3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(new Uint16Array(16),4));g.setAttribute('skinWeight',new T.Float32BufferAttribute([1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],4));const shoe=new T.SkinnedMesh(g,mat);root.add(shoe);root.updateMatrixWorld(true);shoe.bind(new T.Skeleton([bone]));p.add(root);
 const r={root,shoe,soleVertex:new T.Vector3(),soleMin:[new T.Vector3(),new T.Vector3()]};soleSupport(W,p,r);assert(Math.abs(r.ground152.y[0]-.109)<1e-5);bone.position.y=-.045;soleSupport(W,p,r);assert(Math.abs(r.ground152.y[1]-.109)<1e-5);assert.equal(p.position.y,.105);
 const lamps=new T.BufferGeometry();lamps.setAttribute('position',new T.Float32BufferAttribute([1,0,0,2,0,0,1,1,0,-1,0,0,-2,0,0,-1,1,0],3));lamps.setAttribute('normal',new T.Float32BufferAttribute(Array(6).fill([0,0,1]).flat(),3));lamps.setIndex([0,1,2,3,4,5]);const groups=splitSides(lamps);assert.deepEqual(groups.map(x=>x.side),['left','right']);assert(groups.every(x=>x.g.index.count===3));assert(groups[0].g.attributes.position.getX(0)>0);assert(groups[1].g.attributes.position.getX(0)<0);
 console.log('PASS actual triangle height, translated weighted shoe support, preserved actor anchor, split fitted lamp sides');
})().catch(err=>{console.error(err);process.exit(1)});
