"""Actual locally hosted index, 11.5.94 vs .95 neighborhood foliage, lighting and exact surface grounding; isolated auth."""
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
   names={'game-core-v711.js','index.html','collision-v500.js','city-life-v860.js','player-car-v840.js','home-start-v806.js','street-furniture-v11569.js','neighborhood-access-v11594.js','outdoor-shadows-v11586.js','outdoor-shadow-plan-v11586.js','vehicle-realism-prototype.js','vehicle-damage-visual-v11571.js','vehicle-damage-parts-v11571b.js'}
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
 page.wait_for_function("!!window.LuxPremiumGardens93&&!!window.LuxNeighborhoodAccess94",timeout=70000)
 if not previous:page.wait_for_function("!!window.LuxNeighborhoodDetail95",timeout=65000)
 result=page.evaluate("""async ({poses,previous})=>{
 const W=LuxWorld,T=W.THREE,C=LuxCollision500,G=LuxGraphics930,E=G.elevation91,R=LuxRoadNetwork1200,N=LuxNeighborhoodAccess94,PG=LuxPremiumGardens93,D=window.LuxNeighborhoodDetail95,S=LuxStreets11569,SL=LuxStreetscape11570;
 const world={sites:E.report().siteData,obstacles:W.obstacles.map(({x,z,r,legacyHouse,ringBlockBox,premiumHouseBox})=>({x,z,r,legacyHouse:!!legacyHouse,ringBlockBox:!!ringBlockBox,premiumHouseBox:!!premiumHouseBox})),boxes:C.boxes().filter(b=>!b.localNeighborhoodDetail),roads:R.roadPaths,traffic:R.trafficRoutes,junctions:R.junctions,paths:W.ringFootpaths,stops:LuxCityActivity570.stops.map(s=>({id:s.id,x:s.x,z:s.z,platformX:s.platformX,platformZ:s.platformZ})),lanes:N.lanes,gardenPlan:PG.plan,curbs:SL.margins.curbs,oldStreetFurniture:S.plan,oldPlants:SL.plants};
 const report=D?.report?.()||null,plan=D?.plan||null,fixtures=[],surface=[],lightStates={};
 if(!previous&&!report)throw Error('Missing local detail plan: '+D?.reason);
 function segdist(p,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t)}
 if(plan){
  for(const p of [...plan.lamps,...plan.trees]){
   const lane=N.lanes.find(q=>q.name===p.lane);
   const clear=p.footprint.every(q=>Math.abs(q[0]-lane.x)>lane.outer+.20)&&p.footprint.every(q=>[...PG.plan.walks,...PG.plan.drives].every(s=>s.points.slice(1).every((b,i)=>segdist(q,s.points[i],b)>=s.half+.60-1e-8)));
   fixtures.push({kind:p.kind,lane:p.lane,x:p.x,z:p.z,clear,solid:C.blockedLocalStreet(p.x,p.z,.01),sidewalkFree:!C.blockedLocalStreet(lane.x+p.side*(lane.outer-.42),p.z,.42)});
  }
  for(const l of N.lanes){const z=(l.pts[0][1]+l.pts[1][1])/2;for(const dx of [0,l.width/2+1,-l.width/2-1,12]){
   const x=l.x+dx,y=W.localAccessSurfaceHeight?.(x,z);surface.push({lane:l.name,x,z,dx,y:Number.isFinite(y)?y:null});
  }}
 }
 if(!poses){
  const west=plan.lamps.find(p=>p.lane==='wohnzufahrt-west'&&p.z>-60),east=plan.lamps.find(p=>p.lane==='wohnzufahrt-ost'&&p.z>-60);
  poses={west:{eye:[west.x+8,5.5,west.z-11],look:[N.lanes[0].x,2.4,west.z+24],player:[west.headX,west.z],lamp:west},east:{eye:[east.x-8,5.4,east.z-12],look:[N.lanes[1].x,2.3,east.z+23],player:[east.headX,east.z],lamp:east},center:{eye:[0,6,40],look:[0,2,0],player:[0,40]}};
 }
 for(const o of [...W.cars,...W.npcs,W.player,LuxPlayerCar840.car])o.visible=false;
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.toneMappingExposure=.98;
 const hemi=W.scene.children.find(n=>n.isHemisphereLight);
 let stamp=1000000;const shots={},stats={};
 function measure(key){
  W.renderer.render(W.scene,W.camera);
  stats[key]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles,textures:W.renderer.info.memory.textures};shots[key]=W.renderer.domElement.toDataURL();
  if(D){const visible=D.root.visible;D.root.visible=false;W.renderer.render(W.scene,W.camera);stats[key].sameSceneNoDetail={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};D.root.visible=visible;}
 }
 // Stable city-centre profile before time-transition ticks. Same-frame root
 // toggle isolates actual new rendering cost regardless of asynchronous LOD/asset readiness.
 {const p=poses.center;W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);W.sun.position.set(6,24,16);W.sun.intensity=1.30;window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);SL.updateVisibility();LuxRingCourts85.updateVisibility();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);E?.update(true);measure('stable-center');}

 for(const night of [false,true])for(const[k,p]of Object.entries(poses)){
  LuxLife.state.hour=night?22:12;LuxLife.state.minute=0;LuxDayNight720.calc();for(let i=0;i<60;i++)window.__testStep87(.016,stamp+=16,false);
  W.sun.position.set(6,24,16);W.sun.intensity=night?.09:1.30;W.sun.color.setHex(night?0xffbd8b:0xffefd2);
  if(hemi){hemi.intensity=night?.39:.85;hemi.color.setHex(night?0xb3c6ee:0xffffff)}
  if(W.scene.background?.isColor)W.scene.background.setHex(night?0x273953:0xaac7db);if(W.scene.fog&&W.scene.background?.isColor)W.scene.fog.color.copy(W.scene.background);
  W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);SL.updateVisibility();LuxRingCourts85.updateVisibility();S.update();D?.update();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);E?.update(true);W.renderer.render(W.scene,W.camera);
  const key=(night?'night-':'day-')+k;measure(key);
  if(p.lamp)lightStates[key]={active:S.active.length,lights:S.active.map(l=>({x:l.position.x,y:l.position.y,z:l.position.z,intensity:l.intensity})),poolVisible:D?.pools?.visible||false,poolOpacity:S.poolMat.opacity,emission:S.led.emissiveIntensity,localNearest:S.active.some(l=>Math.hypot(l.position.x-p.lamp.headX,l.position.z-p.lamp.headZ)<.01&&l.intensity>0)};
 }
 return{shots,poses,stats,world,report,plan,fixtures,surface,lightStates};
 }""",{"poses":poses,"previous":previous})
 for k,n in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{k}.png').write_bytes(base64.b64decode(n.split(',',1)[1]))
 assert not problems,problems
 ctx.close();print('captured',mobile,previous,result['stats'],'detail',result['report'],'light',result['lightStates'],flush=True);return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses'])
  (OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2))
  for q in (after,before):q['world']['obstacles'].sort(key=lambda o:(o.get('x',0),o.get('z',0),o.get('r',-1),o['legacyHouse'],o['ringBlockBox']))
  assert after['world']==before['world'],(kind,'existing world or traffic changed')
  m=after['report'];assert m['lamps']>=12 and m['trees']>=10 and m['boxes']==m['lamps']+m['trees'] and m['supplemental']==m['lamps'] and m['physicalLightCount']==(1 if mobile else 2),m
  assert all(q['clear'] and q['solid'] and q['sidewalkFree'] for q in after['fixtures']),[q for q in after['fixtures'] if not(q['clear'] and q['solid'] and q['sidewalkFree'])]
  assert all((q['y'] is None if abs(q['dx'])==12 else abs(q['y']-(.091 if q['dx']==0 else .108))<1e-6) for q in after['surface']),after['surface']
  for k,v in after['lightStates'].items():
   assert v['active']==before['lightStates'][k]['active']==(1 if mobile else 2)
   if k.startswith('night'):assert v['poolVisible'] and v['poolOpacity']>.3 and v['localNearest'] and v['emission']>1.8,v
   else:assert not v['poolVisible'] and v['poolOpacity']<.01 and all(l['intensity']==0 for l in v['lights']),v
  for k,q in after['stats'].items():
   vis=q['sameSceneNoDetail'];assert q['calls']<=vis['calls']+m['draws'] and q['tris']<=vis['tris']+m['triangles']+20,(k,q,vis,m)
   # A daytime centre captured after six remote simulation positions is not
   # a stable cross-run LOD comparison. Retain its exact same-frame cost
   # above, and use the fresh stable-centre snapshot plus local A/B views.
   if k=='day-center':continue
   old=before['stats'][k];assert q['calls']<=old['calls']*1.04+12 and q['tris']<=old['tris']*1.05+5000,(k,q,old)
  report[kind]={'before':before,'after':after}
 browser.close();(OUT/'neighborhood-detail-qa.json').write_text(json.dumps(report,indent=2))
