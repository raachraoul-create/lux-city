"""Actual premium building footprints, local fake auth, desktop/touch; no production writes."""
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
   if old and name in ['player-car-v840.js','world-graphics-v920.js','index.html','transit-visual-v970.js','traffic-lanes-v1140.js','player-collision-v860.js','municipal-services-v510.js','delivery-service-v510.js','vehicle-lod-v1120.js','vehicle-premium-v960.js','vehicle-cabin-v860.js','vehicle-rebuild-v720.js','collision-v500.js','game-core-v711.js']:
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
 const W=LuxWorld,C=LuxCollision500,G=LuxGraphics930,E=G.elevation91.report(),data=E.siteData.filter(s=>s.premium),boxes=W.premiumHouseFootprints||[],circles=G.newObstacles;
 const results=[];
 for(const h of data){
  const c=Math.cos(h.rot),s=Math.sin(h.rot),loc=(u,v)=>[h.x+u*c+v*s,h.z-u*s+v*c],circle=circles.find(o=>Math.abs(o.x-h.x)<.001&&Math.abs(o.z-h.z)<.001),box=boxes.find(o=>Math.abs(o.x-h.x)<.001&&Math.abs(o.z-h.z)<.001);
  const corners=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([u,v])=>{const [x,z]=loc(u*(h.w/2-.02),v*(h.d/2-.02));return{blocked:C.blockedStatic(x,z,.01),house:C.blockedHouse(x,z,.01),premium:C.blockedPremium?.(x,z,.01)||false}});
  const samples=[];for(const [u,v]of [[0,h.d/2+.9],[0,-h.d/2-.9],[h.w/2+.9,0],[-h.w/2-.9,0]]){const [x,z]=loc(u,v);samples.push({blocked:C.blockedStatic(x,z,.55),premium:C.blockedPremium?.(x,z,.55)||false,walk:W.hit(x,z)})}
  const wallDepth=C.solidVehicleDepth?.(...loc(0,h.d/2+2.25),h.rot,1.05,2.4)||0,clearDepth=C.solidVehicleDepth?.(...loc(0,h.d/2+2.65),h.rot,1.05,2.4)||0;
  results.push({site:{x:h.x,z:h.z,w:h.w,d:h.d,h:h.h,rot:h.rot},circle:circle?{x:circle.x,z:circle.z,r:circle.r,marked:!!circle.premiumHouseBox}:null,box:box||null,corners,samples,wallDepth,clearDepth});
 }
 return{homes:data.length,boxes:boxes.length,results,world:{houses:W.houseSites.map(h=>({x:h.x,z:h.z,w:h.w,d:h.d,h:h.h,rot:h.rot})),ring:W.ringBuildingFootprints,roads:W.ringFootpaths,stops:LuxCityActivity570.stops.map(q=>({x:q.x,z:q.z,id:q.id})),otherBoxes:C.boxes().filter(q=>!q.premiumHouse)},obstacles:W.obstacles.map(({x,z,r,legacyHouse,ringBlockBox})=>({x,z,r,legacyHouse:!!legacyHouse,ringBlockBox:!!ringBlockBox}))}
 }""")
 print(('baseline' if old else 'candidate'),mobile,'houses',report['homes'],'boxes',report['boxes'],'corner misses',sum(not c['blocked'] for r in report['results'] for c in r['corners']),'old blocked approaches',sum(t['blocked'] for r in report['results'] for t in r['samples']),flush=True)
 assert not problems,problems
 ctx.close();return report
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';a=run(browser,mobile,False);b=run(browser,mobile,True);assert a['homes']==b['homes']==(22 if mobile else 38);assert a['boxes']==a['homes'] and b['boxes']==0
  for r in (a,b):r['obstacles'].sort(key=lambda o:(o.get('x',0),o.get('z',0),o.get('r',-1),o['legacyHouse'],o['ringBlockBox']))
  assert a['world']==b['world'] and a['obstacles']==b['obstacles'],(kind,'other world changed')
  for aa,bb in zip(a['results'],b['results']):
   assert aa['site']==bb['site'] and {k:v for k,v in aa['circle'].items() if k!='marked'}=={k:v for k,v in bb['circle'].items() if k!='marked'}
   assert aa['circle']['marked'] and not bb['circle']['marked'];h=aa['site'];box=aa['box']
   assert abs(box['hx']-(h['w']/2+.10))<1e-8 and abs(box['hz']-(h['d']/2+.10))<1e-8 and box['rot']==h['rot']
   assert all(c['blocked'] and c['house'] and c['premium'] for c in aa['corners']);assert all(not t['premium'] for t in aa['samples'])
   assert aa['wallDepth']>.05
  assert sum(t['blocked'] for r in a['results'] for t in r['samples'])<sum(t['blocked'] for r in b['results'] for t in r['samples'])
  report[kind]={'candidate':a,'baseline':b}
 browser.close();(out/'premium-footprint-report.json').write_text(json.dumps(report,indent=2))
