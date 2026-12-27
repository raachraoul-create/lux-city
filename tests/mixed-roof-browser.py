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
 if not previous:page.wait_for_function("LuxMixedUse97.roofPlan?.length===16",timeout=30000)
 page.wait_for_function("!!window.LuxShelterAccess108?.ready",timeout=70000)
 result=page.evaluate("""async({previous,poses})=>{const W=LuxWorld,T=W.THREE,M=LuxMixedUse97,R=LuxRoadNetwork1200,N=LuxNeighborhoodAccess94,ST=LuxStreets11569,A=LuxAtmosphere780,C=LuxCollision500;const {worldPoint}=await import('./neighborhood-infill-plan-v11596.js'),{allRoofPlans}=await import('./mixed-roof-plan-v115109.js');const plan=allRoofPlans(M.homes),home=new Map(M.homes.map(h=>[h.id,h]));const world={boxes:C.boxes(),roads:R.roadPaths,traffic:R.trafficRoutes,obstacles:W.obstacles.map(({x,z,r})=>({x,z,r})).sort((a,b)=>a.x-b.x||a.z-b.z||a.r-b.r),homes:M.homes,localWalks:LuxNeighborhoodPedestrians100.routes,urbanWalks:LuxUrbanPedestrians101.routes,shopWalks:LuxShopfrontWalk104.plan,courts:LuxShopCourts105.boxes,actorCount:W.npcs.length,facade:LuxFacadeLife103.plan,shop:M.displayPlan,shelters:ST.plan.shelters,shelterAccess:LuxShelterAccess108.accepted.map(({id,width,front,back,low,high})=>({id,width,front,back,low,high}))};W.scene.updateMatrixWorld(true);const all=[],roof=[];M.root.traverse(n=>{if(n.isMesh){if(n.name==='LuxRoofBatch109')roof.push(n);else all.push(n)}});const ray=new T.Raycaster();ray.near=0;ray.far=5;function down(meshes,h,x,z,y){const [wx,wz]=worldPoint(h,x,z);ray.set(new T.Vector3(wx,y,wz),new T.Vector3(0,-1,0));const a=ray.intersectObjects(meshes,false);return a[0]?.point.y??null}function side(meshes,h,x,z,y){const a=worldPoint(h,x,z),b=worldPoint(h,x,z-1);ray.set(new T.Vector3(a[0],y,a[1]),new T.Vector3(b[0]-a[0],0,b[1]-a[1]).normalize());const hit=ray.intersectObjects(meshes,false)[0];return hit?.distance??null}
 const checks=[];for(const p of plan){const h=home.get(p.id),ground=[],attached=[],panels=[];for(const q of p.items){if(['roof','parapet','service-roof'].includes(q.support)){const expected=q.support==='roof'?p.roofY:q.support==='parapet'?p.parapetY:h.h+1.18,old=down(all,h,q.x,q.z,expected+.012),actual=roof.length?down(roof,h,q.x,q.z,q.top+.07):null;ground.push({id:q.id,expected,old,actual,top:q.top,base:q.base})}else if(q.support==='service-wall'){const front=p.serviceZ+.725,old=side(all,h,q.x,front+.18,q.y),actual=roof.length?side(roof,h,q.x,front+.18,q.y):null;attached.push({id:q.id,old,actual,expected:.18})}else if(q.id.startsWith('solar-')&&q.id.endsWith('-frame')){const a=roof.length?down(roof,h,q.x,q.z,q.y+.12):null;panels.push({id:q.id,actual:a,expected:q.y+.05/Math.cos(q.rx)})}}
 checks.push({id:p.id,solar:p.solar,ground,attached,panels,inside:p.items.every(q=>Math.abs(q.x)+q.w/2<=h.w/2+.116&&Math.abs(q.z)+Math.abs(Math.cos(q.rx||0))*q.d/2+Math.abs(Math.sin(q.rx||0))*q.h/2<=h.d/2+.116&&q.base>=p.roofY-.006&&q.top<=h.h+1.52)})}
 let stamp=performance.now()+1000,walkers=[...LuxNeighborhoodPedestrians100.actors,...LuxUrbanPedestrians101.actors],initial=walkers.map(a=>[a.person.position.x,a.person.position.z,a.person.position.y]);for(let i=0;i<180;i++)window.__testStep87(.03,stamp+=30,false);const movement=walkers.map((a,i)=>({id:a.route.id,distance:Math.hypot(a.person.position.x-initial[i][0],a.person.position.z-initial[i][1]),position:[a.person.position.x,a.person.position.y,a.person.position.z],legs:a.person.userData.limbs.legs.map(l=>l.rotation.x)}));
 if(!poses){poses={};const examples=[plan[0],plan[1],plan.find(q=>q.solar&&home.get(q.id).style==='compact-modern'),plan.find(q=>!q.solar&&home.get(q.id).style==='compact-stone')];for(const p of examples){const h=home.get(p.id),eye=worldPoint(h,h.w*.32,h.d/2+8.8),look=worldPoint(h,0,0),player=worldPoint(h,0,h.d/2+7);poses['roof-'+p.id]={eye:[eye[0],h.h+6.6,eye[1]],look:[look[0],h.h+.46,look[1]],player};poses['street-'+p.id]={eye:[eye[0],1.7,eye[1]],look:[look[0],h.h*.73,look[1]],player}}const h=home.get(plan[0].id),e=worldPoint(h,-4,h.d/2+24),d=worldPoint(h,0,0);poses.overview={eye:[e[0],h.h+14,e[1]],look:[d[0],h.h*.65,d[1]],player:e};poses.center={eye:[0,6,40],look:[0,2,0],player:[0,40]}}
 for(const o of [...W.cars,...W.npcs,W.player,LuxPlayerCar840.car])o.visible=false;W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.toneMappingExposure=.98;const hemi=W.scene.children.find(n=>n.isHemisphereLight),shots={},stats={};function day(hour){LuxLife.state.hour=hour;LuxLife.state.minute=0;LuxDayNight720.calc();M.update();ST.update();W.sun.position.set(6,24,16);W.sun.intensity=hour===12?1.30:.09;W.sun.color.setHex(hour===12?0xffefd2:0xffbd8b);if(hemi){hemi.intensity=hour===12?.85:.39;hemi.color.setHex(hour===12?0xffffff:0xb3c6ee)}A.update(0)}function capture(k,p){W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);LuxStreetscape11570.updateVisibility();LuxRingCourts85.updateVisibility();ST.update();LuxNeighborhoodDetail95.update();LuxNeighborhoodInfill96.update();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);LuxRoadWear870.update();W.renderer.render(W.scene,W.camera);const q={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};shots[k]=W.renderer.domElement.toDataURL();if(roof.length){roof.forEach(n=>n.visible=false);W.renderer.render(W.scene,W.camera);q.withoutRoof={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};roof.forEach(n=>n.visible=true)}stats[k]=q;}day(12);for(const[k,p]of Object.entries(poses))capture(k,p);day(22);for(const k of Object.keys(poses).filter(k=>k.startsWith('roof-')).slice(0,2))capture('night-'+k,poses[k]);return{world,plan,checks,movement,stats,shots,poses,report:M.report(),roofMeshes:roof.length};}""",{'previous':previous,'poses':poses})
 for name,img in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{name}.png').write_bytes(base64.b64decode(img.split(',',1)[1]))
 assert not problems,problems
 print('roof QA',mobile,previous,'report',result['report'],'ground count',sum(len(q['ground'])for q in result['checks']),'bad ground',[(a['id'],q['id'],q['old'],q['expected'])for a in result['checks']for q in a['ground'] if q['old'] is None or abs(q['old']-q['expected'])>.006],'bad bounds',[q['id']for q in result['checks']if not q['inside']],flush=True);ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']);report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses']);(OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2));assert after['world']==before['world'],'world or routes changed';assert after['plan']==before['plan'];assert after['movement']==before['movement'];assert after['report']['roofHomes']==16 and after['report']['roofItems']==820 and after['roofMeshes']>0 and before['roofMeshes']==0;assert all(after['report'][k]==before['report'][k] for k in ['homes','paths','stores','doors','windows','balconies','displayItems','displayBatches']);
  for a,b in zip(after['checks'],before['checks']):
   assert a['inside'] and b['inside'] and a['ground'] and b['ground'],a
   for p,q in zip(a['ground'],b['ground']):
    assert p['old'] is not None and q['old'] is not None and abs(p['old']-p['expected'])<.006 and abs(q['old']-q['expected'])<.006 and abs(p['old']-q['old'])<.006,(a['id'],p,q);assert p['actual'] is not None and p['actual']>=p['expected']-.004 and p['actual']<=p['top']+.075 and abs(p['base']-p['expected'])<.006,(a['id'],p)
   for p in a['attached']:assert p['old'] is not None and abs(p['old']-p['expected'])<.01 and p['actual'] is not None and p['actual']<p['old'],(a['id'],p)
   for p in a['panels']:assert p['actual'] is not None and abs(p['actual']-p['expected'])<.035,(a['id'],p)
  report[kind]={'before':before,'after':after}
 browser.close();(OUT/'roof-qa.json').write_text(json.dumps(report,indent=2))
