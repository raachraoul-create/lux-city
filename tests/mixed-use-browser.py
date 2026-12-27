"""Actual locally hosted index, 11.5.96 vs .97 mixed-use city frontage; isolated auth."""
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
def run(browser,mobile,previous,poses=None,treeTargets=None):
 ctx=browser.new_context(viewport={'width':844 if mobile else 1050,'height':390 if mobile else 640},has_touch=mobile)
 def intercept(route):
  url=route.request.url
  if url.startswith('https://cdn.jsdelivr.net/npm/three@0.180.0/build/'):
   f=THREE/urlparse(url).path.rsplit('/',1)[-1]
   if f.is_file():return route.fulfill(content_type='text/javascript',body=f.read_bytes(),headers={'Access-Control-Allow-Origin':'*'})
  if url=='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm':return route.fulfill(content_type='text/javascript',body=sdk,headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith('https://api.open-meteo.com/v1/forecast?'):return route.fulfill(json={'current':{'weather_code':0,'rain':0,'cloud_cover':8}},headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith(f'http://127.0.0.1:{server.server_port}/'):
   name=urlparse(url).path.rsplit('/',1)[-1] or 'index.html'
   names={'game-core-v711.js','index.html','world-graphics-v920.js','collision-v500.js','player-car-v840.js','home-start-v806.js'}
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
 if not previous:page.wait_for_function("!!window.LuxMixedUse97",timeout=65000)
 result=page.evaluate("""async ({poses,previous})=>{
 const W=LuxWorld,T=W.THREE,C=LuxCollision500,G=LuxGraphics930,E=G.elevation91,R=LuxRoadNetwork1200,N=LuxNeighborhoodAccess94,PG=LuxPremiumGardens93,D=LuxNeighborhoodDetail95,S=LuxStreets11569,SL=LuxStreetscape11570,I=window.LuxMixedUse97,OLD=window.LuxNeighborhoodInfill96;
 const {worldPoint}=await import('./neighborhood-infill-plan-v11596.js');
 const world={sites:E.report().siteData,obstacles:W.obstacles.map(({x,z,r,legacyHouse,ringBlockBox,premiumHouseBox})=>({x,z,r,legacyHouse:!!legacyHouse,ringBlockBox:!!ringBlockBox,premiumHouseBox:!!premiumHouseBox})),boxes:C.boxes().filter(b=>!b.mixedUse97),roads:R.roadPaths,traffic:R.trafficRoutes,junctions:R.junctions,paths:W.ringFootpaths,stops:LuxCityActivity570.stops.map(s=>({id:s.id,x:s.x,z:s.z,platformX:s.platformX,platformZ:s.platformZ})),lanes:N.lanes,gardenPlan:PG.plan,curbs:SL.margins.curbs,oldStreetFurniture:S.plan,oldPlants:SL.plants,localDetails:D.plan,oldInfill:OLD.homes};
 const report=I?.report?.()||null,homes=I?.homes||[],checks=[];
 if(!previous&&!report)throw Error('Missing local infill: '+I?.reason);
 if(!previous){
  W.scene.updateMatrixWorld(true);
  const ray=new T.Raycaster();ray.near=0;ray.far=25;const meshes=[];I.root.traverse(n=>{if(n.isMesh&&!n.material?.transparent)meshes.push(n)});
  function rayY(x,z){ray.set(new T.Vector3(x,24,z),new T.Vector3(0,-1,0));const t=ray.intersectObjects(meshes,false)[0];return t?{y:+t.point.y.toFixed(5),name:t.object.name}:null}
  for(const h of homes){
   const corners=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([u,v])=>worldPoint(h,u*(h.w/2-.03),v*(h.d/2-.03)));
   const [a,b]=h.path.points,mid=[(a[0]+b[0])/2,h.z],walkStart=worldPoint(h,0,h.d/2+1.04);
   const clearPath=Array.from({length:Math.ceil(h.path.length/.4)+1},(_,i)=>i/Math.ceil(h.path.length/.4)).every(t=>!C.blockedStatic(a[0]+(b[0]-a[0])*t,h.z,.43));
   const ground=rayY(...mid),roof=rayY(h.x,h.z);
   const shopW=(h.w-1.86-1.42)/2,x=1.86/2+.22+shopW/2-shopW*.13,p=worldPoint(h,x,h.d/2+2),front=worldPoint(h,x,h.d/2);
   const nearDir=new T.Vector3(front[0]-p[0],0,front[1]-p[1]).normalize();ray.set(new T.Vector3(p[0],1.7,p[1]),nearDir);const hit=ray.intersectObjects(meshes,false)[0];const recess=hit?hit.distance-2:null;
   const court=worldPoint(h,h.w*.32,h.d/2+.65),surfaceCourt=W.localAccessSurfaceHeight(...court),rayCourt=rayY(...court);
   checks.push({id:h.id,style:h.style,solid:corners.every(q=>C.blockedHouse(...q,.02)&&C.blockedLocalStreet(...q,.02)),vehicle:C.solidVehicleDepth(h.x,h.z,h.rot,1.05,2.4),doorClear:!C.blockedStatic(...walkStart,.43),clearPath,pathSurface:W.localAccessSurfaceHeight(...mid),rayPath:ground,roof,expectedRoof:h.h+.08,recess,surfaceCourt,rayCourt});
  }
 }
 if(!poses){
  poses={};
  for(const style of ['limestone-shops','brick-arcade','compact-brick','compact-stone','compact-modern','compact-render']){
   const h=homes.find(q=>q.style===style),eye=worldPoint(h,7.8,h.d/2+13.8);if(!h)throw Error('Missing style '+style);
   poses[style]={home:h,eye:[eye[0],6.6,eye[1]],look:[h.x,h.h*.47,h.z],player:eye};
  }
  poses.overview={eye:[245,8.2,-107],look:[245,4.0,45],player:[245,-107]};poses.center={eye:[0,6,40],look:[0,2,0],player:[0,40]};
 }
 for(const o of [...W.cars,...W.npcs,W.player,LuxPlayerCar840.car])o.visible=false;
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.toneMappingExposure=.98;
 W.sun.position.set(6,24,16);W.sun.intensity=1.30;W.sun.color.setHex(0xffefd2);
 const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi){hemi.intensity=.85;hemi.color.setHex(0xffffff)}
 let stamp=1000000;const shots={},stats={};
 function capture(k,p){
  W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);SL.updateVisibility();LuxRingCourts85.updateVisibility();S.update();D.update();OLD.update();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);E?.update(true);I?.update();W.renderer.render(W.scene,W.camera);
  stats[k]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles,textures:W.renderer.info.memory.textures};shots[k]=W.renderer.domElement.toDataURL();
  if(I){I.root.visible=false;W.renderer.render(W.scene,W.camera);stats[k].noInfill={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};I.root.visible=true;
   const other=W.scene.children.filter(n=>n!==I.root&&!n.isLight&&n.visible);other.forEach(n=>n.visible=false);W.renderer.render(W.scene,W.camera);stats[k].newOnly={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};other.forEach(n=>n.visible=true)}

 }
 capture('center',poses.center);
 for(const [k,p] of Object.entries(poses))if(k!=='center')capture(k,p);
 LuxLife.state.hour=22;LuxLife.state.minute=0;LuxDayNight720.calc();for(let i=0;i<60;i++)window.__testStep87(.016,stamp+=16,false);
 W.sun.intensity=.09;W.sun.color.setHex(0xffbd8b);if(hemi){hemi.intensity=.39;hemi.color.setHex(0xb3c6ee)}if(W.scene.background?.isColor)W.scene.background.setHex(0x273953);if(W.scene.fog&&W.scene.background?.isColor)W.scene.fog.color.copy(W.scene.background);
 capture('night-overview',poses.overview);
 return{shots,poses,stats,world,report,homes,checks};
 }""",{"poses":poses,"previous":previous})
 for k,n in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{k}.png').write_bytes(base64.b64decode(n.split(',',1)[1]))
 assert not problems,problems
 ctx.close();print('captured',mobile,previous,result['stats'],'mixed use',result['report'],'checks',result['checks'],flush=True);return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses'])
  (OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2))
  for q in (after,before):q['world']['obstacles'].sort(key=lambda o:(o.get('x',0),o.get('z',0),o.get('r',-1),o['legacyHouse'],o['ringBlockBox']))
  assert after['world']==before['world'],(kind,'existing world or traffic changed')
  m=after['report'];assert m['homes']==16 and m['paths']==16 and len(m['styles'])==6 and m['stores']==32 and m['doors']==48 and not m['rejected'],m
  bad=[q for q in after['checks'] if not(q['solid'] and q['vehicle']>.1 and q['doorClear'] and q['clearPath'] and q['roof'] and q['roof']['y']>=q['expectedRoof']-.02 and q['rayPath'] and abs(q['rayPath']['y']-.043)<1e-4 and abs(q['pathSurface']-.043)<1e-6 and q['recess'] is not None and .20<q['recess']<.75 and q['rayCourt'] and abs(q['rayCourt']['y']-.075)<1e-4 and abs(q['surfaceCourt']-.075)<1e-6)];assert not bad,bad
  for k,q in after['stats'].items():
   v=q['noInfill'];only=q['newOnly'];assert only['calls']<=m['batches']+2 and only['tris']<=m['triangles']+20,(k,q,m)
   if k!='night-overview':assert q['calls']<=v['calls']+m['batches'] and q['tris']<=v['tris']+m['triangles']+20,(k,q,v,m)
   if k=='center':old=before['stats'][k];assert q['calls']<=old['calls']*1.05+15 and q['tris']<=old['tris']*1.05+4000,(k,q,old)
  report[kind]={'before':before,'after':after}
 assert report['desktop']['after']['homes']==report['touch']['after']['homes'],'New house topology differs between modes'
 browser.close();(OUT/'mixed-use-qa.json').write_text(json.dumps(report,indent=2))
