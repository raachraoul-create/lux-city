"""Actual emergency vehicle model A/B at existing station locations, original game camera and render."""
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
   names={'index.html','emergency-vehicles-premium-v980.js'}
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




 page.wait_for_function("!!window.LuxEmergencyAccess115?.ready&&!!window.LuxEmergencyBuildings880",timeout=60000)

 mode='touch' if mobile else 'desktop';tag='before' if previous else 'after'
 page.wait_for_function("!!LuxEmergency501.fleet.Polizist.v.userData.blueLights117&&!!LuxEmergency501.fleet.Rettungsdienst.v.userData.blueLights117",timeout=65000)
 result=page.evaluate("""async()=>{const W=LuxWorld,T=W.THREE,E=LuxEmergency501,visual=LuxEmergencyVehicles980,shots={},models={},p=W.player.position.clone(),oldHour=LuxLife.state.hour,oldMinute=LuxLife.state.minute,oldCamera=W.camera.position.clone(),oldAspect=W.camera.aspect;W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();
 function metrics(g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),box=new T.Box3(),a=new T.Vector3(),meshes=[];let triangles=0,radius=0;g.traverse(n=>{if(!n.isMesh||!n.visible)return;const q=n.geometry?.attributes?.position;if(!q)return;const mat=inv.clone().multiply(n.matrixWorld);for(let i=0;i<q.count;i++){box.expandByPoint(a.fromBufferAttribute(q,i).applyMatrix4(mat));radius=Math.max(radius,Math.hypot(a.x*g.scale.x,a.z*g.scale.z));}triangles+=(n.geometry.index?.count||q.count)/3;meshes.push(n.material?.uuid)});return{bounds:{min:box.min.toArray(),max:box.max.toArray()},radius,triangles,meshes:meshes.length,materialCount:new Set(meshes).size,metadata:g.userData.fleet119||null}}
 function fixed(g,view,hour){LuxLife.state.hour=hour;LuxLife.state.minute=0;LuxDayNight720.calc();let base=g.parent===W.scene||g.parent===visual.root?g:g.parent;const angle=base.rotation.y,origin=base.position.clone(),offset=view==='front'?[4.65,2.7,-6.1]:view==='rear'?[-4.8,2.7,6.1]:[7.5,4.0,5.5];const v=new T.Vector3(...offset).applyAxisAngle(new T.Vector3(0,1,0),angle);W.player.position.copy(origin).add(v.clone().multiplyScalar(1.13));W.player.position.y=0;W.camera.position.copy(origin).add(v);W.camera.lookAt(origin.x,1.05,origin.z);LuxRingCourts85.updateVisibility();LuxStreetscape11570.updateVisibility();LuxOutdoorShadows86.update();W.scene.updateMatrixWorld(true);W.renderer.info.reset();W.renderer.render(W.scene,W.camera);const render={calls:W.renderer.info.render.calls,triangles:W.renderer.info.render.triangles};return{data:W.renderer.domElement.toDataURL(),render,camera:W.camera.position.toArray()}}
 for(const [job,id,reserve]of [['Polizist','PolicePremium980','PoliceReserve980'],['Rettungsdienst','AmbulancePremium980','AmbulanceReserve980']]){const f=E.fleet[job],g=f.v.getObjectByName(id),res=visual.root.getObjectByName(reserve);if(!g||!res)throw Error('Missing actual fleet mesh '+job);const active=f.v.userData.blueLights117;f.state='base';if(f.mission)f.mission.active=false;LuxEmergencySignal117.readSignals(f,0);const report={vehicle:metrics(g),reserve:metrics(res),base:{x:f.base.x,z:f.base.z,rotation:f.v.rotation.y,userData:{halfW:f.v.userData.halfW,r:f.v.userData.r,halfL:f.v.userData.halfL??null}},lensCount:active.length,activeLenses:active.map(l=>l.material.emissiveIntensity),uniqueActive:active.every(l=>!res.children.some(q=>q.material===l.material)),reserveLenses:res.children.filter(q=>q.material?.emissive&&["1688ff","0755ff"].includes(q.material.emissive.getHexString())).map(q=>q.material.emissiveIntensity),poses:{}};const oldPose=f.v.position.clone(),oldYaw=f.v.rotation.y,R=LuxRoadNetwork1200,C=LuxCollision500,road=R.roadPaths.find(x=>x.name==='hauptstrasse');let fixture=null;for(let i=3;i<road.pts.length-3;i++){const a=road.pts[i],b=road.pts[i+1],yaw=Math.atan2(b[0]-a[0],b[1]-a[1])+Math.PI;if(Math.abs(a[1]-52)>90||R.junctions.some(([x,z])=>Math.hypot(a[0]-x,a[1]-z)<24)||C.blockedStatic(a[0],a[1],1.3)||W.cars.some(o=>o!==f.v&&o.visible!==false&&Math.hypot(o.position.x-a[0],o.position.z-a[1])<10))continue;const dirs=[[4.65,-6.1],[-4.8,6.1]],co=Math.cos(yaw),si=Math.sin(yaw);if(dirs.some(([x,z])=>[.6,.8,1,1.15].some(t=>C.blockedStatic(a[0]+(x*co+z*si)*t,a[1]+(z*co-x*si)*t,.38))))continue;fixture={x:a[0],z:a[1],yaw};break;}if(!fixture)throw Error('No safe actual road camera pose');f.v.position.set(fixture.x,.055,fixture.z);f.v.rotation.y=fixture.yaw;report.actualRoadFixture=fixture;for(const [view,hour]of [['front',12],['rear',12],['front',22]]){const key=job+'-'+view+'-'+hour,q=fixed(g,view,hour);shots[key]=q.data;delete q.data;report.poses[key]=q;}f.v.position.copy(oldPose);f.v.rotation.y=oldYaw;const q=fixed(res,'front',12);shots[job+'-reserve']=q.data;delete q.data;report.poses[job+'-reserve']=q;models[job]=report;}
 W.player.position.copy(p);W.camera.position.copy(oldCamera);W.camera.aspect=oldAspect;W.camera.updateProjectionMatrix();LuxLife.state.hour=oldHour;LuxLife.state.minute=oldMinute;LuxDayNight720.calc();return{models,shots,obstacles:W.obstacles.filter(o=>(o.x===86.4&&o.z===-203)||(o.x===-218&&o.z===-72.5)),stats:localStorage.getItem('luxcity_emergency_v438'),rootCount:visual.root.children.length};}""")
 for name,data in result.pop('shots').items():(OUT/f'{mode}-{tag}-{name}.png').write_bytes(base64.b64decode(data.split(',',1)[1]))
 print(mode,tag,result,flush=True);assert not problems,problems
 (OUT/f'{mode}-{tag}.json').write_text(json.dumps(result,indent=2));ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']);report={}
 for mobile in ([False] if os.environ.get('ONLY_DESKTOP') else [False,True]):
  mode='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=json.loads((Path(os.environ['LUX_VISUAL_BASE_REPORT_DIR'])/f'{mode}-before.json').read_text()) if os.environ.get('LUX_VISUAL_BASE_REPORT_DIR') else run(browser,mobile,True);assert after['stats']==before['stats'] and after['obstacles']==before['obstacles'] and after['rootCount']==before['rootCount'];report[mode]={'before':before,'after':after}
  for job,a in after['models'].items():
   b=before['models'][job];assert a['actualRoadFixture']==b['actualRoadFixture'];assert a['base']==b['base'] and a['lensCount']==b['lensCount'] and a['uniqueActive'],(job,a);assert a['activeLenses']==b['activeLenses'];assert a['reserveLenses'] and max(a['reserveLenses'])<.2;assert a['reserve']['radius']<= (2.45 if job=='Polizist' else 2.95),(job,a['reserve']['radius']);assert a['vehicle']['meshes']<b['vehicle']['meshes'],(job,a['vehicle'],b['vehicle']);assert a['vehicle']['triangles']<16000 and a['reserve']['triangles']<16000;assert a['vehicle']['metadata']['brandless'];assert all(a['vehicle']['bounds']['min'][i]>=b['vehicle']['bounds']['min'][i]-.008 and a['vehicle']['bounds']['max'][i]<=b['vehicle']['bounds']['max'][i]+.008 for i in range(3)),(a['vehicle']['bounds'],b['vehicle']['bounds']);
   for pose,q in a['poses'].items():assert q['camera']==b['poses'][pose]['camera'],(q,b['poses'][pose])
  print('PASS actual fleet visual A/B',mode,flush=True)
 browser.close();(OUT/'emergency-fleet-visual-qa.json').write_text(json.dumps(report,indent=2))
