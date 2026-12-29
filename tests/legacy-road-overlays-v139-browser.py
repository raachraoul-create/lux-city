"""Fixed walk/drive performance and vehicle-contact-shade diagnosis through local actual entry."""
import base64,json,os,threading,hashlib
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
 page.add_init_script("""(() => {window.__profile={};window.__renderTimes=[];window.__runLoop=false;localStorage.setItem('luxcity_emergency_v438',JSON.stringify({completed:{Polizist:2,Feuerwehr:4,Rettungsdienst:1},total:7}));let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')&&!window.__runLoop?(window.__loop=fn,0):raf(fn);})()""")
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





 print('OPTICAL QA START',flush=True)
 # Actual keyboard and CDP simulated-touch input through the existing controls.
 if mobile:
  joy=page.locator('#joy850').bounding_box();cx=joy['x']+joy['width']/2;cy=joy['y']+joy['height']/2
  cdp=ctx.new_cdp_session(page)
  cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':cx,'y':cy,'id':1}]})
  cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':cx,'y':cy-35,'id':1}]})
  assert page.evaluate('LuxWorld.keys.w')==1
 else:
  page.keyboard.down('w');assert page.evaluate('LuxWorld.keys.w')==1
 move=page.evaluate("""()=>{const W=LuxWorld;W.player.position.set(4,0,60);W.yaw=0;let t=performance.now();for(let i=0;i<8;i++)window.__testStep87(.033,t+=33,false);return {distance:Math.hypot(W.player.position.x-4,W.player.position.z-60),key:W.keys.w}}""")
 assert move['distance']>1,move
 if mobile:cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 else:page.keyboard.up('w')
 assert page.evaluate('!LuxWorld.keys.w')
 result=page.evaluate("""()=>{const W=LuxWorld,R=W.renderer,T=W.THREE,C=W.camera,root=LuxVisual970.root,network=LuxRoadNetwork1200,shade=LuxOutdoorShadows86;
 // The actual candidate root must not create even one of the removed meshes.
 const oldMarks=[[0,72,0],[0,-74,0],[-125,62,0],[-125,-64,0],[125,60,0],[125,-68,0],[-72,135,Math.PI/2],[74,-135,Math.PI/2]];
 const isOld=o=>o.isMesh&&o.geometry?.type==='BoxGeometry'&&o.geometry.parameters.width===2.8&&o.geometry.parameters.height===.025&&o.geometry.parameters.depth===7.2&&o.material?.color?.getHex()===0x282d30;
 const countOld=()=>{let n=0;root.traverse(o=>{if(isOld(o))n++});return n};if(countOld())throw Error('Legacy rectangles still present');
 const shadowState=()=>({count:shade.dynamic.count,capacity:shade.cap,visible:shade.dynamic.visible,geometry:shade.dynamic.geometry.uuid,material:shade.dynamic.material.uuid,texture:shade.dynamic.material.map?.uuid,rows:shade.moving.map(s=>[s.kind,s.x,s.y,s.z,s.yaw,s.w,s.d])});
 const snapshot=()=>JSON.stringify({roads:network.roadPaths.map(({name,width,pts,closed,sidewalk,kind})=>({name,width,pts,closed,sidewalk,kind})),routes:network.trafficRoutes.map(({points,speed,kind})=>({points,speed,kind})),boxes:LuxCollision500.boxes().map(({x,z,hx,hz,rot})=>({x,z,hx,hz,rot})),obstacles:W.obstacles.map(({x,z,r})=>({x,z,r})),houses:W.houseSites.map(({x,z,w,d,rot})=>({x,z,w,d,rot})),roadWear:LuxRoadWear870.features.map(({id,x,z,w,d,surfaceY,overlayY})=>({id,x,z,w,d,surfaceY,overlayY})),shadow:shadowState()});
 const state=snapshot(),beforeShadow=shadowState(),wear=LuxRoadWear870.report();if(!wear.features)throw Error('Validated road details unavailable');
 const material=new T.MeshStandardMaterial({color:0x282d30,roughness:.92,metalness:.02,emissive:0,emissiveIntensity:0});
 // Recreate only the exact eight former .138 meshes to produce an A/B under
 // the same real candidate scene, actual material parameters, lighting and camera.
 const old=oldMarks.map(([x,z,rot])=>{const m=new T.Mesh(new T.BoxGeometry(2.8,.025,7.2),material);m.position.set(x,.104,z);m.rotation.y=rot;m.castShadow=false;m.receiveShadow=true;root.add(m);return m});
 if(countOld()!==8)throw Error('Incorrect .138 reconstruction');
 const poses=[{key:'zentrum',x:0,z:72,eye:[4,3.8,53],look:[4,1.3,60]},{key:'weststrasse',x:-125,z:62,eye:[-120,7,49],look:[-125,.1,62]}];
 const metrics={version:document.querySelector('meta[name=lux-city-build]')?.content,wear,poses:[],removed:0,shadowBefore:beforeShadow};const shots=[];
 for(const p of poses){
  C.position.set(...p.eye);C.lookAt(...p.look);C.updateMatrixWorld(true);
  for(const m of old)m.visible=true;W.scene.updateMatrixWorld(true);R.render(W.scene,C);R.render(W.scene,C);shots.push({kind:p.key+'-before',pass:0,img:R.domElement.toDataURL()});const before={calls:R.info.render.calls,tris:R.info.render.triangles};
  const mask=old.map(m=>{const b=new T.Box3().setFromObject(m),pts=[];for(const x of[b.min.x,b.max.x])for(const y of[b.min.y,b.max.y])for(const z of[b.min.z,b.max.z]){const v=new T.Vector3(x,y,z).project(C);pts.push([(v.x*.5+.5)*R.domElement.width,(.5-v.y*.5)*R.domElement.height,v.z]);}return{visible:pts.some(q=>q[2]>=-1&&q[2]<=1),rect:[Math.floor(Math.min(...pts.map(q=>q[0])))-2,Math.floor(Math.min(...pts.map(q=>q[1])))-2,Math.ceil(Math.max(...pts.map(q=>q[0])))+2,Math.ceil(Math.max(...pts.map(q=>q[1])))+2]}});
  for(const m of old)m.visible=false;R.render(W.scene,C);R.render(W.scene,C);shots.push({kind:p.key+'-after',pass:0,img:R.domElement.toDataURL()});const after={calls:R.info.render.calls,tris:R.info.render.triangles};
  metrics.poses.push({key:p.key,before,after,mask,viewport:[R.domElement.width,R.domElement.height]});
 }
 for(const m of old){root.remove(m);m.geometry.dispose()}material.dispose();metrics.removed=countOld();if(metrics.removed!==0)throw Error('Reconstruction cleanup failed');
 metrics.sameWorld=state===snapshot();metrics.shadowAfter=shadowState();if(!metrics.sameWorld)throw Error('Geometry, route, collision, appearance data or shadow field changed');
 W.player.position.set(4,0,60);C.position.set(4,3.8,53);C.lookAt(4,1.3,60);C.updateMatrixWorld(true);R.render(W.scene,C);shots.push({kind:'actual',pass:0,img:R.domElement.toDataURL()});
 return {metrics,shots}}""")
 result['metrics']['inputCheck']=move
 tag=('touch' if mobile else 'desktop')+'-'+os.environ.get('LUX_BENCH_TAG','base')
 for item in result.pop('shots'):
  (OUT/f'v139-{tag}-{item["kind"]}-{item["pass"]}.png').write_bytes(base64.b64decode(item["img"].split(',',1)[1]))
 (OUT/f'v139-{tag}.json').write_text(json.dumps({**result,'problems':problems},indent=2))
 # The identical frozen scene may differ only inside former rectangle projections.
 for p in result['metrics']['poses']:
  a=Image.open(OUT/f"v139-{tag}-{p['key']}-before-0.png").convert('RGB');b=Image.open(OUT/f"v139-{tag}-{p['key']}-after-0.png").convert('RGB');d=ImageChops.difference(a,b)
  bbox=d.getbbox();assert bbox is not None,p
  # Draw counters can include other renderer passes on the first frame; the
  # visual assertion and unchanged world snapshot are the release gate.
  from PIL import ImageDraw
  mask=Image.new('L',a.size,0);draw=ImageDraw.Draw(mask)
  for q in p['mask']:
   if q['visible']:draw.rectangle(q['rect'],fill=255)
  outside=ImageChops.multiply(d,ImageChops.invert(mask).convert('RGB')).getbbox()
  assert outside is None,(p['key'],outside,bbox)
  p['pixelDiffBBox']=bbox;p['outsidePatchProjection']=outside
 assert result['metrics']['version']=='11.5.139' and result['metrics']['sameWorld'] and result['metrics']['removed']==0
 (OUT/f'v139-{tag}.json').write_text(json.dumps({**result,'problems':problems},indent=2))
 print('RESULT',tag,result['metrics'],'problems',problems,flush=True);assert not problems,problems
 ctx.close()
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 for mobile in ([False] if os.environ.get('LUX_ONLY_DESKTOP')=='1' else [False,True]):run(br,mobile,False)
 br.close()
