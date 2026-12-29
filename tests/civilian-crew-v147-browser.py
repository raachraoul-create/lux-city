"""Normal game civilian mission end-to-end from actual verified house approaches, desktop and touch."""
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
 source={'mode':'clear','calls':0}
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
 page.add_init_script("""(() => {window.__crewAudioQA={contexts:[]};const Native=window.AudioContext;window.AudioContext=class extends Native{constructor(...a){super(...a);this.qaGains=[];__crewAudioQA.contexts.push(this)}createGain(){const g=super.createGain();this.qaGains.push(g);return g}};__crewAudioQA.sample=()=>{const c=__crewAudioQA.contexts[0],g=c?.qaGains[0];if(!g)return 0;if(!g.qaAnalyser){g.qaAnalyser=c.createAnalyser();g.qaAnalyser.fftSize=2048;g.connect(g.qaAnalyser)}const b=new Float32Array(2048);g.qaAnalyser.getFloatTimeDomainData(b);return Math.sqrt(b.reduce((s,x)=>s+x*x,0)/b.length)};window.__profile={};window.__renderTimes=[];window.__runLoop=false;localStorage.setItem('luxcity_emergency_v438',JSON.stringify({completed:{Polizist:2,Feuerwehr:4,Rettungsdienst:1},total:7}));let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')&&!window.__runLoop?(window.__loop=fn,0):raf(fn);})()""")
 print("before GOTO",flush=True)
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





 print('CIVILIAN CREW QA START',flush=True)
 page.wait_for_function('!!LuxResidentialAccess129?.ready&&!!LuxResidentialFoot134?.ready&&!!LuxEmergency501?.crew147&&!!LuxAudio840',timeout=65000)
 page.evaluate("""()=>{LuxLife.state.hour=12;LuxLife.state.minute=0;LuxGameplay632.rebaseClock();LuxDayNight720.calc();window.__crewQA={t:performance.now()+1000,frames:0,maxStep:0,walkMax:0,vehicleMax:0,staticHits:0,walkStaticHits:0,lights:false,siren:false,prev:null,stage:[]};}""")
 sound=page.locator('#sound840');assert sound.is_visible();sound.tap(timeout=30000) if mobile else sound.click(timeout=30000)
 page.wait_for_function('LuxAudio840.active&&LuxAudio840.detailState.loaded',timeout=30000)
 # Inspect planned real approaches for both service jobs; every approach is from existing residential plan, not teleported geometry.
 options=page.evaluate("""async()=>{const {civilianPath147}=await import('./civilian-crew-v115147.js'),W=LuxWorld,E=LuxEmergency501,A=LuxResidentialAccess129.plan.accepted;return A.map(p=>({id:p.id,road:p.road,path:Object.fromEntries(['Polizist','Rettungsdienst'].map(job=>{let f=E.fleet[job],plan=E.serviceRoadPlan115(f,{x:p.crossing.x,z:p.crossing.z});let path=plan?civilianPath147(W,p,f,plan):null;return[job,path?{start:path.start,target:path.target,dist:path.dist,routeLength:plan.actual.distance}:null]}))}))}""");print('verified projected paths',sum(bool(x['path']['Polizist']) for x in options),sum(bool(x['path']['Rettungsdienst']) for x in options),flush=True)
 assert any(x['path']['Polizist'] for x in options) and any(x['path']['Rettungsdienst'] for x in options),options
 tag='touch' if mobile else 'desktop';reports=[]
 old=page.evaluate("()=>({stats:JSON.stringify(LuxEmergency501.stats),stored:localStorage.getItem('luxcity_emergency_v438'),npcs:LuxWorld.npcs.length,cars:LuxWorld.cars.length,roads:JSON.stringify(LuxRoadNetwork1200.roadPaths).length,colliders:LuxCollision500.boxes().length})")
 for job,prefer in [('Polizist',44),('Rettungsdienst',39)]:
  voiceBefore=page.evaluate('LuxAudio840.serviceVoiceState.spoken')
  chosen=next((x for x in options if x['id']==prefer and x['path'][job]),None) or min((x for x in options if x['path'][job]),key=lambda x:x['path'][job]['routeLength'])
  start=page.evaluate("""({job,id})=>{const W=LuxWorld,E=LuxEmergency501,A=LuxResidentialAccess129.plan.accepted.find(q=>q.id===id);W.player.position.set(A.crossing.x+A.crossing.nx*8+A.crossing.tx*8,0,A.crossing.z+A.crossing.nz*8+A.crossing.tz*8);const m=E.dispatch(job);if(!m)return{ok:false};let p=m.civilianApproach;if(!p)return{ok:false,legacy:true};W.player.position.set(p.origin[0]+p.dir[0]*2.7+p.normal[0]*5,0,p.origin[1]+p.dir[1]*2.7+p.normal[1]*5);const f=E.fleet[job];window.__crewQA={t:performance.now()+1000,frames:0,maxStep:0,walkMax:0,vehicleMax:0,staticHits:0,walkStaticHits:0,lights:false,siren:false,prev:null,stage:[],duration:0,maxMs:0,stall:0,lastIdx:-1};return{ok:true,house:p.id,routePoints:f.route.length,target:[m.x,m.z],base:f.base,door:p.origin,job}}""",{'job':job,'id':chosen['id']});assert start['ok'],start;print('dispatch',job,start,flush=True)
  def phase():return page.evaluate("""job=>{const E=LuxEmergency501,f=E.fleet[job],m=E.missions.findLast(x=>x.job===job);return{state:f.state,idx:f.idx,position:f.v.position.toArray(),crew:E.crew147.active,status:m.status,active:m.active,crewResult:m.crewResult147||null,actors:E.crew147.actors.map(p=>({name:p.name,visible:p.visible,pos:p.position.toArray()})),voice:LuxAudio840.serviceVoiceState,signal:f.v.userData.activeSignal117,qa:{...__crewQA,prev:null}}}""",job)
  def run_steps(n,until=None):return page.evaluate("""({job,n,until})=>{const W=LuxWorld,E=LuxEmergency501,C=LuxCollision500,f=E.fleet[job],Q=window.__crewQA;let m=E.missions.findLast(x=>x.job===job);for(let i=0;i<n;i++){const prev=f.v.position.clone(),actors=E.crew147.actors.map(p=>({p,visible:p.visible,old:p.position.clone()})),st=performance.now();window.__testStep87(.033,Q.t+=33,false);const ms=performance.now()-st;Q.duration+=ms;Q.maxMs=Math.max(Q.maxMs,ms);Q.frames++;const moved=Math.hypot(f.v.position.x-prev.x,f.v.position.z-prev.z);Q.vehicleMax=Math.max(Q.vehicleMax,moved);if(moved>1e-6&&C.blockedStatic(f.v.position.x,f.v.position.z,1.05))Q.staticHits++;Q.lights||=!!f.v.userData.activeSignal117;Q.siren||=!!LuxAudio840.detailState.siren;if(moved<1e-7&&Q.lastIdx===f.idx&&(f.state==='out'||f.state==='return'))Q.stall++;else Q.stall=0;Q.lastIdx=f.idx;for(const a of actors){if(a.visible&&a.p.visible){const d=Math.hypot(a.p.position.x-a.old.x,a.p.position.z-a.old.z);Q.walkMax=Math.max(Q.walkMax,d);if(d>1e-6&&C.blockedStatic(a.p.position.x,a.p.position.z,.35))Q.walkStaticHits++}}const stage=E.crew147.active?.phase||f.state;if(Q.stage.at(-1)!==stage)Q.stage.push(stage);if(until&&stage===until)break;}return{state:f.state,crew:E.crew147.active?.phase||null,idx:f.idx,stall:Q.stall,frames:Q.frames,stage:Q.stage}}""",{'job':job,'n':n,'until':until})
  def shot(name,focus='crew'):
   data=page.evaluate("""({job,focus})=>{const W=LuxWorld,E=LuxEmergency501,R=W.renderer,C=W.camera,f=E.fleet[job],a=E.crew147.actors.find(p=>p.visible),target=focus==='crew'&&a?a.position:f.v.position;R.shadowMap.enabled=false;W.sun.castShadow=false;R.setPixelRatio(1);R.setSize(innerWidth,innerHeight,false);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();C.position.set(target.x+4.4,2.9,target.z+5.8);C.lookAt(target.x,1.05,target.z);C.updateMatrixWorld(true);R.render(W.scene,C);R.render(W.scene,C);R.getContext().finish();return {image:R.domElement.toDataURL(),calls:R.info.render.calls,tris:R.info.render.triangles}}""",{'job':job,'focus':focus});(OUT/(tag+'-'+job+'-'+name+'.png')).write_bytes(base64.b64decode(data.pop('image').split(',',1)[1]));return data
  # Actual automatic route driving with existing full city/collision tick. No vehicle position forced along the path.
  for i in range(24):
   s=run_steps(300,'start')
   if s['state']=='scene':break
   if s['stall']>1000:break
  print('arrival',job,phase(),flush=True);assert phase()['state']=='scene',phase()
  for i in range(3):
   s=run_steps(60,'out')
   if s['crew']=='out':break
  assert phase()['crew']['phase']=='out',phase();startShot=shot('Ausstieg','crew')
  for i in range(24):
   s=run_steps(240,'help')
   if s['crew']=='help':break
  print('help',job,phase(),flush=True);assert phase()['crew']['phase']=='help' and all(a['visible'] for a in phase()['actors']),phase()
  # The normal German dialogue uses actual browser AudioContext and real recorded output bus, at a nearby listener.
  page.wait_for_function('LuxAudio840.serviceVoiceState.loaded&&LuxAudio840.serviceVoiceState.spoken>'+str(voiceBefore),timeout=15000)
  voiceQA=page.evaluate("""async()=>{const c=__crewAudioQA.contexts[0],d=c.createMediaStreamDestination();c.qaGains[0].connect(d);const rec=new MediaRecorder(d.stream,{mimeType:'audio/webm;codecs=opus'}),chunks=[];rec.ondataavailable=e=>chunks.push(e.data);rec.start();let peak=0;for(let i=0;i<48;i++){await new Promise(r=>setTimeout(r,90));peak=Math.max(peak,__crewAudioQA.sample())}const done=new Promise(r=>rec.onstop=r);rec.stop();await done;const b=new Blob(chunks,{type:'audio/webm'}),u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=65536)s+=String.fromCharCode(...u.subarray(i,i+65536));return{peak,audio:btoa(s),spoken:LuxAudio840.serviceVoiceState.spoken}}""");assert voiceQA['peak']>.008,voiceQA['peak'];(OUT/(tag+'-'+job+'-dialogue.webm')).write_bytes(base64.b64decode(voiceQA.pop('audio')));helpShot=shot('Hilfe','crew')
  for i in range(5):
   s=run_steps(100,'back')
   if s['crew']=='back':break
  assert phase()['crew']['phase']=='back',phase();run_steps(120);backShot=shot('Rueckweg','crew')
  for i in range(30):
   s=run_steps(240,'return')
   if s['state']=='return':break
  boarded=phase();print('boarded',job,boarded,flush=True);assert boarded['state']=='return' and boarded['crewResult'] and boarded['crewResult']['walked']>10 and not any(a['visible'] for a in boarded['actors']),boarded
  if job=='Rettungsdienst':assert boarded['crewResult']['patientWalked']>10 and 'Patient eingestiegen' in boarded['crewResult']['stages'],boarded
  transportShot=shot('Transport','vehicle')
  for i in range(30):
   s=run_steps(300,'base')
   if s['state']=='base':break
   if s['stall']>1000:break
  done=phase();print('DONE',job,done,flush=True);assert done['state']=='base' and not done['active'] and done['qa']['staticHits']==0 and done['qa']['walkStaticHits']==0 and done['qa']['walkMax']<.10 and done['qa']['vehicleMax']<1 and done['qa']['lights'] and done['qa']['siren'],done
  reports.append({'start':start,'boarded':boarded,'done':done,'shots':[startShot,helpShot,backShot,transportShot],'voiceQA':voiceQA})
 after=page.evaluate("()=>({stats:JSON.stringify(LuxEmergency501.stats),stored:localStorage.getItem('luxcity_emergency_v438'),npcs:LuxWorld.npcs.length,cars:LuxWorld.cars.length,roads:JSON.stringify(LuxRoadNetwork1200.roadPaths).length,colliders:LuxCollision500.boxes().length})");assert after['stats']==old['stats'] and after['stored']==old['stored'] and after['npcs']==old['npcs']+2 and after['cars']==old['cars'] and after['roads']==old['roads'] and after['colliders']==old['colliders'],(old,after)
 result={'options':options,'reports':reports,'old':old,'after':after,'problems':problems};assert not problems,problems;(OUT/(tag+'-qa.json')).write_text(json.dumps(result,indent=2));print('RESULT',tag,'complete civilian service routes',flush=True);ctx.close()
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 for mobile in ([False] if os.environ.get('LUX_ONLY_DESKTOP')=='1' else [True] if os.environ.get('LUX_ONLY_TOUCH')=='1' else [False,True]):run(br,mobile,False)
 br.close()
