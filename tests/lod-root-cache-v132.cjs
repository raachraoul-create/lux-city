const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 const T=await import('three'),scene=new T.Scene(),container=new T.Group();scene.add(container);
 const root=new T.Group();root.name='LuxMarketVisual940';container.add(root);
 const make=(x,suppressed=false)=>{const g=new T.Group();g.position.x=x;if(suppressed)g.userData.luxStaticSuppressed=true;root.add(g);return g};
 const near=make(5),far=make(400),suppressed=make(2,true);
 let traversals=0,base=scene.traverse.bind(scene);scene.traverse=fn=>{traversals++;base(fn)};
 let now=0,tick,init;const W={scene,renderer:{shadowMap:{},setPixelRatio(){},setSize(){}},player:{position:{x:0,z:0}},registerTick:f=>tick=f};
 const ctx={window:{LuxWorld:W},performance:{now:()=>now},matchMedia:()=>({matches:false}),innerWidth:1000,innerHeight:650,devicePixelRatio:1,addEventListener(){},setInterval:f=>{init=f},clearInterval(){},Math};
 vm.runInNewContext(fs.readFileSync('performance-governor-v1080.js','utf8'),ctx);init();
 for(const t of [900,1800,2700]){now=t;tick(.016,now,true)}
 assert(near.visible&&!far.visible&&!suppressed.visible);assert.equal(traversals,1);
 W.player.position.x=400;now=3600;tick(.016,now,true);
 assert(!near.visible&&far.visible&&!suppressed.visible);assert.equal(traversals,2);
 container.remove(root);const replacement=new T.Group();replacement.name=root.name;container.add(replacement);const a=new T.Group(),b=new T.Group();a.position.x=400;b.position.x=0;replacement.add(a,b);
 now=4500;tick(.016,now,true);now=5400;tick(.016,now,true);
 assert(a.visible&&!b.visible,'replacement nested root eventually reacquired');
 assert.equal(traversals,3);
 console.log('PASS real Three scene nested root cache: full scan once per 3s, visibility and suppression unchanged, replacement reacquired.');
})();
