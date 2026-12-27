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
   names={'game-core-v711.js','index.html','mixed-use-buildings-v11597.js'}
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
 page.wait_for_function("!!window.LuxMixedUse97?.homes?.length&&!!window.LuxShopCourts105?.ready&&!!window.LuxNeighborhoodPedestrians100?.retailReady",timeout=65000)
 if not previous:page.wait_for_function("LuxMixedUse97.displayPlan?.length===64",timeout=30000)
 result=page.evaluate("""async({previous,poses})=>{
 const W=LuxWorld,T=W.THREE,C=LuxCollision500,M=LuxMixedUse97,R=LuxRoadNetwork1200,N=LuxNeighborhoodAccess94,OLD=LuxNeighborhoodInfill96,SL=LuxStreetscape11570,ST=LuxStreets11569,D=LuxNeighborhoodDetail95,A=LuxAtmosphere780;const {worldPoint}=await import('./neighborhood-infill-plan-v11596.js'),{allDisplayStands}=await import('./shop-display-plan-v115107.js');
 const plan=allDisplayStands(M.homes),home=new Map(M.homes.map(h=>[h.id,h]));const world={boxes:C.boxes(),roads:R.roadPaths,traffic:R.trafficRoutes,obstacles:W.obstacles.map(({x,z,r})=>({x,z,r})).sort((a,b)=>a.x-b.x||a.z-b.z||a.r-b.r),homes:M.homes,localWalks:LuxNeighborhoodPedestrians100.routes,urbanWalks:LuxUrbanPedestrians101.routes,shopWalks:LuxShopfrontWalk104.plan,courts:LuxShopCourts105.boxes,actorCount:W.npcs.length,facade:LuxFacadeLife103.plan};
 W.scene.updateMatrixWorld(true);const all=[],products=[],glass=[];M.root.traverse(n=>{if(n.isMesh){all.push(n);if(n.name==='LuxShopDisplayBatch107')products.push(n);if(n.material?.transparent&&n.renderOrder===2)glass.push(n)}});const ray=new T.Raycaster();ray.near=0;ray.far=5;
 function vertical(meshes,h,x,z,y,dir=-1){const p=worldPoint(h,x,z);ray.set(new T.Vector3(p[0],y,p[1]),new T.Vector3(0,dir,0));const a=ray.intersectObjects(meshes,false)[0];return a?+a.point.y.toFixed(5):null}
 function horizontal(meshes,h,x,z,y){const p=worldPoint(h,x,z),q=worldPoint(h,x,z-1);ray.set(new T.Vector3(p[0],y,p[1]),new T.Vector3(q[0]-p[0],0,q[1]-p[1]).normalize());const a=ray.intersectObjects(meshes,false)[0];return a?+a.distance.toFixed(5):null}
 const checks=[];for(const p of plan){const h=home.get(p.home),primary=p.items.filter(q=>!['back','trim','light'].some(k=>q.id.endsWith('-'+k))&&!q.id.includes('-band')&&q.support==='plinth'),g=[];for(const q of primary){const origin=h.d/2+.5,glassHit=horizontal(glass,h,q.x,origin,q.y),product=products.length?horizontal(products,h,q.x,origin,q.y):null;g.push({id:q.id,glass:glassHit,product,clearance:product===null||glassHit===null?null:product-glassHit,support:vertical(all,h,q.x,q.z,p.base+.005)})}const support=vertical(all,h,p.x,p.z,p.base+.005);checks.push({id:p.id,kind:p.kind,support,productHits:g,inside:p.items.every(q=>Math.abs(q.x-p.x)+q.w/2<=p.span/2+.002&&Math.abs(q.z-p.z)+q.d/2<=.19+.002&&q.base>=p.base-.006&&q.top<1.6&&q.z+q.d/2<p.glassZ-.08),items:p.items.length})}
 let stamp=performance.now()+1000,walkers=[...LuxNeighborhoodPedestrians100.actors,...LuxUrbanPedestrians101.actors],initial=walkers.map(a=>[a.person.position.x,a.person.position.z,a.person.position.y]);for(let i=0;i<180;i++)window.__testStep87(.03,stamp+=30,false);const movement=walkers.map((a,i)=>({id:a.route.id,distance:Math.hypot(a.person.position.x-initial[i][0],a.person.position.z-initial[i][1]),position:[a.person.position.x,a.person.position.y,a.person.position.z],legs:a.person.userData.limbs.legs.map(l=>l.rotation.x)}));
 const shots={},stats={};if(!poses){poses={};for(const kind of ['books','textiles','ceramics','boxes','decor']){const p=plan.find(q=>q.kind===kind&&q.stand===-q.bay),h=home.get(p.home),eye=worldPoint(h,p.x+.23,h.d/2+1.9),look=worldPoint(h,p.x,h.d/2-.28);poses[kind]={eye:[eye[0],1.27,eye[1]],look:[look[0],1.01,look[1]],player:eye}}const p=plan.find(q=>q.home==='mixed--230--67'),h=home.get(p.home),eye=worldPoint(h,h.w*.32,h.d/2+9.0),look=worldPoint(h,0,h.d/2+.13);poses.street={eye:[eye[0],3.2,eye[1]],look:[look[0],2.35,look[1]],player:eye};poses.center={eye:[0,6,40],look:[0,2,0],player:[0,40]};}
 for(const o of [...W.cars,...W.npcs,W.player,LuxPlayerCar840.car])o.visible=false;W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.toneMappingExposure=.98;
 const hemi=W.scene.children.find(n=>n.isHemisphereLight);function daylight(hour){LuxLife.state.hour=hour;LuxLife.state.minute=0;LuxDayNight720.calc();M.update();W.sun.position.set(6,24,16);W.sun.intensity=hour===12?1.30:.09;W.sun.color.setHex(hour===12?0xffefd2:0xffbd8b);if(hemi){hemi.intensity=hour===12?.85:.39;hemi.color.setHex(hour===12?0xffffff:0xb3c6ee)}A.update(0);return M.displayLight?.emissiveIntensity??null}
 function capture(k,p){W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);SL.updateVisibility();LuxRingCourts85.updateVisibility();ST.update();D.update();OLD.update();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);LuxRoadWear870.update();W.renderer.render(W.scene,W.camera);const q={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};shots[k]=W.renderer.domElement.toDataURL();if(products.length){products.forEach(n=>n.visible=false);W.renderer.render(W.scene,W.camera);q.withoutProducts={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};products.forEach(n=>n.visible=true)}stats[k]=q;}
 const day=daylight(12);for(const [k,p] of Object.entries(poses))capture(k,p);const night=daylight(22);for(const k of ['books','ceramics','street'])capture('night-'+k,poses[k]);
 return{world,plan,checks,movement,stats,shots,poses,report:M.report(),stockMeshes:products.length,day,night};
 }""",{'previous':previous,'poses':poses})
 for name,img in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{name}.png').write_bytes(base64.b64decode(img.split(',',1)[1]))
 assert not problems,problems
 print('shop displays',mobile,previous,'report',result['report'],'light',result['day'],result['night'],'hits',sum(1 for c in result['checks'] for q in c['productHits'] if q['product'] is not None),'bad bounds',[c['id']for c in result['checks']if not c['inside']],flush=True);ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses']);(OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2));assert after['world']==before['world'],'world or routes changed';assert after['plan']==before['plan'];assert after['movement']==before['movement'];assert after['report']['displayStands']==64 and after['report']['displayItems']>300 and after['stockMeshes']>0;assert after['night']>after['day'] and before['day'] is None;assert all(after['report'][k]==before['report'][k] for k in ['homes','paths','stores','doors','windows','balconies'])
  for a,b in zip(after['checks'],before['checks']):
   assert a['inside'] and b['inside'] and abs(a['support']-.69)<.004 and abs(b['support']-.69)<.004,(a,b);assert any(q['product'] is not None and q['clearance'] is not None and .09<q['clearance']<.73 for q in a['productHits']),a
   assert all(q['product'] is None or q['glass'] is not None and .09<q['clearance']<.73 for q in a['productHits']),a
  report[kind]={'before':before,'after':after}
 browser.close();(OUT/'shop-display-qa.json').write_text(json.dumps(report,indent=2))
