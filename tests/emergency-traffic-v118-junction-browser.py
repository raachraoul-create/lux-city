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
 page.wait_for_function("!!window.LuxEmergencyTraffic118&&!!window.LuxAudio840&&!!LuxEmergency501.fleet.Feuerwehr.v.userData.fireLights117&&!!LuxEmergency501.fleet.Polizist.v.userData.blueLights117&&!!LuxEmergency501.fleet.Rettungsdienst.v.userData.blueLights117",timeout=65000)
 result=page.evaluate("""async()=>{const W=LuxWorld,R=LuxRoadNetwork1200,H=LuxEmergencyTraffic118,E=LuxEmergency501,C=LuxCollision500,P=LuxPlayerCar840.car,T=W.THREE,originalCars=W.cars.slice(),visible=originalCars.map(v=>[v,v.visible]);const {fractionForVehicle,envelope}=await import('./traffic-safety-v11573.js?b=20261227v118');const j=R.junctions.find(p=>Math.abs(p[0])>80),[jx,jz]=j;const city=R.trafficRoutes.filter(r=>r.kind==='city'),options=[];for(const route of city){const pts=route.points;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],d=Math.hypot(jx-a[0],jz-a[1]),d2=Math.hypot(jx-b[0],jz-b[1]);if(d>=12&&d<=17&&d2<d-1)options.push({route,i,d,dir:[(b[0]-a[0])/(d-d2||1),(b[1]-a[1])/(d-d2||1)],a:a});}}let one=null,two=null;for(const a of options){for(const b of options){if(a===b||a.route===b.route)continue;const ad=[a.a[0]-jx,a.a[1]-jz],bd=[b.a[0]-jx,b.a[1]-jz],dot=(ad[0]*bd[0]+ad[1]*bd[1])/(Math.hypot(...ad)*Math.hypot(...bd));if(dot<.4){one=a;two=b;break;}}if(one)break;}if(!one||!two)return{ok:false,why:'no actual crossing route pair'};const car1=W.cars.find(v=>!v.userData.emergency500&&!v.userData.bus470&&!v.userData.dailyActivity880&&!v.userData.parkingManaged760&&v.userData.route),car2=W.cars.find(v=>v!==car1&&!v.userData.emergency500&&!v.userData.bus470&&!v.userData.dailyActivity880&&!v.userData.parkingManaged760&&v.userData.route);if(!car1||!car2)return{ok:false,why:'no real car'};const ss=[car1,car2].map(v=>({v,p:v.position.clone(),yaw:v.rotation.y,u:{...v.userData}}));const originalNPCs=W.npcs.slice(),pp=W.player.position.clone(),pv=P.visible;P.visible=false;W.player.position.set(-450,0,-450);LuxLife.state.hour=12;LuxLife.state.minute=0;W.npcs.splice(0,W.npcs.length);W.cars.splice(0,W.cars.length,...Object.values(E.fleet).map(f=>f.v),car1,car2);
 function place(v,q){const rt=q.route.points,a=rt[q.i],b=rt[(q.i+1)%rt.length];v.position.set(a[0],0,a[1]);v.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1])+Math.PI;v.userData.route=rt;v.userData.routeIndex=q.i;v.userData.baseSpeed=4.8;v.userData.speedNow=3.0;v.userData.densityIndex=0;delete v.userData.staticBlockUntil;v.visible=true;}
 place(car1,one);place(car2,two);let entered=[false,false],exited=[false,false],gateFrames=0,contacts=0,miss=0,enteredAt=[],exitAt=[],ts=100000,total=[0,0],max=0,ms=0;const roads=R.root.children.filter(n=>n.isMesh&&W.roadSurfaceMaterials.includes(n.material)),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);W.scene.updateMatrixWorld(true);function paved(v){ray.set(new T.Vector3(v.position.x,3,v.position.z),down);ray.far=5;return!!ray.intersectObjects(roads,false).length;}
 for(let k=0;k<900&&!exited.every(Boolean);k++){for(const v of [car1,car2]){const n=v.userData.route[(v.userData.routeIndex+1)%v.userData.route.length],dx=n[0]-v.position.x,dz=n[1]-v.position.z,d=Math.hypot(dx,dz)||1;if(H.normalJunctionGate(W,R,v,dx/d,dz/d))gateFrames++;}const before=[car1.position.clone(),car2.position.clone()],t=performance.now();window.__testStep87(.03,ts+=30,false);ms+=performance.now()-t;for(const [i,v]of[car1,car2].entries()){const d=Math.hypot(v.position.x-jx,v.position.z-jz);total[i]+=before[i].distanceTo(v.position);max=Math.max(max,before[i].distanceTo(v.position));if(d<7.8&&!entered[i]){entered[i]=true;enteredAt[i]=k;}if(entered[i]&&d>15&&!exited[i]){exited[i]=true;exitAt[i]=k;}if(k%5===0&&!paved(v))miss++;}if(fractionForVehicle(car1,car2,car1.position.x,car1.position.z,car1.rotation.y)===0)contacts++;}
 W.cars.splice(0,W.cars.length,...originalCars);W.npcs.splice(0,W.npcs.length,...originalNPCs);for(const q of ss){q.v.position.copy(q.p);q.v.rotation.y=q.yaw;q.v.userData=q.u}for(const [v,x]of visible)v.visible=x;P.visible=pv;W.player.position.copy(pp);return{ok:true,junction:j,entered,exited,enteredAt,exitAt,gateFrames,contacts,miss,total,max,tickMs:ms,actualRouteIndices:[one.i,two.i],restoredActors:W.cars.length===originalCars.length};}""");print('normal junction',mode,result,flush=True);(OUT/f'{mode}-normal-junction.json').write_text(json.dumps(result,indent=2)); assert result['ok'] and all(result['entered']) and all(result['exited']) and result['gateFrames']>0 and result['contacts']==0 and result['miss']==0 and result['restoredActors'],result;assert not problems,problems;ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']);report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';report[kind]=run(browser,mobile)
 browser.close();(OUT/'emergency-traffic-v118-normal-junction-qa.json').write_text(json.dumps(report,indent=2))
