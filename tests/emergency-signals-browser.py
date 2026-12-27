"""Actual curved-road fire response with real paved surface rays and full world ticks."""
import base64,json,os,threading,hashlib
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
print('START TEST',flush=True)
ROOT=Path(__file__).resolve().parents[1]
THREE=Path(os.environ['THREE_BUILD'])
OUT=Path(os.environ['LUX_STREET_OUTPUT']);OUT.mkdir(parents=True,exist_ok=True)
BASE=ROOT
sdk=(ROOT/'tests/civic-fixture-v74.mjs').read_bytes()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start()
def run(browser,mobile,previous=False):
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
   names={'index.html','emergency-v501.js','streetscape-v11570.js'}
   if previous and name in names:body=(BASE/name).read_text()
   elif name in ['game-core-v711.js','performance-v740.js','performance-governor-v1080.js','emergency-v501.js']:body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace('window.LuxControlContract620=', 'window.__testStep87=stepWorld;window.LuxControlContract620=',1)
   elif name=='performance-v740.js':body=body.replace('function lod(now){','window.__testLod74087=lod;function lod(now){',1)
   elif name=='performance-governor-v1080.js':body=body.replace('function lod(now){','window.__testLod108087=lod;function lod(now){',1)
   elif name=='emergency-v501.js':body=body.replace('setInterval(()=>create(),9000);','/* test fixture: no unrequested random incident */',1)
   return route.fulfill(content_type='text/html' if name=='index.html' else 'text/javascript',body=body)
   return route.continue_()
  route.abort()
 ctx.route('**/*',intercept)
 page=ctx.new_page();problems=[]
 page.on('console',lambda msg:problems.append(msg.text) if 'Shader Error' in msg.text or 'VALIDATE_STATUS' in msg.text else None)
 page.on('pageerror',lambda e:problems.append(str(e)))
 page.add_init_script("""(() => {localStorage.setItem('luxcity_emergency_v438',JSON.stringify({completed:{Polizist:2,Feuerwehr:4,Rettungsdienst:1},total:7}));let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')?0:raf(fn);})()""")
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



 if not previous:page.wait_for_function("!!window.LuxEmergencyAccess115",timeout=60000)
 mode='touch' if mobile else 'desktop';tag='before' if previous else 'after'
 page.wait_for_function("!!window.LuxEmergencySignal117&&!!window.LuxAudio840&&!!LuxEmergency501.fleet.Feuerwehr.v.userData.fireLights117&&!!LuxEmergency501.fleet.Polizist.v.userData.blueLights117&&!!LuxEmergency501.fleet.Rettungsdienst.v.userData.blueLights117",timeout=65000)
 assert page.evaluate("LuxAudio840.emergencySiren117.context")=='not-created'
 sound=page.locator('#sound840')
 if not sound.is_visible():page.locator('#luxMenuToggle').click(timeout=15000)
 if mobile:sound.tap(timeout=30000)
 else:sound.click(timeout=30000)
 page.wait_for_function('LuxAudio840.active',timeout=15000)
 assert page.evaluate('LuxAudio840.emergencySiren117.target')==0
 # Real registered world ticks, existing route geometry and real car meshes; controlled
 # encounter fixture keeps unrelated traffic away without altering source/world geometry.
 audio=page.evaluate("""()=>{const W=LuxWorld,E=LuxEmergency501,H=LuxEmergencySignal117,old=Math.random;W.player.position.set(0,0,-180);Math.random=()=>0;let m=E.dispatch('Polizist');Math.random=old;let f=E.fleet.Polizist;W.player.position.set(f.base.x+6,0,f.base.z+5);window.__stepTime117=performance.now()+1000;for(let i=0;i<4;i++)window.__testStep87(.03,window.__stepTime117+=30,false);return{dispatch:!!m,active:H.active(f),audio:LuxAudio840.emergencySiren117};}""")
 page.wait_for_timeout(220)
 near=page.evaluate("""()=>{window.__testStep87(.03,window.__stepTime117+=30,false);return LuxAudio840.emergencySiren117}""");assert near['job']=='Polizist' and near['target']>0 and near['context']=='running',near
 if mobile:sound.tap(timeout=10000)
 else:sound.click(timeout=10000)
 page.wait_for_timeout(150)
 muted=page.evaluate('LuxAudio840.emergencySiren117');assert muted['target']==0 and muted['quiet'] and abs(muted['gain'])<.001,muted
 if mobile:sound.tap(timeout=10000)
 else:sound.click(timeout=10000)
 page.wait_for_timeout(150)
 page.evaluate('window.__testStep87(.03,window.__stepTime117+=30,false)')
 page.evaluate("dispatchEvent(new PageTransitionEvent('pagehide'))");page.wait_for_timeout(150);hidden=page.evaluate('LuxAudio840.emergencySiren117');assert hidden['target']==0 and hidden['quiet'] and abs(hidden['gain'])<.001,hidden
 page.evaluate("dispatchEvent(new PageTransitionEvent('pageshow'))")
 page.wait_for_timeout(150)
 page.evaluate('window.__testStep87(.03,window.__stepTime117+=30,false)')
 restored=page.evaluate('LuxAudio840.emergencySiren117');assert restored['target']>0 and not restored['quiet'],restored
 page.evaluate('LuxWorld.player.position.set(-450,0,-450)');page.wait_for_timeout(150);page.evaluate('window.__testStep87(.03,window.__stepTime117+=30,false)')
 page.wait_for_timeout(120)
 far=page.evaluate('LuxAudio840.emergencySiren117');assert far['target']==0 and abs(far['gain'])<.001,far
 result={'audio':dict(initial=audio,near=near,muted=muted,hidden=hidden,restored=restored,far=far),'lights':[]}
 def shot(job,phase):
  b=page.evaluate("""({job})=>{const W=LuxWorld,f=LuxEmergency501.fleet[job];W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.camera.position.set(f.v.position.x+7,4.0,f.v.position.z+7);W.camera.lookAt(f.v.position.x,1.3,f.v.position.z);W.renderer.render(W.scene,W.camera);return W.renderer.domElement.toDataURL()}""",{'job':job});(OUT/f'{mode}-{job}-{phase}.png').write_bytes(base64.b64decode(b.split(',',1)[1]))
 def time_of_day(job,hour):
  return page.evaluate("""({job,hour})=>{const f=LuxEmergency501.fleet[job];const state=f.state;f.state='scene';f.wait=Date.now()+120000;for(let i=0;i<150;i++){LuxLife.state.hour=hour;LuxLife.state.minute=0;if(i===0)LuxDayNight720.calc();window.__testStep87(.06,window.__stepTime117+=60,false)}LuxLife.state.hour=hour;LuxLife.state.minute=0;LuxDayNight720.calc();LuxAtmosphere780.update?.(.06);f.state=state;f.signalTime117=0;window.__testStep87(.016,window.__stepTime117+=16,false);return{hour,sky:LuxWorld.scene.background.getHexString(),sun:LuxWorld.sun.intensity};}""",{'job':job,'hour':hour})
 for job in ['Polizist','Rettungsdienst','Feuerwehr']:
  # Start each new real mission through the actual dispatch API; prior mission completed
  # via controlled test setup. No arbitrary changes written to save state.
  light=page.evaluate("""job=>{const E=LuxEmergency501,W=LuxWorld,H=LuxEmergencySignal117;for(const f of Object.values(E.fleet))if(f.job!==job){if(f.mission)f.mission.active=false;f.state='base';f.mission=null;}let f=E.fleet[job];if(f.state!=='out'){W.player.position.set(0,0,-180);let old=Math.random;Math.random=()=>0;const m=E.dispatch(job);Math.random=old;if(!m)return{ok:false};}W.player.position.set(-450,0,-450);const set=(a)=>Object.fromEntries(Object.entries(E.fleet).map(([k,b])=>[k,(b.v.userData.blueLights117||b.v.userData.fireLights117).map(m=>m.material.emissiveIntensity)]));f.signalTime117=0;window.__testStep87(.03,window.__stepTime117+=30,false);return{ok:true,on:set(),allMaterials:Object.values(E.fleet).map(g=>(g.v.userData.blueLights117||g.v.userData.fireLights117)[0].material.uuid),state:f.state};}""",job)
  assert light['ok'] and light['state']=='out' and len(set(light['allMaterials']))==3,light
  assert min(light['on'][job])>3 and all(max(v)<.2 for k,v in light['on'].items() if k!=job),light
  day=time_of_day(job,12);shot(job,'day-flash')
  page.evaluate("""job=>{const f=LuxEmergency501.fleet[job];LuxWorld.player.position.set(f.v.position.x+7,0,f.v.position.z+5)}""",job);page.wait_for_timeout(170);page.evaluate('window.__testStep87(.03,window.__stepTime117+=30,false)');page.wait_for_timeout(120);job_sound=page.evaluate('LuxAudio840.emergencySiren117');assert job_sound['job']==job and job_sound['target']>0 and job_sound['gain']>0,job_sound
  page.evaluate("""job=>{const f=LuxEmergency501.fleet[job];f.state='scene';f.wait=Date.now()+120000;window.__testStep87(.03,window.__stepTime117+=30,false)}""",job);page.wait_for_timeout(160);page.evaluate('window.__testStep87(.03,window.__stepTime117+=30,false)');page.wait_for_timeout(120);scene_sound=page.evaluate('LuxAudio840.emergencySiren117');assert scene_sound['target']==0 and abs(scene_sound['gain'])<.001,scene_sound
  page.evaluate("""job=>{LuxEmergency501.fleet[job].state='out';LuxWorld.player.position.set(-450,0,-450)}""",job)
  off=page.evaluate("""job=>{const f=LuxEmergency501.fleet[job];f.signalTime117=.17;window.__testStep87(.03,window.__stepTime117+=30,false);return(f.v.userData.blueLights117||f.v.userData.fireLights117).map(m=>m.material.emissiveIntensity)}""",job);assert max(off)<.2,off
  night=time_of_day(job,22);assert night['sun']<day['sun']*.35,(day,night)
  shot(job,'night-flash')
  # Same-camera exact actual render pair; no advancing other game ticks.
  pair=page.evaluate("""job=>{const W=LuxWorld,f=LuxEmergency501.fleet[job],H=LuxEmergencySignal117;function render(phase){f.signalTime117=phase;H.readSignals(f,0);W.renderer.render(W.scene,W.camera);return W.renderer.domElement.toDataURL();}return{on:render(.03),off:render(.20)};}""",job)
  for phase,data in pair.items():(OUT/f'{mode}-{job}-night-diff-{phase}.png').write_bytes(base64.b64decode(data.split(',',1)[1]))
  a=Image.open(OUT/f'{mode}-{job}-night-diff-on.png').convert('RGB');b=Image.open(OUT/f'{mode}-{job}-night-diff-off.png').convert('RGB');diff=ImageChops.difference(a,b);changed=sum(max(px)>25 for px in diff.getdata());changed_ratio=changed/(a.width*a.height);assert 0<changed_ratio<.015,(job,changed_ratio)
  page.emulate_media(reduced_motion='reduce')
  steady=page.evaluate("""job=>{const f=LuxEmergency501.fleet[job],H=LuxEmergencySignal117;return Array.from({length:25},()=>H.readSignals(f,.05))}""",job);assert all(x['steady'] and not x['flash'] and x['intensity']==.60 for x in steady),steady
  page.emulate_media(reduced_motion='no-preference')
  no_return=page.evaluate("""job=>{const f=LuxEmergency501.fleet[job];f.state='return';if(f.mission)f.mission.active=false;window.__testStep87(.03,window.__stepTime117+=30,false);return(f.v.userData.blueLights117||f.v.userData.fireLights117).map(m=>m.material.emissiveIntensity)}""",job);assert max(no_return)<.2,no_return
  result['lights'].append({'job':job,'on':light,'off':off,'return':no_return,'day':day,'night':night,'audio':job_sound,'sceneAudio':scene_sound,'flashAreaRatio':changed_ratio,'reducedMotionSteady':True})
 result['reserve']=page.evaluate("""()=>{let found=[];for(const r of [LuxEmergencyVehicles980.root,LuxFirePremium950.root])r.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:[o.material])if(m?.emissive&&['1688ff','1786ff'].includes(m.emissive.getHexString()))found.push(m.emissiveIntensity)});return found}""");assert result['reserve'] and max(result['reserve'])<.2,result['reserve']
 print('audio-lights passed',mode,flush=True)
 (OUT/f'{mode}-signals.json').write_text(json.dumps(result,indent=2)); assert not problems,problems
 ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']);report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';report[kind]=run(browser,mobile)
 browser.close();(OUT/'emergency-signals-qa.json').write_text(json.dumps(report,indent=2))
