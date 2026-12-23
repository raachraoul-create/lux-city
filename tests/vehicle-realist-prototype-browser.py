"""Actual game entry, same-camera player car baseline/candidate A/B and vehicle geometry checks."""
import base64,json,os,subprocess,threading
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
root=Path(__file__).resolve().parents[1]
three=Path(os.environ["THREE_BUILD"])
out=Path(os.environ["LUX_V2_OUTPUT"]);out.mkdir(parents=True,exist_ok=True)
sdk=(root/"tests/fixtures/multiplayer-sdk.mjs").read_bytes()
sdk=sdk.replace(b"select(){return this},eq()",b"select(){return this},update(){return this},or(){return this},is(){return this},insert(row){this._insert=row;return this},eq()")
sdk=sdk.replace(b"single:async()=>answer()",b"single:async function(){if(this._insert&&table==='player_vehicles'){return {data:{id:'vehicle-'+(state.vehicleSeq=(state.vehicleSeq||0)+1),...this._insert},error:null}}return answer()}")
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()

def run(browser,mobile,enabled):
 ctx=browser.new_context(viewport={"width":844 if mobile else 1050,"height":390 if mobile else 640},has_touch=mobile)
 assetRequests=[]
 def intercept(route):
  url=route.request.url
  if url.startswith("https://cdn.jsdelivr.net/npm/three@0.180.0/build/"):
   file=three/urlparse(url).path.rsplit("/",1)[-1]
   if file.is_file():return route.fulfill(content_type="text/javascript",body=file.read_bytes(),headers={"Access-Control-Allow-Origin":"*"})
  if url=="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm":return route.fulfill(content_type="text/javascript",body=sdk,headers={"Access-Control-Allow-Origin":"*"})
  if url.startswith("https://api.open-meteo.com/v1/forecast?"):return route.fulfill(json={"current":{"weather_code":0,"rain":0,"cloud_cover":8}},headers={"Access-Control-Allow-Origin":"*"})
  if url.startswith(f"http://127.0.0.1:{server.server_port}/"):
   if 'trial-assets/' in url:assetRequests.append(url)
   if os.environ.get('BLOCK_MODEL') and url.endswith('executive-sedan-lod.glb'):return route.abort()
   return route.continue_()
  route.abort()
 ctx.route("**/*",intercept)
 page=ctx.new_page();problems=[]
 page.on("pageerror",lambda e:problems.append(str(e)))
 page.on("console",lambda m:problems.append(m.text) if "Shader Error" in m.text or "VALIDATE_STATUS" in m.text else None)
 page.add_init_script("""(() => {
  localStorage.setItem('luxcity_avatar_current',JSON.stringify({gender:'Männlich',hair:'Kurz'}));
  let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const raf=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')?0:raf(fn);
 })()""")
 page.goto(f"http://127.0.0.1:{server.server_port}/"+("" if enabled else "?vehicleDetail=0"),wait_until="domcontentloaded",timeout=35000)
 lever=page.locator("#portalLever1500")
 if mobile:lever.tap(timeout=65000)
 else:lever.click(no_wait_after=True,timeout=65000)
 page.locator("#loginEmail").fill("Graphics@fixture.invalid");page.locator("#loginPass").fill("local-fixture-test")
 page.wait_for_function("!!window.LuxAccounts794",timeout=20000,polling=100)
 button=page.locator("#loginBtn")
 if mobile:button.tap(timeout=65000)
 else:button.click(no_wait_after=True,timeout=65000)
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxDistrict11539 && !!window.LuxVehicleRebuild720 && !!window.LuxPlayerCar840 && !!window.LuxVehiclePremium960",timeout=100000,polling=150)

 if not enabled:
  page.wait_for_function("!!window.LuxVehiclePrototype",timeout=10000)
  assert not assetRequests and page.evaluate("LuxVehiclePrototype.state==='disabled'")
  print("Opt-out: no GLB requests; disabled API",flush=True);ctx.close();return
 page.wait_for_function("window.LuxVehiclePrototype",timeout=35000)
 page.evaluate("""() => {
  const W=LuxWorld,T=W.THREE,PC=LuxPlayerCar840,P=LuxVehiclePrototype;
  W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);
  W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();
  const car=PC.car;car.position.set(0,0,45);car.rotation.y=0;W.player.position.set(8,0,45);
  W.camera.position.set(6,2.4,49.8);W.camera.lookAt(0,.82,45);
  W.sun.position.set(10,30,20);W.sun.color.setHex(0xffefd2);W.sun.intensity=1.35;
  const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi)hemi.intensity=.87;
  W.renderer.toneMappingExposure=.98;
  window.trialMock={bodyStyle:'sedan',type:'compact',colorHex:0x235b90};Object.defineProperty(LuxVehicles,'activeVehicle',{get:()=>window.trialMock,configurable:true});
  P.enabled=false;P.update();
 }""")
 if os.environ.get('BLOCK_MODEL'):
  page.evaluate('LuxVehiclePrototype.enabled=true;LuxVehiclePrototype.update()')
  page.wait_for_function("LuxVehiclePrototype.state==='fallback'",timeout=35000)
  assert page.evaluate('!LuxVehiclePrototype.model && LuxPlayerCar840.visual.visible && LuxVehiclePrototype.credit.hidden')
  page.evaluate('for(let i=0;i<20;i++)LuxVehiclePrototype.update()')
  assert sum(u.endswith('executive-sedan-lod.glb') for u in assetRequests)==1
  assert not problems,problems
  print('Failed GLB: retained .59 player mesh and suppressed repeat requests',flush=True)
  ctx.close();return
 suffix='touch' if mobile else 'desktop'
 choices=[('sedan','diesel_compact',0x235b90,'compact','executive-sedan-lod.glb'),('suv','petrol_suv',0xe8e5db,'suv','luxury-suv-lod.glb'),('sport','petrol_sport',0x8c262a,'compact','grand-tourer-lod.glb'),
 ('sportsedan','petrol_compact',0x4c545a,'compact','sport-sedan-lod.glb'),('electric','ev_sport',0x1f6c70,'compact','electric-fastback-lod.glb'),('supercar','petrol_supercar',0xcda71f,'compact','mid-engine-supercar-lod.glb'),('hatch','petrol_hatch',0x9b3737,'compact','hot-hatchback-lod.glb'),('muscle','petrol_muscle',0xa85a2b,'compact','muscle-coupe-lod.glb'),('offroad','diesel_offroad',0xb8aa8d,'suv','boxy-off-roader-lod.glb')]
 allowed={x[0]:x[4] for x in choices}
 assert page.evaluate("Object.keys(LuxVehicles.cars).length===17")
 for style,key,color,kind,_ in ([] if os.environ.get('SHOP_ONLY') else choices):
  data=page.evaluate("""([style,key,color,kind])=>{
  const W=LuxWorld,T=W.THREE,PC=LuxPlayerCar840,P=LuxVehiclePrototype;
  const item=LuxVehicles.cars[key];if(!item)throw Error('Missing catalogue key '+key);Object.assign(trialMock,item,{catalogKey:key,colorHex:color});
  PC.applyVehicle(kind);P.enabled=false;P.update();
  W.renderer.render(W.scene,W.camera);
  return {before:W.renderer.domElement.toDataURL(),beforeCalls:W.renderer.info.render.calls,scale:PC.car.scale.toArray()};
  }""",[style,key,color,kind])
  page.evaluate("LuxVehiclePrototype.enabled=true;LuxVehiclePrototype.update()")
  page.wait_for_function("(style)=>LuxVehiclePrototype.state==='ready'&&LuxVehiclePrototype.activeModel===style&&LuxVehiclePrototype.model?.visible",arg=style,timeout=45000)
  result=page.evaluate("""() => {
   const W=LuxWorld,T=W.THREE,PC=LuxPlayerCar840,P=LuxVehiclePrototype,car=PC.car;
   const original={width:car.userData.halfW,length:car.userData.halfL};
   if(!P.model.visible||PC.visual.visible)throw Error('Near player replacement invisible');
   const fit=new T.Box3().setFromObject(P.model,true);
   if(Math.abs(fit.min.y)>.025)throw Error('Wheel ground contact '+fit.min.y);
   if(fit.max.x-fit.min.x>original.width*2*car.scale.x+.005||fit.max.z-fit.min.z>original.length*2*car.scale.z+.005)throw Error('Visual shell exceeds scaled collider '+JSON.stringify({fit:fit.getSize(new T.Vector3()).toArray(),original,scale:car.scale.toArray()}));
   if(P.sourceNodes[0].position.z<=0||P.sourceNodes[1].position.z<=0)throw Error('Front direction wrong');
   const q=P.sourceNodes[0].quaternion.clone();const wr=P.sourceWheels[0].rotation.clone();P.sourceWheels[0].rotation.x+=.6;P.sourceWheels[0].rotation.y+=.2;P.update();
   if(q.angleTo(P.sourceNodes[0].quaternion)<.05)throw Error('Wheel animation missing');P.sourceWheels[0].rotation.copy(wr);P.update();
   if(P.paint.some(m=>m.color.getHex()!==trialMock.colorHex||!m.envMap||Math.abs(m.roughness-.24)>.001))throw Error('Paint or reflection mismatch');
   if(!P.front.length||!P.tail.length)throw Error('Missing lighting material variants');
   const oldBrake=PC.car.userData.brakeLight;PC.car.userData.brakeLight=true;P.update();if(P.tail.some(m=>m.emissiveIntensity!==1.5))throw Error('Brake light update missing');PC.car.userData.brakeLight=oldBrake;
   const originalCondition=trialMock.condition;trialMock.condition=40;P.update();if(P.paint.some(m=>m.roughness<.36))throw Error('Wear gloss did not adapt');trialMock.condition=originalCondition;P.update();
   if(['muscle','offroad'].includes(P.modelId)&&(!P.accent.length||P.accent.some(m=>m.color.getHex()===trialMock.colorHex)))throw Error('Contrasting paint lost');
   if(!P.credit.textContent.includes('Vinish.dev')||!P.credit.textContent.includes('CC BY 4.0')||P.credit.hidden)throw Error('Credit missing');
   if(W.cars.some(c=>c.getObjectByName('VinishRealisticPlayerVehicle')))throw Error('NPC replaced');
   if(car.children.filter(n=>n.name==='VinishRealisticPlayerVehicle').length!==1)throw Error('Multiple hero assets in scene');
   W.renderer.render(W.scene,W.camera);const after=W.renderer.domElement.toDataURL(),afterCalls=W.renderer.info.render.calls;
   const hidden=W.scene.children.filter(n=>n!==car&&!n.isLight&&n.visible);
   hidden.forEach(n=>n.visible=false);W.renderer.shadowMap.enabled=false;W.renderer.render(W.scene,W.camera);
   const isolated=W.renderer.domElement.toDataURL(),calls=W.renderer.info.render.calls,tris=W.renderer.info.render.triangles;
   hidden.forEach(n=>n.visible=true);
   if(calls>125||tris>60000)throw Error('Hero render budget exceeded '+calls+' '+tris);
   const fallback=()=>!P.model.visible&&PC.visual.visible&&P.credit.hidden;
   W.camera.position.set(0,0,200);P.update();if(!fallback())throw Error('Far fallback failed');
   W.camera.position.set(6,2.4,49.8);P.update();
   const oldDriver=window.LuxDriverView1230;Object.defineProperty(window,'LuxDriverView1230',{value:{active:true},writable:true,configurable:true});P.update();if(!fallback())throw Error('Inside camera fallback failed');window.LuxDriverView1230=oldDriver;
   for(let i=0;i<3;i++)P.sampleFps(17);P.update();if(!fallback())throw Error('Low-FPS fallback failed');
   for(let i=0;i<5;i++)P.sampleFps(40);P.update();if(!P.model.visible)throw Error('FPS recovery failed');
   P.enabled=false;P.update();if(!fallback())throw Error('Manual fallback failed');
   if(original.width!==car.userData.halfW||original.length!==car.userData.halfL)throw Error('Collider changed');
   return {after,isolated,afterCalls,calls,tris,fit:fit.getSize(new T.Vector3()).toArray(),wheelGround:fit.min.y,npcCount:W.cars.length,collision:original,paint:trialMock.colorHex};
  }""")
  result.update(data)
  for key in ['before','after','isolated']:
   (out/(suffix+'-'+style+'-'+key+'.png')).write_bytes(base64.b64decode(result.pop(key).split(',',1)[1]))
  assert not problems,problems
  assert any(url.endswith(allowed[style]) for url in assetRequests)
  chosen=set(x[4] for x in choices[:[x[0] for x in choices].index(style)+1])
  actual=set(url.rsplit('/',1)[-1] for url in assetRequests if url.endswith('.glb'))
  assert actual.issubset(chosen),(actual,chosen)
  result['errors']=problems;result['assetRequests']=assetRequests.copy()
  print(suffix,style,json.dumps(result),flush=True)
 page.evaluate("""()=>{trialMock.catalogKey='diesel_van';trialMock.bodyStyle='van';LuxVehiclePrototype.enabled=true;LuxVehiclePrototype.update();if(LuxVehiclePrototype.model||!LuxPlayerCar840.visual.visible)throw Error('Unsupported model fallback failed')}""")
 assert not any('van.glb' in x for x in assetRequests)
 print(suffix,'unsupported fallback and one current model passed',flush=True)
 page.evaluate("""()=>{
 const V=LuxVehicles,W=LuxWorld,B=LuxVehicleBusiness750;
 Object.defineProperty(V,'activeVehicle',{get:()=>V.state.owned.find(v=>v.id===V.state.active)||null,configurable:true});
 LuxVehiclePrototype.enabled=false;LuxVehiclePrototype.update();
 W.player.position.set(B.dealer.door.x,0,B.dealer.door.z);
 LuxLife.state.cash=2500;V.openDealer();
 if(document.querySelectorAll('[data-buy-new]').length!==16)throw Error('Incorrect new inventory');
 if(!document.getElementById('modalBody').innerText.includes('kein Echtgeld'))throw Error('In-game price disclaimer missing');
 const offer=V.ensureUsedStock().find(x=>x.catalogKey==='starter_old');if(!offer||offer.price>2500||offer.price<1000)throw Error('Starter not affordable');
 window.starterId=offer.id;window.starterPrice=offer.price;
 }""")
 shop=page.locator('#modal');shop.screenshot(path=str(out/(suffix+'-dealer.png')))
 jump=page.locator('[data-dealer-used-jump]')
 if mobile:jump.tap(timeout=30000)
 else:jump.click(timeout=30000)
 page.wait_for_function("""()=>{const e=document.querySelector('#dealerUsedHeading'),r=e.getBoundingClientRect();return r.top>=0&&r.top<innerHeight*0.55}""",timeout=15000)
 shop.screenshot(path=str(out/(suffix+'-dealer-used.png')))
 page.evaluate("""async()=>{
 const V=LuxVehicles,old=V.state.owned.length,before=LuxLife.state.cash;
 await Promise.all([V.buy('starter_old','used',starterId),V.buy('starter_old','used',starterId)]);
 if(V.state.owned.length!==old+1||LuxLife.state.cash!==before-starterPrice)throw Error('Duplicate or unmatched purchase');
 const v=V.activeVehicle;if(v.purchasePrice!==starterPrice||V.resaleValue(v)>=starterPrice||V.ensureUsedStock().some(x=>x.id===starterId))throw Error('Purchase record, resale or stock wrong');
 LuxLife.state.cash=500000;const beforeNew=LuxLife.state.cash;
 await V.buy('petrol_supercar','new',null,0x254b75);
 if(V.activeVehicle.purchasePrice!==209000||LuxLife.state.cash!==beforeNew-209000||V.activeVehicle.colorHex!==0x254b75)throw Error('New price/purchase mismatch '+JSON.stringify({active:V.activeVehicle,cash:LuxLife.state.cash,beforeNew}));
 }""")
 print(suffix,'16 new offers, one affordable used starter, actual purchase and no duplicate debit verified',flush=True)
 ctx.close()
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-vsync'])
 for mobile in [False,True]:
  if os.environ.get('TEST_MOBILE')!=None and mobile!=(os.environ['TEST_MOBILE']=='1'):continue
  if not mobile:run(browser,False,False)
  run(browser,mobile,True)
 browser.close()
