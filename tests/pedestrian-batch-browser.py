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
   names={'game-core-v711.js','index.html','ai-people-v720.js'}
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
 page.wait_for_function("!!window.LuxUrbanPedestrians101?.ready&&!!window.LuxNeighborhoodPedestrians100?.ready&&!!window.LuxWeatherPeople500&&!!window.LuxCitizenStyle840",timeout=65000)
 # Actual weather path through the mocked public weather endpoint; no state bypass.
 weather_case.update({"weather_code":63,"cloud_cover":95,"precipitation":2,"rain":2});page.evaluate('async()=>await LuxWeather770.refresh()');page.wait_for_function("LuxWeather770.state==='rain'",timeout=20000);page.wait_for_timeout(500)
 rain=page.evaluate("""()=>({state:LuxWeather770.state,alias:LuxWeather470.state,umbrellas:LuxWorld.npcs.filter(p=>p.visible!==false&&p.userData.umbrella500?.visible).length,attached:LuxWorld.npcs.filter(p=>p.visible!==false&&p.userData.umbrella500?.visible&&p.userData.umbrella500.parent===p).length})""")
 weather_case.update({"weather_code":0,"cloud_cover":8,"precipitation":0,"rain":0});page.evaluate('async()=>await LuxWeather770.refresh()');page.wait_for_function("LuxWeather770.state==='clear'",timeout=20000);page.wait_for_timeout(500)
 result=page.evaluate("""async({previous})=>{
 const W=LuxWorld,T=W.THREE,P=LuxUrbanPedestrians101,N=LuxNeighborhoodPedestrians100,A=LuxAIPeople720;const scenes={},shots={};let stamp=performance.now()+1000;
 const world={boxes:LuxCollision500.boxes(),roads:LuxRoadNetwork1200.roadPaths,traffic:LuxRoadNetwork1200.trafficRoutes,routes:W.npcs.map(p=>({route:p.userData.route??null,local:!!p.userData.neighborhoodResident100,urban:!!p.userData.urbanResident101}))};
 const walkers=[...N.actors,...P.actors],initial=walkers.map(a=>({id:a.route.id,x:a.person.position.x,z:a.person.position.z,legs:a.person.userData.limbs.legs.map(l=>l.rotation.x)}));
 for(let i=0;i<180;i++)window.__testStep87(.03,stamp+=30,false);const movement=walkers.map((a,i)=>({id:a.route.id,metres:Math.hypot(a.person.position.x-initial[i].x,a.person.position.z-initial[i].z),limbs:a.person.userData.limbs.legs.map(l=>l.rotation.x),lowerArms:a.person.userData.lowerArms720.map(l=>l.rotation.x),lowerLegs:a.person.userData.lowerLegs720.map(l=>l.rotation.x),finite:[...a.person.userData.limbs.arms,...a.person.userData.limbs.legs,...a.person.userData.lowerArms720,...a.person.userData.lowerLegs720].every(l=>[l.rotation.x,l.rotation.y,l.rotation.z].every(Number.isFinite))}));
 const phonePerson=W.npcs.find(p=>p.userData.phone720&&!p.userData.neighborhoodResident100);if(!phonePerson)throw Error('Missing stationary phone actor');const u=phonePerson.userData;u.neighborhoodResident100=true;u.dailyActivity880='leisure';u.idlePhase720=0;u.densityIndex=0;u.prevPos720={x:phonePerson.position.x,z:phonePerson.position.z};for(let i=0;i<5;i++)window.__testStep87(.03,stamp+=30,false);const phone={attached:u.phone720.parent===u.lowerArms720[1],idle:u.phone720.visible,elbow:u.lowerArms720[1].rotation.x};phonePerson.position.x+=.2;window.__testStep87(.03,stamp+=30,false);phone.moving=u.phone720.visible;phonePerson.position.x-=.2;
 const accessories=W.npcs.filter(p=>p.userData.aiHuman720).map((p,i)=>({index:W.npcs.indexOf(p),bag:!!p.userData.lifeBag880&&p.userData.lifeBag880.parent===p,cup:!!p.userData.lifeCup880&&p.userData.lifeCup880.parent===p,phone:!!p.userData.phone720&&p.userData.phone720.parent===p.userData.lowerArms720[1],umbrella:!!p.userData.umbrella500&&p.userData.umbrella500.parent===p,style:!!p.userData.citizenStyle840}));
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();LuxLife.state.hour=12;LuxLife.state.minute=0;LuxDayNight720.update?.(0);
 const realPose=[-117,2.4,-118],realLook=[-117,1.1,-110];W.player.position.set(realPose[0],0,realPose[2]);W.camera.position.set(...realPose);W.camera.lookAt(...realLook);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);LuxStreetscape11570.updateVisibility();LuxRingCourts85.updateVisibility();LuxStreets11569.update();LuxNeighborhoodDetail95.update();LuxOutdoorShadows86.update();LuxNeighborhoodInfill96.update();LuxMixedUse97.update();LuxRoadWear870.update();LuxAtmosphere780.update(0);W.renderer.render(W.scene,W.camera);scenes.actual={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};shots.actual=W.renderer.domElement.toDataURL();
 const actors=W.npcs.filter(p=>p.userData.aiHuman720),isolated=new T.Scene(),expose=W.renderer.toneMappingExposure;isolated.background=new T.Color(0x9ca7b1);isolated.add(new T.AmbientLight(0xffffff,.85));const light=new T.DirectionalLight(0xffffff,1.35);light.position.set(3,5,4);isolated.add(light);W.renderer.toneMappingExposure=1;
 // Isolate actual rig from the actual game, same joints, actual geometry, same
 // camera and deterministic poses. No generated comparison asset: renderer only.
 for(const a of [0,1,2,7]){const p=actors[a],u=p.userData;const oldp=p.position.clone(),oldr=p.rotation.clone(),oldb=u.lifeBag880?.visible,oldc=u.lifeCup880?.visible,oldph=u.phone720?.visible,oldum=u.umbrella500?.visible;const joints=[u.headRoot720,...u.limbs.arms,...u.limbs.legs,...u.lowerArms720,...u.lowerLegs720],ro=joints.map(j=>j.rotation.clone()),headY=u.headRoot720.position.y;
  const parent=p.parent,oldVisible=p.visible;isolated.add(p);p.visible=true;p.position.set(0,0,0);p.rotation.set(0,0,0);u.headRoot720.position.y=u.baseHeadY720;
  if(u.lifeBag880)u.lifeBag880.visible=false;if(u.lifeCup880)u.lifeCup880.visible=false;if(u.phone720)u.phone720.visible=false;if(u.umbrella500)u.umbrella500.visible=false;
  for(const pose of ['body','face','walk','far']){joints.forEach(j=>j.rotation.set(0,0,0));if(pose==='walk'){u.limbs.arms[0].rotation.x=.45;u.limbs.arms[1].rotation.x=-.45;u.limbs.legs[0].rotation.x=-.42;u.limbs.legs[1].rotation.x=.42;u.lowerArms720[0].rotation.x=.22;u.lowerLegs720[0].rotation.x=.19;u.headRoot720.rotation.y=.12;u.headRoot720.rotation.z=.025;}
   const settings=pose==='face'?[[0,1.67,.66],[0,1.65,0]]:pose==='far'?[[0,1.3,112],[0,1,0]]:pose==='walk'?[[2.1,1.3,3.8],[0,.92,0]]:[[0,1.1,3.65],[0,.95,0]];W.camera.position.set(...settings[0]);W.camera.lookAt(...settings[1]);W.camera.updateMatrixWorld(true);const lod=A.refreshFaceDetail();W.renderer.render(isolated,W.camera);const key=a+'-'+pose;scenes[key]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles,lod};shots[key]=W.renderer.domElement.toDataURL();}
  parent.add(p);p.visible=oldVisible;p.position.copy(oldp);p.rotation.copy(oldr);joints.forEach((j,i)=>j.rotation.copy(ro[i]));u.headRoot720.position.y=headY;if(u.lifeBag880)u.lifeBag880.visible=oldb;if(u.lifeCup880)u.lifeCup880.visible=oldc;if(u.phone720)u.phone720.visible=oldph;if(u.umbrella500)u.umbrella500.visible=oldum;
 }
 W.renderer.toneMappingExposure=expose;
 const counts=actors.map(p=>{let meshes=0,tris=0,batches=0;p.traverse(n=>{if(n.isMesh){meshes++;tris+=(n.geometry.index?.count||n.geometry.attributes.position.count)/3;if(n.name==='LuxPedestrianBatch102')batches++}});return{index:W.npcs.indexOf(p),meshes,tris,batches}});
 return{world,actorCount:W.npcs.length,movement,phone,accessories,batch:A.batch102??null,scenes,shots,counts};
 }""",{'previous':previous})
 result['rain']=rain
 for name,img in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{name}.png').write_bytes(base64.b64decode(img.split(',',1)[1]))
 assert not problems,problems
 print('pedestrian batches',mobile,previous,'rain',rain,'batch',result['batch'],'phone',result['phone'],'actual',result['scenes']['actual'],flush=True)
 ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True);(OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2));assert after['world']==before['world'],'world or routes changed';assert after['actorCount']==before['actorCount']==61;assert after['accessories']==before['accessories'];assert after['rain']==before['rain'];assert all(v['phone']['attached'] and v['phone']['idle'] and not v['phone']['moving'] and .30<v['phone']['elbow']<.55 for v in [after,before]);assert all(r['finite'] and r['metres']>1 for r in after['movement']);assert after['movement']==before['movement'];assert after['batch']['people']==42 and after['batch']['drawsRemoved']>200
  assert all(a['tris']==b['tris'] and a['index']==b['index'] and a['meshes']<b['meshes'] for a,b in zip(after['counts'],before['counts']))
  for k,q in after['scenes'].items():
   if k=='actual':continue
   b=before['scenes'][k];assert q['tris']==b['tris'] and q['calls']<b['calls'],(k,q,b)
  report[kind]={'before':before,'after':after}
 browser.close();(OUT/'pedestrian-batch-qa.json').write_text(json.dumps(report,indent=2))
