const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execSync}=require('node:child_process');
const path=require('node:path');
(async()=>{
 const T=await import(process.env.THREE_MODULE||'three');
 const source=fs.readFileSync(path.join(__dirname,'../render-budget-v1232.js'),'utf8');
 const oldSource=execSync('git show 27ed7773cd9806230834b32185b2f269bd0ae9a4:render-budget-v1232.js',{encoding:'utf8'});
 const load=s=>import('data:text/javascript;base64,'+Buffer.from(s).toString('base64'));
 const old=await load(oldSource),next=await load(source),S=new T.Scene(),camera=new T.PerspectiveCamera(),root=new T.Group(),branch=new T.Group(),dynamic=new T.Group();
 S.add(root,dynamic);root.add(branch);const standard=new T.MeshStandardMaterial(),physical=new T.MeshPhysicalMaterial({transmission:.7}),geom=new T.BoxGeometry();
 for(let i=0;i<2000;i++)branch.add(new T.Mesh(geom,standard));
 const glass=new T.Mesh(geom,[physical,standard]),lamp=new T.PointLight(0xffffff,1,55),nested=new T.Group();branch.add(glass,lamp,nested);const other=new T.SpotLight(0xffffff,1,55);nested.add(other);
 for(let i=0;i<10;i++){let p=new T.PointLight(0xffffff,1,55);p.position.x=i+1;branch.add(p)}
 const moving=new T.Mesh(geom,standard);dynamic.add(moving);const index=next.registerStaticRenderBudget(root);assert.equal(index.nodes,2016);
 global.window={LuxSmooth1080:{quality:'high'}};
 function make(mod){let active,throws=false;const w={THREE:T,renderer:{render(s){active=[];s.traverseVisible(o=>{if(o.isPointLight||o.isSpotLight)active.push(o.uuid)});if(throws)throw Error('test')}}};mod.installRenderBudget(w);const stats=window.LuxRenderBudget1232;return {stats,run(th=false){throws=th;w.renderer.render(S,camera);return active}}}
 const a=make(old),b=make(next);
 function equal(){physical.transmission=.7;const expected=a.run();assert.equal(physical.transmission,0);physical.transmission=.7;assert.deepEqual(b.run(),expected);assert.equal(physical.transmission,0);assert.ok(lamp.visible);assert.ok(other.visible)}
 equal();assert.ok(b.stats.visited<20,b.stats);assert.equal(index.scans,1);
 branch.visible=false;assert.deepEqual(b.run(),a.run());branch.visible=true;
 global.window.LuxSmooth1080.quality='low';equal();lamp.intensity=0;equal();
 const newlyAdded=new T.PointLight(0xffffff,1,55);nested.add(newlyAdded);equal();assert.equal(index.scans,2);dynamic.add(newlyAdded);equal();assert.equal(index.scans,3);
 moving.material=new T.MeshPhysicalMaterial({transmission:.5});b.run();assert.equal(moving.material.transmission,0);
 assert.throws(()=>b.run(true),/test/);assert.ok(newlyAdded.visible);assert.ok(other.visible);console.log('PASS exact visible lights, dynamic physical materials, invalidation, throw restoration, visited',b.stats);
})().catch(e=>{console.error(e);process.exit(1)});
