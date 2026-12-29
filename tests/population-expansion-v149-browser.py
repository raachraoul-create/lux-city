"""Native city population and no-route-reset regression with old/new same real game entry."""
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
   names={'index.html','road-network-v1090.js','traffic-lanes-v1140.js','urban-pedestrians-v115101.js','vehicle-rebuild-v720.js'}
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
 page.add_init_script("""(() => {Object.defineProperty(navigator,'hardwareConcurrency',{value:8});Object.defineProperty(navigator,'deviceMemory',{value:8});window.__profile={};window.__renderTimes=[];window.__runLoop=false;localStorage.setItem('luxcity_emergency_v438',JSON.stringify({completed:{Polizist:2,Feuerwehr:4,Rettungsdienst:1},total:7}));let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')&&!window.__runLoop?(window.__loop=fn,0):raf(fn);})()""")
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





 print('TRAFFIC POPULATION QA START',flush=True)
 page.wait_for_function('!!LuxTrafficLanes1200&&!!LuxUrbanPedestrians101?.ready&&!!LuxNeighborhoodPedestrians100?.ready&&!!window.LuxLegacyDriveTrim148?.ready&&!!window.LuxEmergency501?.crew147',timeout=180000)
 page.evaluate("""()=>{LuxLife.state.hour=12;LuxLife.state.minute=0;LuxGameplay632.rebaseClock();LuxDayNight720.calc();let t=performance.now();for(let i=0;i<120;i++)window.__testStep87(.033,t+=33,false)}""")
 page.wait_for_timeout(1400)
 result=page.evaluate("""async()=>{const W=LuxWorld,R=W.renderer,C=W.camera,city=LuxRoadNetwork1200,N=LuxUrbanPedestrians101;const eligible=v=>v?.userData&&!v.userData.emergency500&&!v.userData.bus470&&!v.userData.garbage510&&!v.userData.delivery510&&!v.userData.dailyActivity880&&!v.userData.parkingManaged760;const cars=W.cars.filter(eligible);const extraCars=cars.filter(v=>v.userData.extraTraffic149),extraPeople=W.npcs.filter(v=>v.userData.extraPed149);const exStart=[...extraCars,...extraPeople].map(v=>({v,x:v.position.x,z:v.position.z}));let tick=performance.now()+8000,simulation=[];for(let i=0;i<180;i++){const start=performance.now();window.__testStep87(.033,tick+=33,false);simulation.push(performance.now()-start)};const extraMovingCars=exStart.slice(0,extraCars.length).filter(q=>Math.hypot(q.x-q.v.position.x,q.z-q.v.position.z)>.1).length,extraMovingPeople=exStart.slice(extraCars.length).filter(q=>Math.hypot(q.x-q.v.position.x,q.z-q.v.position.z)>.1).length;const states=cars.map(v=>({v,route:v.userData.route,index:v.userData.routeIndex,x:v.position.x,z:v.position.z,yaw:v.rotation.y}));const actual={addedCars:extraCars.length,addedPeople:extraPeople.length,extraVehicleModels:extraCars.filter(v=>v.userData.sharedGeometry149>0&&v.getObjectByName('VehicleBody1200')).length,extraPedModels:extraPeople.filter(v=>v.userData.sharedGeometry149>0&&v.userData.limbs?.legs?.length===2).length,extraMovingCars,extraMovingPeople,simulation,nCars:W.cars.length,nPeople:W.npcs.length,ordinary:cars.length,city:cars.filter(v=>v.userData.routeKind1200==='city').length,ring:cars.filter(v=>v.userData.routeKind1200==='ring').length,motorway:cars.filter(v=>v.userData.routeKind1200==='motorway').length,urban:N.report(),pop:LuxTrafficLanes1200.population146||null,roads:JSON.stringify(city.roadPaths).length,ways:JSON.stringify(city.trafficRoutes).length,colliders:LuxCollision500.boxes().length};if(actual.pop){const p=actual.pop.spawns;actual.blockedSpawns=p.filter(q=>LuxCollision500.blockedStatic(q.x,q.z,.8));actual.minimumGap=Math.min(...p.flatMap((a,i)=>p.slice(0,i).map(b=>Math.hypot(a.x-b.x,a.z-b.z))));actual.extraStaticSpawns=p.filter(q=>q.index>=46&&q.initial&&LuxCollision500.blockedStatic(q.x,q.z,.8)).length;const extraSpawnIndices=new Set(extraCars.map(v=>v.userData.densityIndex));actual.extraStaticSpawns=p.filter(q=>extraSpawnIndices.has(q.index)&&LuxCollision500.blockedStatic(q.x,q.z,.8)).length;actual.extraSpawnOnRoad=p.filter(q=>extraSpawnIndices.has(q.index)&&city.trafficRoutes.some(r=>r.kind===q.kind&&r.points.some(a=>Math.abs(a[0]-q.x)<.001&&Math.abs(a[1]-q.z)<.001))).length;actual.roadSpawns=p.filter(q=>city.trafficRoutes.some(r=>r.kind===q.kind&&r.points.some(a=>Math.abs(a[0]-q.x)<.001&&Math.abs(a[1]-q.z)<.001))).length}
 const dummy=new W.THREE.Group();dummy.userData.emergency500=true;dummy.visible=false;dummy.position.set(10000,0,10000);W.cars.push(dummy);await new Promise(r=>setTimeout(r,1400));const shifts=states.map(a=>({d:Math.hypot(a.x-a.v.position.x,a.z-a.v.position.z),ref:a.v.userData.route===a.route,index:a.v.userData.routeIndex===a.index}));W.cars.splice(W.cars.indexOf(dummy),1);await new Promise(r=>setTimeout(r,1400));const afterRemoval=states.map(a=>({d:Math.hypot(a.x-a.v.position.x,a.z-a.v.position.z),ref:a.v.userData.route===a.route,index:a.v.userData.routeIndex===a.index}));
 R.shadowMap.enabled=false;W.sun.castShadow=false;R.setPixelRatio(1);R.setSize(innerWidth,innerHeight,false);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();const cameraShots=[],mw=city.motorway,ma=mw[30],mb=mw[38],positions=[[4,2.4,60,4,1.3,100],[4,2.4,-20,4,1.3,-60],[4,2.8,-90,4,1.3,-130],[ma[0],3.2,ma[1],mb[0],1.2,mb[1]]];let now=performance.now()+2000;for(let i=0;i<positions.length;i++){const [x,y,z,tx,ty,tz]=positions[i];W.player.position.set(x,0,z);C.position.set(x,y,z);C.lookAt(tx,ty,tz);C.updateMatrixWorld(true);window.__testLod74087(now+=1000);window.__testLod108087(now+=1000);R.render(W.scene,C);R.render(W.scene,C);R.getContext().finish();let renderMs=[];for(let j=0;j<4;j++){let t=performance.now();R.render(W.scene,C);R.getContext().finish();renderMs.push(performance.now()-t)}cameraShots.push({i,renderMs,cars:W.cars.filter(v=>v.visible!==false&&Math.hypot(v.position.x-x,v.position.z-z)<100).length,npcs:W.npcs.filter(v=>v.visible!==false&&Math.hypot(v.position.x-x,v.position.z-z)<100).length,calls:R.info.render.calls,tris:R.info.render.triangles,textures:R.info.memory.textures,geometries:R.info.memory.geometries,image:R.domElement.toDataURL()})}
 return {actual,shifts:{moved:shifts.filter(a=>a.d>.00001).length,max:Math.max(...shifts.map(a=>a.d)),allRoutes:shifts.every(a=>a.ref&&a.index)},afterRemoval:{moved:afterRemoval.filter(a=>a.d>.00001).length,max:Math.max(...afterRemoval.map(a=>a.d)),allRoutes:afterRemoval.every(a=>a.ref&&a.index)},restoredCount:W.cars.length===actual.nCars,cameraShots}}""");assert result['restoredCount'],result
 tag=('touch' if mobile else 'desktop')+('-before' if previous else '-after');a=result['actual'];
 assert result['shifts']['moved']==0 and result['afterRemoval']['moved']==0 and result['shifts']['allRoutes'] and result['afterRemoval']['allRoutes'],result
 if not previous:
  assert a['ordinary']==(38 if mobile else 54),a
  assert a['city']>=(20 if mobile else 31) and a['motorway']>=(10 if mobile else 13),a
  assert a['urban']['actors']>=(10 if mobile else 14),a
  assert a['addedPeople']==(2 if mobile else 4) and a['addedCars']==(4 if mobile else 8),a
  assert a['extraVehicleModels']==a['addedCars'] and a['extraPedModels']==a['addedPeople'],a
  assert a['extraStaticSpawns']==0 and a['extraSpawnOnRoad']==a['addedCars'],a
  assert a['extraMovingCars']>=a['addedCars']-1 and a['extraMovingPeople']>=a['addedPeople']-1,a
 for im in result['cameraShots']:(OUT/(tag+'-'+str(im['i'])+'.png')).write_bytes(base64.b64decode(im.pop('image').split(',',1)[1]))
 result['problems']=problems;assert not problems,problems;(OUT/(tag+'-qa.json')).write_text(json.dumps(result,indent=2));print('RESULT',tag,json.dumps({**result,'actual':{k:v for k,v in a.items() if k not in ('urban','pop')}})[:2200],flush=True);ctx.close()
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 for mobile in ([False] if os.environ.get('LUX_ONLY_DESKTOP')=='1' else [True] if os.environ.get('LUX_ONLY_TOUCH')=='1' else [False,True]):
  for previous in [True,False]:run(br,mobile,previous)
 br.close()
