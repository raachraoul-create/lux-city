"""Actual 12 original roadside signs, exact safe sidewalk support and actual game render A/B."""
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
   names={'index.html','street-signs-v710.js'}
   if previous and name in names:body=(BASE/name).read_text()
   elif name in ['game-core-v711.js','performance-v740.js','performance-governor-v1080.js','emergency-v501.js']:body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace('window.LuxControlContract620=', 'window.__testStep87=stepWorld;window.LuxControlContract620=',1)
   elif name=='performance-v740.js':body=body.replace('function lod(now){','window.__testLod74087=lod;function lod(now){',1)
   elif name=='performance-governor-v1080.js':body=body.replace('function lod(now){','window.__testLod108087=lod;function lod(now){',1)
   elif name=='emergency-v501.js':body=body.replace('setInterval(()=>create(),9000);','/* test fixture: no unrequested random incident */',1)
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
 page.wait_for_function("!!window.LuxStreetSigns710?.active",timeout=90000)
 if not previous:
  status=page.evaluate("()=>({fallback:LuxStreetSigns710.fallback??false,reason:LuxStreetSigns710.reason??null,plan:LuxStreetSigns710.plan||window.LuxRoadsideSignPlan121||null})")
  print('actual roadside status',mode,{'fallback':status['fallback'],'reason':status['reason'],'accepted':len((status['plan']or{}).get('accepted',[])),'rejected':(status['plan']or{}).get('rejected',[])},flush=True);assert not status['fallback'] and status['plan'] and len(status['plan']['accepted'])==12,status
 result=page.evaluate("""async({previous,poses})=>{const W=LuxWorld,T=W.THREE,N=LuxRoadNetwork1200,S=LuxStreetSigns710,C=LuxCollision500,P=LuxStreetSigns710.plan,V=LuxStreetSigns710.visual,R=new T.Raycaster(),{lineOne}=await import('./transit-route-v1154.js'),{roadProjection,roadOffset}=await import('./road-geometry-v1153.js');const road=N.roadPaths.find(x=>x.name==='hauptstrasse'),stops=lineOne(road).stops,world={roads:N.roadPaths,traffic:N.trafficRoutes,stops,boxes:C.boxes(),obstacles:W.obstacles.map(({x,z,r})=>({x,z,r})).sort((a,b)=>a.x-b.x||a.z-b.z||a.r-b.r),actors:W.npcs.length,urban:LuxUrbanPedestrians101.routes,local:LuxNeighborhoodPedestrians100.routes,homes:LuxMixedUse97.homes,ramps:LuxShelterAccess108.report()};
 let meshes=0,textures=new Set(),rootTriangles=0;S.root.traverse(n=>{if(n.isMesh){meshes++;rootTriangles+=(n.geometry.index?.count||n.geometry.attributes.position.count)/3*(n.isInstancedMesh?n.count:1);if(n.material?.map)textures.add(n.material.map)}});const signStats={meshes,textures:textures.size,pixels:[...textures].reduce((n,t)=>n+t.image.width*t.image.height,0),triangles:rootTriangles};const readings=[],walks=[],footChecks=[];const pavement=[];N.root.traverse(n=>{if(n.isMesh&&n.material?.map===W.roadWalkTexture)pavement.push(n)});W.scene.updateMatrixWorld(true);
 function height(x,z){R.set(new T.Vector3(x,.26,z),new T.Vector3(0,-1,0));R.far=.36;return R.intersectObjects(pavement,false)[0]?.point.y??null}
 let stamp=performance.now()+1000,oldPlayer=W.player.position.clone(),oldYaw=W.yaw,savedCars=W.cars.slice(),savedNPCs=W.npcs.slice(),vis=[...savedCars,...savedNPCs,W.player,LuxPlayerCar840.car].map(o=>[o,o.visible]);W.cars.length=0;W.npcs.length=0;LuxPlayerCar840.car.visible=false;W.player.visible=true;
 if(P&&V){for(const p of P.accepted){const r=N.roadPaths.find(o=>o.name===p.road),row=V.faceRanges.find(o=>o.id===p.id);const c=row.center,nx=Math.sin(row.yaw),nz=Math.cos(row.yaw);R.set(new T.Vector3(c.x+nx*1.6,c.y,c.z+nz*1.6),new T.Vector3(-nx,0,-nz));R.far=2;const hit=R.intersectObjects([V.front,V.back,V.poles],false)[0];readings.push({id:p.id,hit:!!hit&&hit.object===V.front&&hit.faceIndex>=row.start&&hit.faceIndex<=row.end,uv:hit?.uv?.toArray()??null,face:hit?.faceIndex??null,groundY:p.y,walkClearance:p.walkClearance,platformDistance:p.platformDistance});const feet=p.checks.map(q=>({x:q.x,z:q.z,y:height(q.x,q.z),expected:q.y,blocked:C.blockedStatic(q.x,q.z,.12),edge:Math.sqrt(roadProjection(r.pts,q.x,q.z).d2)-r.width/2}));footChecks.push({id:p.id,feet});
 const q=roadProjection(r.pts,p.x,p.z),side=Math.sign((p.x-q.x)*q.dz-(p.z-q.z)*q.dx),a=roadOffset(r.pts,q.index,-1.7),b=roadOffset(r.pts,q.index,1.7),off=r.width/2+1.15;const A=[a.x-a.dz*side*off,a.z+a.dx*side*off],B=[b.x+b.dz*side*off,b.z-b.dx*side*off],dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz);const checks=Array.from({length:9},(_,i)=>[A[0]+dx*i/8,A[1]+dz*i/8]);if(checks.some(([x,z])=>height(x,z)===null||C.blockedStatic(x,z,.4))) {walks.push({id:p.id,valid:false,reason:'Existing sidewalk centre near sign not clear'});continue;}W.player.position.set(A[0],0,A[1]);W.yaw=Math.atan2(dx,dz);W.keys.w=true;let clear=true,min=Infinity,max=0;for(let i=0;i<34;i++){const prev=W.player.position.clone();window.__testStep87(len/34/9,stamp+=1000*len/34/9,false);const x=W.player.position.x,z=W.player.position.z;max=Math.max(max,Math.hypot(x-prev.x,z-prev.z));clear=clear&&!C.blockedStatic(x,z,.4)&&height(x,z)!==null;min=Math.min(min,Math.hypot(x-p.x,z-p.z));}W.keys.w=false;walks.push({id:p.id,valid:true,clear,min,arrival:Math.hypot(W.player.position.x-B[0],W.player.position.z-B[1]),step:max,length:len});}}
 W.cars.push(...savedCars);W.npcs.push(...savedNPCs);for(const [o,z]of vis)o.visible=z;W.player.position.copy(oldPlayer);W.yaw=oldYaw;const shots={},stats={};if(!poses&&P){poses={};for(const p of P.accepted){if(!['speed-0','centre-south','stop-Zentrum Süd:1','stop-Zentrum Nord:-1'].includes(p.id))continue;const nx=Math.sin(p.yaw),nz=Math.cos(p.yaw),rx=Math.cos(p.yaw),rz=-Math.sin(p.yaw);poses[p.id]={eye:[p.x+nx*5.7+rx*2.7,2.38,p.z+nz*5.7+rz*2.7],look:[p.x,1.65,p.z],player:[p.x+nx*4,p.z+nz*4]};}}
 for(const [o]of vis)o.visible=false;W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.toneMappingExposure=.98;const hemi=W.scene.children.find(n=>n.isHemisphereLight);function day(h){LuxLife.state.hour=h;LuxLife.state.minute=0;LuxDayNight720.calc();S.update?.();LuxStreets11569.update();W.sun.position.set(6,24,16);W.sun.intensity=h===12?1.30:.09;if(hemi){hemi.intensity=h===12?.85:.39;hemi.color.setHex(h===12?0xffffff:0xb3c6ee)}LuxAtmosphere780.update(0);return V?.report()??null;}
 function shot(k,p){W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);LuxStreetscape11570.updateVisibility();LuxRingCourts85.updateVisibility();LuxStreets11569.update();LuxNeighborhoodDetail95.update();LuxNeighborhoodInfill96.update();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);LuxRoadWear870.update();W.renderer.render(W.scene,W.camera);stats[k]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};shots[k]=W.renderer.domElement.toDataURL();}
 const dayStats=day(12);for(const[k,p]of Object.entries(poses))shot(k,p);const nightStats=day(22);for(const[k,p]of Object.entries(poses))shot('night-'+k,p);for(const [o,z]of vis)o.visible=z;W.player.position.copy(oldPlayer);return{world,readings,footChecks,walks,signStats,dayStats,nightStats,poses,shots,stats,plan:P??null};}""",{'previous':previous,'poses':poses})
 for name,data in result.pop('shots').items():(OUT/f'{mode}-{tag}-{name.replace(":","-")}.png').write_bytes(base64.b64decode(data.split(',',1)[1]))
 (OUT/f'{mode}-{tag}.json').write_text(json.dumps(result,indent=2));print(mode,tag,'stats',result['signStats'],'walks',result['walks'],flush=True);assert not problems,problems;ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']);report={}
 for mobile in ([False] if os.environ.get('ONLY_DESKTOP') else [False,True]):
  mode='touch' if mobile else 'desktop';baseline=os.environ.get('LUX_SIGNS_BASE_REPORT_DIR');before=json.loads((Path(baseline)/f'{mode}-before.json').read_text()) if baseline else None;after=run(browser,mobile,False,before['poses'] if before else None);before=before or run(browser,mobile,True,after['poses']);assert after['world']==before['world'],'Routes, original stop coordinates, city or collisions changed';report[mode]={'before':before,'after':after};assert after['signStats']['meshes']==3 and after['signStats']['textures']==1 and before['signStats']['meshes']==36 and after['signStats']['pixels']<before['signStats']['pixels'];assert len(after['readings'])==12 and all(q['hit'] and (q['walkClearance'] is None or q['walkClearance']>=.57) and (q['platformDistance'] is None or q['platformDistance']>=2) for q in after['readings']);assert all(len(p['feet'])==9 and all(not q['blocked'] and q['y'] is not None and abs(q['y']-q['expected'])<.001 and 1.52<=q['edge']<=2.025 for q in p['feet'])for p in after['footChecks']);assert all(q['valid'] and q['clear'] and q['min']>=.45 and q['arrival']<.18 and q['step']<.16 for q in after['walks']),after['walks'];assert after['dayStats']['brightness']<after['nightStats']['brightness'];print('PASS actual roadside sign A/B',mode,flush=True)
 browser.close();(OUT/'roadside-sign-qa.json').write_text(json.dumps(report,indent=2))
