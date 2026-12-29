"""Fixed walk/drive performance and vehicle-contact-shade diagnosis through local actual entry."""
import base64,json,os,threading,hashlib,datetime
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
 timestamp=(datetime.datetime.now(datetime.timezone.utc)-datetime.timedelta(minutes=5)).strftime('%d%H%MZ')
 reports={k:f'METAR ELLX {timestamp} {body}=' for k,body in {'rain':'23010KT 9999 -RA SCT006 BKN009 06/05 Q1020 TEMPO 4500 BKN007','snow':'18007KT 0600 +SN OVC003 M02/M03 Q1012','clear':'00000KT CAVOK 06/05 Q1020 TEMPO 1000 SN','fog':'VRB02KT 0300 FZFG VV002 M01/M01 Q1020'}.items()}
 source={'mode':'error' if mobile else 'rain','calls':0}
 ctx=browser.new_context(viewport={'width':844 if mobile else 1050,'height':390 if mobile else 640},has_touch=mobile)
 def intercept(route):
  url=route.request.url
  if url.startswith('https://cdn.jsdelivr.net/npm/three@0.180.0/build/'):
   f=THREE/urlparse(url).path.rsplit('/',1)[-1]
   if f.is_file():return route.fulfill(content_type='text/javascript',body=f.read_bytes(),headers={'Access-Control-Allow-Origin':'*'})
  if url=='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm':return route.fulfill(content_type='text/javascript',body=sdk,headers={'Access-Control-Allow-Origin':'*'})
  if url=='https://metapi.ana.lu/api/v1/metweb/metar/ELLX':
   source['calls']+=1
   if source['mode']=='error':return route.fulfill(status=503,json={'error':'fixture offline'},headers={'Access-Control-Allow-Origin':'*'})
   return route.fulfill(json={'result':[reports[source['mode']]]},headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith(f'http://127.0.0.1:{server.server_port}/'):
   name=urlparse(url).path.rsplit('/',1)[-1] or 'index.html'
   if name=='_qa141_skyline.js':return route.fulfill(content_type='text/javascript',body=(BASE/'district-skyline-v11564.js').read_bytes())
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
 if mobile:page.add_init_script("localStorage.setItem('lux_weather_findel_v143',JSON.stringify({raw:"+json.dumps(reports['snow'])+",lastFetch:Date.now()-300000}))")
 page.add_init_script("localStorage.setItem('lux_weather_beckerich_v560',JSON.stringify({current:{snowfall:999},state:'snow',lastFetch:Date.now()}))")
 page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='domcontentloaded',timeout=65000)
 print("after GOTO",flush=True)
 page.wait_for_function("!!window.LuxGameplay632&&!!window.LuxLife",timeout=30000)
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





 print('METEOLUX WEATHER QA START',flush=True)
 tag='touch' if mobile else 'desktop';page.wait_for_function("!!window.LuxWeather770&&!!window.LuxTrafficWeather770&&!!window.LuxAtmosphere780&&!!window.LuxRoadWear870",timeout=50000)
 page.wait_for_function("LuxWeather770.dataStatus==='cached'" if mobile else "LuxWeather770.dataStatus==='live'",timeout=20000)
 page.evaluate("""()=>{const W=LuxWorld;LuxLife.state.hour=12;LuxLife.state.minute=0;LuxGameplay632.rebaseClock();LuxDayNight720.calc();W.player.position.set(4,0,60);W.yaw=0;W.camera.position.set(4,3.8,53);W.camera.lookAt(4,1.3,60);W.camera.updateMatrixWorld(true)}""")
 def sample():return page.evaluate("""()=>{const A=LuxWeather770,W=LuxWorld,V=A.visual;return{state:A.state,status:A.dataStatus,observation:A.observation,observedAt:A.observedAt,lastFetch:A.lastFetch,button:document.getElementById('luxWeatherStatus143').textContent,precip:V.precip.visible,rain:V.rainLines.visible,puddles:V.puddles.filter(x=>x.visible).length,ground:W.ground.material.color.getHexString(),surface:A.surfaceState,grip:A.roadGrip,visibility:A.visibility,traffic:LuxTrafficWeather770.weatherFactor(),gap:LuxTrafficWeather770.gapFor(),sizes:{clouds:V.clouds.length,puddles:V.puddles.length,precip:V.precip.geometry.attributes.position.count,rain:V.rainLines.geometry.attributes.position.count}}}""")
 initial=sample();assert initial['state']==('snow' if mobile else 'rain') and initial['status']==('cached' if mobile else 'live'),initial
 metrics={'initial':initial};counts=initial['sizes']
 def setmode(mode):
  source['mode']=mode;ok=page.evaluate('LuxWeather770.refresh()');return ok,sample()
 def shot(name):
  raw=page.evaluate("""()=>{const W=LuxWorld;window.__testStep87(.033,performance.now(),false);W.renderer.render(W.scene,W.camera);return W.renderer.domElement.toDataURL()}""");(OUT/f'{tag}-{name}.png').write_bytes(base64.b64decode(raw.split(',',1)[1]))
 for mode in ['rain','snow','clear','fog']:
  ok,m=setmode(mode);assert ok and m['status']=='live' and m['state']==mode and m['sizes']==counts,(mode,m);assert m['observedAt'] and m['lastFetch'] and m['observation']['source']=='MeteoLux · Luxemburg-Findel'
  if mode=='rain':assert m['rain'] and not m['precip'] and m['puddles']>0 and m['grip']==.76 and m['traffic']==.76 and m['observation']['current']['temperature_2m']==6,m
  elif mode=='snow':assert m['precip'] and not m['rain'] and m['ground']=='e7edf3' and m['surface']['snowCover'] and m['surface']['snowMapSize']==[320,320] and m['grip']==.58 and m['traffic']==.56,m
  elif mode=='clear':assert not m['precip'] and not m['rain'] and m['ground']=='709653' and not m['surface']['snowCover'] and m['surface']['hasGrass'] and m['grip']==1 and m['traffic']==1,m
  elif mode=='fog':assert not m['precip'] and not m['rain'] and m['visibility']==245 and m['grip']==.82,m
  if mode in ['rain','snow']:shot(mode)
  metrics[mode]=m
  print(tag,mode,m['observation']['label'],m['observedAt'],m['status'],flush=True)
 page.locator('#luxMenuToggle').click(timeout=30000);page.locator('#luxWeatherStatus143').click(timeout=30000);assert 'Letzte amtliche Beobachtung' in page.locator('#wxObs143').inner_text();assert 'Luxemburg' in page.locator('#modalBody').inner_text() and 'Beckerich' in page.locator('#modalBody').inner_text();page.screenshot(path=str(OUT/f'{tag}-weather-source.png'));page.locator('#x').click(timeout=30000)
 source['mode']='error';ok,cached=setmode('error');assert not ok and cached['status']=='cached' and cached['state']=='fog' and cached['observedAt']==metrics['fog']['observedAt'] and '(zuletzt)' in cached['button'],cached;metrics['cached']=cached
 # Advance only this isolated test context's wall clock, never user/game time.
 def at_age(minutes):
  r=page.evaluate("""async m=>{const original=Date.now,obs=LuxWeather770.observedAt;Date.now=()=>obs+m*60000;try{const ok=await LuxWeather770.refresh();return{ok,state:LuxWeather770.state,status:LuxWeather770.dataStatus,observed:LuxWeather770.observedAt,button:document.getElementById('luxWeatherStatus143').textContent,grip:LuxWeather770.roadGrip,rain:LuxWeather770.visual.rainLines.visible,snow:LuxWeather770.visual.precip.visible}}finally{Date.now=original}}""",minutes);return r
 stale=at_age(90);assert stale['status']=='stale' and 'zuletzt' in stale['button'] and stale['state']=='fog',stale;metrics['stale']=stale
 expired=at_age(130);assert expired['status']=='unavailable' and expired['state']=='unknown' and not expired['rain'] and not expired['snow'] and expired['grip']==1 and 'Nicht verfügbar' in expired['button'],expired;metrics['expired']=expired
 source['mode']='rain';n=source['calls'];assert page.evaluate("Promise.all([LuxWeather770.refresh(),LuxWeather770.refresh(),LuxWeather770.refresh()]).then(a=>a.every(Boolean))");assert source['calls']-n==1;metrics['coalescedCalls']=source['calls']-n
 assert sample()['state']=='rain' and sample()['status']=='live';saved=page.evaluate("JSON.parse(localStorage.getItem('lux_weather_findel_v143'))");assert saved['raw']==reports['rain'] and saved['lastFetch']>0;metrics['cache']=saved
 assert not problems,problems;metrics['problems']=problems;metrics['fetches']=source['calls'];(OUT/f'{tag}-qa.json').write_text(json.dumps(metrics,indent=2));print('RESULT',tag,json.dumps(metrics)[:2500],flush=True);ctx.close()
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 for mobile in ([False] if os.environ.get('LUX_ONLY_DESKTOP')=='1' else [True] if os.environ.get('LUX_ONLY_TOUCH')=='1' else [False,True]):run(br,mobile,False)
 br.close()
