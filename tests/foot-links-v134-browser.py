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




 page.wait_for_function('!!LuxResidentialFoot134?.ready',timeout=90000)
 print('FOOT ACCESS INTEGRATION',mobile,flush=True)
 result=page.evaluate("""()=>{const W=LuxWorld,R=LuxRoadNetwork1200,C=LuxCollision500,F=LuxResidentialFoot134,T=W.THREE,ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),samples=[],motion=[];F.root.updateMatrixWorld(true);R.root.updateMatrixWorld(true);let n=0;
 const downAt=(x,z,root)=>{ray.set(new T.Vector3(x,3,z),down);return ray.intersectObject(root,true)[0]};
 for(const p of F.valid){let miss=0,blocked=0,probes=0;for(let j=1;j<p.points.length;j++){const a=p.points[j-1],b=p.points[j],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),steps=Math.ceil(l/.65);for(let i=0;i<=steps;i++){const t=.001+.998*i/steps,x=a[0]+t*dx,z=a[1]+t*dz; if(C.blockedStatic(x,z,.49))blocked++;for(const u of [-.6,0,.6]){let px=x-dz/l*u,pz=z+dx/l*u,q=downAt(px,pz,F.root);if(!q||Math.abs(q.point.y-.076)>.001)miss++;probes++}}}
 const [x,z]=p.points.at(-1),q=downAt(x,z,R.root);samples.push({id:p.id,road:p.road,miss,blocked,probes,endY:q?.point.y??null});n+=probes}
 const old=W.player.position.clone(),oldYaw=W.yaw,cars=W.cars.splice(0),npcs=W.npcs.splice(0);let t=performance.now()+1000;
 for(const p of [F.valid[0],F.valid[Math.floor(F.valid.length/2)],F.valid.at(-1)].filter(Boolean)){let maxError=0;W.player.position.set(p.points[0][0],0,p.points[0][1]);for(let j=1;j<p.points.length;j++){const a=p.points[j-1],b=p.points[j],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),steps=Math.ceil(l/.20);W.yaw=Math.atan2(dx,dz);const dt=l/steps/9;W.keys.w=true;for(let i=0;i<steps;i++)window.__testStep87(dt,t+=dt*1000,false);W.keys.w=false;maxError=Math.max(maxError,Math.hypot(W.player.position.x-b[0],W.player.position.z-b[1]));}motion.push({id:p.id,maxError})}
 W.cars.push(...cars);W.npcs.push(...npcs);W.player.position.copy(old);W.yaw=oldYaw;const p=F.valid[1]||F.valid[0],a=p.points[0],b=p.points[1];W.camera.position.set(a[0]+8,8,a[1]+9);W.camera.lookAt(b[0],1,b[1]);W.player.position.set(a[0],0,a[1]);W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.render(W.scene,W.camera);
 return{count:F.valid.length,hiddenOld:F.hiddenOld,skipped:F.skipped.map(p=>p.id),maxSliceMs:F.maxSliceMs,expected:F.expected,draws:F.draws,tris:F.triangles,samples,motion,n,image:W.renderer.domElement.toDataURL(),base:LuxResidentialAccess129.report(),lanes:LuxNeighborhoodAccess94.lanes.length}}""")
 tag='touch' if mobile else 'desktop'
 (OUT/f'foot-integration-{tag}.png').write_bytes(base64.b64decode(result.pop('image').split(',',1)[1]));(OUT/f'foot-integration-{tag}.json').write_text(json.dumps(result,indent=2));print(json.dumps(result),flush=True)
 assert not problems,problems
 ctx.close()
 assert result['base']['accepted']==26 and result['lanes']==2 and result['hiddenOld']==result['count'] and result['base']['oldVisible']==25-result['count']
 assert result['count']>=15
 assert all(not x['blocked'] and x['endY'] is not None and x['endY']>=.095 and x['miss']==0 for x in result['samples']),result['samples']
 assert all(x['maxError']<.18 for x in result['motion']),result['motion']
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 for mobile in [False,True]:run(br,mobile,False)
 br.close()
