"""Actual existing residential paving A/B against .130, local SDK fixture."""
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
   names={'index.html','residential-access-v115129.js','driveway-finish-v115131.js'}
   if not previous and name in names:body=(DRAFT/name).read_text()
   elif previous and name in names and (BASE/name).is_file():body=(BASE/name).read_text()
   elif name in ['game-core-v711.js','performance-v740.js','performance-governor-v1080.js','emergency-v501.js','city-life-v860.js']:body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace("if(typeof fn==='function')luxTicks.push(fn)", """if(typeof fn==='function'){const k=new Error().stack.split(String.fromCharCode(10))[2]||fn.toString().slice(0,160);luxTicks.push(function(...args){const st=performance.now();try{return fn(...args)}finally{const v=window.__profile[k]||[0,0,0],d=performance.now()-st;v[0]+=d;v[1]++;v[2]=Math.max(v[2],d);window.__profile[k]=v}})}""").replace('window.LuxControlContract620=', 'window.__testStep87=stepWorld;window.LuxControlContract620=',1)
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
 page.add_init_script("""(() => {window.__profile={};localStorage.setItem('luxcity_emergency_v438',JSON.stringify({completed:{Polizist:2,Feuerwehr:4,Rettungsdienst:1},total:7}));let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')?0:raf(fn);})()""")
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



 print('PROFILE START',flush=True)
 result=page.evaluate("""()=>{const W=LuxWorld,rr=LuxRoadNetwork1200.roadPaths.find(q=>q.name==='hauptstrasse'),mid=rr.pts.reduce((a,b)=>Math.abs(a[1]-45)<Math.abs(b[1]-45)?a:b); W.player.position.set(mid[0]+1.5,0,mid[1]);W.yaw=0;W.keys.w=true;const R=window.LuxGraphics950.root,T=W.THREE,checks=[];for(const g of R.children){const b=g.userData.luxRenderBounds132;if(!b)continue;const box=new T.Box3().setFromObject(g),v=new T.Vector3(),c=new T.Vector3(b.x,b.y,b.z);let max=0,lights=0;for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])max=Math.max(max,v.set(x,y,z).distanceTo(c));g.traverse(o=>{if(o.isLight)lights++});checks.push({max,r:b.r,lights,x:b.x,z:b.z})}const samples=[];let stamp=performance.now()+1000;window.__profile={}; const vis={};for(const ch of W.scene.children){let n=0;ch.traverseVisible(o=>{if(o.isMesh)n++});if(n>5)vis[ch.name||ch.uuid]=n}for(let i=0;i<18;i++){let t=performance.now();window.__testStep87(.033,stamp+=33,true);let step=performance.now()-t;t=performance.now();W.renderer.render(W.scene,W.camera);samples.push({step,render:performance.now()-t,culled:window.LuxRenderBudget1232?.culledHouses,calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles});}W.keys.w=false;const lots=LuxDistrict11539.lots;const sources=[['district',lots],['base',W.houseSites],['premium',W.premiumHouseLots||[]],['ring',W.ringBuildingFootprints||[]],['services',LuxCityServices.buildings||[]]];const box=(b)=>({x:b.x,z:b.z,hx:b.hx??b.w/2,hz:b.hz??(b.d??b.l)/2,rot:b.rot||0});const overlap=(a,b)=>{const a1=[Math.cos(a.rot),-Math.sin(a.rot)],a2=[Math.sin(a.rot),Math.cos(a.rot)],b1=[Math.cos(b.rot),-Math.sin(b.rot)],b2=[Math.sin(b.rot),Math.cos(b.rot)],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],d=[b.x-a.x,b.z-a.z];return [a1,a2,b1,b2].every(n=>Math.abs(dot(d,n))+.08<a.hx*Math.abs(dot(a1,n))+a.hz*Math.abs(dot(a2,n))+b.hx*Math.abs(dot(b1,n))+b.hz*Math.abs(dot(b2,n)))};let overlaps=[];for(let i=0;i<sources.length;i++)for(let j=i;j<sources.length;j++)for(let a=0;a<sources[i][1].length;a++)for(let b=i===j?a+1:0;b<sources[j][1].length;b++){const x=sources[i][1][a],y=sources[j][1][b];if(overlap(box(x),box(y)))overlaps.push({a:sources[i][0],b:sources[j][0],x:box(x),y:box(y),zone:x.zone})}return{samples,checks,vis,hot:window.__profile,overlaps,counts:sources.map(([k,a])=>[k,a.length]),placement:LuxGraphics950.placement132,lanes:LuxNeighborhoodAccess94?.lanes?.map(q=>({x:q.x,homes:q.homes.length})),premiumGarden:LuxPremiumGardens93?.report(),baseAccess:LuxResidentialAccess129?.report?.()}}""")
 (OUT/('touch' if mobile else 'desktop')).with_suffix('.json').write_text(json.dumps(result,indent=2)); print(json.dumps({k:v for k,v in result.items() if k not in ['hot','vis']}),flush=True)
 assert not result['overlaps'],result['overlaps']
 assert result['counts'][0][1]==128 and result['counts'][1][1]==51 and result['counts'][-1][1]==14
 assert len(result['lanes'])==2 and result['baseAccess']['accepted']==26
 assert result['counts'][2][1]==(22 if mobile else 37)
 assert not problems,problems
 page.screenshot(path=str(OUT/('touch-after-v132.png' if mobile else 'desktop-after-v132.png')))
 ctx.close()
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 run(br,False,False);run(br,True,False);br.close()
