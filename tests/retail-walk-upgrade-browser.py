"""Actual .106 delayed retail route upgrade with moving existing people and optional module fallback."""
import base64,json,os,subprocess,threading,hashlib
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
BASELINE=Path(os.environ['LUX_ARCH_BASE']) if os.environ.get('LUX_ARCH_BASE') else ROOT
THREE=Path(os.environ['THREE_BUILD'])
OUT=Path(os.environ['LUX_DAMAGE_OUTPUT']);OUT.mkdir(parents=True,exist_ok=True)
BASE='e30edeaa7bd0f342104e5432a471fc89adde8dce'
old={}
sdk=(ROOT/'tests/civic-fixture-v74.mjs').read_bytes()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start()
def run(browser,mobile,previous=False,fail=False):
 ctx=browser.new_context(viewport={'width':844 if mobile else 1050,'height':390 if mobile else 640},has_touch=mobile)
 def intercept(route):
  url=route.request.url
  if url.startswith('https://cdn.jsdelivr.net/npm/three@0.180.0/build/'):
   f=THREE/urlparse(url).path.rsplit('/',1)[-1]
   if f.is_file():return route.fulfill(content_type='text/javascript',body=f.read_bytes(),headers={'Access-Control-Allow-Origin':'*'})
  if url=='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm':return route.fulfill(content_type='text/javascript',body=sdk,headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith('https://api.open-meteo.com/v1/forecast?'):return route.fulfill(json={'current':{'weather_code':0,'rain':0,'cloud_cover':8}},headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith(f'http://127.0.0.1:{server.server_port}/'):
   name=urlparse(url).path.rsplit('/',1)[-1] or 'index.html'
   if BASELINE!=ROOT and name in ('index.html','world-graphics-v920.js','collision-v500.js','player-car-v840.js','home-start-v806.js','neighborhood-access-v11594.js','road-wear-v870.js'):
    return route.fulfill(content_type='text/html' if name.endswith('.html') else 'text/javascript',body=(BASELINE/name).read_bytes())
   if fail and name=='shop-court-v115105.js':return route.abort()
   if not fail and name=='neighborhood-pedestrians-v115100.js':
    src=(ROOT/name).read_text();needle='const retailTimer=setInterval(()=>{if(retailPrepared)' ;assert needle in src;return route.fulfill(content_type='text/javascript',body=src.replace(needle,'const retailTimer=setInterval(()=>{if(window.__testRetailHold106)return;if(retailPrepared)'))
   if previous and name in old:return route.fulfill(content_type='text/javascript',body=old[name])
   if name=='game-core-v711.js':
    src=(ROOT/name).read_text()
    # Test-only entry to the actual production world step; same player-car tick
    # and sweep collision are executed. Not part of release game source.
    assert src.count('window.LuxControlContract620=')==1
    return route.fulfill(content_type='text/javascript',body=src.replace('window.LuxControlContract620=','window.__testStep71=stepWorld;window.LuxControlContract620='))
   return route.continue_()
  route.abort()
 ctx.route('**/*',intercept)
 page=ctx.new_page();problems=[]
 if not fail:page.add_init_script("window.__testRetailHold106=true")
 page.on('console',lambda msg:problems.append(msg.text) if 'Shader Error' in msg.text or 'VALIDATE_STATUS' in msg.text else None)
 page.on('pageerror',lambda e:problems.append(str(e)))
 page.add_init_script("""(() => {let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')?0:raf(fn);})()""")
 page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='domcontentloaded',timeout=65000)
 lever=page.locator('#portalLever1500')
 if mobile:lever.tap(timeout=65000)
 else:lever.click(no_wait_after=True,timeout=65000)
 page.locator('#loginEmail').fill('Life@fixture.invalid');page.locator('#loginPass').fill('local-fixture-test')
 page.wait_for_function('!!window.LuxAccounts794',timeout=30000)
 button=page.locator('#loginBtn')
 if mobile:button.tap(timeout=65000)
 else:button.click(no_wait_after=True,timeout=65000)
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxDistrict11539 && !!window.LuxPlayerCar840 && !!window.LuxPlayerDetail1000 && !!window.LuxVehiclePrototype && !!window.LuxVehicleBusiness750 && !!window.LuxVehicleLife750 && !!window.__testStep71",timeout=100000)
 page.wait_for_function("!!window.LuxCivicSession74?.started&&LuxInteriors530.inside==='townhall'",timeout=65000)
 page.locator('#saveChar660').wait_for(state='visible',timeout=20000)
 page.locator('#skin660').fill('#bd8969');page.locator('#saveChar660').click(timeout=30000)
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxCivicSession74?.started && window.LuxInteriors530?.inside==='townhall' && !!window.__testStep71 && !!window.LuxRealAvatar11575",timeout=90000)
 page.locator('#civAlias74').wait_for(state='visible',timeout=20000);page.locator('#civAlias74').fill('Alex Linden');page.locator('#civRegion74').select_option('france' if mobile else 'germany');page.locator('#civStory74').select_option('job');page.locator('#civSuggest74').click();page.locator('#civConfirm74').click();page.locator('#civDone74').click()
 assert page.evaluate("""()=>{let I=LuxInteriors530,r=I.rooms.townhall;LuxWorld.player.position.set(r.exit.x,0,r.exit.z);return I.use()}""")
 page.wait_for_function("!LuxInteriors530.inside&&!LuxInteriors530.busy&&['ready','fallback'].includes(LuxRealAvatar11575.state)",timeout=70000)
 state=page.evaluate("""()=>({state:LuxRealAvatar11575.state,reason:LuxRealAvatar11575.reason,visible:LuxWorld.player.visible,identity:LuxOnboarding788.state.identity,model:!!LuxRealAvatar11575.model,legacy:LuxWorld.player.children.filter(n=>n.visible&&n.name!=='LuxRealMaleCC0').length})""")
 print('Entered',mobile,fail,state,flush=True)
 assert state['state']=='ready' and state['model'],state

 page.wait_for_function("!!window.LuxNeighborhoodPedestrians100?.ready&&!!window.LuxNeighborhoodAccess94&&!!window.LuxNeighborhoodDetail95&&!!window.LuxMixedUse97&&!!window.LuxRoadWear870?.features?.length&&!!window.LuxCitizenLife880&&!!window.LuxAIPeople720",timeout=70000)
 page.wait_for_function("!!window.LuxNeighborhoodPedestrians100?.ready&&!!window.LuxUrbanPedestrians101?.ready",timeout=65000)
 if fail:
  page.wait_for_function("!!window.LuxNeighborhoodPedestrians100?.retailReady",timeout=65000)
  result=page.evaluate("""()=>({local:LuxNeighborhoodPedestrians100.report(),urban:LuxUrbanPedestrians101.report(),actorCount:LuxWorld.npcs.length,hasCourt:!!window.LuxShopCourts105,shopPaths:LuxShopfrontWalk104.report().paths,started:LuxCivicSession74.started})""")
  assert result['started'] and result['local']['actors']==4 and result['local']['houseDetours']==12 and result['local']['shopDetours']==0 and result['urban']['actors']==8 and result['actorCount']==61 and result['shopPaths']==28 and not result['hasCourt'],result
 else:
  page.wait_for_function("!!window.LuxShopCourts105?.ready",timeout=65000)
  moved=page.evaluate("""()=>{const P=LuxNeighborhoodPedestrians100,initial=P.actors.map(a=>[a.person.position.x,a.person.position.z,a.index]);let now=performance.now();for(let i=0;i<45;i++)window.__testStep71(.03,now+=30,false);return P.actors.map((a,i)=>({route:a.route.id,distance:Math.hypot(a.person.position.x-initial[i][0],a.person.position.z-initial[i][1]),oldIndex:initial[i][2],currentIndex:a.index,x:a.person.position.x,z:a.person.position.z}))}""")
  assert all(q['distance']>.3 for q in moved),moved
  page.evaluate('window.__testRetailHold106=false');page.wait_for_function('LuxNeighborhoodPedestrians100.retailPrepared',timeout=20000)
  result=page.evaluate("""()=>{const P=LuxNeighborhoodPedestrians100,U=LuxUrbanPedestrians101,pending=P.actors.filter(a=>!!a.pendingRetail).length;let now=performance.now(),maxStep=0,steps=0;for(;steps<1500&&!P.retailReady;steps++){const positions=P.actors.map(a=>a.person.position.clone());window.__testStep71(.03,now+=30,false);for(let i=0;i<P.actors.length;i++)maxStep=Math.max(maxStep,Math.hypot(P.actors[i].person.position.x-positions[i].x,P.actors[i].person.position.z-positions[i].z))}return{pending,steps,maxStep,ready:P.retailReady,local:P.report(),urban:U.report()}}""");result['beforeRelease']=moved
  assert result['pending']==4 and result['ready'] and result['steps']>0 and result['maxStep']<.041 and len(result['local']['upgrades'])==4 and all(q['delta']==0 and q['atOldWaypoint'] for q in result['local']['upgrades']) and result['local']['shopDetours']==6 and result['urban']['actors']==8,result
 print('retail upgrade safety',mobile,fail,'PASS',flush=True);ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mode in [False,True]:
  kind='touch' if mode else 'desktop';report[kind]={'delayed':run(browser,mode),'fallback':run(browser,mode,fail=True)}
 browser.close();(OUT/'retail-walk-upgrade-qa.json').write_text(json.dumps(report,indent=2));server.shutdown()
