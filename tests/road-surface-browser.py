"""Actual game .98/.99 A/B road-decals, exact geometry/lighting/road material and old world compatibility."""
import base64,json,os,threading,hashlib
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
ROOT=Path(__file__).resolve().parents[1]
THREE=Path(os.environ['THREE_BUILD'])
OUT=Path(os.environ['LUX_STREET_OUTPUT']);OUT.mkdir(parents=True,exist_ok=True)
BASE=Path(os.environ['LUX_ARCH_BASE'])
sdk=(ROOT/'tests/civic-fixture-v74.mjs').read_bytes()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start()
def run(browser,mobile,previous,poses=None):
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
   names={'game-core-v711.js','index.html','road-wear-v870.js'}
   if previous and name in names:body=(BASE/name).read_text()
   elif name in ['game-core-v711.js','performance-v740.js','performance-governor-v1080.js']:body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace('window.LuxControlContract620=', 'window.__testStep87=stepWorld;window.LuxControlContract620=',1)
   elif name=='performance-v740.js':body=body.replace('function lod(now){','window.__testLod74087=lod;function lod(now){',1)
   elif name=='performance-governor-v1080.js':body=body.replace('function lod(now){','window.__testLod108087=lod;function lod(now){',1)
   return route.fulfill(content_type='text/html' if name=='index.html' else 'text/javascript',body=body)
   return route.continue_()
  route.abort()
 ctx.route('**/*',intercept)
 page=ctx.new_page();problems=[]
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
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxDistrict11539 && !!window.LuxCivicSession74?.started&&LuxInteriors530.inside==='townhall'",timeout=100000)
 page.locator('#saveChar660').wait_for(state='visible',timeout=20000);page.locator('#saveChar660').click(timeout=30000)
 page.locator('#civAlias74').wait_for(state='visible',timeout=20000);page.locator('#civAlias74').fill('Alex Linden');page.locator('#civRegion74').select_option('germany');page.locator('#civStory74').select_option('job');page.locator('#civSuggest74').click();page.locator('#civConfirm74').click();page.locator('#civDone74').click()
 assert page.evaluate("""()=>{let I=LuxInteriors530,r=I.rooms.townhall;LuxWorld.player.position.set(r.exit.x,0,r.exit.z);return I.use()}""")
 page.wait_for_function("!LuxInteriors530.inside&&!LuxInteriors530.busy&&LuxDistrict11539.finish.masonrySource==='google-flow-limestone-B'",timeout=70000)




 page.wait_for_function('!!window.LuxRingCourts85&&!!window.LuxOutdoorShadows86&&!!window.LuxPropertyRealism720&&!!window.LuxResidentialYards1040&&!!window.LuxUrban810&&!!window.__testLod74087&&!!window.__testLod108087',timeout=70000)
 page.wait_for_function("!!window.LuxPremium940&&!!window.LuxAddresses580&&!!window.LuxVisual970&&!!LuxWorld.scene.getObjectByName('LuxCityGraphics930')",timeout=45000)
 page.wait_for_function("!!window.LuxNeighborhoodDetail95&&!!window.LuxPremiumGardens93&&!!window.LuxNeighborhoodInfill96",timeout=70000)
 page.wait_for_function("!!window.LuxMixedUse97?.homes?.length&&!!window.LuxAtmosphere780&&!!window.LuxWeather770&&!!window.LuxDayNight720",timeout=65000)
 page.wait_for_function("!!window.LuxRoadWear870&&!!window.LuxMixedUse97?.homes?.length",timeout=65000)
 if not previous:page.wait_for_function("!!window.LuxRoadWear870?.features?.length",timeout=65000)
 result=page.evaluate("""async({previous,poses})=>{
 const W=LuxWorld,T=W.THREE,C=LuxCollision500,R=LuxRoadNetwork1200,N=LuxNeighborhoodAccess94,ST=LuxStreets11569,SL=LuxStreetscape11570,D=LuxNeighborhoodDetail95,A=LuxAtmosphere780,G=LuxGraphics930,E=G.elevation91,OLD=LuxNeighborhoodInfill96,M=LuxMixedUse97,F=LuxRoadWear870,WE=LuxWeather770;
 const world={boxes:C.boxes(),obstacles:W.obstacles.map(({x,z,r,legacyHouse,ringBlockBox,premiumHouseBox})=>({x,z,r,legacyHouse:!!legacyHouse,ringBlockBox:!!ringBlockBox,premiumHouseBox:!!premiumHouseBox})).sort((a,b)=>a.x-b.x||a.z-b.z||a.r-b.r),roads:R.roadPaths,traffic:R.trafficRoutes,junctions:R.junctions,lanes:N.lanes,oldInfill:OLD.homes,mixed:M.homes,lampPlan:ST.plan,localDetails:D.plan};
 const {surfacePoint}=await import('./road-surface-plan-v11599.js'),features=F.features||[],checks=[],counts=F.report?.()||null;
 const root=F.root;W.scene.updateMatrixWorld(true);
 if(!previous){
  const mats=new Set(W.roadSurfaceMaterials),roadMeshes=[];for(const r of[R.root,N.root])r.traverse(n=>{if(n.isMesh&&!n.material?.transparent)roadMeshes.push(n)});const decals=[];root.traverse(n=>{if(n.isMesh)decals.push(n)});
  const ray=new T.Raycaster();ray.near=0;ray.far=3;function hit(meshes,x,z){ray.set(new T.Vector3(x,2,z),new T.Vector3(0,-1,0));const a=ray.intersectObjects(meshes,false)[0];return a?{y:a.point.y,name:a.object.name,asphalt:mats.has(a.object.material),normal:a.face?.normal?.y}:null}
  for(const f of features){const q=[[f.x,f.z],...[-1,1].flatMap(a=>[-1,1].map(b=>surfacePoint(f,f.w*a*.22,f.d*b*.22)))],samples=q.map(p=>({p,base:hit(roadMeshes,...p),decal:hit(decals,...p),blocked:C.blockedStatic(...p,.12)}));checks.push({id:f.id,kind:f.kind,road:f.road,y:f.surfaceY,overlayY:f.overlayY,samples,valid:samples.every(s=>s.base?.asphalt&&!s.blocked&&s.decal&&Math.abs(s.decal.y-s.base.y-.003)<.00015&&s.decal.normal>.98)});}
 }
 if(!poses){poses={};for(const kind of['patch','cover','drain']){const f=features.find(q=>q.road==='hauptstrasse'&&q.kind===kind);if(!f)throw Error('Missing central '+kind);const eye=surfacePoint(f,-f.side*2.7,-3.3),p=surfacePoint(f,0,0);poses[kind]={f,eye:[eye[0],1.85,eye[1]],look:[p[0],.22,p[1]],player:eye};}
 const f=features.find(q=>q.road==='wohnzufahrt-west'&&q.kind==='cover');const eye=surfacePoint(f,-f.side*2.1,-3.6);poses.local={f,eye:[eye[0],2.20,eye[1]],look:[f.x,.45,f.z],player:eye};
 const ring=features.find(q=>q.road==='stadtring'&&q.kind==='patch');const er=surfacePoint(ring,-ring.side*2.3,-4.5);poses.ring={f:ring,eye:[er[0],2.7,er[1]],look:[ring.x,.55,ring.z],player:er};
 poses.center={eye:[6,5.2,45],look:[0,2.4,-5],player:[0,40]};poses.junction={eye:[-120,7,-115],look:[-125,.3,-130],player:[-120,-115]};}
 LuxLife.state.hour=13;LuxLife.state.minute=0;LuxDayNight720.calc();let stamp=5000000;for(let i=0;i<60;i++)window.__testStep87(.033,stamp+=33,false);
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();
 const shots={},stats={};function capture(k,p){W.player.position.set(p.player[0],0,p.player[1]);for(const o of [...W.cars,...W.npcs,W.player,LuxPlayerCar840.car])o.visible=false;W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);SL.updateVisibility();LuxRingCourts85.updateVisibility();ST.update();D.update();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);E?.update(true);OLD.update();M.update();A.update(0);F.update?.();W.renderer.render(W.scene,W.camera);
  const q={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles,textures:W.renderer.info.memory.textures};shots[k]=W.renderer.domElement.toDataURL();root.visible=false;W.renderer.render(W.scene,W.camera);q.withoutRoadFinish={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};root.visible=true;
  const other=W.scene.children.filter(n=>n!==root&&!n.isLight&&n.visible);other.forEach(n=>n.visible=false);W.renderer.render(W.scene,W.camera);q.finishOnly={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};other.forEach(n=>n.visible=true);stats[k]=q;
 }
 for(const [k,p] of Object.entries(poses))capture(k,p);
 return{world,features,counts,checks,poses,stats,shots,weather:{grip:WE.roadGrip,roughness:W.roadSurfaceMaterials[0].roughness,patchF:counts?.patchRoughness,metalF:counts?.metalRoughness}};
 }""",{'previous':previous,'poses':poses})
 for name,img in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{name}.png').write_bytes(base64.b64decode(img.split(',',1)[1]))
 weather_case.clear();weather_case.update({'weather_code':63,'cloud_cover':94,'temperature_2m':12,'precipitation':2.4,'rain':2.4,'snowfall':0});page.evaluate('async()=>await LuxWeather770.refresh()');page.wait_for_function("LuxWeather770.state==='rain'",timeout=10000)
 result['rain']=page.evaluate("""()=>{const F=LuxRoadWear870,W=LuxWorld;F.update?.();return{grip:LuxWeather770.roadGrip,roughness:W.roadSurfaceMaterials[0].roughness,patchF:F.report?.().patchRoughness,metalF:F.report?.().metalRoughness,features:F.features?.length}}""")
 assert not problems,problems
 print('road finish',mobile,previous,'report',result['counts'],'stats',result['stats'],'invalid',[q['id'] for q in result['checks'] if not q['valid']],flush=True);ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses']);(OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2))
  assert after['world']==before['world'],(kind,'old terrain, collision, traffic changed');a=after['counts'];assert a['features']==121 and a['counts']=={'patch':49,'cover':35,'drain':37} and a['local']==18 and not a['runtimeRejected'] and not a['rejected'],a
  assert all(q['valid'] for q in after['checks']),[q for q in after['checks'] if not q['valid']]
  assert after['weather']['grip']==before['weather']['grip']==1 and after['weather']['roughness']==before['weather']['roughness']==after['weather']['patchF']
  assert after['rain']['grip']==before['rain']['grip']==.76 and after['rain']['roughness']==before['rain']['roughness']==after['rain']['patchF']==.48 and after['rain']['metalF']==.32
  for k,s in after['stats'].items():
   only=s['finishOnly'];b=s['withoutRoadFinish'];assert only['calls']<=12 and only['tris']<=380,(kind,k,s);assert s['calls']-b['calls']<=only['calls']+1 and s['tris']-b['tris']<=only['tris']+2,(kind,k,s)
  report[kind]={'before':before,'after':after}
 assert report['desktop']['after']['features']==report['touch']['after']['features'],'Different topology';browser.close();(OUT/'road-surface-qa.json').write_text(json.dumps(report,indent=2))
