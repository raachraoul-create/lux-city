"""Actual modern batched bus stop signs on existing shelter routes and real Atlas UV ray hits."""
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
   names={'game-core-v711.js','index.html','street-furniture-v11569.js'}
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
 print('before goto',mobile,previous,flush=True);page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='domcontentloaded',timeout=65000);print('after goto',flush=True)
 lever=page.locator('#portalLever1500')
 if mobile:lever.tap(timeout=65000)
 else:lever.click(no_wait_after=True,timeout=65000)
 page.locator('#loginEmail').fill('Life@fixture.invalid');page.locator('#loginPass').fill('local-fixture-test')
 page.wait_for_function('!!window.LuxAccounts794',timeout=30000)
 button=page.locator('#loginBtn')
 if mobile:button.tap(timeout=65000)
 else:button.click(no_wait_after=True,timeout=65000)
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxDistrict11539 && !!window.LuxCivicSession74?.started&&LuxInteriors530.inside==='townhall'",timeout=100000)
 print('game-ready',mobile,previous,flush=True)
 for attempt in range(3):
  try:
   if page.locator('#civAlias74').is_visible():break
   page.locator('#saveChar660').wait_for(state='visible',timeout=20000);page.locator('#saveChar660').click(timeout=30000)
   page.locator('#civAlias74').wait_for(state='visible',timeout=65000);break
  except Exception:
   print('ui retry',attempt,'save visible',page.locator('#saveChar660').is_visible(),'problems',problems,flush=True)
 page.locator('#civAlias74').wait_for(state='visible',timeout=65000);page.locator('#civAlias74').fill('Alex Linden');page.locator('#civRegion74').select_option('germany');page.locator('#civStory74').select_option('job');page.locator('#civSuggest74').click();page.locator('#civConfirm74').click();page.locator('#civDone74').click()
 assert page.evaluate("""()=>{let I=LuxInteriors530,r=I.rooms.townhall;LuxWorld.player.position.set(r.exit.x,0,r.exit.z);return I.use()}""")
 page.wait_for_function("!LuxInteriors530.inside&&!LuxInteriors530.busy&&LuxDistrict11539.finish.masonrySource==='google-flow-limestone-B'",timeout=70000)




 page.wait_for_function('!!window.LuxRingCourts85&&!!window.LuxOutdoorShadows86&&!!window.LuxPropertyRealism720&&!!window.LuxResidentialYards1040&&!!window.LuxUrban810&&!!window.__testLod74087&&!!window.__testLod108087',timeout=70000)
 page.wait_for_function("!!window.LuxPremium940&&!!window.LuxAddresses580&&!!window.LuxVisual970&&!!LuxWorld.scene.getObjectByName('LuxCityGraphics930')",timeout=45000)
 page.wait_for_function("!!window.LuxNeighborhoodDetail95&&!!window.LuxPremiumGardens93&&!!window.LuxNeighborhoodInfill96",timeout=70000)
 page.wait_for_function("!!window.LuxMixedUse97?.homes?.length&&!!window.LuxAtmosphere780&&!!window.LuxWeather770&&!!window.LuxDayNight720",timeout=65000)
 page.wait_for_function("!!window.LuxRoadWear870?.features?.length&&!!window.LuxMixedUse97?.homes?.length&&!!window.LuxCitizenLife880&&!!window.LuxAIPeople720",timeout=65000)
 page.wait_for_function("!!window.LuxMixedUse97?.homes?.length&&!!window.LuxShopCourts105?.ready&&!!window.LuxNeighborhoodPedestrians100?.retailReady",timeout=65000)
 page.wait_for_function("!!window.LuxShelterAccess108?.ready && LuxStreets11569.shelterInfo?.length>0",timeout=70000)
 if not previous:page.wait_for_function("!!LuxStreets11569.shelterAtlas120",timeout=45000)
 result=page.evaluate("""async({previous,poses})=>{const W=LuxWorld,T=W.THREE,ST=LuxStreets11569,R=LuxRoadNetwork1200,C=LuxCollision500,A=LuxAtmosphere780;const {localPoint}=await import('./street-furniture-plan-v11569.js'),{lineOne}=await import('./transit-route-v1154.js');const road=R.roadPaths.find(r=>r.name==='hauptstrasse'),stops=lineOne(road).stops,world={boxes:C.boxes(),road:R.roadPaths,traffic:R.trafficRoutes,obstacles:W.obstacles.map(({x,z,r})=>({x,z,r})).sort((a,b)=>a.x-b.x||a.z-b.z||a.r-b.r),actors:W.npcs.length,shelters:ST.plan.shelters,lamps:ST.plan.lamps,transit:stops,homes:LuxMixedUse97.homes,localWalks:LuxNeighborhoodPedestrians100.routes,urbanWalks:LuxUrbanPedestrians101.routes};
 W.scene.updateMatrixWorld(true);const roadMeshes=[],pads=[],ramps=[],panels=[],ray=new T.Raycaster();R.root.traverse(n=>{if(n.isMesh&&n.visible)roadMeshes.push(n)});ST.root.traverse(n=>{if(n.isMesh&&n.name==='StreetFurniture-body')pads.push(n);if(n.name.startsWith('LuxShelterLinePanel108-'))panels.push(n)});window.LuxShelterAccess108?.root.traverse(n=>{if(n.isMesh)ramps.push(n)});function height(meshes,x,z){ray.set(new T.Vector3(x,.26,z),new T.Vector3(0,-1,0));ray.far=.36;return ray.intersectObjects(meshes,false)[0]?.point.y??null}let stamp=performance.now()+1000,walk=[];const savedNPCs=[...W.npcs],savedCars=[...W.cars];W.npcs.length=0;W.cars.length=0;LuxPlayerCar840.car.visible=false;W.player.visible=true;
 for(const p of ST.plan.shelters){const [x0,z0]=localPoint(p,0,-2.1),target=localPoint(p,0,-.05);W.player.position.set(x0,0,z0);W.yaw=p.yaw;W.keys.w=true;let clear=true,maxStep=0;const len=2.05,n=30,dt=len/n/9;for(let i=0;i<n;i++){const o=W.player.position.clone();window.__testStep87(dt,stamp+=dt*1000,false);maxStep=Math.max(maxStep,Math.hypot(W.player.position.x-o.x,W.player.position.z-o.z));clear=clear&&!C.blockedStatic(W.player.position.x,W.player.position.z,.40)}W.keys.w=false;const arrival=Math.hypot(W.player.position.x-target[0],W.player.position.z-target[1]);W.keys.w=true;let nearest=Infinity;for(let i=0;i<30;i++){window.__testStep87(.016,stamp+=16,false);const q=W.player.position,dx=q.x-p.x,dz=q.z-p.z,localZ=dx*p.nx+dz*p.nz;nearest=Math.min(nearest,.59-localZ)}W.keys.w=false;const stopped=[W.player.position.x,W.player.position.z];W.yaw=p.yaw+Math.PI;W.keys.w=true;for(let i=0;i<30;i++)window.__testStep87(.016,stamp+=16,false);W.keys.w=false;const exited=Math.hypot(W.player.position.x-stopped[0],W.player.position.z-stopped[1]);const exact=[];for(let i=0;i<=10;i++)for(let j=0;j<=5;j++){const u=(i/10-.5)*2.5,v=-1.45+.375*j/5,[x,z]=localPoint(p,u,v);exact.push({u,v,road:height(roadMeshes,x,z),pad:height(pads,x,z),ramp:height(ramps,x,z),height:W.localAccessSurfaceHeight?.(x,z)??null,blocked:C.blockedStatic(x,z,.40)})}walk.push({id:p.id,arrival,clear,maxStep,nearest,exited,exact})}
 W.npcs.push(...savedNPCs);W.cars.push(...savedCars);const info=ST.shelterInfo??[],atlas=ST.shelterAtlas120,screenInfo=atlas?atlas.panels.map(row=>{const p=ST.plan.shelters.find(x=>x.id===row.id),[x,z]=localPoint(p,1.45,.05);ray.set(new T.Vector3(x,1.48,z),new T.Vector3(p.nx,0,p.nz));ray.far=2;const hit=ray.intersectObject(atlas.mesh,false)[0];return{id:row.id,hit:hit&&hit.faceIndex>=row.faceStart&&hit.faceIndex<=row.faceEnd?hit.distance:null,texture:atlas.layout.width+'x'+atlas.layout.height,face:hit?.faceIndex??null,uv:hit?.uv?.toArray()??null}}):panels.map(n=>{const id=n.name.replace('LuxShelterLinePanel108-',''),p=ST.plan.shelters.find(x=>x.id===id),[x,z]=localPoint(p,1.45,.05);ray.set(new T.Vector3(x,1.48,z),new T.Vector3(p.nx,0,p.nz));ray.far=2;return {id,hit:ray.intersectObject(n,false)[0]?.distance??null,texture:n.material.map.image.width+'x'+n.material.map.image.height}});
 const signHits=atlas?atlas.signs.map(row=>{const p=ST.plan.shelters.find(x=>x.id===row.id),front=row.side==='front',q=localPoint(p,0,front?-2.1:-.7);ray.set(new T.Vector3(q[0],2.36,q[1]),new T.Vector3(p.nx*(front?1:-1),0,p.nz*(front?1:-1)));ray.far=2;let hit=ray.intersectObject(atlas.mesh,false)[0];return{id:row.id,side:row.side,hit:!!hit&&hit.faceIndex>=row.faceStart&&hit.faceIndex<=row.faceEnd,uv:hit?.uv?.toArray()??null};}):[];
 const signs=ST.root.children.filter(n=>n.isMesh&&(n.name==='LuxShelterSignAtlas120'||n.name.startsWith('LuxShelterLinePanel108-')||n.material?.map?.image?.width===512&&n.material?.map?.image?.height===128));const tex=new Set(signs.map(n=>n.material.map));const signStats={meshes:signs.length,textures:tex.size,pixels:[...tex].reduce((n,t)=>n+t.image.width*t.image.height,0),triangleCount:signs.reduce((n,m)=>n+(m.geometry.index?.count||m.geometry.attributes.position.count)/3,0)};
 if(!poses){poses={};for(const p of ST.plan.shelters){let e=localPoint(p,2.4,-5.7),d=localPoint(p,0,0);poses[p.id]={eye:[e[0],1.85,e[1]],look:[d[0],1.30,d[1]],player:localPoint(p,0,-1.7)};e=localPoint(p,.44,-.7);d=localPoint(p,1.45,.60);poses['panel-'+p.id]={eye:[e[0],1.50,e[1]],look:[d[0],1.48,d[1]],player:localPoint(p,0,-1.7)}}}
 for(const o of [...W.cars,...W.npcs,W.player,LuxPlayerCar840.car])o.visible=false;W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.toneMappingExposure=.98;const hemi=W.scene.children.find(n=>n.isHemisphereLight),shots={},stats={};function day(hour){LuxLife.state.hour=hour;LuxLife.state.minute=0;LuxDayNight720.calc();ST.update();W.sun.position.set(6,24,16);W.sun.intensity=hour===12?1.30:.09;W.sun.color.setHex(hour===12?0xffefd2:0xffbd8b);if(hemi){hemi.intensity=hour===12?.85:.39;hemi.color.setHex(hour===12?0xffffff:0xb3c6ee)}A.update(0);return ST.led.emissiveIntensity}
 function capture(k,p){W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);LuxStreetscape11570.updateVisibility();LuxRingCourts85.updateVisibility();ST.update();LuxNeighborhoodDetail95.update();LuxNeighborhoodInfill96.update();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);LuxRoadWear870.update();W.renderer.render(W.scene,W.camera);stats[k]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};shots[k]=W.renderer.domElement.toDataURL();}
 const dayLed=day(12),dayAtlas=atlas?.report()??null;for(const[k,p]of Object.entries(poses))capture(k,p);const nightLed=day(22),nightAtlas=atlas?.report()??null;for(const p of ST.plan.shelters)capture('night-'+p.id,poses[p.id]);return{world,walk,info,screenInfo,signHits,signStats,dayAtlas,nightAtlas,stats,shots,poses,dayLed,nightLed,access:window.LuxShelterAccess108?.report()??null,accepted:window.LuxShelterAccess108?.accepted??[],rejected:window.LuxShelterAccess108?.rejected??[]};}""",{'previous':previous,'poses':poses})
 for name,img in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{name.replace(":","-")}.png').write_bytes(base64.b64decode(img.split(',',1)[1]))
 assert not problems,problems
 print('shelter QA',mobile,previous,'shelters',len(result['world']['shelters']),'info',len(result['info']),'access',result['access'],'rejected',[(r['id'],r['reason'])for r in result['rejected']],'walk',[(w['id'],w['arrival'],w['nearest'],w['exited'])for w in result['walk']],flush=True);ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']);report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';baseline=os.environ.get('LUX_ATLAS_BASE_REPORT_DIR');before=json.loads((Path(baseline)/f'{kind}-raw.json').read_text())['before'] if baseline else None;after=run(browser,mobile,False,before['poses'] if before else None);before=before or run(browser,mobile,True,after['poses']);(OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2));assert after['world']==before['world'],'world or routes changed';assert after['access']['ramps']==4 and not after['rejected'];assert len(after['info'])==len(before['info'])==4 and after['info']==before['info'];assert after['signStats']['meshes']==1 and after['signStats']['textures']==1 and after['signStats']['pixels']<before['signStats']['pixels'] and after['signStats']['meshes']<before['signStats']['meshes'],(after['signStats'],before['signStats']);assert len(after['signHits'])==8 and all(x['hit'] for x in after['signHits']),after['signHits'];assert after['dayAtlas']['brightness']<after['nightAtlas']['brightness']<=1;assert len(after['screenInfo'])==4 and all(s['hit'] is not None for s in after['screenInfo']);assert after['dayLed']==before['dayLed'] and after['nightLed']==before['nightLed'] and after['nightLed']>after['dayLed'];
  for w,b in zip(after['walk'],before['walk']):
   assert w['clear'] and b['clear'] and w['arrival']<.16 and b['arrival']<.16 and w['maxStep']<.15 and b['maxStep']<.15,(w,b);assert w['nearest']>=.61 and b['nearest']>=.61 and w['exited']>2 and b['exited']>2,(w,b)
   assert all(not q['blocked'] and q['height'] is not None and abs(q['height']-(.107+(.130-.107)*(q['v']+1.45)/.375))<.004 for q in w['exact']),w;assert all(q['ramp'] is not None and abs(q['height']-q['ramp'])<.004 for q in w['exact'] if abs(q['u'])<1.249 and -1.449<q['v']<-1.076),w # Float32 clip edges: interior ray sampling avoids exact triangle boundary roundoff; all boundaries have exact index heights
  report[kind]={'before':before,'after':after}
 browser.close();(OUT/'shelter-atlas-qa.json').write_text(json.dumps(report,indent=2))
