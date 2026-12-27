"""Actual modern civic facade geometry/rendering and existing gameplay A/B."""
import base64,json,os,threading,hashlib
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
print('START TEST',flush=True)
ROOT=Path(__file__).resolve().parents[1]
THREE=Path(os.environ['THREE_BUILD'])
OUT=Path(os.environ['LUX_STREET_OUTPUT']);OUT.mkdir(parents=True,exist_ok=True)
BASE=Path(os.environ['LUX_ARCH_BASE'])
sdk=(ROOT/'tests/civic-fixture-v74.mjs').read_bytes()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start()
def run(browser,mobile,previous,poses=None):
 print("BROWSER MODE",mobile,previous,flush=True)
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
   names={'index.html','emergency-buildings-v880.js'}
   if previous and name in names:body=(BASE/name).read_text()
   elif name in ['game-core-v711.js','performance-v740.js','performance-governor-v1080.js','emergency-v501.js']:body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace('window.LuxControlContract620=', 'window.__testStep87=stepWorld;window.LuxControlContract620=',1)
   elif name=='performance-v740.js':body=body.replace('function lod(now){','window.__testLod74087=lod;function lod(now){',1)
   elif name=='performance-governor-v1080.js':body=body.replace('function lod(now){','window.__testLod108087=lod;function lod(now){',1)
   elif name=='emergency-v501.js':body=body.replace('setInterval(()=>create(),9000);','/* test fixture: no unrequested random incident */',1)
   return route.fulfill(content_type='text/html' if name=='index.html' else 'text/javascript',body=body)
   return route.continue_()
  route.abort()
 ctx.route('**/*',intercept)
 page=ctx.new_page();problems=[]
 page.on('console',lambda msg:problems.append(msg.text) if 'Shader Error' in msg.text or 'VALIDATE_STATUS' in msg.text else None)
 page.on('pageerror',lambda e:problems.append(str(e)))
 page.add_init_script("""(() => {localStorage.setItem('luxcity_emergency_v438',JSON.stringify({completed:{Polizist:2,Feuerwehr:4,Rettungsdienst:1},total:7}));let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')?0:raf(fn);})()""")
 print("before GOTO",flush=True)
 page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='domcontentloaded',timeout=65000)
 print("after GOTO",flush=True)
 lever=page.locator('#portalLever1500')
 if mobile:lever.tap(timeout=65000)
 else:lever.click(no_wait_after=True,timeout=65000)
 page.locator('#loginEmail').fill('Life@fixture.invalid');page.locator('#loginPass').fill('local-fixture-test')
 page.wait_for_function('!!window.LuxAccounts794',timeout=30000)
 button=page.locator('#loginBtn')
 if mobile:button.tap(timeout=65000)
 else:button.click(no_wait_after=True,timeout=65000)
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxDistrict11539 && !!window.LuxCivicSession74?.started&&LuxInteriors530.inside==='townhall'",timeout=100000)
 print('game-ready',flush=True)
 for attempt in range(3):
  try:
   if page.locator('#civAlias74').is_visible():break
   page.locator('#saveChar660').wait_for(state='visible',timeout=20000);page.locator('#saveChar660').click(timeout=30000)
   page.locator('#civAlias74').wait_for(state='visible',timeout=65000);break
  except Exception:
   print('ui retry',attempt, 'save visible',page.locator('#saveChar660').is_visible(),'problems',problems,flush=True)
   page.screenshot(path=str(OUT/f'ui-retry-{attempt}.png'))
 page.locator('#civAlias74').wait_for(state='visible',timeout=30000);page.locator('#civAlias74').fill('Alex Linden');page.locator('#civRegion74').select_option('germany');page.locator('#civStory74').select_option('job');page.locator('#civSuggest74').click();page.locator('#civConfirm74').click();page.locator('#civDone74').click()
 assert page.evaluate("""()=>{let I=LuxInteriors530,r=I.rooms.townhall;LuxWorld.player.position.set(r.exit.x,0,r.exit.z);return I.use()}""")
 page.wait_for_function("!LuxInteriors530.inside&&!LuxInteriors530.busy&&LuxDistrict11539.finish.masonrySource==='google-flow-limestone-B'",timeout=70000)




 page.wait_for_function('!!window.LuxRingCourts85&&!!window.LuxOutdoorShadows86&&!!window.LuxPropertyRealism720&&!!window.LuxResidentialYards1040&&!!window.LuxUrban810&&!!window.__testLod74087&&!!window.__testLod108087',timeout=70000)
 page.wait_for_function("!!window.LuxPremium940&&!!window.LuxAddresses580&&!!window.LuxVisual970&&!!LuxWorld.scene.getObjectByName('LuxCityGraphics930')",timeout=45000)
 page.wait_for_function("!!window.LuxNeighborhoodDetail95&&!!window.LuxPremiumGardens93&&!!window.LuxNeighborhoodInfill96",timeout=70000)
 page.wait_for_function("!!window.LuxMixedUse97?.homes?.length&&!!window.LuxAtmosphere780&&!!window.LuxWeather770&&!!window.LuxDayNight720",timeout=65000)
 page.wait_for_function("!!window.LuxRoadWear870?.features?.length&&!!window.LuxMixedUse97?.homes?.length&&!!window.LuxCitizenLife880&&!!window.LuxAIPeople720",timeout=65000)
 page.wait_for_function("!!window.LuxMixedUse97?.homes?.length&&!!window.LuxShopCourts105?.ready&&!!window.LuxNeighborhoodPedestrians100?.retailReady",timeout=65000)
 page.wait_for_function("!!LuxFirePremium950?.root&&!!LuxInteriors530?.rooms?.fire&&LuxFirePremium950.fireEngine===LuxEmergency501?.fleet?.Feuerwehr?.v",timeout=50000)
 page.wait_for_function("!!LuxFirePremium950.staticBatch112?.merged",timeout=30000)
 page.wait_for_function("!!window.LuxShelterAccess108?.ready",timeout=70000)

 page.wait_for_function("!!window.LuxTrafficLanes1200&&!!window.LuxAIParking760&&!!window.LuxEmergencyVehicles980",timeout=30000)
 print("all modules ready",flush=True)




 page.wait_for_function("!!window.LuxEmergencyAccess115?.ready&&!!window.LuxEmergencyBuildings880",timeout=60000)
 if not previous:page.wait_for_function("!!LuxEmergencyBuildings880.modern116",timeout=30000)
 mode='touch' if mobile else 'desktop';tag='before' if previous else 'after'
 entrances={}
 for job in ['police','hospital']:
  ok=page.evaluate("""job=>{const d=LuxSystems330.doors[job];LuxWorld.player.position.set(d.x,0,d.z);return LuxInteriors530.use(job)}""",job);assert ok,job
  page.wait_for_function("job=>LuxInteriors530.inside===job&&!LuxInteriors530.busy",arg=job,timeout=20000)
  inside=page.evaluate("""job=>({id:LuxInteriors530.inside,visible:LuxInteriors530.groups[job].visible,door:LuxSystems330.doors[job],position:LuxWorld.player.position.toArray()})""",job)
  ok=page.evaluate("""job=>{const r=LuxInteriors530.rooms[job];LuxWorld.player.position.set(r.exit.x,0,r.exit.z);return LuxInteriors530.use()}""",job);assert ok
  page.wait_for_function("!LuxInteriors530.inside&&!LuxInteriors530.busy",timeout=20000)
  outside=page.evaluate("""job=>({inside:LuxInteriors530.inside,position:LuxWorld.player.position.toArray(),door:LuxSystems330.doors[job]})""",job)
  entrances[job]={'inside':inside,'outside':outside}
 result=page.evaluate("""async({previous,poses})=>{const W=LuxWorld,R=LuxRoadNetwork1200,D=LuxDistrict11539,C=LuxCollision500,E=LuxEmergency501,A=LuxEmergencyAccess115,EB=LuxEmergencyBuildings880,S=LuxStreetscape11570,T=W.THREE,hash=x=>{let s=JSON.stringify(x),a=2166136261,b=1732584193;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619)>>>0;b=Math.imul(b^s.charCodeAt(i),1597334677)>>>0}return[s.length,a,b]};
 const world={houses:W.houseSites,buildings:LuxCityServices.buildings,colliders:C.boxes(),roads:R.roadPaths,traffic:R.trafficRoutes,obstacles:W.obstacles.map(({x,z,r})=>({x,z,r})).sort((a,b)=>a.x-b.x||a.z-b.z||a.r-b.r),gardens:D.gardens,walkLinks:D.walkLinks,localRoads:W.localAccessRoads,plants:S.plants,shops:LuxMixedUse97.homes,localWalks:LuxNeighborhoodPedestrians100.routes,urbanWalks:LuxUrbanPedestrians101.routes,curbs:S.margins.curbs,access:A.lanes,accessMeshes:A.roadMeshes.map(n=>({position:n.position.toArray(),triangles:n.geometry.index.count/3})),fleet:Object.values(E.fleet).map(f=>({job:f.job,base:f.base,gate:f.gate,collider:[f.v.userData.r,f.v.userData.halfW,f.v.userData.halfL]}))};
 const ordinary=W.cars.map((v,i)=>({i,emergency:!!v.userData.emergency500,bus:!!v.userData.bus470,garbage:!!v.userData.garbage510,delivery:!!v.userData.delivery510,route:v.userData.route?hash(v.userData.route):null,managed:LuxAIParking760.managed.includes(v)})).filter(a=>!a.emergency);
 const fire=E.fireRoadPlan114(E.fleet.Feuerwehr,{x:70,z:135}),p=E.serviceRoadPlan115(E.fleet.Polizist,{x:0,z:-180}),h=E.serviceRoadPlan115(E.fleet.Rettungsdienst,{x:0,z:72});let lights=0;W.scene.traverse(n=>{if(n.isLight)lights++});W.scene.updateMatrixWorld(true);
 const details={};for(const id of ['police','hospital']){const d=LuxCityServices.buildings.find(o=>o.id===id),old=LuxCityServices.doorMeshes[id].hinge.parent,overlay=EB.root.children.find(n=>n.position.x===d.x&&n.position.z===d.z&&n.name.indexOf('LuxCivicFacade116')===-1),rec=EB.modern116?.buildings?.find(q=>q.id===id);
 const signatures=old.children.filter(n=>n.isMesh).map(n=>({type:n.geometry.type,params:n.geometry.parameters,p:n.position.toArray(),q:n.quaternion.toArray(),material:n.material.color?.getHexString()||null,visible:n.visible}));const oldGeometry=signatures.map(({visible,...o})=>o);const roof=old.children.find(n=>n.isMesh&&n.geometry.parameters?.height===.48&&Math.abs(n.position.y-d.h-.24)<.001);const body=old.children.find(n=>n.isMesh&&n.geometry.parameters?.height===d.h&&Math.abs(n.position.y-d.h/2)<.001);if(!body||!roof)throw Error('Missing actual existing base shell');
 const v={d,oldGeometry,visibleCount:signatures.filter(s=>s.visible).length,oldMeshCount:signatures.length,roofTop:roof.position.y+roof.geometry.parameters.height/2,bodyRef:body.position.toArray(),frontDoorParent:LuxCityServices.doorMeshes[id].hinge.parent===old};
 if(rec){
  const ray=new T.Raycaster(),o=new T.Vector3(),dir=new T.Vector3(),miss=[],roofMiss=[],samples=0;let maxGap=0,windowRays=0,roofRays=0;
  for(const w of rec.plan.windows){const p=w.pane,cos=Math.cos(p.yaw),sin=Math.sin(p.yaw);for(const off of[-w.width*.22,w.width*.22]){o.set(d.x+p.x+cos*off+sin*.45,p.y,d.z+p.z-sin*off+cos*.45);dir.set(-sin,0,-cos);ray.set(o,dir);ray.far=1.5;const surface=ray.intersectObjects(rec.group.children,false)[0],support=ray.intersectObject(rec.body,false)[0];windowRays++;
   if(!surface||!support||!surface.object.name.includes('window'))miss.push({face:w.face,row:w.row,col:w.col,off,hit:surface?.object?.name||null});else maxGap=Math.max(maxGap,support.distance-surface.distance);
  }}
  for(const r of rec.plan.roofParts.filter(q=>['parapet','unit-foot'].includes(q.key))){ray.set(new T.Vector3(d.x+r.x,d.h+4,d.z+r.z),new T.Vector3(0,-1,0));ray.far=5;const hit=ray.intersectObject(rec.roof,false)[0];roofRays++;if(!hit||Math.abs(hit.point.y-rec.plan.top)>.0001||Math.abs(r.y-r.sy/2-rec.plan.top)>.0001)roofMiss.push({key:r.key,hit:hit?.point?.y??null})}
  v.modern={windows:rec.plan.windows.length,groups:rec.group.children.length,triangles:rec.group.children.reduce((n,m)=>n+m.geometry.index.count/3*m.count,0),hidden:rec.legacy.length,legacyInvisible:rec.legacy.every(n=>n.visible===false),bodySame:rec.body===body,roofSame:rec.roof===roof,windowRays,miss,maxGap,roofRays,roofMiss,night:rec.materials.windowWarm.emissiveIntensity,texture:rec.materials.windowCold.map.image.width};
 }
 details[id]=v;
 }
 const views=poses||Object.fromEntries(['police','hospital'].map(id=>{const d=LuxCityServices.buildings.find(o=>o.id===id),hospital=id==='hospital',x=d.x,z=d.z,h=d.h;return[id,{front:{eye:[x+(hospital?7:15),h*.60,z+(hospital?31:24)],look:[x,h*.5,z+d.l*.30]},east:{eye:[x+(hospital?26:21),h*.47,z-5],look:[x+d.w/2,h*.50,z]},rear:{eye:[x-(hospital?2:7),h*.52,z-(hospital?27:23)],look:[x,h*.50,z-d.l/2]},roof:{eye:[x+(hospital?28:21),h+(hospital?22:17),z+(hospital?24:19)],look:[x,h*.62,z]}}]}));
 const shots={},counts={},phases=[],dynamic=[...W.cars,...W.npcs,W.player,LuxPlayerCar840.car];for(const o of dynamic)o.visible=false;
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();
 let stamp=performance.now()+1000;
 function time(hour){for(let i=0;i<150;i++){LuxLife.state.hour=hour;LuxLife.state.minute=0;if(i===0)LuxDayNight720.calc();window.__testStep87(.06,stamp+=60,false)}LuxLife.state.hour=hour;LuxLife.state.minute=0;LuxDayNight720.calc();window.__testStep87(.016,stamp+=16,false);LuxAtmosphere780.update(0);phases.push({hour,night:EB.modern116?.buildings?.map(b=>b.materials.windowWarm.emissiveIntensity)||[]})}
 function render(id,key,p,dark){const d=LuxCityServices.buildings.find(o=>o.id===id),old=LuxCityServices.doorMeshes[id].hinge.parent,groups=EB.root.children.filter(n=>Math.abs(n.position.x-d.x)<.001&&Math.abs(n.position.z-d.z)<.001),scene=new T.Scene();scene.background=new T.Color(dark?0x15243a:0x9caec2);const hemi=new T.HemisphereLight(0xd6e9ff,0x73706b,dark?.44:.82),sun=new T.DirectionalLight(0xffedd7,dark?.10:1.55);sun.position.set(-80,120,100);const clones=[old.clone(true),...groups.map(g=>g.clone(true))];for(const g of clones)g.visible=true;scene.add(hemi,sun,...clones);
   W.player.position.set(p.eye[0],0,p.eye[2]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);LuxStreetscape11570.updateVisibility();LuxRingCourts85.updateVisibility();LuxStreets11569.update();LuxNeighborhoodDetail95.update();LuxNeighborhoodInfill96.update();LuxOutdoorShadows86.update();LuxAtmosphere780.update(0);for(const o of dynamic)o.visible=false;
   const exposure=W.renderer.toneMappingExposure;W.renderer.render(W.scene,W.camera);W.renderer.render(W.scene,W.camera);shots[key]=W.renderer.domElement.toDataURL();const full={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};
   W.renderer.toneMappingExposure=.92;W.renderer.render(scene,W.camera);W.renderer.render(scene,W.camera);const isolated={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};shots['iso-'+key]=W.renderer.domElement.toDataURL();W.renderer.toneMappingExposure=exposure;counts[key]={full,isolated};
 }
 time(12);for(const[id,v]of Object.entries(views))for(const[k,p]of Object.entries(v))render(id,'day-'+id+'-'+k,p,false);
 time(22);for(const[id,v]of Object.entries(views))for(const[k,p]of Object.entries(v).filter(([a])=>['east','rear'].includes(a)))render(id,'night-'+id+'-'+k,p,true);
 return{world:Object.fromEntries(Object.entries(world).map(([k,v])=>[k,hash(v??null)])),ordinary,routePlans:[hash(fire),hash(p),hash(h)],lights,details,modern:EB.modern116?{meshCount:EB.modern116.meshCount,triangles:EB.modern116.triangles,windows:EB.modern116.windows,skipped:EB.modern116.skipped}:null,views,counts,phases,shots} }""",{'previous':previous,'poses':poses})
 result['entrances']=entrances
 for n,img in result.pop('shots').items():(OUT/f'{mode}-{tag}-{n}.png').write_bytes(base64.b64decode(img.split(',',1)[1]))
 (OUT/f'{mode}-{tag}-raw.json').write_text(json.dumps(result,indent=2));print('facade',mode,previous,'modern',result['modern'],'details',[(k,v.get('modern'))for k,v in result['details'].items()],'iso', {k:v['isolated'] for k,v in result['counts'].items()},flush=True)
 assert not problems,problems
 ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']);report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['views']);report[kind]={'before':before,'after':after}
  assert after['world']==before['world'] and after['ordinary']==before['ordinary'] and after['routePlans']==before['routePlans'] and after['lights']==before['lights'] and after['entrances']==before['entrances'],'Existing world, route, light, entry or traffic changed'
  assert after['modern']['windows']==140 and after['modern']['meshCount']==12 and after['modern']['triangles']<=8000 and not after['modern']['skipped']
  for id,a in after['details'].items():
   b=before['details'][id];assert a['oldGeometry']==b['oldGeometry'] and a['oldMeshCount']==b['oldMeshCount'] and b['visibleCount']-a['visibleCount']==13 and a['frontDoorParent']
   v=a['modern'];assert v['hidden']==13 and v['legacyInvisible'] and v['bodySame'] and v['roofSame'] and v['windowRays']==v['windows']*2 and not v['miss'] and v['maxGap']<.121 and not v['roofMiss'] and v['roofRays']==6,(id,v)
  assert all(t>.24 and t<.27 for t in after['phases'][1]['night']) and all(t<.009 for t in after['phases'][0]['night'])
  for k,a in after['counts'].items():
   b=before['counts'][k];assert a['isolated']['calls']<=b['isolated']['calls']+6 and a['isolated']['tris']<=b['isolated']['tris']+5300,(kind,k,a,b)
  print('PASS actual facade mode',kind,flush=True)
 browser.close();(OUT/'civic-facade-qa.json').write_text(json.dumps(report,indent=2))
