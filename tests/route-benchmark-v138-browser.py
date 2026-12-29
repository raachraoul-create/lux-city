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





 print('BENCH START',flush=True)
 result=page.evaluate("""async()=>{const W=LuxWorld,R=W.renderer,car=LuxPlayerCar840;
 const summary=a=>{const b=a.slice().sort((x,y)=>x-y),q=p=>b[Math.min(b.length-1,Math.floor(b.length*p))];return {n:b.length,median:q(.5),p95:q(.95),p99:q(.99),worst:b.at(-1),over50:b.filter(x=>x>50).length,over100:b.filter(x=>x>100).length}};
 const metrics={revision:W.THREE.REVISION,mode:matchMedia('(pointer:coarse)').matches||innerWidth<900,walk:[],drive:[]};
 const layout=[...document.querySelectorAll('button,[role=button],input')].filter(e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none').map(e=>{let b=e.getBoundingClientRect();return {id:e.id,text:e.textContent.trim().slice(0,40),label:e.getAttribute('aria-label'),w:b.width,h:b.height,x:b.x,y:b.y,style:getComputedStyle(e).fontSize}});
 metrics.layout=layout;const shots=[];
 async function route(kind,pass){const start=[4,60]; if(car.driving)car.enter();W.player.position.set(start[0],0,start[1]);W.yaw=0;W.pitch=-.12;
 if(kind==='drive'){car.setPose(start[0],start[1],0);car.enter();if(!car.driving)throw Error('driver entry failed')}
 W.keys.w=1;window.__renderTimes=[];window.__profile={};
 const frames=[],target=kind==='drive'?8:9,started=performance.now();let prev,firstLatency;
 const pos=()=>kind==='drive'?car.car.position:W.player.position;
 const p0=pos().clone();let finish;
 await new Promise(resolve=>{function tick(t){if(prev==null)firstLatency=performance.now()-started;if(prev!=null)frames.push(t-prev);prev=t;let d=pos().distanceTo(p0);if(d>=target||performance.now()-started>28000){finish=d;W.keys.w=0;resolve()}else requestAnimationFrame(tick)}requestAnimationFrame(tick)});
 const ts=window.__renderTimes; const out={pass,start:[p0.x,p0.z],end:[pos().x,pos().z],distance:finish,elapsed:performance.now()-started,firstLatency,frame:summary(frames),renderPre:summary(ts.map(v=>v[0])),render:summary(ts.map(v=>v[1])),lightCounts:[...new Set(ts.map(v=>v[2]))],activeCounts:[...new Set(ts.map(v=>Math.min(v[2],6)))],profile:Object.entries(window.__profile).map(([k,v])=>({k,total:v[0],n:v[1],max:v[2]})).sort((a,b)=>b.total-a.total).slice(0,12),calls:R.info.render.calls,triangles:R.info.render.triangles};
 shots.push({kind,pass,img:R.domElement.toDataURL()});return out}
 window.__runLoop=true;requestAnimationFrame(window.__loop);
 for(const kind of ['walk','drive'])for(let pass=0;pass<2;pass++){metrics[kind].push(await route(kind,pass))}
 window.__runLoop=false;W.keys.w=0;if(car.driving)car.enter();
 const original=R.setDrawingBufferSize?.bind(R),origSet=R.setSize.bind(R),origRatio=R.setPixelRatio.bind(R),writes={buffer:0,size:0,ratio:0};if(original)R.setDrawingBufferSize=(...a)=>{writes.buffer++;return original(...a)};R.setSize=(...a)=>{writes.size++;return origSet(...a)};R.setPixelRatio=(...a)=>{writes.ratio++;return origRatio(...a)};
 const oldQuality=LuxSmooth1080.quality;
 const {roadProjection}=await import('./road-geometry-v1153.js');const streets=LuxRoadNetwork1200.roadPaths.filter(r=>r.kind==='city');
 const queries=Array.from({length:500},(_,i)=>[-320+(i*383%641),-320+(i*167%641)]);
 const bench=(roads)=>{let checksum=0;const t=performance.now();for(const [x,z] of queries)for(const r of roads)checksum+=roadProjection(r.pts,x,z).d2;return {ms:performance.now()-t,checksum}};
 const mutable=streets.map(r=>({...r,pts:r.pts.map(p=>[...p])}));metrics.projection={exact:bench(streets),scalar:bench(mutable),frozen:streets.filter(r=>Object.isFrozen(r.pts)).length};
 for(const r of streets){const m=r.pts.map(p=>[...p]);for(const [x,z] of queries){const a=roadProjection(r.pts,x,z),b=roadProjection(m,x,z);if(JSON.stringify(a)!==JSON.stringify(b))throw Error('Projection differs '+r.name)}}

 const noOp=()=>{const t=performance.now();for(let i=0;i<5;i++)LuxSmooth1080.apply(oldQuality);return {ms:performance.now()-t,writes:{...writes},ratio:R.getPixelRatio(),width:R.domElement.width,height:R.domElement.height}};
 metrics.noOpBefore=noOp();
 // Trigger actual quality changes after a settled frame to isolate the renderer cost.
 const switchQuality=()=>{writes.buffer=writes.size=writes.ratio=0;const t=performance.now();LuxSmooth1080.apply(oldQuality==='low'?'balanced':'low');LuxSmooth1080.apply(oldQuality);return {ms:performance.now()-t,writes:{...writes},ratio:R.getPixelRatio(),width:R.domElement.width,height:R.domElement.height}};metrics.switchQuality=switchQuality();
 // Comparison image rendered in the same fixed pose before simulation and traffic advances.
 W.player.position.set(4,0,60);W.yaw=0;W.camera.position.set(4,3.8,53);W.camera.lookAt(4,1.3,60);W.camera.updateMatrixWorld(true);R.render(W.scene,W.camera);
 shots.push({kind:'fixed',pass:0,img:R.domElement.toDataURL()});
 const shadow=LuxOutdoorShadows86.dynamic;metrics.shadow={material:{transparent:shadow.material.transparent,opacity:shadow.material.opacity,type:shadow.material.type,map:!!shadow.material.map,vertexColors:shadow.material.vertexColors,geometry:shadow.geometry.type},count:shadow.count,rows:LuxOutdoorShadows86.moving.map(x=>({kind:x.kind,x:x.x,z:x.z,y:x.y,w:x.w,d:x.d,yaw:x.yaw}))};
 shadow.visible=false;R.render(W.scene,W.camera);shots.push({kind:'shadow-off',pass:0,img:R.domElement.toDataURL()});shadow.visible=true;
 // Select the nearest visible actual car and look down onto it from behind.
 const chosen=W.cars.filter(c=>c.visible!==false).sort((a,b)=>a.position.distanceTo(W.player.position)-b.position.distanceTo(W.player.position))[0];if(chosen){const p=chosen.position;W.camera.position.set(p.x+5,7,p.z-8);W.camera.lookAt(p.x,.2,p.z);W.camera.updateMatrixWorld(true);LuxOutdoorShadows86.update();R.render(W.scene,W.camera);shots.push({kind:'vehicle-shadow',pass:0,img:R.domElement.toDataURL()});shadow.visible=false;R.render(W.scene,W.camera);shots.push({kind:'vehicle-no-shadow',pass:0,img:R.domElement.toDataURL()});shadow.visible=true;}

 // Keep a copy of the exact layout after a deterministic nearby late actor appears.
 const newCitizen=new W.THREE.Group();newCitizen.position.set(4,0,60.5);W.npcs.push(newCitizen);
 await new Promise(r=>setTimeout(r,200));
 const talk=document.getElementById('talk630');const tb=talk.getBoundingClientRect(),pb=document.getElementById('phoneTouch850')?.getBoundingClientRect();metrics.talk={text:talk.textContent,label:talk.getAttribute('aria-label'),width:tb.width,height:tb.height,overlap:!!(pb&&tb.left<pb.right&&tb.right>pb.left&&tb.top<pb.bottom&&tb.bottom>pb.top)};
 W.npcs.pop();


return {metrics,shots}}""")
 tag=('touch' if mobile else 'desktop')+'-'+os.environ.get('LUX_BENCH_TAG','base')
 for item in result.pop('shots'):
  (OUT/f'v138-{tag}-{item["kind"]}-{item["pass"]}.png').write_bytes(base64.b64decode(item["img"].split(',',1)[1]))
 (OUT/f'v138-{tag}.json').write_text(json.dumps({**result,'problems':problems},indent=2))
 print('RESULT',tag, {k:result['metrics'][k] for k in ['projection','shadow']}, 'problems',problems,flush=True);assert not problems,problems
 ctx.close()
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 for mobile in ([False] if os.environ.get('LUX_ONLY_DESKTOP')=='1' else [False,True]):run(br,mobile,False)
 br.close()
