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
   names={'vehicle-premium-v960.js','industrial-yard-v950.js'}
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
 page.goto(f'http://127.0.0.1:{server.server_port}/?vehicleDetail=0',wait_until='domcontentloaded',timeout=65000)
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




 print('STATIC BATCH A/B',mobile,previous,flush=True)
 result=page.evaluate("""()=>{const W=LuxWorld,R=W.renderer,T=W.THREE,I=LuxIndustrial950,api=LuxVehiclePremium960;R.shadowMap.enabled=false;R.setPixelRatio(1);R.setSize(innerWidth,innerHeight,false);
 const stage=(node,h)=>{const s=new T.Scene();s.background=new T.Color(0xa6c8df);s.add(node);const sun=new T.DirectionalLight(h===12?0xffefe0:0xc2d5ff,h===12?2:0.5);sun.position.set(6,14,10);s.add(sun,new T.HemisphereLight(0xdce9fc,0x645648,h===12?.9:.2));return s};
 const metrics=(g)=>{const bounds=new T.Box3().setFromObject(g,true),histo={};let meshes=0,tris=0;g.traverse(n=>{if(!n.isMesh)return;meshes++;let t=(n.geometry.index?.count||n.geometry.attributes.position.count)/3;tris+=t;const m=n.material,k=[m.color.getHexString(),m.roughness,m.metalness,m.emissive.getHexString(),n.castShadow,n.receiveShadow].join(':');histo[k]=(histo[k]||0)+t});return{meshes,tris,histo,bounds:[...bounds.min.toArray(),...bounds.max.toArray()]}};
 const industrial=[],wheels=[],images={};let stamp=performance.now()+1000;
 for(const h of [12,22]){LuxLife.state.hour=h;LuxLife.state.minute=0;for(let i=0;i<60;i++)window.__testStep87(.033,stamp+=33,false);
  for(const g of I.root.children){const a=g.clone(true);a.visible=true;a.updateMatrixWorld(true);const {x,z}=a.position;W.camera.position.set(x+18,10,z+34);W.camera.lookAt(x,3,z+12);const s=stage(a,h);R.render(s,W.camera);const m=metrics(a);industrial.push({id:g.userData.id,h,...m,calls:R.info.render.calls,renderedTris:R.info.render.triangles});images['industrial-'+g.userData.id+'-'+h]=R.domElement.toDataURL();}}
 const candidates={};for(const car of W.cars){if(!car.userData.wheels720?.length)continue;car.visible=true;W.player.position.copy(car.position);api.refresh();const wheel=car.userData.wheels720[0],root=wheel.getObjectByName('PremiumRim960');if(root&&!candidates[wheel.userData.rimAppearance])candidates[wheel.userData.rimAppearance]={car,wheel,root}}
 for(const [style,{car,wheel,root}]of Object.entries(candidates)){const a=wheel.clone(true);a.position.set(0,0,0);a.rotation.set(.35,.1,0);a.visible=true;a.getObjectByName('PremiumRim960').visible=true;a.updateMatrixWorld(true);const sign=Math.sign(wheel.position.x)||1;W.camera.position.set(sign*1.6,.32,.18);W.camera.lookAt(0,0,0);const s=stage(a,12);R.render(s,W.camera);const m=metrics(a);wheels.push({style,...m,calls:R.info.render.calls,renderedTris:R.info.render.triangles,batch:root.userData.batchedMeshCount133??0,rotation:a.rotation.toArray().slice(0,3)});images['rim-'+style]=R.domElement.toDataURL()}
 return{industrial,wheels:wheels.sort((a,b)=>a.style.localeCompare(b.style)),images,batched:I.batched??0,materialCount:I.materialCount??null}}""")
 tag=('touch' if mobile else 'desktop')+('-before' if previous else '-after')
 for k,v in result.pop('images').items():(OUT/f'isolated-{tag}-{k}.png').write_bytes(base64.b64decode(v.split(',',1)[1]))
 (OUT/f'isolated-{tag}.json').write_text(json.dumps(result,indent=2));ctx.close();assert not problems,problems
 return result
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 for mobile in ([False] if os.environ.get('DESKTOP_ONLY') else [False,True]):
  a=run(br,mobile,False);b=run(br,mobile,True);mode='touch' if mobile else 'desktop';reports=[]
  assert len(a['industrial'])==len(b['industrial'])==6
  assert len(a['wheels'])==len(b['wheels'])==6
  for category in ['industrial','wheels']:
   for x,y in zip(a[category],b[category]):
    key=('industrial-'+x['id']+'-'+str(x['h'])) if category=='industrial' else ('rim-'+x['style'])
    assert x['tris']==y['tris'] and x['histo']==y['histo']
    assert max(abs(p-q) for p,q in zip(x['bounds'],y['bounds']))<.00005,(key,x['bounds'],y['bounds'])
    assert x['calls']<y['calls'],(key,x['calls'],y['calls'])
    assert x['renderedTris']==y['renderedTris'],(key,x['renderedTris'],y['renderedTris'])
    p=Image.open(OUT/f"isolated-{mode}-after-{key}.png").convert('RGB');q=Image.open(OUT/f"isolated-{mode}-before-{key}.png").convert('RGB')
    difference=ImageChops.difference(p,q);histo=difference.histogram();mean=sum((i%256)*v for i,v in enumerate(histo))/(p.width*p.height*3);strong=sum(1 for px in difference.getdata() if max(px)>8);reports.append((key,y['calls'],x['calls'],mean,strong))
  print(mode,reports,flush=True)
  # Subpixel/Float32 rounding may alter a handful of edge pixels. Bound both the mean and strong differences.
  assert all(r[3]<.05 and r[4]<=5 for r in reports),reports
 br.close()
