"""Actual game route callbacks and renderer, local fake auth, desktop/touch; no production writes."""
import base64,json,os,threading,subprocess
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from PIL import Image
root=Path(__file__).resolve().parents[1]
before=Path(os.environ['LUX_73_BASE'])
three=Path(os.environ['THREE_BUILD'])
out=Path(os.environ['LUX_73_OUTPUT']);out.mkdir(parents=True,exist_ok=True)
sdk=(root/'tests/civic-fixture-v74.mjs').read_bytes()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
def run(browser,mobile,old):
 ctx=browser.new_context(viewport={"width":844 if mobile else 1050,"height":390 if mobile else 640},has_touch=mobile)
 assets=[]
 def intercept(route):
  url=route.request.url
  if url.startswith("https://cdn.jsdelivr.net/npm/three@0.180.0/build/"):
   file=three/urlparse(url).path.rsplit("/",1)[-1]
   if file.is_file():return route.fulfill(content_type="text/javascript",body=file.read_bytes(),headers={"Access-Control-Allow-Origin":"*"})
  if url=="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm":return route.fulfill(content_type="text/javascript",body=sdk,headers={"Access-Control-Allow-Origin":"*"})
  if url.startswith("https://api.open-meteo.com/v1/forecast?"):return route.fulfill(json={"current":{"weather_code":0,"rain":0,"cloud_cover":8}},headers={"Access-Control-Allow-Origin":"*"})
  if url.startswith(f"http://127.0.0.1:{server.server_port}/"):
   name=urlparse(url).path.rsplit("/",1)[-1] or "index.html"
   if name.endswith('.glb'):assets.append(name)
   if name=='game-core-v711.js':
    src=(root/name).read_text().replace('window.LuxControlContract620=', 'window.__testStep84=stepWorld;window.LuxControlContract620=',1)
    return route.fulfill(content_type='text/javascript',body=src)
   if name in ['city-life-v860.js','city-activity-v560.js','transit-v800.js']:
    src=((before if old else root)/name).read_text()
    if name=='city-life-v860.js':src=src.replace('W.registerTick(cityTick)','W.registerTick(window.__trafficTestTick=cityTick)')
    elif name=='city-activity-v560.js':src=src.replace('W.registerTick(dt=>{','W.registerTick(window.__busTestTick=dt=>{',1)
    else:src=src.replace('W.registerTick?.(()=>{','W.registerTick?.(window.__busPassengerTick=()=>{',1)
    return route.fulfill(content_type="text/javascript",body=src)
   if old and name in ['index.html','transit-visual-v970.js','traffic-lanes-v1140.js','player-collision-v860.js','municipal-services-v510.js','delivery-service-v510.js','vehicle-lod-v1120.js','vehicle-premium-v960.js','vehicle-cabin-v860.js','vehicle-rebuild-v720.js','collision-v500.js','game-core-v711.js']:
    return route.fulfill(content_type="text/html" if name.endswith('.html') else "text/javascript",body=(before/name).read_bytes())
   return route.continue_()
  route.abort()
 ctx.route("**/*",intercept)
 page=ctx.new_page();problems=[]
 page.on("pageerror",lambda e:problems.append(str(e)))
 page.on("console",lambda m:problems.append(m.text) if "Shader Error" in m.text or "VALIDATE_STATUS" in m.text else None)
 page.add_init_script("""(() => {
  let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const raf=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')?0:raf(fn);
 })()""")
 page.goto(f"http://127.0.0.1:{server.server_port}/",wait_until="domcontentloaded",timeout=35000)
 lever=page.locator("#portalLever1500")
 if mobile:lever.tap(timeout=65000)
 else:lever.click(no_wait_after=True,timeout=65000)
 page.locator("#loginEmail").fill("Graphics@fixture.invalid");page.locator("#loginPass").fill("local-fixture-test")
 page.wait_for_function("!!window.LuxAccounts794",timeout=20000,polling=100)
 button=page.locator("#loginBtn")
 if mobile:button.tap(timeout=65000)
 else:button.click(no_wait_after=True,timeout=65000)
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxDistrict11539 && !!window.LuxVehicleRebuild720 && !!window.LuxPlayerCar840 && !!window.LuxVehiclePremium960 && !!window.LuxTransitVisual970 && !!window.LuxPlayerCollision860 && !!window.__trafficTestTick && !!window.__busTestTick && !!window.__busPassengerTick && !!window.LuxTransit800",timeout=100000,polling=150)
 if not old:page.wait_for_function("!!window.LuxNPCTraffic73",timeout=45000)
 page.wait_for_function("!!window.LuxCivicSession74?.started&&LuxInteriors530.inside==='townhall'",timeout=65000)
 page.locator('#saveChar660').wait_for(state='visible',timeout=20000);page.locator('#saveChar660').click(timeout=30000)
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxCivicSession74?.started && window.LuxInteriors530?.inside==='townhall' && !!window.__trafficTestTick && !!window.LuxRealAvatar11575",timeout=90000)
 page.locator('#civAlias74').wait_for(state='visible',timeout=20000);page.locator('#civAlias74').fill('Alex Linden');page.locator('#civRegion74').select_option('germany');page.locator('#civStory74').select_option('job');page.locator('#civSuggest74').click();page.locator('#civConfirm74').click();page.locator('#civDone74').click()
 assert page.evaluate("""()=>{let I=LuxInteriors530,r=I.rooms.townhall;LuxWorld.player.position.set(r.exit.x,0,r.exit.z);return I.use()}""")
 page.wait_for_function("!LuxInteriors530.inside&&!LuxInteriors530.busy&&LuxRealAvatar11575.state==='ready'",timeout=70000)
 print('Entered',mobile,old,flush=True)
 page.wait_for_function("!!window.LuxRingApproach84",timeout=60000)
 ringNPC=page.evaluate("""()=>{const W=LuxWorld,C=LuxCollision500,b=LuxPremium940.ringBlocks.find(b=>Math.abs(b.rot)<.1)||LuxPremium940.ringBlocks[0];const c=Math.cos(b.rot),s=Math.sin(b.rot),w=b.stats.w,d=b.stats.d;const p=new W.THREE.Group();const u=w/2-.15,v=d/2+2.0;p.position.set(b.x+u*c+v*s,0,b.z-u*s+v*c);p.userData={dir:-Math.sign(c)||1,side:1,baseZ:p.position.z,routineExcluded:true};W.npcs.push(p);let entered=false;const start=p.position.clone();for(let i=0;i<200;i++){window.__testStep84(.02,1000+i*20,false);if(C.blockedRing(p.position.x,p.position.z,.54))entered=true;}const end=p.position.clone();W.npcs.splice(W.npcs.indexOf(p),1);return{start:start.toArray(),end:end.toArray(),entered,moved:start.distanceTo(end)};}""")
 assert not ringNPC['entered'] and ringNPC['moved']>.1,ringNPC
 print('legacy NPC solid ring corner',mobile,ringNPC,flush=True)
 setup=page.evaluate("""() => {
  const W=LuxWorld,T=W.THREE,A=LuxCityActivity570,PC=LuxPlayerCar840;
  W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);
  W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.shadowMap.enabled=false;
  if(window.LuxLife?.state)LuxLife.state.hour=12;
  if(window.LuxVehiclePrototype){LuxVehiclePrototype.enabled=false;LuxVehiclePrototype.update()}
  W.player.visible=true;W.player.position.set(0,0,45);PC.car.visible=false;
  const cars=W.cars.filter(v=>v.userData.detail720&&!v.userData.bus470&&!v.userData.garbage510&&!v.userData.delivery510);
  const selected=[cars.find(v=>v.userData.vehicleClass==='sedan'),cars.find(v=>v.userData.vehicleClass==='suv'),cars.find(v=>v.userData.vehicleClass==='hatch')];
  const lane=LuxRoadNetwork1200.trafficRoutes[0].points;
  const ri=lane.reduce((b,p,i)=>Math.abs(p[0])+Math.abs(p[1]-45)<Math.abs(lane[b][0])+Math.abs(lane[b][1]-45)?i:b,0);
  selected.forEach((v,i)=>{const index=(ri+(i-1)*2+lane.length)%lane.length,p=lane[index],q=lane[(index+1)%lane.length];v.position.set(p[0],.055,p[1]);v.rotation.y=Math.atan2(q[0]-p[0],q[1]-p[1])+Math.PI;v.visible=true});
  W.player.position.set(selected[1].position.x+2.9,0,selected[1].position.z);
  W.cars.filter(v=>!selected.includes(v)&&v!==A.bus).forEach((v,i)=>{v.position.set(280+i*5,0,-280);v.visible=false});
  W.npcs.forEach(p=>{p.userData.customer740=true;p.visible=false});
  const bus=A.bus,bs=A.route.reduce((best,p)=>Math.abs(p.x)+Math.abs(p.z-90)<Math.abs(best.x)+Math.abs(best.z-90)?p:best,A.route[0]);bus.position.set(bs.x,.055,bs.z);bus.rotation.y=Math.atan2(bs.dx,bs.dz)+Math.PI;bus.visible=true;
  W.camera.position.set(10,4.0,52.8);W.camera.lookAt(0,1.10,42);
  W.sun.position.set(20,30,20);W.sun.color.setHex(0xffefd2);W.sun.intensity=1.35;
  const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi)hemi.intensity=.87;
  W.renderer.toneMappingExposure=.98;
  window.__test73={selected,bus,cars};
  window.LuxNPCTraffic73?.update();
  return {count:cars.length}
 }""")
 if not old:
  page.wait_for_function("LuxNPCTraffic73.active.size===LuxNPCTraffic73.limit",timeout=50000,polling=200)
  page.evaluate("LuxNPCTraffic73.update()")
 result=page.evaluate("""(old)=>{
 const W=LuxWorld,T=W.THREE,{selected,bus}=window.__test73,S=W.scene;
 const capture=(o,x,y,z,lookY=1.1)=>{W.camera.position.set(o.position.x+x,y,o.position.z+z);W.camera.lookAt(o.position.x,lookY,o.position.z);W.renderer.render(S,W.camera);return W.renderer.domElement.toDataURL()};
 const isolated=o=>{
  const hidden=S.children.filter(n=>n!==o&&!n.isLight&&n.visible);
  hidden.forEach(n=>n.visible=false);W.renderer.render(S,W.camera);
  const stats={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};
  hidden.forEach(n=>n.visible=true);return stats;
 };
 const cars=selected.map(v=>{const yaw=v.rotation.y,carshot=capture(v,Math.sin(yaw)*-5+Math.cos(yaw)*4.0,2.15,Math.cos(yaw)*-5-Math.sin(yaw)*4.0,.88);let stat=isolated(v);return {carshot,stat}});
 const by=bus.rotation.y,busshot=capture(bus,Math.sin(by)*-7+Math.cos(by)*6,3.5,Math.cos(by)*-7-Math.sin(by)*6,1.45),busStats=isolated(bus);
 const api=window.LuxNPCTraffic73;
 if(!old){
  if(api.credit.hidden)throw Error('Missing NPC attribution');
  for(const [v,r] of api.active){
   if(v.children.some(n=>n!==r.root&&n.visible))throw Error('Duplicated NPC shell');
   const yaw=v.rotation.y;v.rotation.y=0;v.updateMatrixWorld(true);let b=new T.Box3().setFromObject(r.root,true),size=b.getSize(new T.Vector3());v.rotation.y=yaw;v.updateMatrixWorld(true);
   if(Math.abs(b.min.y-v.position.y)>.025||size.x>2*v.userData.halfW+.04||size.z>2*v.userData.halfL+.04)throw Error('NPC fit '+size.toArray()+' min '+b.min.y);
  }
  if(bus.userData.busDoor530.children.length!==2||LuxTransitVisual970.wheels.length!==4)throw Error('Wrong bus wheels/door groups');
  for(let i=0;i<3;i++)api.sampleFps(17);api.update();if(api.active.size||!api.credit.hidden)throw Error('FPS fallback failed');
  for(let i=0;i<5;i++)api.sampleFps(40);api.update();if(api.active.size!==api.limit)throw Error('FPS recovery failed');
 }
 // Direct execution of the actual route callback registered in city-life:
 // use an isolated deterministic straight route with no signal or scene
 // obstacle intersections, and retain actual collision query and player.
 const car=selected[0];for(const v of W.cars){if(v===car)continue;v.visible=false;v.userData.route=null}
 const originalStatic=LuxCollision500.blockedStatic; // only pick clear ground below
 const points=[[340,330],[340,300],[340,270]];let rt=points;
 car.position.set(340,0,330);car.rotation.y=0;car.userData.route=rt;car.userData.routeIndex=0;car.userData.densityIndex=0;car.userData.baseSpeed=5;car.userData.speedNow=5;
 W.player.position.set(340,0,320);W.player.visible=true;
 if(window.LuxHomes520?.inside||window.LuxCity419?.inside)throw Error('Fixture unexpectedly indoors');
 const pre=[W.player.position.x,W.player.position.z],playerZ=320;let min=Infinity,inside=false;
 for(let i=0;i<440;i++){__trafficTestTick(.02,1000+i*20);const d=Math.abs(car.position.z-playerZ);min=Math.min(min,d);if(d<(car.userData.halfL||2.25)+.36)inside=true;}
 const stoppedAt=car.position.z,unchanged=W.player.position.x===pre[0]&&W.player.position.z===pre[1];
 W.player.position.x=346;for(let i=0;i<180;i++)__trafficTestTick(.02,12000+i*20);
 const resumed=car.position.z<playerZ-3;
 const walkSolid=W.hit(car.position.x,car.position.z);if(!walkSolid)throw Error('Stationary car not solid to player');
 if(!old&&(inside||!unchanged||!resumed))throw Error('Vehicle collision failure '+JSON.stringify({inside,unchanged,resumed,stoppedAt,after:car.position.z,min}));
 if(old&&!inside)throw Error('Baseline did not reproduce passing traffic');
 const after=car.position.z;let walker=null,parked=null;
 if(!old){
  car.position.set(340,0,330);car.rotation.y=0;car.userData.routeIndex=0;car.userData.speedNow=5;
  W.player.position.set(344.3,0,320);let touched=false,steps=0;
  for(let i=0;i<350;i++){
   const x=Math.max(336,W.player.position.x-.036);
   if(!LuxPlayerCollision860.walkHit(x,W.player.position.z,W.hit)){W.player.position.x=x;steps++}
   __trafficTestTick(.02,18000+i*20);
   if(LuxRoadSafety73.containsPoint(car,W.player.position.x,W.player.position.z,.4))touched=true;
  }
  if(touched||W.player.position.x>337)throw Error('Walking crossing collision/trapped '+JSON.stringify({touched,x:W.player.position.x}));
  walker={touched,steps,x:W.player.position.x};
  const pc=LuxPlayerCar840.car;pc.visible=true;pc.position.set(340,0,320);pc.rotation.y=0;W.player.position.set(350,0,325);
  car.position.set(340,0,330);car.rotation.y=0;car.userData.routeIndex=0;car.userData.speedNow=5;
  let gap=Infinity;for(let i=0;i<440;i++){__trafficTestTick(.02,28000+i*20);gap=Math.min(gap,car.position.z-pc.position.z)}
  if(gap<car.userData.halfL+(pc.userData.halfL||2.25)*pc.scale.z-.05)throw Error('AI vehicle crossed parked player car '+gap);
  parked={gap,carHalfL:car.userData.halfL,playerHalfL:pc.userData.halfL*pc.scale.z};pc.visible=false;
 }
 return {cars,busshot,busStats,traffic:{min,inside,unchanged,resumed,stoppedAt,after,walkSolid,walker,parked},count:api?.limit,active:api?.active.size};
 }""",old)
 # Bus route callback check at route index zero with visible player on first path.
 if not old:
  bt=page.evaluate("""()=>{
  const W=LuxWorld,A=LuxCityActivity570,b=A.bus,r=A.route;
  W.cars.filter(v=>v!==b).forEach(v=>{v.visible=false;v.userData.route=null});
  W.npcs.forEach(p=>p.visible=false);
  let p=r[0],q=r[1],dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);if(d<.1)throw Error('Short first bus segment');
  b.position.set(p.x,0,p.z);b.rotation.y=Math.atan2(dx,dz)+Math.PI;b.visible=true;
  const ux=dx/d,uz=dz/d;W.player.position.set(p.x+ux*(d+2),0,p.z+uz*(d+2));W.player.visible=true;
  let min=Infinity,hit=false;
  for(let i=0;i<500;i++){__busTestTick(.02);min=Math.min(min,Math.hypot(W.player.position.x-b.position.x,W.player.position.z-b.position.z));if(LuxRoadSafety73.containsPoint(b,W.player.position.x,W.player.position.z,.4))hit=true}
  if(hit)throw Error('Bus drove through player');
  const stopResults=[];for(const stop of A.stops){b.position.set(stop.x,.055,stop.z);b.rotation.y=stop.heading+Math.PI;b.userData.currentStop=stop;b.userData.busStopOpen=true;
  W.player.position.set(stop.platformX,0,stop.platformZ);W.player.visible=true;
  LuxLife.state.cash=20000;const boarded=LuxTransit800.board();if(!boarded||!LuxTransit800.riding||W.player.visible)throw Error('Bus boarding failed at '+stop.id);
  __busPassengerTick();LuxTransit800.requestExit();b.userData.busStopOpen=false;__busPassengerTick();b.userData.busStopOpen=true;__busPassengerTick();
  const exited=!LuxTransit800.riding&&W.player.visible&&Math.hypot(W.player.position.x-stop.platformX,W.player.position.z-stop.platformZ)<.02;
  if(!exited)throw Error('Bus exit did not restore platform position at '+stop.id);stopResults.push({id:stop.id,boarded,exited,platformError:Math.hypot(W.player.position.x-stop.platformX,W.player.position.z-stop.platformZ)})}
  return {min,hit,routePoints:r.length,stops:A.stops.length,boarded:stopResults.every(s=>s.boarded),exited:stopResults.every(s=>s.exited),stopResults}
  }""")
  result['busTraffic']=bt
 assert not problems,problems
 label=('touch' if mobile else 'desktop')+('-before' if old else '-after')
 for i,c in enumerate(result['cars']):
  (out/(label+'-car'+str(i)+'.png')).write_bytes(base64.b64decode(c.pop('carshot').split(',')[1]))
 (out/(label+'-bus.png')).write_bytes(base64.b64decode(result.pop('busshot').split(',')[1]))
 result['ringNPC']=ringNPC
 result['assets']=assets;print(label,json.dumps(result),flush=True);ctx.close()
 return {label:result}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 data={}
 for mobile in ([False] if os.environ.get('ONLY_DESKTOP') else [False,True]):
  for old in ([False] if os.environ.get('AFTER_ONLY') else [True,False]):data.update(run(browser,mobile,old))
 browser.close()
 (out/'results.json').write_text(json.dumps(data,indent=2))
