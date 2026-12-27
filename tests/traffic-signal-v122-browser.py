"""Actual eight traffic signals: same-game A/B, every phase, geometry and road/foot rules."""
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
   names={'index.html'}
   if previous and name in names:body=(BASE/name).read_text()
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
 page.wait_for_function("!!window.LuxTraffic861?.signals?.length&&!!window.__testTrafficLights122",timeout=60000)
 if not previous:
  page.wait_for_function("!!window.LuxTrafficSignalVisual122",timeout=30000)
  q=page.evaluate("()=>({ready:LuxTrafficSignalVisual122.ready,reason:LuxTrafficSignalVisual122.reason||null})");print(q,flush=True);assert q['ready'],q
 result=page.evaluate("""({previous,poses})=>{const W=LuxWorld,T=W.THREE,A=LuxTraffic861,N=LuxRoadNetwork1200,V=window.LuxTrafficSignalVisual122,C=LuxCollision500,R=new T.Raycaster(),walks=[];N.root.traverse(n=>{if(n.isMesh&&n.material?.map===W.roadWalkTexture)walks.push(n)});W.scene.updateMatrixWorld(true);
 const world={roads:N.roadPaths,traffic:N.trafficRoutes,crosswalks:A.crosswalks,intersections:A.signalIntersections,groups:A.signals.map(s=>({axis:s.axis,pos:s.group.position.toArray(),rot:s.group.rotation.y,scale:s.group.scale.toArray()})),boxes:C.boxes(),obstacles:W.obstacles.map(({x,z,r})=>({x,z,r})).sort((a,b)=>a.x-b.x||a.z-b.z||a.r-b.r),actors:W.npcs.length,homes:LuxMixedUse97.homes,ramps:LuxShelterAccess108.report()}; const allLamps=A.signals.flatMap(s=>[s.red,s.amber,s.green]),checks=[],phases=[];
 function phase(ms){const original=Date.now;try{Date.now=()=>ms;window.__testTrafficLights122()}finally{Date.now=original}}
 for(const ms of [1000,9000,10500,12000,20000,21500]){phase(ms);phases.push({clock:ms,phase:{...A.traffic},lights:A.signals.map((s,i)=>[s.red,s.amber,s.green].map(m=>[m.material.emissiveIntensity,m.material.color.getHex()])),stop:A.crosswalks.map(c=>A.mustStopForSignal({position:{x:c.x+c.dx*(c.halfLength+3),z:c.z+c.dz*(c.halfLength+3)}},-c.dx,-c.dz)),ped:A.crosswalks.map(c=>A.pedestrianMayEnterCrosswalk({position:{x:c.x+c.nx*(c.width/2+.5),z:c.z+c.nz*(c.width/2+.5)}},[c.x,c.z]))});}
 for(const [i,s]of A.signals.entries()){const g=s.group,p=g.position,c=A.crosswalks[i],nx=Math.sin(g.rotation.y),nz=Math.cos(g.rotation.y),feet=[];for(const dx of[-.07,0,.07])for(const dz of[-.07,0,.07]){R.set(new T.Vector3(p.x+dx,.26,p.z+dz),new T.Vector3(0,-1,0));R.far=.36;feet.push(R.intersectObjects(walks,false)[0]?.point.y??null)}const hits=[];for(const m of[s.red,s.amber,s.green]){const pt=m.getWorldPosition(new T.Vector3());R.set(new T.Vector3(pt.x+nx*1.6,pt.y,pt.z+nz*1.6),new T.Vector3(-nx,0,-nz));R.far=2;const hit=R.intersectObjects(V?[V.pole,V.body,...allLamps]:g.children,false)[0];hits.push(hit?.object===m)}checks.push({i,feet,hits,align:Math.abs(c.signal.x-p.x)<1e-8&&Math.abs(c.signal.z-p.z)<1e-8&&Math.abs(c.signal.yaw-g.rotation.y)<1e-8});}
 let meshCount=0,triangles=0;for(const s of A.signals)for(const m of s.group.children)if(m.isMesh&&m.visible){meshCount++;triangles+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;}if(V){meshCount+=2;triangles=V.report().triangles;}
 let stamp=performance.now()+1000,oldPlayer=W.player.position.clone(),vis=[...W.cars,...W.npcs,W.player,LuxPlayerCar840.car].map(o=>[o,o.visible]);for(const[o]of vis)o.visible=false;
 if(!poses){poses={};for(const i of [0,2]){const g=A.signals[i].group,p=g.position,nx=Math.sin(g.rotation.y),nz=Math.cos(g.rotation.y),rx=Math.cos(g.rotation.y),rz=-Math.sin(g.rotation.y);poses[i]={eye:[p.x+nx*5.2+rx*2.15,3.10,p.z+nz*5.2+rz*2.15],look:[p.x,2.77,p.z],player:[p.x+nx*4,p.z+nz*4]};}}
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.toneMappingExposure=.98;const hemi=W.scene.children.find(n=>n.isHemisphereLight),shots={},stats={};function day(h){LuxLife.state.hour=h;LuxLife.state.minute=0;LuxDayNight720.calc();LuxStreets11569.update();W.sun.position.set(6,24,16);W.sun.intensity=h===12?1.30:.09;if(hemi){hemi.intensity=h===12?.85:.39;hemi.color.setHex(h===12?0xffffff:0xb3c6ee)}LuxAtmosphere780.update(0)}
 function shot(k,p){W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);LuxStreetscape11570.updateVisibility();LuxRingCourts85.updateVisibility();LuxStreets11569.update();LuxNeighborhoodDetail95.update();LuxNeighborhoodInfill96.update();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);LuxRoadWear870.update();W.renderer.render(W.scene,W.camera);stats[k]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};shots[k]=W.renderer.domElement.toDataURL();}
 day(12);phase(1000);for(const[k,p]of Object.entries(poses))shot('day-'+k,p);phase(9000);shot('amber-0',poses[0]);day(22);phase(1000);for(const[k,p]of Object.entries(poses))shot('night-'+k,p);for(const[o,z]of vis)o.visible=z;W.player.position.copy(oldPlayer);return{world,checks,phases,meshCount,triangles,report:V?.report()??null,poses,stats,shots};}""",{'previous':previous,'poses':poses})
 for name,data in result.pop('shots').items():(OUT/f'{mode}-{tag}-{name}.png').write_bytes(base64.b64decode(data.split(',',1)[1]))
 (OUT/f'{mode}-{tag}.json').write_text(json.dumps(result,indent=2));print(mode,tag,'meshes',result['meshCount'],'triangles',result['triangles'],'checks',result['checks'],flush=True);assert not problems,problems;ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']);report={}
 for mobile in ([False] if os.environ.get('ONLY_DESKTOP') else [True] if os.environ.get('ONLY_TOUCH') else [False,True]):
  mode='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses']);assert after['world']==before['world'],'Routes, exact signal transforms, road or collision signature changed';assert after['phases']==before['phases'],'Original phase, lamp color/intensity, actual traffic/pedestrian stop behavior changed';assert after['meshCount']==26 and before['meshCount']==72,(after['meshCount'],before['meshCount']);assert all(r['align'] and all(r['hits']) and all(y is not None and abs(y-.105)<.009 for y in r['feet']) for r in after['checks']),after['checks'];assert after['report']['signals']==8;report[mode]={'before':before,'after':after};print('PASS actual traffic signal A/B all phases, rules, lens rays and sidewalk feet',mode,flush=True)
 browser.close();(OUT/('traffic-signal-touch-qa.json' if os.environ.get('ONLY_TOUCH') else 'traffic-signal-qa.json')).write_text(json.dumps(report,indent=2))
