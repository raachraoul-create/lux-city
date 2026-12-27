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
   names={'game-core-v711.js','index.html','neighborhood-pedestrians-v115100.js'}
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
 page.wait_for_function("!!window.LuxNeighborhoodPedestrians100?.ready&&!!window.LuxUrbanPedestrians101?.ready&&!!window.LuxShopCourts105?.ready",timeout=65000)
 if not previous:page.wait_for_function("!!window.LuxNeighborhoodPedestrians100?.retailReady",timeout=65000)
 result=page.evaluate("""async({previous,poses})=>{
 const W=LuxWorld,T=W.THREE,C=LuxCollision500,R=LuxRoadNetwork1200,N=LuxNeighborhoodAccess94,ST=LuxStreets11569,SL=LuxStreetscape11570,D=LuxNeighborhoodDetail95,A=LuxAtmosphere780,G=LuxGraphics930,E=G.elevation91,OLD=LuxNeighborhoodInfill96,M=LuxMixedUse97,F=LuxRoadWear870,P=LuxNeighborhoodPedestrians100,U=LuxUrbanPedestrians101;const {walkableHeight}=await import('./neighborhood-walk-plan-v115100.js'),{onVerifiedShopPavement}=await import('./neighborhood-retail-plan-v115106.js'),{worldPoint}=await import('./neighborhood-infill-plan-v11596.js');
 const world={boxes:C.boxes(),obstacles:W.obstacles.map(({x,z,r})=>({x,z,r})).sort((a,b)=>a.x-b.x||a.z-b.z||a.r-b.r),roads:R.roadPaths,traffic:R.trafficRoutes,junctions:R.junctions,homes:M.homes,shopWalks:LuxShopfrontWalk104.plan,courts:LuxShopCourts105.boxes,urbanRoutes:U.routes,actorCount:W.npcs.length};
 LuxLife.state.hour=12;LuxLife.state.minute=0;LuxCitizenLife880.update(true);const actorRoutes=W.npcs.map((p,i)=>({i,job:p.userData.citizenJob??null,customer:!!p.userData.customer740,local:!!p.userData.neighborhoodResident100,route:p.userData.route||null}));const pedestrians=P.actors,shots={},stats={},initial=P.report(),oldHouseDetours=P.routes.map(r=>({id:r.id,detours:r.detours.filter(d=>!d.shop),low:r.low,high:r.high,spawn:r.points[r.spawnIndex]}));let stamp=performance.now()+1000;
 function physical(a){const p=a.person,l=N.lanes.find(q=>q.name===a.route.lane),height=W.localAccessSurfaceHeight(p.position.x,p.position.z);return{height,y:p.position.y,offset:Math.abs(p.position.x-l.x),valid:(walkableHeight(height)||onVerifiedShopPavement(p.position.x,p.position.z,a.route.shopPaths||[],height))&&Math.abs(height-p.position.y)<.0025&&Math.abs(p.position.x-l.x)>l.width/2+.55&&!C.blockedStatic(p.position.x,p.position.z,.43)&&!C.blockedLocalStreet(p.position.x,p.position.z,.43)}}
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.toneMappingExposure=.98;
 function renderPose(key,p){W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);SL.updateVisibility();LuxRingCourts85.updateVisibility();ST.update();D.update();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);E?.update(true);OLD.update();M.update();F.update();A.update(0);W.renderer.render(W.scene,W.camera);shots[key]=W.renderer.domElement.toDataURL();stats[key]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};}
 if(!poses)poses={};
 function simulate(steps,dt,group=pedestrians,record=false){const rows=group.map(a=>({id:a.route.id,maxStep:0,metres:0,invalid:0,minimumOffset:Infinity,waits:0,turns:[],browseFrames:0,browseMoved:0,visits:[],browseStart:a.browseSeconds||0,visitStart:a.browseVisits||0}));for(let i=0;i<steps;i++){const pos=group.map(a=>a.person.position.clone()),before=group.map(a=>!!a.browsing);window.__testStep87(dt,stamp+=dt*1000,false);group.forEach((a,j)=>{const p=a.person,r=rows[j],ds=Math.hypot(p.position.x-pos[j].x,p.position.z-pos[j].z),q=physical(a);r.maxStep=Math.max(r.maxStep,ds);r.metres+=ds;r.invalid+=q.valid?0:1;r.minimumOffset=Math.min(r.minimumOffset,q.offset);if(a.waiting)r.waits++;if(before[j]&&a.browsing){r.browseFrames++;r.browseMoved=Math.max(r.browseMoved,ds)}for(const d of a.route.detours)if(Math.hypot(p.position.x-d.turn[0],p.position.z-d.turn[1])<.055&&!r.turns.includes(d.id))r.turns.push(d.id);
  if(record&&a.browsing&&a.lastBrowse&&!r.visits.includes(a.lastBrowse.id)){const d=a.route.detours.find(d=>d.id===a.lastBrowse.id);r.visits.push(d.id);r.browsePoint=[p.position.x,p.position.y,p.position.z];r.browseYaw=p.rotation.y;const desired=Math.atan2(d.turn[0]-d.approach[0],d.turn[1]-d.approach[1]);r.facingError=Math.abs(Math.atan2(Math.sin(p.rotation.y-desired),Math.cos(p.rotation.y-desired)));const h=M.homes.find(h=>h.id===d.home),sp=a.route.shopPaths.find(q=>q.id===d.shopPathId),eye=worldPoint(h,sp.doorX+1.8,h.d/2+4.7),key='visit-'+d.shopPathId,pose={eye:[eye[0],2.65,eye[1]],look:[p.position.x,p.position.y+1.25,p.position.z],player:eye};poses[key]=pose;renderPose(key,pose);}
 })}return rows.map((r,j)=>({...r,browseSeconds:(group[j].browseSeconds||0)-r.browseStart,addedVisits:(group[j].browseVisits||0)-r.visitStart,browsingEnd:!!group[j].browsing,lastBrowse:group[j].lastBrowse||null}));}
 function placeFixture(a,index){const [x,z]=a.route.points[index];a.person.position.set(x,W.localAccessSurfaceHeight(x,z),z);a.index=index;a.person.userData.routeIndex=index;a.pause=0;a.waiting=false;a.browsing=false;a.person.userData.windowBrowse106=false;const next=a.route.points[(index+1)%a.route.points.length];a.person.rotation.y=Math.atan2(next[0]-x,next[1]-z)}
 let test=null;if(!previous){if(pedestrians.length!==4)throw Error('Missing local people');const identities=pedestrians.map(a=>a.person.userData.route),normal=simulate(1350,.03),old=pedestrians.map(a=>a.person.position.clone());LuxLife.state.hour=22;LuxCitizenLife880.update(true);for(const a of pedestrians)LuxPedestrians860.assignSafe(a.person,W.npcs.indexOf(a.person));const stable=pedestrians.every((a,i)=>a.person.userData.route===identities[i]&&a.person.position.distanceTo(old[i])<1e-8);LuxLife.state.hour=12;LuxLife.state.minute=0;LuxCitizenLife880.update(true);
  for(const a of pedestrians){const d=a.route.detours.find(q=>!q.shop),i=a.route.points.findIndex(q=>Math.hypot(q[0]-d.join[0],q[1]-d.join[1])<1e-7);placeFixture(a,i)}const houses=simulate(1550,.03);
  const visits=[];for(let n=0;n<2;n++){const group=pedestrians.filter(a=>a.route.detours.filter(d=>d.shop).length>n);for(const a of group){const d=a.route.detours.filter(d=>d.shop)[n],i=a.route.points.findIndex(q=>Math.hypot(q[0]-d.join[0],q[1]-d.join[1])<1e-7);placeFixture(a,i)}visits.push(...simulate(720,.03,group,true));}
  // Actual player blockage on a new sloped shop path, then resume there.
  const a=pedestrians[0],d=a.route.detours.find(q=>q.shop),route=a.route.points,index=route.findIndex(q=>Math.hypot(q[0]-d.walkEnd[0],q[1]-d.walkEnd[1])<1e-7);placeFixture(a,index);const pos=a.person.position.clone(),q=route[(index+1)%route.length],dx=q[0]-pos.x,dz=q[1]-pos.z,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len;W.player.visible=true;W.player.position.set(pos.x+ux*1.35,0,pos.z+uz*1.35);const blockedPlayer=simulate(100,.03,[a])[0],gap=Math.hypot(a.person.position.x-W.player.position.x,a.person.position.z-W.player.position.z),waitingPlayer=a.waiting;W.player.position.set(-150,0,29);const resume=simulate(100,.03,[a])[0];
  // Preserve actual vehicle clearance interaction on the long sidewalk.
  const j=route.findIndex((p,i)=>Math.hypot(route[(i+1)%route.length][0]-p[0],route[(i+1)%route.length][1]-p[1])>9);placeFixture(a,j);const p=a.person.position.clone(),t=route[(j+1)%route.length],dxx=t[0]-p.x,dzz=t[1]-p.z,l=Math.hypot(dxx,dzz),vx=dxx/l,vz=dzz/l,pc=LuxPlayerCar840,oldCar=pc.car.position.clone(),oldRot=pc.car.rotation.y,carVisible=pc.car.visible;pc.car.visible=true;pc.setPose(p.x+vx*4.4,p.z+vz*4.4,Math.atan2(vx,vz));const blockedCar=simulate(180,.03,[a])[0],clearance=LuxPlayerCollision860.clearance(a.person.position.x,a.person.position.z,pc.car,.45),waitingCar=a.waiting;pc.setPose(oldCar.x,oldCar.z,oldRot);pc.car.visible=carVisible;const resumeCar=simulate(100,.03,[a])[0];
  test={normal,houses,stable,visits,player:{gap,waiting:waitingPlayer,blocked:blockedPlayer,resume},car:{clearance,waiting:waitingCar,blocked:blockedCar,resume:resumeCar},final:P.report()};
 }
 for(const c of W.cars)c.visible=false;W.player.visible=false;LuxPlayerCar840.car.visible=false;for(const [k,p] of Object.entries(poses))if(!shots[k])renderPose(k,p);
 return{world,actorRoutes,initial,oldHouseDetours,test,poses,stats,shots};
 }""",{'previous':previous,'poses':poses})
 for name,img in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{name}.png').write_bytes(base64.b64decode(img.split(',',1)[1]))
 assert not problems,problems
 print('retail walkers',mobile,previous,'initial',result['initial'],'visits',result['test']['visits'] if result['test'] else None,flush=True);ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses']);(OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2));t=after['test'];assert after['world']==before['world'];assert after['oldHouseDetours']==before['oldHouseDetours'];assert after['initial']['actors']==before['initial']['actors']==4 and after['initial']['countNow']==before['initial']['countNow']==61;assert after['initial']['shopDetours']==6 and after['initial']['houseDetours']==12 and after['initial']['retailReady'];assert len(after['initial']['upgrades'])==4 and all(q['delta']==0 and q['atOldWaypoint'] for q in after['initial']['upgrades']);assert t['stable']
  local=set(s['actorIndex'] for s in after['initial']['spawns']);assert local==set(s['actorIndex'] for s in before['initial']['spawns']);assert all(a==b for a,b in zip(after['actorRoutes'],before['actorRoutes']) if a['i'] not in local);assert all(s['destinationOffscreen'] and (s['initialBeforeReady'] or s['old']['playerDistance']>72 and (not s['old']['visible'] or not s['old']['cameraVisible'])) for s in after['initial']['spawns'])
  for key in ['normal','houses','visits']:assert all(q['invalid']==0 and q['maxStep']<.041 and q['metres']>8 for q in t[key]),(key,t[key]);assert all(q['turns'] for q in t['houses']);assert len(t['visits'])==6
  for q in t['visits']:assert q['addedVisits']==1 and len(q['visits'])==1 and 2.58<=q['browseSeconds']<=3.0 and q['browseFrames']>=84 and q['browseMoved']<1e-8 and not q['browsingEnd'] and q['facingError']<.20,q
  assert t['player']['waiting'] and .80<=t['player']['gap']<=.90 and t['player']['resume']['metres']>1,t['player'];assert t['car']['waiting'] and t['car']['clearance']>=-.01 and t['car']['resume']['metres']>1,t['car']
  report[kind]={'before':before,'after':after}
 browser.close();(OUT/'retail-walk-qa.json').write_text(json.dumps(report,indent=2))
