"""Actual existing shopfront paths A/B against .127, isolated local SDK fixture."""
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
   names={'index.html','streetscape-v11570.js','street-access-plan-v115128.js'}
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
 page.wait_for_function("!!window.LuxDirectory124?.ready&&!!window.LuxMixedUse97?.displayPlan?.length",timeout=60000)
 if not previous:page.wait_for_function("LuxStreetscape11570.version==='11.5.128'",timeout=35000)
 result=page.evaluate("""()=>{const W=LuxWorld,C=LuxCollision500,D=LuxDistrict11539,T=W.THREE,PC=LuxPlayerCar840,old=W.player.position.clone(),oldYaw=W.yaw,cars=W.cars.splice(0),npcs=W.npcs.splice(0),vis=PC.car.visible;PC.car.visible=false;let stamp=performance.now()+1000,checks=[];
 for(const p of D.paths){const along=p.hx>p.hz,margin=.60,len=(along?p.hx:p.hz)-margin;if(len<.1)continue;const ax=p.x+(along?-len:0),az=p.z+(!along?-len:0),bx=p.x+(along?len:0),bz=p.z+(!along?len:0),distance=Math.hypot(bx-ax,bz-az),n=Math.ceil(distance/.09),dt=distance/n/9;
 W.player.position.set(ax,0,az);W.yaw=Math.atan2(bx-ax,bz-az);W.keys.w=true;let clear=!C.blockedStatic(ax,az,.4),blocked=[];for(let i=0;i<n;i++){window.__testStep87(dt,stamp+=dt*1000,false);const x=W.player.position.x,z=W.player.position.z;if(C.blockedStatic(x,z,.4)){clear=false;blocked.push([x,z]);}}W.keys.w=false;const error=Math.hypot(W.player.position.x-bx,W.player.position.z-bz),x=W.player.position.x,z=W.player.position.z,dx=(bx-ax)/distance*.09,dz=(bz-az)/distance*.09,at=[x+dx,z+dz],diag={base:W.hit(...at),walk:LuxPlayerCollision860.walkHit(...at,W.hit),solid40:C.blockedStatic(...at,.4),solid65:C.blockedStatic(...at,.65),near:W.obstacles.filter(o=>Math.hypot(at[0]-o.x,at[1]-o.z)<o.r+1.0).map(o=>({x:o.x,z:o.z,r:o.r})),nearBoxes:C.boxes().filter(q=>Math.abs(q.x-at[0])<q.hx+1&&Math.abs(q.z-at[1])<q.hz+1).map(({x,z,hx,hz,rot})=>({x,z,hx,hz,rot}))};checks.push({lot:[p.lot.x,p.lot.z],road:p.road,from:[ax,az],to:[bx,bz],distance,error,clear,blocked:blocked.slice(0,4),diag});}
 W.player.position.copy(old);W.yaw=oldYaw;W.cars.push(...cars);W.npcs.push(...npcs);PC.car.visible=vis;return{checks,paths:D.paths.length,plants:LuxStreetscape11570.plants,boxes:LuxStreetscape11570.boxes,changes:LuxStreetscape11570.access128||[],actorsRestored:W.cars.length===cars.length&&W.npcs.length===npcs.length};}""")

 print('WALK completed',mode,tag,flush=True)
 (OUT/f'{mode}-{tag}-walk-only.json').write_text(json.dumps(result,indent=2))
 evidence=page.evaluate("""()=>{const W=LuxWorld,C=LuxCollision500,D=LuxDistrict11539,S=LuxStreetscape11570;const h=v=>{let s=JSON.stringify(v),a=2166136261,b=1732584193;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619)>>>0;b=Math.imul(b^s.charCodeAt(i),1597334677)>>>0}return[s.length,a,b]};const physical=S.plants.map((p,i)=>{const b=S.boxes[i];return{x:p.x,z:p.z,collider:!!b&&b.x===p.x&&b.z===p.z&&b.hx===p.halfU&&b.hz===p.halfV&&b.rot===p.yaw,blocked:C.blockedStatic(p.x,p.z,.65)}});const batches=S.root.children.map(n=>({name:n.name,count:n.count??1,tris:(n.geometry?.index?.count??n.geometry?.attributes.position.count??0)/3*(n.count??1)}));return{physical,otherColliders:h(C.boxes().filter(b=>!S.boxes.includes(b))),paths:h(D.paths),curbs:S.margins.curbs.length,otherRoads:h(LuxRoadNetwork1200.roadPaths),homes:h(W.houseSites),dir:LuxDirectory124.dir.accepted.map(x=>x.id),shopWalks:LuxShopfrontWalk104.plan.accepted.map(x=>x.id),batches,stats:{fullStreetscape:{calls:batches.length,tris:batches.reduce((a,b)=>a+b.tris,0)}}}}""")
 result['evidence']=evidence
 assert all(p['collider'] and p['blocked'] for p in evidence['physical'])
 print('WORLD evidence completed',mode,tag,flush=True)
 # One camera and one screenshot per evaluation to avoid the renderer process
 # memory pressure observed when four full-frame dataURLs were held together.
 if os.environ.get('CAPTURE'):
  shot=page.evaluate("""()=>{const W=LuxWorld,S=LuxStreetscape11570;W.player.position.set(1.4,0,79.7);W.camera.position.set(1.4,2.2,79.7);W.camera.lookAt(12,1.5,75.2);W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.shadowMap.enabled=false;LuxLife.state.hour=12;LuxDayNight720.calc();window.__testLod74087(performance.now()+1000);window.__testLod108087(performance.now()+2000);S.updateVisibility();LuxRingCourts85.updateVisibility();LuxOutdoorShadows86.update();W.renderer.render(W.scene,W.camera);return W.renderer.domElement.toDataURL();}""")
  (OUT/f'{mode}-{tag}-p3.png').write_bytes(base64.b64decode(shot.split(',',1)[1]))
 mode='touch' if mobile else 'desktop';(OUT/f'{mode}-{"before" if previous else "after"}.json').write_text(json.dumps(result,indent=2));print(mode,'paths',result['paths'],'walked',len(result['checks']),'blocked',[q for q in result['checks'] if not q['clear'] or q['error']>.18],flush=True);assert not problems,problems
 ctx.close();return result
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 result={}
 for mobile in ([False] if os.environ.get('DESKTOP_ONLY') else [True] if os.environ.get('TOUCH_ONLY') else [False,True]):
  m='touch' if mobile else 'desktop';r=run(br,mobile,False);b=run(br,mobile,True);result[m]={'before':b,'after':r}
  assert r['actorsRestored'] and b['actorsRestored'] and len(r['checks'])==len(b['checks'])==29
  assert all(q['lot']==v['lot'] and q['clear'] and q['error']<.18 for q,v in zip(r['checks'],b['checks'])),[(q,v) for q,v in zip(r['checks'],b['checks']) if q['error']>=.18 or not q['clear']]
  assert all(q['lot']==v['lot'] and q['from']==v['from'] and q['to']==v['to'] for q,v in zip(r['checks'],b['checks']))
  
  assert r['evidence']['otherColliders']==b['evidence']['otherColliders']
  assert r['evidence']['dir']==b['evidence']['dir'] and r['evidence']['shopWalks']==b['evidence']['shopWalks']
  assert r['evidence']['paths']==b['evidence']['paths'] and r['evidence']['otherRoads']==b['evidence']['otherRoads'] and r['evidence']['homes']==b['evidence']['homes'] and r['evidence']['curbs']==b['evidence']['curbs']
  assert len(r['plants'])==len(b['plants']) and len(r['changes'])==5 and all(c['replacement'] for c in r['changes'])
  changed=[(a,v)for a,v in zip(r['plants'],b['plants'])if a!=v];assert len(changed)==5 and all(a==c['replacement'] and v==c['old'] for (a,v),c in zip(changed,r['changes']))
  assert all(q['error']<.18 for q in r['checks'])
  assert r['evidence']['stats']['fullStreetscape']['calls']==b['evidence']['stats']['fullStreetscape']['calls'] and r['evidence']['stats']['fullStreetscape']['tris']==b['evidence']['stats']['fullStreetscape']['tris']
  print('RELOCATIONS',[(c['old']['x'],c['old']['z'],None if not c['replacement'] else [c['replacement']['x'],c['replacement']['z']]) for c in r['changes']],flush=True)
  print('PASS all 29 real .128 paths',m,flush=True)
 br.close();(OUT/'district-walk-qa.json').write_text(json.dumps(result,indent=2))
