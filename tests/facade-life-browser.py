"""Actual .99/.100 game: local walking on paved routes, stable existing actor count, no visible teleport, dynamic yield and scenes."""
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
   names={'game-core-v711.js','index.html'}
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
 page.wait_for_function("!!window.LuxRoadWear870?.features?.length&&!!window.LuxMixedUse97?.homes?.length&&!!window.LuxCitizenLife880&&!!window.LuxAIPeople720",timeout=65000)
 if not previous:page.wait_for_function("!!window.LuxFacadeLife103?.ready",timeout=65000)
 page.wait_for_function("!!window.LuxUrbanPedestrians101?.ready",timeout=65000)
 result=page.evaluate("""async({previous,poses})=>{
 const W=LuxWorld,T=W.THREE,C=LuxCollision500,M=LuxMixedUse97,R=LuxRoadNetwork1200,N=LuxNeighborhoodAccess94,OLD=LuxNeighborhoodInfill96,F=window.LuxFacadeLife103,SL=LuxStreetscape11570,ST=LuxStreets11569,D=LuxNeighborhoodDetail95,A=LuxAtmosphere780;const {worldPoint}=await import('./neighborhood-infill-plan-v11596.js'),{planFacadeLife}=await import('./facade-life-plan-v115103.js');
 const plan=planFacadeLife(M.homes),home=new Map(M.homes.map(h=>[h.id,h]));const world={boxes:C.boxes(),roads:R.roadPaths,traffic:R.trafficRoutes,obstacles:W.obstacles.map(({x,z,r})=>({x,z,r})),homes:M.homes,localWalks:LuxNeighborhoodPedestrians100.routes,urbanWalks:LuxUrbanPedestrians101.routes,actorCount:W.npcs.length};
 W.scene.updateMatrixWorld(true);const oldMeshes=[],newMeshes=[];M.root.traverse(n=>{if(n.isMesh)oldMeshes.push(n)});F?.root.traverse(n=>{if(n.isMesh)newMeshes.push(n)});const ray=new T.Raycaster();ray.near=0;ray.far=5;
 function vertical(meshes,h,x,z,y,dir=-1){const p=worldPoint(h,x,z);ray.set(new T.Vector3(p[0],y,p[1]),new T.Vector3(0,dir,0));const a=ray.intersectObjects(meshes,false)[0];return a?+a.point.y.toFixed(5):null}
 function horizontal(meshes,h,x,z,y){const p=worldPoint(h,x,z),q=worldPoint(h,x,z-1);ray.set(new T.Vector3(p[0],y,p[1]),new T.Vector3(q[0]-p[0],0,q[1]-p[1]).normalize());const a=ray.intersectObjects(meshes,false)[0];return a?+a.distance.toFixed(5):null}
 const checks={canopies:[],planters:[]};for(const c of plan.canopies){const h=home.get(c.home),z=c.frontZ-.10,expected=c.frontY+(c.backY-c.frontY)*(c.frontZ-z)/(c.frontZ-c.backZ),p=worldPoint(h,c.x,z),floor=W.localAccessSurfaceHeight(p[0],p[1]);const header=horizontal(oldMeshes,h,c.x,h.d/2+.5,c.backY),top=F?vertical(newMeshes,h,c.x,z,3.8):null;const ledger=F?horizontal(newMeshes,h,c.x,h.d/2+.5,c.backY):null;const frontBottom=F?vertical(newMeshes,h,c.x,c.frontZ-.006,2.1,1):null;checks.canopies.push({id:c.id,kind:c.kind,expected,top,header,ledger,frontBottom,floor,blocked:C.blockedStatic(p[0],p[1],.43),clearance:c.clearance})}
 for(const c of plan.planters){const h=home.get(c.home),floor=vertical(oldMeshes,h,c.x,c.z,c.baseY+.03),top=F?vertical(newMeshes,h,c.x,c.z,c.baseY+1):null,bottom=F?vertical(newMeshes,h,c.x,c.z,c.baseY-.03,1):null;checks.planters.push({id:c.id,base:c.baseY,floor,top,bottom,inside:Math.abs(c.x-c.balconyX)+c.width/2<c.balconyWidth/2&&Math.abs(c.z-c.balconyZ)+c.depth/2<.41})}
 let stamp=performance.now()+1000,paths=[];for(const c of [plan.canopies.find(q=>q.kind==='glass'),plan.canopies.find(q=>q.kind==='striped')]){const h=home.get(c.home),f=h.d/2,a=worldPoint(h,-h.w*.20,f+.56),b=worldPoint(h,h.w*.20,f+.56),length=Math.hypot(b[0]-a[0],b[1]-a[1]);W.player.visible=true;W.player.position.set(a[0],0,a[1]);W.yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);let moved=0,clear=true;W.keys.w=true;const steps=Math.ceil(length/.14),dt=length/steps/9;for(let i=0;i<steps;i++){const old=W.player.position.clone();window.__testStep87(dt,stamp+=dt*1000,false);moved+=W.player.position.distanceTo(old);clear=clear&&!C.blockedStatic(W.player.position.x,W.player.position.z,.43)}W.keys.w=false;paths.push({id:h.id,length,moved,clear,error:Math.hypot(W.player.position.x-b[0],W.player.position.z-b[1])})}
 const shots={},stats={};if(!poses){poses={};for(const kind of ['glass','canvas','striped']){const c=plan.canopies.find(q=>q.kind===kind),h=home.get(c.home),eye=worldPoint(h,h.w*.35,h.d/2+9.9),look=worldPoint(h,0,h.d/2);poses[kind]={eye:[eye[0],4.8,eye[1]],look:[look[0],3.7,look[1]],player:eye}}const p=plan.planters.find(q=>q.style===0),h=home.get(p.home),eye=worldPoint(h,p.x+2.8,h.d/2+5.0),look=worldPoint(h,p.x,p.z);poses.planter={eye:[eye[0],p.baseY+.7,eye[1]],look:[look[0],p.baseY+.15,look[1]],player:eye};poses.overview={eye:[245,8.2,-107],look:[245,4.0,45],player:[245,-107]};poses.center={eye:[0,6,40],look:[0,2,0],player:[0,40]};}
 for(const o of [...W.cars,...W.npcs,W.player,LuxPlayerCar840.car])o.visible=false;W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.toneMappingExposure=.98;
 LuxLife.state.hour=12;LuxLife.state.minute=0;LuxDayNight720.calc();W.sun.position.set(6,24,16);W.sun.intensity=1.30;W.sun.color.setHex(0xffefd2);
 const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi){hemi.intensity=.85;hemi.color.setHex(0xffffff)}
 function capture(k,p){W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);SL.updateVisibility();LuxRingCourts85.updateVisibility();ST.update();D.update();OLD.update();M.update();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);LuxRoadWear870.update();A.update(0);W.renderer.render(W.scene,W.camera);const q={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};shots[k]=W.renderer.domElement.toDataURL();if(F){F.root.visible=false;W.renderer.render(W.scene,W.camera);q.withoutNew={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};F.root.visible=true}stats[k]=q;}
 for(const [k,p] of Object.entries(poses))capture(k,p);
 LuxLife.state.hour=22;LuxLife.state.minute=0;LuxDayNight720.calc();W.sun.intensity=.09;W.sun.color.setHex(0xffbd8b);if(hemi){hemi.intensity=.39;hemi.color.setHex(0xb3c6ee)}capture('night',poses.glass);
 return{world,plan,checks,paths,stats,shots,poses,report:F?.report()??null};
 }""",{'previous':previous,'poses':poses})
 for name,img in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{name}.png').write_bytes(base64.b64decode(img.split(',',1)[1]))
 assert not problems,problems
 print('facade life',mobile,previous,'report',result['report'],'paths',result['paths'],'canopies',[(c['id'],c['top'],c['header'],c['ledger'],c['frontBottom'],c['floor'],c['blocked']) for c in result['checks']['canopies']],'planters',[(p['id'],p['base'],p['floor'],p['top'],p['bottom']) for p in result['checks']['planters']],flush=True);ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses']);(OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2));assert after['world']==before['world'],'world or routes changed';assert after['plan']==before['plan'];assert all(p['clear'] and p['error']<.16 and abs(p['length']-p['moved'])<.2 for p in after['paths']);assert after['paths']==before['paths'];assert after['report']['minClearance']>2.7
  for a,b in zip(after['checks']['canopies'],before['checks']['canopies']):
   assert a['header']==b['header'] and abs(a['header']-.5)<.065 and a['ledger'] is not None and abs(a['ledger']-a['header'])<.11,(a,b);assert a['top'] is not None and abs(a['top']-a['expected'])<.06,a;assert a['floor']==b['floor'] and abs(a['floor']-.075)<.0025 and a['blocked']==b['blocked'] and not a['blocked'],a;assert a['frontBottom'] is not None and a['frontBottom']>2.7,a
  for a,b in zip(after['checks']['planters'],before['checks']['planters']):
   assert a['floor']==b['floor'] and abs(a['floor']-a['base'])<.0025 and a['inside'],a;assert a['bottom'] is not None and abs(a['bottom']-a['base'])<.009 and a['top']>a['base']+.16,a
  report[kind]={'before':before,'after':after}
 browser.close();(OUT/'facade-life-qa.json').write_text(json.dumps(report,indent=2))
