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
   names={'index.html','road-network-v1090.js'}
   if name in names and os.environ.get('LUX136_BASELINE')=='1':body=(BASE/name).read_text()
   elif not previous and name in names:body=(DRAFT/name).read_text()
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
 result=page.evaluate("""async()=>{const W=LuxWorld,T=W.THREE,R=W.renderer,N=LuxRoadNetwork1200,root=N.root,production=!!N.barrierBatch136;const {addMotorwayBarriers}=await import('./motorway-barrier-batch-v115136.js');const old=root.children.filter(n=>n.isMesh&&n.geometry?.type==='BoxGeometry'&&n.geometry.parameters.width===.15&&n.geometry.parameters.height===.45&&n.geometry.parameters.depth===2.1);const originalRoutes=JSON.stringify({roads:W.roads.map(({x,z,w,l,rot,kind})=>({x,z,w,l,rot,kind})),route:N.trafficRoutes,paths:N.roadPaths,doors:LuxSystems330.doors,sites:W.houseSites.map(({x,z,w,d,rot})=>({x,z,w,d,rot})),boxes:LuxCollision500.boxes(),access:LuxResidentialAccess129.plan.accepted,foot:LuxResidentialFoot134.report?.()});
 const rails=production?N.barrierBatch136.group:[];const touched=matchMedia('(pointer:coarse)').matches||innerWidth<900;const points=N.motorway;let stat=production?{pieces:N.barrierBatch136.pieces,chunks:rails.length}:null;if(!production&&old.length===0)throw Error('missing original rails');
 const views=[];const cam=W.camera.clone();cam.aspect=W.camera.aspect;cam.updateProjectionMatrix();R.shadowMap.enabled=false;R.setPixelRatio(1);
 function samples(){for(let i=0;i<2;i++)R.render(W.scene,cam);const a=[];for(let i=0;i<6;i++){const t=performance.now();R.render(W.scene,cam);a.push({ms:performance.now()-t,calls:R.info.render.calls,tris:R.info.render.triangles})}return a}
 const poses=[['center',1,3.8,45,0,1.5,65],...([0,Math.floor(points.length/4),Math.floor(points.length/2)].map(i=>{const p=points[i],q=points[(i+7)%points.length];return ['motorway-'+i,p[0]+5,3.5,p[1]+4,q[0],1.2,q[1]]}))];
 const results={production,views:[],oldCount:old.length,routeStable:true};if(production){const a=new T.Matrix4(),v=new T.Vector3(),b=new T.Vector3();let n=0,error=0,rotError=0;root.updateMatrixWorld(true);for(const mesh of rails){for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,a);a.premultiply(mesh.matrixWorld);v.setFromMatrixPosition(a);const p=points[n*(touched?5:3)],q=points[(n*(touched?5:3)+1)%points.length];error=Math.max(error,v.distanceTo(b.set(p[0],.32,p[1])));const yaw=Math.atan2(q[0]-p[0],q[1]-p[1]);v.set(0,0,1).transformDirection(a);rotError=Math.max(rotError,v.distanceTo(b.set(Math.sin(yaw),0,Math.cos(yaw))));n++}}results.railTransformError=error;results.rotationError=rotError;results.pieces=n;results.chunks=rails.length;if(error>1e-4||rotError>1e-6||n!==Math.ceil(points.length/(touched?5:3)))throw Error('rail transform/count wrong')}
 for(const [label,x,y,z,tx,ty,tz] of poses){cam.position.set(x,y,z);cam.lookAt(tx,ty,tz);cam.updateMatrixWorld(true);const before=samples(),beforeImg=R.domElement.toDataURL();let after=null,afterImg=null;if(!production){if(!stat){stat=addMotorwayBarriers(T,root,points,old[0].material,touched);rails.push(...stat.group)}for(const o of old)o.visible=false;for(const o of rails)o.visible=true;after=samples();afterImg=R.domElement.toDataURL();for(const o of old)o.visible=true;for(const o of rails)o.visible=false;}results.views.push({label,before,after,beforeImg,afterImg})}
 results.railCounts=stat&&{pieces:stat.pieces,chunks:stat.chunks};results.routeStable=originalRoutes===JSON.stringify({roads:W.roads.map(({x,z,w,l,rot,kind})=>({x,z,w,l,rot,kind})),route:N.trafficRoutes,paths:N.roadPaths,doors:LuxSystems330.doors,sites:W.houseSites.map(({x,z,w,d,rot})=>({x,z,w,d,rot})),boxes:LuxCollision500.boxes(),access:LuxResidentialAccess129.plan.accepted,foot:LuxResidentialFoot134.report?.()});return results}""")
 tag=('touch' if mobile else 'desktop')+('-production' if result['production'] else '-paired')
 for row in result['views']:
  for k in ['before','after']:
   data=row.pop(k+'Img',None)
   if data:(OUT/f'v136-{tag}-{row["label"]}-{k}.png').write_bytes(base64.b64decode(data.split(',',1)[1]))
  if row['after']:
   a=Image.open(OUT/f'v136-{tag}-{row["label"]}-before.png').convert('RGB');b=Image.open(OUT/f'v136-{tag}-{row["label"]}-after.png').convert('RGB');hist=ImageChops.difference(a,b).histogram();row['meanPixelDifference']=sum((i%256)*v for i,v in enumerate(hist))/(a.width*a.height*3);assert row['meanPixelDifference']<.09,row
 assert result['routeStable'] and not problems,problems
 if not result['production']:assert sum(row['before'][0]['calls'] for row in result['views'])>sum(row['after'][0]['calls'] for row in result['views'])
 (OUT/f'v136-{tag}.json').write_text(json.dumps(result,indent=2));ctx.close();print('RESULT',tag,json.dumps(result),flush=True)
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 for mobile in [False,True]:run(br,mobile,False)
 br.close()
