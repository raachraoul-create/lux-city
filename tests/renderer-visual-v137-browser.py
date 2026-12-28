"""Actual existing residential paving A/B against .130, local SDK fixture."""
import base64,json,os,threading,hashlib
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
print('START TEST',flush=True)
ROOT=Path(os.environ["LUX_ROOT"])
DRAFT=Path(os.environ.get('LUX_DRAFT_DIR',ROOT))
THREE=Path(os.environ['THREE_BUILD'])
OUT=Path(os.environ['LUX_STREET_OUTPUT']);OUT.mkdir(parents=True,exist_ok=True)
BASE=Path(os.environ.get('LUX_ARCH_BASE',ROOT))
sdk=(ROOT/'tests/civic-fixture-v74.mjs').read_bytes()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start()
def run(browser,mobile,previous,poses=None):
 print("BROWSER MODE",mobile,previous,flush=True)
 weather_case={"weather_code":0,"cloud_cover":8,"temperature_2m":12,"precipitation":0,"rain":0,"snowfall":0,"wind_speed_10m":8}
 ctx=browser.new_context(viewport={'width':844 if mobile else 1050,'height':390 if mobile else 640},has_touch=mobile)
 def intercept(route):
  url=route.request.url
  if url.startswith('https://cdn.jsdelivr.net/npm/three@0.180.0/build/'):
   f=THREE/urlparse(url).path.rsplit('/',1)[-1]
   if f.is_file():return route.fulfill(content_type='text/javascript',body=f.read_bytes(),headers={'Access-Control-Allow-Origin':'*'})
  if url=='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm':return route.fulfill(content_type='text/javascript',body=sdk,headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith('https://api.open-meteo.com/v1/forecast?'):return route.fulfill(json={'current':weather_case},headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith(f'http://127.0.0.1:{server.server_port}/'):
   name=urlparse(url).path.rsplit('/',1)[-1] or 'index.html'
   names={'index.html','road-network-v1090.js'}
   if name in names and os.environ.get('LUX136_BASELINE')=='1':body=(BASE/name).read_text()
   elif not previous and name in names:body=(DRAFT/name).read_text()
   elif previous and name in names and (BASE/name).is_file():body=(BASE/name).read_text()
   elif name in ['game-core-v711.js','render-budget-v1232.js','performance-v740.js','performance-governor-v1080.js','emergency-v501.js','city-life-v860.js']:body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace("if(typeof fn==='function')luxTicks.push(fn)", """if(typeof fn==='function'){const k=new Error().stack.split(String.fromCharCode(10))[2]||fn.toString().slice(0,160);luxTicks.push(function(...args){const st=performance.now();try{return fn(...args)}finally{const v=window.__profile[k]||[0,0,0],d=performance.now()-st;v[0]+=d;v[1]++;v[2]=Math.max(v[2],d);window.__profile[k]=v}})}""").replace('window.LuxControlContract620=', 'window.__testStep87=stepWorld;window.LuxControlContract620=',1)
   elif name=='render-budget-v1232.js':body=body.replace('const local=[],candidates=[],eye=camera.position;', 'const start=performance.now();const local=[],candidates=[],eye=camera.position;').replace('try{return original.call(this,scene,camera)}finally{for(const light of local)light.visible=true}', 'const pre=performance.now();try{return original.call(this,scene,camera)}finally{for(const light of local)light.visible=true;window.__renderTimes.push([pre-start,performance.now()-pre,candidates.length,local.length]);}')
   elif name=='performance-v740.js':body=body.replace('function lod(now){','window.__testLod74087=lod;function lod(now){',1)
   elif name=='performance-governor-v1080.js':body=body.replace('function lod(now){','window.__testLod108087=lod;function lod(now){',1)
   elif name=='emergency-v501.js':body=body.replace('setInterval(()=>create(),9000);','/* test fixture: no unrequested random incident */',1)
   elif name=='city-life-v860.js':body=body.replace('lights();setInterval(lights,500);','window.__testTrafficLights122=lights;lights();setInterval(lights,500);',1)
   return route.fulfill(content_type='text/html' if name=='index.html' else 'text/javascript',body=body)
   return route.continue_()
  route.abort()
 ctx.route('**/*',intercept)
 page=ctx.new_page();problems=[]
 page.on('console',lambda msg:problems.append(msg.text) if 'Shader Error' in msg.text or 'VALIDATE_STATUS' in msg.text else None)
 page.on('pageerror',lambda e:problems.append(str(e)))
 page.add_init_script("""(() => {window.__profile={};window.__renderTimes=[];window.__runLoop=false;localStorage.setItem('luxcity_emergency_v438',JSON.stringify({completed:{Polizist:2,Feuerwehr:4,Rettungsdienst:1},total:7}));let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')&&!window.__runLoop?(window.__loop=fn,0):raf(fn);})()""")
 print("before GOTO",flush=True)
 page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='domcontentloaded',timeout=65000)
 print("after GOTO",flush=True)
 lever=page.locator('#portalLever1500')
 if mobile:lever.tap(timeout=65000)
 else:lever.click(no_wait_after=True,timeout=65000)
 page.locator('#loginEmail').fill('Life@fixture.invalid');page.locator('#loginPass').fill('local-fixture-test')
 page.wait_for_function('!!window.LuxAccounts794',timeout=30000)
 button=page.locator('#loginBtn')
 if mobile:button.tap(timeout=65000)
 else:button.click(no_wait_after=True,timeout=65000)
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxDistrict11539 && !!window.LuxCivicSession74?.started&&LuxInteriors530.inside==='townhall'",timeout=100000)
 print('game-ready',flush=True)
 for attempt in range(3):
  try:
   if page.locator('#civAlias74').is_visible():break
   page.locator('#saveChar660').wait_for(state='visible',timeout=20000);page.locator('#saveChar660').click(timeout=30000)
   page.locator('#civAlias74').wait_for(state='visible',timeout=65000);break
  except Exception:
   print('ui retry',attempt, 'save visible',page.locator('#saveChar660').is_visible(),'problems',problems,flush=True)
   page.screenshot(path=str(OUT/f'ui-retry-{attempt}.png'))
 page.locator('#civAlias74').wait_for(state='visible',timeout=30000);page.locator('#civAlias74').fill('Alex Linden');page.locator('#civRegion74').select_option('germany');page.locator('#civStory74').select_option('job');page.locator('#civSuggest74').click();page.locator('#civConfirm74').click();page.locator('#civDone74').click()
 assert page.evaluate("""()=>{let I=LuxInteriors530,r=I.rooms.townhall;LuxWorld.player.position.set(r.exit.x,0,r.exit.z);return I.use()}""")
 page.wait_for_function("!LuxInteriors530.inside&&!LuxInteriors530.busy&&LuxDistrict11539.finish.masonrySource==='google-flow-limestone-B'",timeout=70000)




 page.wait_for_function('!!window.LuxRingCourts85&&!!window.LuxOutdoorShadows86&&!!window.LuxPropertyRealism720&&!!window.LuxResidentialYards1040&&!!window.LuxUrban810&&!!window.__testLod74087&&!!window.__testLod108087',timeout=70000)
 page.wait_for_function("!!window.LuxPremium940&&!!window.LuxAddresses580&&!!window.LuxVisual970&&!!LuxWorld.scene.getObjectByName('LuxCityGraphics930')",timeout=45000)
 page.wait_for_function("!!window.LuxNeighborhoodDetail95&&!!window.LuxPremiumGardens93&&!!window.LuxNeighborhoodInfill96",timeout=70000)
 page.wait_for_function("!!window.LuxMixedUse97?.homes?.length&&!!window.LuxAtmosphere780&&!!window.LuxWeather770&&!!window.LuxDayNight720",timeout=65000)
 page.wait_for_function("!!window.LuxRoadWear870?.features?.length&&!!window.LuxMixedUse97?.homes?.length&&!!window.LuxCitizenLife880&&!!window.LuxAIPeople720",timeout=65000)
 page.wait_for_function("!!window.LuxMixedUse97?.homes?.length&&!!window.LuxShopCourts105?.ready&&!!window.LuxNeighborhoodPedestrians100?.retailReady",timeout=65000)
 page.wait_for_function("!!LuxFirePremium950?.root&&!!LuxInteriors530?.rooms?.fire&&LuxFirePremium950.fireEngine===LuxEmergency501?.fleet?.Feuerwehr?.v",timeout=50000)
 page.wait_for_function("!!LuxFirePremium950.staticBatch112?.merged",timeout=30000)
 page.wait_for_function("!!window.LuxShelterAccess108?.ready",timeout=70000)

 page.wait_for_function("!!window.LuxTrafficLanes1200&&!!window.LuxAIParking760&&!!window.LuxEmergencyVehicles980",timeout=30000)
 print("all modules ready",flush=True)




 page.wait_for_function("!!window.LuxEmergencyAccess115?.ready&&!!window.LuxEmergencyBuildings880",timeout=60000)






 print('VISUAL START',flush=True)
 # Real keyboard and CDP touch interactions through the existing input handlers.
 if mobile:
  joy=page.locator('#joy850').bounding_box();cx=joy['x']+joy['width']/2;cy=joy['y']+joy['height']/2
  cdp=ctx.new_cdp_session(page)
  cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':cx,'y':cy,'id':1}]})
  cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':cx,'y':cy-35,'id':1}]})
  assert page.evaluate('LuxWorld.keys.w')==1
  cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
  assert page.evaluate('LuxWorld.keys.w')==0
 else:
  page.keyboard.down('w');assert page.evaluate('LuxWorld.keys.w')==1
  page.keyboard.up('w');assert page.evaluate('LuxWorld.keys.w')==0
 # Fixed identical state and camera: mimic old sizing path, then use new API.
 result=page.evaluate("""()=>{const W=LuxWorld,R=W.renderer,ratio=R.getPixelRatio(),width=innerWidth,height=innerHeight;const C=W.camera;
 W.player.position.set(4,0,60);C.position.set(4,3.8,53);C.lookAt(4,1.3,60);C.updateMatrixWorld(true);
 R.render(W.scene,C);R.render(W.scene,C);R.setPixelRatio(ratio);R.setSize(width,height,false);R.render(W.scene,C);let a=R.domElement.toDataURL(),ac=R.info.render.calls,at=R.info.render.triangles;
 let wrote=W.resizeRenderer(width,height,ratio);R.render(W.scene,C);let b=R.domElement.toDataURL(),bc=R.info.render.calls,bt=R.info.render.triangles;
 return{same:a===b,before:a,after:b,ac,bc,at,bt,wrote,scale:ratio,res:[R.domElement.width,R.domElement.height]}}""")
 assert not result['wrote'] and result['same'],{k:v for k,v in result.items() if k not in ['before','after']}
 mode='touch' if mobile else 'desktop'
 for key in ['before','after']:
  (OUT/f'v137-{mode}-visual-{key}.png').write_bytes(base64.b64decode(result.pop(key).split(',',1)[1]))
 # Existing real city NPC, newly spawned since social module boot, moved only in local fixture.
 page.evaluate("""()=>{const W=LuxWorld;let p=W.npcs[W.npcs.length-1];p.visible=true;p.userData.insideBusiness=false;delete p.userData.citizenName;delete p.userData.citizenJob;W.player.position.set(10,0,60);p.position.copy(W.player.position);p.position.x+=.1;window.__npc137=p}""")
 page.wait_for_function("LuxSocial630.target===window.__npc137 && document.getElementById('talk630').offsetHeight>=44",timeout=3000)
 def check_layout():
  return page.evaluate("""()=>{const t=document.getElementById('talk630'),p=document.getElementById('phoneTouch850'),a=t.getBoundingClientRect(),b=p?.getBoundingClientRect();return {text:t.textContent,label:t.getAttribute('aria-label'),height:a.height,width:a.width,inside:a.left>=0&&a.right<=innerWidth&&a.top>=0&&a.bottom<=innerHeight,overlap:!!(b&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)}}""")
 layout=check_layout();assert layout['inside'] and not layout['overlap'] and layout['height']>=44 and 'undefined' not in layout['text'] and layout['label']
 result['layout']=layout;page.screenshot(path=str(OUT/f'v137-{mode}-hud.png'))
 # A visible control must also receive input, not sit under the camera-look layer.
 talk=page.locator('#talk630')
 # World maintenance timers can move our real local fixture NPC out of range
 # during the portrait screenshot. Keep the fixture in speaking range.
 page.evaluate("""()=>{window.__qaKeepTarget=setInterval(()=>{let p=window.__npc137;p.visible=true;p.userData.insideBusiness=false;p.position.copy(LuxWorld.player.position);p.position.x+=.1},25)}""")
 page.wait_for_function("LuxSocial630.target===window.__npc137 && document.getElementById('talk630').offsetHeight>=44",timeout=6000)
 if mobile:talk.tap(timeout=8000)
 else:talk.click(timeout=3000)
 assert page.locator('#modal').is_visible() and 'undefined' not in page.locator('#modalBody').inner_text(),page.locator('#modalBody').inner_text()
 result['talkClick']=True
 if mobile:
  page.locator('#x').tap(timeout=5000)
  page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(300)
  assert page.locator('#luxRotate1180').is_visible(), 'Lux City deliberately keeps existing landscape-only gate'
  page.screenshot(path=str(OUT/'v137-touch-portrait-hud.png'))
  page.set_viewport_size({'width':844,'height':390});page.wait_for_timeout(300)
  assert not page.locator('#luxRotate1180').is_visible()
  page.wait_for_function("getComputedStyle(document.getElementById('talk630')).visibility==='visible' && document.getElementById('talk630').offsetHeight>=44",timeout=6000)
  result['rotationGate']=True
 page.evaluate('clearInterval(window.__qaKeepTarget)')
 result['touchOrKeyboard']=True
 (OUT/f'v137-{mode}-visual.json').write_text(json.dumps(result,indent=2));print('RESULT',mode,result,'problems',problems,flush=True)
 assert not problems,problems
 ctx.close()
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 for mobile in ([True] if os.environ.get('LUX_ONLY_TOUCH') else [False,True]):run(br,mobile,False)
 br.close()
