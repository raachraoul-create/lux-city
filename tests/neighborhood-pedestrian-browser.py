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
   names={'game-core-v711.js','index.html','city-life-v860.js','pedestrian-system-v860.js','citizen-life-v880.js'}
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
 if not previous:page.wait_for_function("!!window.LuxNeighborhoodPedestrians100?.ready",timeout=65000)
 result=page.evaluate("""async({previous,poses})=>{
 const W=LuxWorld,T=W.THREE,C=LuxCollision500,R=LuxRoadNetwork1200,N=LuxNeighborhoodAccess94,ST=LuxStreets11569,SL=LuxStreetscape11570,D=LuxNeighborhoodDetail95,A=LuxAtmosphere780,G=LuxGraphics930,E=G.elevation91,OLD=LuxNeighborhoodInfill96,M=LuxMixedUse97,F=LuxRoadWear870,P=window.LuxNeighborhoodPedestrians100;
 const world={boxes:C.boxes(),obstacles:W.obstacles.map(({x,z,r,legacyHouse,ringBlockBox,premiumHouseBox})=>({x,z,r,legacyHouse:!!legacyHouse,ringBlockBox:!!ringBlockBox,premiumHouseBox:!!premiumHouseBox})).sort((a,b)=>a.x-b.x||a.z-b.z||a.r-b.r),roads:R.roadPaths,traffic:R.trafficRoutes,junctions:R.junctions,lanes:N.lanes,oldInfill:OLD.homes,mixed:M.homes,lampPlan:ST.plan,localDetails:D.plan,roadDetails:F.features};
 const {walkableHeight}=await import('./neighborhood-walk-plan-v115100.js');LuxLife.state.hour=12;LuxLife.state.minute=0;LuxCitizenLife880.update(true);LuxDayNight720.calc();
 const actorCount=W.npcs.length,actorRoutes=W.npcs.map((p,i)=>({i,job:p.userData.citizenJob??null,customer:!!p.userData.customer740,local:!!p.userData.neighborhoodResident100,route:p.userData.route||null}));
 let test=null,pedestrians=P?.actors||[],stats={},shots={},stamp=5000000;
 function physical(a){const p=a.person,l=N.lanes.find(q=>q.name===a.route.lane),height=W.localAccessSurfaceHeight(p.position.x,p.position.z);return{height,y:p.position.y,offset:Math.abs(p.position.x-l.x),blocked:C.blockedStatic(p.position.x,p.position.z,.43),valid:walkableHeight(height)&&Math.abs(height-p.position.y)<.0025&&Math.abs(p.position.x-l.x)>l.width/2+.55&&!C.blockedStatic(p.position.x,p.position.z,.43)}}
 function simulate(steps,dt=.03){const rows=pedestrians.map(a=>({id:a.route.id,maxStep:0,metres:0,invalid:0,minimumOffset:Infinity,waits:0,turns:[]}));for(let i=0;i<steps;i++){const pos=pedestrians.map(a=>a.person.position.clone());window.__testStep87(dt,stamp+=dt*1000,false);pedestrians.forEach((a,j)=>{const p=a.person,r=rows[j],ds=Math.hypot(p.position.x-pos[j].x,p.position.z-pos[j].z),q=physical(a);r.maxStep=Math.max(r.maxStep,ds);r.metres+=ds;r.invalid+=q.valid?0:1;r.minimumOffset=Math.min(r.minimumOffset,q.offset);if(a.waiting)r.waits++;for(const d of a.route.detours)if(Math.hypot(p.position.x-d.turn[0],p.position.z-d.turn[1])<.055&&!r.turns.includes(d.id))r.turns.push(d.id)})}return rows}
 function placeFixture(a,index){const [x,z]=a.route.points[index];a.person.position.set(x,W.localAccessSurfaceHeight(x,z),z);a.index=index;a.person.userData.routeIndex=index;a.pause=0;a.waiting=false;}
 if(!previous){
  if(pedestrians.length!==4)throw Error('Expected four existing route actors, got '+pedestrians.length+' '+JSON.stringify(P?.report?.()));
  const initial=P.report(),identities=pedestrians.map(a=>a.person.userData.route);const normal=simulate(1350,.03);
  // Existing daily and safe-route engines must never reassign these four paths.
  const old=pedestrians.map(a=>a.person.position.clone());LuxLife.state.hour=22;LuxCitizenLife880.update(true);for(const a of pedestrians)LuxPedestrians860.assignSafe(a.person,W.npcs.indexOf(a.person));const stable=pedestrians.every((a,i)=>a.person.userData.route===identities[i]&&a.person.position.distanceTo(old[i])<1e-8);LuxLife.state.hour=12;LuxLife.state.minute=0;LuxCitizenLife880.update(true);
  // Exercise an actual outward-and-back house walking excursion on every side.
  for(const a of pedestrians){const d=a.route.detours[0],i=a.route.points.findIndex(q=>Math.hypot(q[0]-d.join[0],q[1]-d.join[1])<1e-7);placeFixture(a,i)}const detours=simulate(1550,.03);
  // Put the fixture player ahead of one real walking NPC. It must stop, then
  // continue when the person moves aside; no skipped point or relocation.
  const a=pedestrians[0],route=a.route.points,index=route.findIndex((p,i)=>Math.hypot(route[(i+1)%route.length][0]-p[0],route[(i+1)%route.length][1]-p[1])>9);placeFixture(a,index);const pos=a.person.position.clone(),q=route[(index+1)%route.length],dx=q[0]-pos.x,dz=q[1]-pos.z,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len;
  const pc=LuxPlayerCar840,Wplayer=W.player;Wplayer.visible=true;Wplayer.position.set(pos.x+ux*1.35,0,pos.z+uz*1.35);const blockedPlayer=simulate(100,.03)[0];const gap=Math.hypot(a.person.position.x-Wplayer.position.x,a.person.position.z-Wplayer.position.z),playerMove=Math.hypot(a.person.position.x-pos.x,a.person.position.z-pos.z),waitingPlayer=a.waiting;
  Wplayer.position.set(-150,0,29);const resume=simulate(100,.03)[0];
  // Player's actual parked vehicle across the intended way: no walking through it.
  placeFixture(a,index);const oldCar=pc.car.position.clone(),oldRot=pc.car.rotation.y,carVisible=pc.car.visible;pc.car.visible=true;pc.setPose(pos.x+ux*4.4,pos.z+uz*4.4,Math.atan2(ux,uz));
  const blockedCar=simulate(180,.03)[0],carClearance=LuxPlayerCollision860.clearance(a.person.position.x,a.person.position.z,pc.car,.45),waitingCar=a.waiting;pc.setPose(oldCar.x,oldCar.z,oldRot);pc.car.visible=carVisible;const resumeCar=simulate(100,.03)[0];
  test={initial,normal,stable,detours,player:{gap,move:playerMove,waiting:waitingPlayer,blocked:blockedPlayer,resume},car:{clearance:carClearance,waiting:waitingCar,blocked:blockedCar,resume:resumeCar},final:P.report(),actualActorCount:W.npcs.length};
  // Actual current actor views after the real walk. Fixture position only sets
  // camera, not people, for the before/after screenshots.
  poses={};for(const [i,ped] of pedestrians.entries()){const p=ped.person,sg=ped.route.side;const cam=[p.position.x-sg*3.1,2.4,p.position.z-4.1],look=[p.position.x,p.position.y+1.15,p.position.z];poses['walker-'+i]={eye:cam,look,player:[cam[0],cam[2]]}}
  poses.overview={eye:[245,5.1,-74],look:[245,2.2,46],player:[245,-74]};
 }
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.player.visible=false;for(const c of W.cars)c.visible=false;LuxPlayerCar840.car.visible=false;
 for(const [k,p] of Object.entries(poses)){W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);SL.updateVisibility();LuxRingCourts85.updateVisibility();ST.update();D.update();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);E?.update(true);OLD.update();M.update();F.update();A.update(0);W.renderer.render(W.scene,W.camera);shots[k]=W.renderer.domElement.toDataURL();const q={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles,textures:W.renderer.info.memory.textures};
  if(P){const vis=pedestrians.map(a=>a.person.visible);pedestrians.forEach(a=>a.person.visible=false);W.renderer.render(W.scene,W.camera);q.withoutLocal={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};pedestrians.forEach((a,i)=>a.person.visible=vis[i])}stats[k]=q;}
 return{world,actorCount,actorRoutes,poses,stats,shots,test};
 }""",{'previous':previous,'poses':poses})
 for name,img in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{name}.png').write_bytes(base64.b64decode(img.split(',',1)[1]))
 assert not problems,problems
 print('local walkers',mobile,previous,'actors',result['actorCount'],'test',json.dumps(result['test']),flush=True);ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses']);(OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2));t=after['test'];assert after['world']==before['world'],(kind,'old terrain/traffic/collision changed');assert after['actorCount']==before['actorCount']==t['actualActorCount']==61,(kind,after['actorCount'],before['actorCount']);assert t['initial']['actors']==4 and t['initial']['routeCount']==4 and t['initial']['detours']==12 and not t['initial']['rejected'] and t['initial']['countBefore']==t['initial']['countNow'];assert t['stable']
  assert all(s['countBefore']==s['countAfter'] and s['destinationOffscreen'] and (s['initialBeforeReady'] or s['old']['playerDistance']>72 and (not s['old']['visible'] or not s['old']['cameraVisible'])) for s in t['initial']['spawns']),t['initial']['spawns']
  for key in ['normal','detours']:
   assert all(x['invalid']==0 and x['maxStep']<.041 and x['metres']>12 and x['minimumOffset']>3.5 for x in t[key]),(key,t[key])
  assert all(x['turns'] for x in t['detours']),t['detours']
  assert t['player']['waiting'] and .80<=t['player']['gap']<=.90 and t['player']['move']<.65 and t['player']['resume']['metres']>1.0,t['player']
  assert t['car']['waiting'] and t['car']['clearance']>=-.01 and t['car']['resume']['metres']>1.0,t['car']
  local=set(s['actorIndex'] for s in t['initial']['spawns']);assert all(a==b for a,b in zip(after['actorRoutes'],before['actorRoutes']) if a['i'] not in local),'nonlocal routes changed'
  report[kind]={'before':before,'after':after}
 browser.close();(OUT/'neighborhood-pedestrian-qa.json').write_text(json.dumps(report,indent=2))
