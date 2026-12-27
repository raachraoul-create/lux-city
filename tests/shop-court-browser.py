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
   names={'game-core-v711.js','index.html','home-start-v806.js','player-car-v840.js'}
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
 if not previous:page.wait_for_function("!!window.LuxShopCourts105?.ready",timeout=65000)
 page.wait_for_function("!!window.LuxUrbanPedestrians101?.ready&&!!window.LuxShopfrontWalk104?.ready",timeout=65000)
 page.evaluate("""()=>{const V=LuxVehicles,W=LuxWorld,PC=LuxPlayerCar840,P=LuxVehiclePrototype;const v={id:'shop-court-car',catalogKey:'diesel_compact',name:V.cars.diesel_compact.name,type:'compact',bodyStyle:'sedan',fuelType:'diesel',colorHex:0x235b90,condition:100,energy:100,mileageKm:1000,purchasePrice:52900};V.state.owned.push(v);V.state.active=v.id;V.save();PC.applyVehicle(v.type);PC.car.visible=true;PC.setPose(0,40,0);W.player.position.set(1.7,0,40);W.camera.position.set(4.5,2.2,45.4);W.camera.lookAt(0,.82,40);P.enabled=true;P.update();}""")
 page.wait_for_function("LuxVehiclePrototype.state==='ready'&&LuxVehiclePrototype.model?.visible",timeout=45000)
 result=page.evaluate("""async({previous,poses})=>{
 const W=LuxWorld,T=W.THREE,C=LuxCollision500,M=LuxMixedUse97,R=LuxRoadNetwork1200,N=LuxNeighborhoodAccess94,OLD=LuxNeighborhoodInfill96,F=window.LuxShopCourts105,P=LuxShopfrontWalk104,SL=LuxStreetscape11570,ST=LuxStreets11569,D=LuxNeighborhoodDetail95,A=LuxAtmosphere780;const {worldPoint}=await import('./neighborhood-infill-plan-v11596.js'),{shopCourtCandidates,shopCourtHeight,courtSamples,VERIFIED_COURTS}=await import('./shop-court-plan-v115105.js'),{shopWalkSamples}=await import('./shopfront-walk-plan-v115104.js');
 const courts=shopCourtCandidates(M.homes,P.plan.accepted).filter(p=>VERIFIED_COURTS.includes(p.id));const world={boxes:C.boxes().filter(b=>!b.shopCourt105),oldLocalBoxes:W.localStreetBoxes.filter(b=>!b.shopCourt105),roads:R.roadPaths,traffic:R.trafficRoutes,obstacles:W.obstacles.map(({x,z,r})=>({x,z,r})).sort((a,b)=>a.x-b.x||a.z-b.z||a.r-b.r),homes:M.homes,localWalks:LuxNeighborhoodPedestrians100.routes,urbanWalks:LuxUrbanPedestrians101.routes,shopWalks:P.plan,actorCount:W.npcs.length,facade:LuxFacadeLife103.plan};
 W.scene.updateMatrixWorld(true);const topMeshes=[],propMeshes=[];F?.root.traverse(n=>{if(n.isMesh){if(n.name.startsWith('ShopCourtPaving105'))topMeshes.push(n);else if(!n.name.startsWith('ShopCourtEdge105'))propMeshes.push(n)}});const ray=new T.Raycaster();ray.near=0;ray.far=3;
 function vertical(meshes,h,x,z,y,dir=-1){const p=worldPoint(h,x,z);ray.set(new T.Vector3(p[0],y,p[1]),new T.Vector3(0,dir,0));const a=ray.intersectObjects(meshes,false)[0];return a?+a.point.y.toFixed(5):null}
 const checks=[];for(const c of courts){const samples=courtSamples({...c,lo:c.lo+.02,hi:c.hi-.005,width:c.width-.025,z0:c.z0+.02,z1:c.z1-.02,length:c.length-.04},.20).map(q=>({...q,top:F?vertical(topMeshes,c.house,q.lx,q.lz,1):null,height:W.localAccessSurfaceHeight(q.x,q.z)}));const legs=[];for(const z of[c.bench.z-.48,c.bench.z+.48])for(const x of[c.bench.x-.16,c.bench.x+.16]){const y=shopCourtHeight(c,z);legs.push({x,z,y,bottom:F?vertical(propMeshes,c.house,x,z,y-.025,1):null})}const py=shopCourtHeight(c,c.plant.z),plantBottom=F?vertical(propMeshes,c.house,c.plant.x,c.plant.z,py-.025,1):null,seat=F?vertical(propMeshes,c.house,c.bench.x,c.bench.z,2):null,bb=c.bench.world,pb=c.plant.world;checks.push({id:c.id,samples,legs,py,plantBottom,seat,benchBlocked:C.blockedLocalStreet(bb.x,bb.z,.05),plantBlocked:C.blockedLocalStreet(pb.x,pb.z,.05),bounds:F?.bounds.find(q=>q.id===c.id)??null})}
 const oldPathChecks=P.plan.accepted.map(p=>({id:p.id,blocked:shopWalkSamples(p,.21).filter(q=>C.blockedStatic(q.x,q.z,q.center?.43:.08)||C.blockedLocalStreet(q.x,q.z,q.center?.43:.08)).length}));
 let stamp=performance.now()+1000,walkers=[...LuxNeighborhoodPedestrians100.actors,...LuxUrbanPedestrians101.actors],initial=walkers.map(a=>[a.person.position.x,a.person.position.z,a.person.position.y]);for(let i=0;i<180;i++)window.__testStep87(.03,stamp+=30,false);const movement=walkers.map((a,i)=>({id:a.route.id,distance:Math.hypot(a.person.position.x-initial[i][0],a.person.position.z-initial[i][1]),position:[a.person.position.x,a.person.position.y,a.person.position.z],legs:a.person.userData.limbs.legs.map(l=>l.rotation.x)}));
 const oldNPCs=W.npcs.splice(0),oldCars=W.cars.splice(0),original=[...oldNPCs,...oldCars].map(o=>[o,o.visible]);original.forEach(([o])=>o.visible=false);const PC=LuxPlayerCar840,V=LuxVehicles,car=PC.car;car.visible=false;W.player.visible=true;
 const approaches=[];for(const c of courts){const start=worldPoint(c.house,c.shopPath.doorX,c.bench.z),target=worldPoint(c.house,c.bench.x,c.bench.z),d=Math.hypot(target[0]-start[0],target[1]-start[1]),ux=(target[0]-start[0])/d,uz=(target[1]-start[1])/d;W.player.position.set(start[0],0,start[1]);W.yaw=Math.atan2(ux,uz);let closer=Infinity,entered=false;W.keys.w=true;for(let i=0;i<90;i++){window.__testStep87(.016,stamp+=16,false);closer=Math.min(closer,Math.hypot(W.player.position.x-target[0],W.player.position.z-target[1]));entered=entered||C.blockedLocalStreet(W.player.position.x,W.player.position.z,.40)}W.keys.w=false;approaches.push({id:c.id,closest:closer,entered})}
 // Existing paths stay fully traversable after seating boxes are added.
 const paths=[];for(const c of courts){for(const p of[c.shopPath,{id:c.home+'-center',a:c.house.path.points[0],b:c.house.path.points[1],length:c.house.path.length}]){const a=p.a,b=p.b,length=p.length;W.player.visible=true;W.player.position.set(a[0],0,a[1]);W.yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);let moved=0,clear=true;W.keys.w=true;const steps=Math.ceil(length/.14),dt=length/steps/9;for(let i=0;i<steps;i++){const old=W.player.position.clone();window.__testStep87(dt,stamp+=dt*1000,false);moved+=W.player.position.distanceTo(old);clear=clear&&!C.blockedStatic(W.player.position.x,W.player.position.z,.43)&&!C.blockedLocalStreet(W.player.position.x,W.player.position.z,.43)}W.keys.w=false;paths.push({id:p.id,length,moved,clear,error:Math.hypot(W.player.position.x-b[0],W.player.position.z-b[1])})}}
 let carTest=null;if(F){const v=V.activeVehicle;if(!v)throw Error('Missing fixture owned car');const depth=(x,z,yaw)=>C.solidVehicleDepth(x,z,yaw,car.userData.halfW*Math.abs(car.scale.x)+.05,car.userData.halfL*Math.abs(car.scale.z)+.05);const expected=car.userData.halfL*Math.abs(car.scale.z)+.05+.66;let chosen=null;
  for(const c of courts){const b=c.bench,goal=worldPoint(c.house,b.x,b.z),out=worldPoint(c.house,b.x,b.z+1),ux=out[0]-goal[0],uz=out[1]-goal[1],yaw=Math.atan2(-ux,-uz);let clear=true;const startD=6.9;for(let d=expected+.17;d<=startD;d+=.22)if(depth(goal[0]+ux*d,goal[1]+uz*d,yaw)>1e-6||C.blockedStatic(goal[0]+ux*d,goal[1]+uz*d,1))clear=false;if(clear){chosen={c,goal,ux,uz,yaw,startD};break}}
  if(!chosen)throw Error('No safe actual test approach to bench');const {c,goal,ux,uz,yaw,startD}=chosen,park=[goal[0],goal[1],yaw];[v.parkedX,v.parkedZ,v.parkedRot]=park;const movedOK=PC.restoreParked(v),moved=Math.hypot(car.position.x-goal[0],car.position.z-goal[1]),savedSame=park.every((q,i)=>q===[v.parkedX,v.parkedZ,v.parkedRot][i]),safePark=depth(car.position.x,car.position.z,car.rotation.y)<=1e-6;
  PC.setPose(goal[0]+ux*startD,goal[1]+uz*startD,yaw);car.visible=true;W.player.position.set(car.position.x,0,car.position.z+1.5);W.player.visible=true;PC.enter();if(!PC.driving)throw Error('Missing actual car control');let min=Infinity,penetration=0;W.keys.w=true;for(let i=0;i<160;i++){window.__testStep87(1/30,stamp+=1000/30,false);min=Math.min(min,(car.position.x-goal[0])*ux+(car.position.z-goal[1])*uz);penetration=Math.max(penetration,depth(car.position.x,car.position.z,car.rotation.y))}W.keys.w=false;PC.enter();PC.setPose(0,40,0);car.visible=false;W.player.visible=true;carTest={id:c.id,expected,min,penetration,movedOK,moved,savedSame,safePark};}
 W.npcs.push(...oldNPCs);W.cars.push(...oldCars);original.forEach(([o,v])=>o.visible=v);
 const shots={},stats={};if(!poses){poses={};for(const [i,c] of courts.entries()){if(i>=4)break;const eye=worldPoint(c.house,c.side*(c.hi+.45),c.z1+3.4),look=worldPoint(c.house,c.bench.x,c.bench.z);poses['court-'+i]={eye:[eye[0],3.1,eye[1]],look:[look[0],1.2,look[1]],player:eye}}poses.overview={eye:[245,9.3,-107],look:[245,3.8,45],player:[245,-107]};poses.center={eye:[0,6,40],look:[0,2,0],player:[0,40]};}
 for(const o of [...W.cars,...W.npcs,W.player,LuxPlayerCar840.car])o.visible=false;W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.toneMappingExposure=.98;LuxLife.state.hour=12;LuxLife.state.minute=0;LuxDayNight720.calc();W.sun.position.set(6,24,16);W.sun.intensity=1.30;W.sun.color.setHex(0xffefd2);const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi){hemi.intensity=.85;hemi.color.setHex(0xffffff)}
 function capture(k,p){W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);SL.updateVisibility();LuxRingCourts85.updateVisibility();ST.update();D.update();OLD.update();M.update();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);LuxRoadWear870.update();A.update(0);W.renderer.render(W.scene,W.camera);const q={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};shots[k]=W.renderer.domElement.toDataURL();if(F){F.root.visible=false;W.renderer.render(W.scene,W.camera);q.withoutNew={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};F.root.visible=true}stats[k]=q;}
 for(const [k,p] of Object.entries(poses))capture(k,p);
 return{world,courts,checks,oldPathChecks,movement,approaches,paths,carTest,stats,shots,poses,report:F?.report()??null,newBoxes:F?.boxes??[]};
 }""",{'previous':previous,'poses':poses})
 for name,img in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{name}.png').write_bytes(base64.b64decode(img.split(',',1)[1]))
 assert not problems,problems
 print('shop courts',mobile,previous,'report',result['report'],'player approaches',result['approaches'],'car',result['carTest'],'badPaths',[p for p in result['paths'] if not p['clear'] or p['error']>=.16],flush=True);ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses']);(OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2));assert after['world']==before['world'],'old world or routes changed';assert after['courts']==before['courts'];assert after['movement']==before['movement'],'existing pedestrians changed';assert all(p['clear'] and p['error']<.16 and abs(p['length']-p['moved'])<.2 for p in after['paths']);assert after['paths']==before['paths'];assert all(p['blocked']==0 for p in after['oldPathChecks']);assert after['oldPathChecks']==before['oldPathChecks'];assert after['report']['courts']==8 and after['report']['boxes']==16 and len(after['newBoxes'])==16
  assert all(.65<p['closest']<.90 and not p['entered'] for p in after['approaches']),after['approaches'];assert all(p['closest']<.35 for p in before['approaches']),before['approaches'];c=after['carTest'];assert c['expected']-.015<=c['min']<=c['expected']+.40 and c['penetration']<=1e-6 and c['movedOK'] and c['safePark'] and c['savedSame'] and 0<c['moved']<=14,c
  for a,b,court in zip(after['checks'],before['checks'],after['courts']):
   assert a['benchBlocked'] and a['plantBlocked'] and not b['benchBlocked'] and not b['plantBlocked'];assert a['seat'] is not None and a['seat']>court['shopPath']['y0']+.4;assert abs(a['plantBottom']-a['py'])<.009 and all(abs(l['bottom']-l['y'])<.008 for l in a['legs']),a
   for q in a['samples']:
    assert q['top'] is not None and abs(q['top']-q['y'])<.0025 and abs(q['height']-q['y'])<.0025,(a['id'],q)
   for prop in ['bench','plant']:
    bounds=a['bounds'][prop];spec=court[prop];assert abs(bounds['min'][0]-(spec['x']-spec['width']/2))<.035 and abs(bounds['max'][0]-(spec['x']+spec['width']/2))<.035 and abs(bounds['min'][2]-(spec['z']-spec['length']/2))<.035 and abs(bounds['max'][2]-(spec['z']+spec['length']/2))<.035,(prop,bounds,spec)
  report[kind]={'before':before,'after':after}
 browser.close();(OUT/'shop-court-qa.json').write_text(json.dumps(report,indent=2))
