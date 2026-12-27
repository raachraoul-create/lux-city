"""Actual district-directory local draft QA; .123 source remains untouched."""
import base64,json,os,threading,hashlib
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
print('START TEST',flush=True)
ROOT=Path(__file__).resolve().parents[1]
DRAFT=Path(os.environ.get('LUX_DRAFT_DIR',ROOT))
THREE=Path(os.environ['THREE_BUILD'])
OUT=Path(os.environ['LUX_STREET_OUTPUT']);OUT.mkdir(parents=True,exist_ok=True)
BASE=Path(os.environ['LUX_ARCH_BASE'])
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
   names={'index.html','navigation-v861.js','district-directory-v115124.js','district-directory-plan-v115124.js'}
   if not previous and name in names:body=(DRAFT/name).read_text()
   elif previous and name in names and (BASE/name).is_file():body=(BASE/name).read_text()
   elif name in ['game-core-v711.js','performance-v740.js','performance-governor-v1080.js','emergency-v501.js','city-life-v860.js']:body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace('window.LuxControlContract620=', 'window.__testStep87=stepWorld;window.LuxControlContract620=',1)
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




 page.wait_for_function("!!window.LuxEmergencyAccess115?.ready&&!!window.LuxEmergencyBuildings880",timeout=60000)


 mode='touch' if mobile else 'desktop';tag='before' if previous else 'after'
 if not previous:
  page.wait_for_function("!!window.LuxDirectory124",timeout=60000)
  q=page.evaluate("()=>({ready:LuxDirectory124.ready,reason:LuxDirectory124.reason??null,report:LuxDirectory124.report?.(),rejected:LuxDirectory124.dir?.rejected,entries:LuxDirectory124.dir?.accepted?.map(p=>({id:p.id,kind:p.kind,code:p.code,path:p.path.length}))})");print('actual directory',json.dumps(q),flush=True);assert q['ready'],q
 def activate(locator):
  if mobile: locator.tap(timeout=30000)
  else: locator.click(no_wait_after=True,timeout=30000)
 # Real normal map portal and controls.
 page.evaluate("LuxNavigation870.open()")
 page.locator('#navBig840').wait_for(state='visible',timeout=20000)
 # Existing home and civic destination controls must remain usable in both builds.
 home=page.evaluate("LuxNavigation870.ownHome()")
 if home:
  activate(page.locator('#navHomeWp840'))
  page.locator('#navBig840').wait_for(state='hidden',timeout=15000)
  assert home['label'] in page.locator('#navWay840 .txt').text_content()
  page.evaluate("LuxNavigation870.open()")
 service=page.locator('#navPlaces840 [data-pwp]').first
 activate(service)
 page.locator('#navBig840').wait_for(state='hidden',timeout=15000)
 assert 'Rathaus' in page.locator('#navWay840 .txt').text_content()
 page.evaluate("LuxNavigation870.open()")
 if not previous:
  panel=page.locator('#navDistrict124');panel.wait_for(state='visible',timeout=20000)
  if home:
   activate(panel.get_by_role('button',name='Mein Zuhause',exact=True))
   page.locator('#navBig840').wait_for(state='hidden',timeout=15000)
   assert home['label'] in page.locator('#navWay840 .txt').text_content()
   page.evaluate('LuxNavigation870.open()')
  page.screenshot(path=str(OUT/f'{mode}-{tag}-map-panel.png'))
  activate(panel.get_by_role('button',name='Ostviertel',exact=True))
  activate(panel.get_by_role('button',name='Schaufenster',exact=True))
  entry=panel.locator('[data-entry124]').first
  activate(entry)
  page.locator('#navBig840').wait_for(state='hidden',timeout=15000)
  ui=page.evaluate("()=>({way:LuxNavigation870.currentWaypoint124(),selected:LuxDirectory124.selected().id,txt:document.querySelector('#navWay840 .txt').textContent})")
  assert ui['way']['id']==ui['selected'] and ui['way']['owner']=='district124' and ('Luftlinie'in ui['txt'] or 'erreicht'in ui['txt']),ui
 else:page.screenshot(path=str(OUT/f'{mode}-{tag}-map-panel.png'));ui={}
 page.evaluate("LuxNavigation870.close()")
 result=page.evaluate("""async({previous,poses})=>{const W=LuxWorld,T=W.THREE,N=LuxRoadNetwork1200,C=LuxCollision500,D=window.LuxDirectory124,R=new T.Raycaster(),{worldPoint}=await import('./neighborhood-infill-plan-v11596.js');
 const world={roads:N.roadPaths,traffic:N.trafficRoutes,groups:LuxTraffic861.signals.map(s=>({axis:s.axis,pos:s.group.position.toArray(),rot:s.group.rotation.y})),boxes:C.boxes(),obstacles:W.obstacles.map(({x,z,r})=>({x,z,r})).sort((a,b)=>a.x-b.x||a.z-b.z||a.r-b.r),actors:W.npcs.length,homes:LuxMixedUse97.homes,shops:LuxShopfrontWalk104.plan.accepted,ramps:LuxShelterAccess108.report(),home:LuxNavigation870.ownHome(),services:LuxNavigation870.services()};
 const checks=[],walks=[],oldPlayer=W.player.position.clone(),oldYaw=W.yaw,savedCars=W.cars.slice(),savedNPCs=W.npcs.slice(),vis=[...savedCars,...savedNPCs,W.player,LuxPlayerCar840.car].map(o=>[o,o.visible]);let stamp=performance.now()+1000;
 if(D){const originalGroups=[];for(const root of[LuxMixedUse97.root,LuxFacadeLife103.root])root.traverse(n=>{if(n.isMesh&&n.visible&&!n.material?.transparent)originalGroups.push(n)});W.scene.updateMatrixWorld(true);
  for(const [i,p]of D.dir.accepted.entries()){const home=p.kind==='wohnhaus',x=home?0:p.doorX,z=p.h.d/2+(home?.069:.075),y=home?3.20:3.65,[wx,wz]=worldPoint(p.h,x,z),nx=Math.sin(p.rot),nz=Math.cos(p.rot);const hits=[];for(const dy of[-.11,0,.11]){const destination=new T.Vector3(wx,y+dy,wz),origin=new T.Vector3(wx+nx*5.5,2.7,wz+nz*5.5);R.set(origin,destination.clone().sub(origin).normalize());R.far=6.5;const hit=R.intersectObjects([D.plaques,...originalGroups],false)[0];hits.push(hit?.object===D.plaques&&Math.floor(hit.faceIndex/2)===i)}checks.push({id:p.id,plaque:hits.every(Boolean),rays:hits,clear:p.path.samples.every(a=>!C.blockedStatic(a.x,a.z,.43)&&Number.isFinite(W.localAccessSurfaceHeight(a.x,a.z))),sampleCount:p.path.samples.length});}
  W.cars.length=0;W.npcs.length=0;LuxPlayerCar840.car.visible=false;for(const p of D.dir.accepted){const [A,B]=p.path.points.slice().reverse(),dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz),steps=Math.ceil(len/.09);W.player.position.set(A[0],0,A[1]);W.yaw=Math.atan2(dx,dz);W.keys.w=true;let clear=true;for(let i=0;i<steps;i++){window.__testStep87(len/steps/9,stamp+=1000*len/steps/9,false);const x=W.player.position.x,z=W.player.position.z;clear=clear&&!C.blockedStatic(x,z,.4)&&Number.isFinite(W.localAccessSurfaceHeight(x,z));}W.keys.w=false;walks.push({id:p.id,clear,arrival:Math.hypot(W.player.position.x-B[0],W.player.position.z-B[1])});}
  W.cars.push(...savedCars);W.npcs.push(...savedNPCs);LuxPlayerCar840.car.visible=vis.at(-1)[1];
 }
 W.player.position.copy(oldPlayer);W.yaw=oldYaw;for(const[o]of vis)o.visible=false;
 if(!poses){poses={};for(const p of D.dir.accepted.filter(x=>x.kind==='wohnhaus'&&(x.code==='W01'||x.code==='O01'))){const nx=Math.sin(p.rot),nz=Math.cos(p.rot),rx=Math.cos(p.rot),rz=-Math.sin(p.rot),h=p.h;poses[p.code]={id:p.id,eye:[h.x+nx*(h.d/2+12)+rx*3.3,4.0,h.z+nz*(h.d/2+12)+rz*3.3],look:[h.x,3.8,h.z],player:[p.x+nx*1,p.z+nz*1]};}}
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.toneMappingExposure=.98;const hemi=W.scene.children.find(n=>n.isHemisphereLight),shots={},stats={};function day(h){LuxLife.state.hour=h;LuxLife.state.minute=0;LuxDayNight720.calc();LuxStreets11569.update();W.sun.position.set(6,24,16);W.sun.intensity=h===12?1.30:.09;if(hemi){hemi.intensity=h===12?.85:.39;hemi.color.setHex(h===12?0xffffff:0xb3c6ee)}LuxAtmosphere780.update(0)}
 function shot(k,p){W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);LuxStreetscape11570.updateVisibility();LuxRingCourts85.updateVisibility();LuxStreets11569.update();LuxNeighborhoodDetail95.update();LuxNeighborhoodInfill96.update();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);LuxRoadWear870.update();D?.update();W.renderer.render(W.scene,W.camera);stats[k]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};shots[k]=W.renderer.domElement.toDataURL();}
 day(12);for(const[k,p]of Object.entries(poses))shot(k,p);if(D&&poses.W01){D.select(poses.W01.id);shot('selected-W01',poses.W01);const visible=D.guide.visible;document.querySelector('#navWay840 button').click();D.update();if(!visible||D.guide.visible)throw Error('guide visibility/cancellation');LuxNavigation870.setQuestWaypoint('existing-test',{x:0,z:0,label:'Test Quest'});D.update();if(D.guide.visible||LuxNavigation870.currentWaypoint124().owner!=='existing-test')throw Error('quest integration');LuxNavigation870.clearQuestWaypoint('existing-test');}
 for(const[o,z]of vis)o.visible=z;W.player.position.copy(oldPlayer);return{world,checks,walks,report:D?.report()??null,dir:D?.dir??null,poses,stats,shots};}""",{'previous':previous,'poses':poses})
 for name,data in result.pop('shots').items():(OUT/f'{mode}-{tag}-{name}.png').write_bytes(base64.b64decode(data.split(',',1)[1]))
 result['ui']=ui;(OUT/f'{mode}-{tag}.json').write_text(json.dumps(result,indent=2));print(mode,tag,'report',result['report'],'checks',result['checks'],'walks',result['walks'],flush=True);assert not problems,problems;ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']);report={}
 for mobile in ([False] if os.environ.get('ONLY_DESKTOP') else [True] if os.environ.get('ONLY_TOUCH') else [False,True]):
  mode='touch' if mobile else 'desktop';after=run(browser,mobile,False)
  if os.environ.get('CANDIDATE_ONLY'):continue
  before=json.loads((OUT/f'{mode}-before.json').read_text()) if os.environ.get('REUSE_BASELINE') else run(browser,mobile,True,after['poses']);assert after['world']==before['world'],'Routes, exact service/home, building or collision signature changed';assert after['report']['homes']==16 and after['report']['shops']==28,after['report'];assert all(q['plaque'] and q['clear']for q in after['checks']),after['checks'];assert all(q['clear'] and q['arrival']<.18 for q in after['walks']),after['walks'];report[mode]={'before':before,'after':after};print('PASS actual district directory and all entrances',mode,flush=True)
 browser.close();(OUT/('district-touch-qa.json' if os.environ.get('ONLY_TOUCH') else 'district-qa.json')).write_text(json.dumps(report,indent=2))
