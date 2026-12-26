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
    src=((before if old else root)/name).read_text().replace('window.LuxControlContract620=', 'window.__testStep84=stepWorld;window.LuxControlContract620=',1)
    return route.fulfill(content_type='text/javascript',body=src)
   if name in ['city-life-v860.js','city-activity-v560.js','transit-v800.js']:
    src=((before if old else root)/name).read_text()
    if name=='city-life-v860.js':src=src.replace('W.registerTick(cityTick)','W.registerTick(window.__trafficTestTick=cityTick)')
    elif name=='city-activity-v560.js':src=src.replace('W.registerTick(dt=>{','W.registerTick(window.__busTestTick=dt=>{',1)
    else:src=src.replace('W.registerTick?.(()=>{','W.registerTick?.(window.__busPassengerTick=()=>{',1)
    return route.fulfill(content_type="text/javascript",body=src)
   if old and name in ['world-graphics-v920.js','index.html','transit-visual-v970.js','traffic-lanes-v1140.js','player-collision-v860.js','municipal-services-v510.js','delivery-service-v510.js','vehicle-lod-v1120.js','vehicle-premium-v960.js','vehicle-cabin-v860.js','vehicle-rebuild-v720.js','collision-v500.js','game-core-v711.js']:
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
 report=page.evaluate("""()=>{
 const W=LuxWorld,C=LuxCollision500,b=LuxPremium940.ringBlocks.find(b=>Math.abs(b.rot)<.1)||LuxPremium940.ringBlocks[0],cs=Math.cos(b.rot),sn=Math.sin(b.rot),w=b.stats.w,d=b.stats.d,u=w/2-.15,v=d/2+2.0;
 const start=[b.x+u*cs+v*sn,0,b.z-u*sn+v*cs],target=[b.x+u*cs,b.z-u*sn];
 LuxLife.state.hour=12;LuxLife.state.minute=0;
 function probe(routed){
  const p=new W.THREE.Group();p.position.set(...start);p.userData={dir:-Math.sign(cs)||1,side:1,baseZ:p.position.z,routineExcluded:true};
  if(routed)Object.assign(p.userData,{route:[[start[0],start[2]],target],routeIndex:0,densityIndex:0,walkSpeed:1.3,pause:0,pauseEvery:99,steps:0});
  W.npcs.push(p);let enteredBuffer=false,enteredWall=false,first=null,maxStep=0,routeChanged=false,previous=p.position.clone();
  for(let i=0;i<200;i++){
   window.__testStep84(.02,1000+i*20,false);maxStep=Math.max(maxStep,p.position.distanceTo(previous));previous.copy(p.position);
   if(C.blockedRing(p.position.x,p.position.z,.54)){enteredBuffer=true;if(!first)first={frame:i,x:p.position.x,z:p.position.z,route:!!p.userData.route}}
   if(C.blockedRing(p.position.x,p.position.z,.001))enteredWall=true;
   if(!!p.userData.route!==routed)routeChanged=true;
  }
  const end=p.position.toArray(),moved=Math.hypot(end[0]-start[0],end[2]-start[2]);W.npcs.splice(W.npcs.indexOf(p),1);
  return{routed,start,end,moved,maxStep,enteredBuffer,enteredWall,first,routeChanged};
 }
 return{legacy:probe(false),routed:probe(true),wall:{x:b.x,z:b.z,w,d,rot:b.rot}};
 }""")
 print(('baseline' if old else 'candidate'),mobile,report,flush=True)
 assert not problems,problems
 ctx.close();return report
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';report[kind]={}
  for old in [True,False]:
   result=run(browser,mobile,old);report[kind]['baseline' if old else 'candidate']=result
   assert not result['legacy']['enteredBuffer'] and not result['legacy']['enteredWall'] and result['legacy']['maxStep']<=.030 and result['legacy']['moved']>.1
   assert not result['routed']['enteredWall'] and result['routed']['moved']>.1
   if old:
    if os.environ.get('EXPECT_LEGACY_DEFECT')=='1':assert result['routed']['enteredBuffer'] and result['routed']['maxStep']>.045,result
   else:assert not result['routed']['enteredBuffer'] and result['routed']['maxStep']<=.030,result
 browser.close()
 (out/'npc-ownership-report.json').write_text(json.dumps(report,indent=2))
