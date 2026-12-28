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
   names={'index.html','vehicle-rebuild-v720.js','vehicle-cabin-v860.js'}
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




 print('DRAW PROFILE START',flush=True)
 result=page.evaluate("""async()=>{const W=LuxWorld,R=W.renderer,T=W.THREE,rr=LuxRoadNetwork1200.roadPaths.find(q=>q.name==='hauptstrasse'),mid=rr.pts.reduce((a,b)=>Math.abs(a[1]-45)<Math.abs(b[1]-45)?a:b);const {batchStaticDetails}=await import('./static-detail-batch-v1156.js');W.player.position.set(mid[0]+1.5,0,mid[1]);W.yaw=0;let stamp=performance.now()+1000;LuxSmooth1080.apply('balanced');LuxLife.state.hour=12;LuxDayNight720.calc();for(let i=0;i<32;i++){window.__testStep87(.033,stamp+=33,true);if(i%8===0)R.render(W.scene,W.camera)};R.shadowMap.enabled=false;R.setPixelRatio(1);
 const originalCamera=W.camera.clone();
 const stage=new T.Scene();stage.background=new T.Color(0x44484e);stage.add(new T.HemisphereLight(0xfff3df,0x596573,2));const sun=new T.DirectionalLight(0xffffff,3);sun.position.set(6,10,-7);stage.add(sun);
 const images={},parts=[],changes=[];const remember=g=>{changes.push({g,old:g.children.map(c=>[c,c.material])})};const apply=(g,isWheel)=>{remember(g);if(isWheel){const spokes=g.children.filter(m=>m.isMesh&&m.material?.color?.getHex()===0xbec3c6&&m.geometry.type==='BoxGeometry');if(spokes.length>1){const mat=spokes[0].material;for(const m of spokes)m.material=mat}}return batchStaticDetails(T,g)};
 const isolated=(node,name,mode)=>{const copy=node.clone(true);copy.position.set(0,0,0);copy.rotation.set(.53,.19,0);if(mode==='cabin')copy.rotation.set(0,0,0);stage.add(copy);stage.updateMatrixWorld(true);const box=new T.Box3().setFromObject(copy,true),cam=new T.PerspectiveCamera(54,innerWidth/innerHeight,.05,30);if(mode==='cabin'){cam.position.set(3.2,2.4,-3.3);cam.lookAt(0,1.05,0)}else{cam.position.set(1.6,.32,.18);cam.lookAt(0,0,0)}let tris=0,count=0;const mats={};copy.traverseVisible(o=>{if(o.isMesh){count++;let t=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;tris+=t;const m=o.material,key=[m.color?.getHexString(),m.roughness,m.metalness,m.emissive?.getHexString()].join(':');mats[key]=(mats[key]||0)+t}});R.render(stage,cam);images[name]=R.domElement.toDataURL();const result={count,tris,calls:R.info.render.calls,bounds:[...box.min.toArray(),...box.max.toArray()],mats};stage.remove(copy);return result};
 const unique=new Set(),specimens=[];for(const c of W.cars){const w=c.userData.wheels720?.[0];if(!w||w.getObjectByName('PremiumRim960'))continue;const k=c.userData.vehicleClass;if(unique.has(k))continue;unique.add(k);specimens.push({node:w,k,mode:'wheel'});}
 const cabinClasses=new Set();for(const c of W.cars){const g=c.getObjectByName('VehicleCabin860');if(!g||cabinClasses.has(c.userData.vehicleClass))continue;cabinClasses.add(c.userData.vehicleClass);specimens.push({node:g,k:'cabin-'+c.userData.vehicleClass,mode:'cabin'});}
 for(const q of specimens)q.before=isolated(q.node,q.k+'-before',q.mode);
 function route(){const o=[];for(let i=0;i<4;i++)R.render(W.scene,originalCamera);for(let i=0;i<12;i++){const t=performance.now();R.render(W.scene,originalCamera);o.push({ms:performance.now()-t,calls:R.info.render.calls,tris:R.info.render.triangles})}return o}
 const before=route();const oldCars=W.cars.map(c=>[c,c.visible]);for(const c of W.cars)c.visible=false;R.render(W.scene,originalCamera);const noCarsBefore=R.info.render.calls;for(const[c,v]of oldCars)c.visible=v;
 for(const c of W.cars){for(const w of c.userData.wheels720||[]){if(!w.getObjectByName('PremiumRim960'))apply(w,true)}const g=c.getObjectByName('VehicleCabin860');if(g){apply(g,false);const sw=g.getObjectByName('SteeringWheel860');if(sw)apply(sw,false)}}
 const after=route();for(const c of W.cars)c.visible=false;R.render(W.scene,originalCamera);const noCarsAfter=R.info.render.calls;for(const[c,v]of oldCars)c.visible=v;
 for(const q of specimens){const aft=isolated(q.node,q.k+'-after',q.mode);parts.push({k:q.k,mode:q.mode,before:q.before,after:aft})}
 R.render(W.scene,originalCamera);const sceneImage=R.domElement.toDataURL();return {before,after,noCarsBefore,noCarsAfter,parts,images,sceneImage,carCount:W.cars.length,playerCabin:!!LuxVehicleCabin860.player.getObjectByName('PlayerCabin860')}}""")
 tag=('touch' if mobile else 'desktop')
 for k,v in result.pop('images').items():(OUT/f'actor135-paired-{tag}-{k}.png').write_bytes(base64.b64decode(v.split(',',1)[1]))
 (OUT/f'actor135-paired-{tag}-scene.png').write_bytes(base64.b64decode(result.pop('sceneImage').split(',',1)[1]))
 (OUT/f'actor135-paired-{tag}.json').write_text(json.dumps(result,indent=2));ctx.close();assert not problems,problems
 for p in result['parts']:
  x,y=p['after'],p['before'];assert x['tris']==y['tris'] and x['mats']==y['mats'] and x['calls']<y['calls'],p
  assert max(abs(p-q) for p,q in zip(x['bounds'],y['bounds']))<.00005,p
  u=Image.open(OUT/f"actor135-paired-{tag}-{p['k']}-after.png").convert('RGB');v=Image.open(OUT/f"actor135-paired-{tag}-{p['k']}-before.png").convert('RGB')
  hist=ImageChops.difference(u,v).histogram();mean=sum((i%256)*v for i,v in enumerate(hist))/(u.width*u.height*3);print('PIXELS',tag,p['k'],y['calls'],x['calls'],mean,flush=True)
  assert mean<.08,(tag,p['k'],mean)
 assert result['before'][0]['calls']>result['after'][0]['calls']
 assert result['noCarsBefore']==result['noCarsAfter']
 print('RESULT',tag,json.dumps(result),flush=True)
 return result

with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 for mobile in [False,True]:run(br,mobile,True)
 br.close()
