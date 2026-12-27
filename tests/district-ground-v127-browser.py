"""Actual .127 city ground façades A/B, local SDK fixture; no real accounts."""
import base64,json,os,threading,hashlib
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
print('START TEST',flush=True)
ROOT=Path(__file__).resolve().parents[1]
DRAFT=Path(os.environ.get('LUX_DRAFT_DIR',ROOT))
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
   names={'index.html','district-render-v11539.js','district-ground-finish-v115127.js'}
   if not previous and name in names:body=(DRAFT/name).read_text()
   elif previous and name in names and (BASE/name).is_file():body=(BASE/name).read_text()
   elif name in ['game-core-v711.js','performance-v740.js','performance-governor-v1080.js','emergency-v501.js','city-life-v860.js']:body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace('window.LuxControlContract620=', 'window.__testStep87=stepWorld;window.LuxControlContract620=',1)
   elif name=='performance-v740.js':body=body.replace('function lod(now){','window.__testLod74087=lod;function lod(now){',1)
   elif name=='performance-governor-v1080.js':body=body.replace('function lod(now){','window.__testLod108087=lod;function lod(now){',1)
   elif name=='emergency-v501.js':body=body.replace('setInterval(()=>create(),9000);','/* test fixture: no unrequested random incident */',1)
   elif name=='city-life-v860.js':body=body.replace('lights();setInterval(lights,500);','window.__testTrafficLights122=lights;lights();setInterval(lights,500);',1)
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


 mode='touch' if mobile else 'desktop';tag='before' if previous else 'after'
 page.wait_for_function("!!window.LuxDirectory124?.ready&&!!window.LuxMixedUse97?.displayPlan?.length",timeout=60000)
 if not previous:page.wait_for_function("LuxDistrict11539.groundFinishVersion==='11.5.127'",timeout=35000)
 result=page.evaluate("""async({previous,poses})=>{
  const W=LuxWorld,T=W.THREE,D=LuxDistrict11539,C=LuxCollision500,R=LuxRoadNetwork1200,N=LuxNeighborhoodAccess94,ST=LuxStreets11569,M=LuxMixedUse97;
  const world={lots:D.lots,paths:D.paths,walkLinks:D.walkLinks,streets:D.streets,gardens:D.gardens,plazas:D.plazas,footprints:W.districtFootprints,shopfronts:D.shopfronts,guards:D.guardLots,roads:R.roadPaths,traffic:R.trafficRoutes,local:N.lanes,boxes:C.boxes(),obstacles:W.obstacles.map(({x,z,r})=>({x,z,r})).sort((a,b)=>a.x-b.x||a.z-b.z||a.r-b.r),directory:LuxDirectory124.dir,mixed:M.homes,elevations:D.elevations,towers:D.towerCount,roofs:D.roofCount};
  const meshes=[],bodies=[],glass=[];D.node.traverse(n=>{if(n.isMesh){meshes.push(n);if(n.name==='DistrictStructures')bodies.push(n);if(n.name==='DistrictGlazing')glass.push(n)}});W.scene.updateMatrixWorld(true);
  const counts={};for(const n of meshes){const c=counts[n.name]??={meshes:0,instances:0,tris:0};c.meshes++;c.instances+=n.count??1;c.tris+=(n.geometry.index?.count??n.geometry.attributes.position.count)/3*(n.count??1)}
  const plans=D.groundPlans||[],checks=[],RAY=new T.Raycaster(),planBounds=[];
  for(const plan of plans){const {lot:b,front,residenceFront,windows}=plan;for(const q of windows){const {alongX,side,offset,y,width,height}=q,f=q.face,frame=q.frame,sill=q.sill,span=alongX?b.w:b.d;
    const nx=alongX?0:side,nz=alongX?side:0,outer=alongX?b.z+b.d/2*side:b.x+b.w/2*side;
    const along=alongX?f[0]-b.x:f[2]-b.z,extent=Math.max((alongX?frame[5]:frame[3])/2+Math.abs((alongX?frame[2]:frame[0])-outer),(alongX?sill[5]:sill[3])/2+Math.abs((alongX?sill[2]:sill[0])-outer));
    const valid=!((front?.alongX===alongX)&&front.side===side)&&Math.abs(along)+width/2+.1<=span/2-.72+1e-8&&extent<=.08+1e-8&&y-height/2>.25&&(!front&&b.zone!=='tower'&&residenceFront?.alongX===alongX&&residenceFront.side===side?Math.abs(offset)-width/2>.98:true);
    planBounds.push({id:[b.x,b.z,alongX,side,offset],valid,extent,addedSide:q.addedSide});
    // Real mounted surface ray from front within 0.6m: first hit must be
    // glazed instance at exact planned face, not a feature painted behind wall.
    const origin=new T.Vector3(f[0]+nx*.55,f[1],f[2]+nz*.55);RAY.set(origin,new T.Vector3(-nx,0,-nz));RAY.far=.75;const hit=RAY.intersectObjects([...glass,...bodies],false)[0];const match=hit?.object?.name==='DistrictGlazing'&&Math.abs(hit.distance-.55)<.00015;
    checks.push({id:[b.x,b.z,alongX,side,offset],match,object:hit?.object?.name??null,distance:hit?.distance??null});
  }}
  if(!poses){poses={};const valid=plans.flatMap(p=>p.windows.filter(q=>q.addedSide).map(q=>({p,q})));function pick(k,level,desired){const options=valid.filter(({p,q})=>p.lot.zone===level).sort((a,b)=>Math.hypot(a.p.lot.x-desired[0],a.p.lot.z-desired[1])-Math.hypot(b.p.lot.x-desired[0],b.p.lot.z-desired[1]));for(const {p,q}of options){const b=p.lot,nx=q.side,x=q.face[0],z=q.face[2],eye=[x+nx*8.6,2.35,b.z+2.7],look=[b.x+nx*b.w/2,2.7,b.z];if(C.blockedStatic(eye[0],eye[2],.55))continue;RAY.set(new T.Vector3(...eye),new T.Vector3(...look).sub(new T.Vector3(...eye)).normalize());RAY.far=8.6;if(RAY.intersectObjects(bodies,false).some(h=>h.distance<6.2))continue;poses[k]={eye,look,player:[eye[0],eye[2]],lot:b};const ex=[x+nx*2.85,1.52,z+1.6];if(!C.blockedStatic(ex[0],ex[2],.45))poses[k+'-detail']={eye:ex,look:[x,1.33,z],player:[ex[0],ex[2]],lot:b};return;}throw Error('No safe '+level+' camera');}
   pick('block','block',[10,55]);pick('tower','tower',[12,-10]);
   const old={"eye": [2.087975818905023, 0.68, 63.906258494251574], "look": [3.7950309834981755, 0.13, 62.10921573876804], "player": [1.062544777346707, 62.854882643754415]};poses.street={eye:old.eye,look:old.look,player:old.player};}
  const vis=[...W.cars,...W.npcs,W.player,LuxPlayerCar840.car].map(o=>[o,o.visible]);for(const[o]of vis)o.visible=false;
  W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.toneMappingExposure=.98;
  let stamp=performance.now()+1000;const shots={},stats={},hemi=W.scene.children.find(n=>n.isHemisphereLight);
  function sun(h){LuxLife.state.hour=h;LuxLife.state.minute=0;LuxDayNight720.calc();ST.update();M.update();W.sun.position.set(6,24,16);W.sun.intensity=h===12?1.30:.09;if(hemi){hemi.intensity=h===12?.85:.39;hemi.color.setHex(h===12?0xffffff:0xb3c6ee)}LuxAtmosphere780.update(0);const reflect=glass[0]?.material;if(reflect)reflect.emissiveIntensity=h===12?.028:.46}
  function capture(k,p){W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);LuxStreetscape11570.updateVisibility();LuxRingCourts85.updateVisibility();ST.update();LuxNeighborhoodDetail95.update();LuxNeighborhoodInfill96.update();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);LuxRoadWear870.update();M.update();LuxDirectory124.update();W.renderer.render(W.scene,W.camera);stats[k]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};shots[k]=W.renderer.domElement.toDataURL();const hidden=W.scene.children.filter(n=>n!==D.node&&!n.isLight&&n.visible);hidden.forEach(n=>n.visible=false);W.renderer.render(W.scene,W.camera);stats[k].districtVisible={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};
    if(k==='block'){const old=meshes.map(n=>[n,n.visible,n.frustumCulled]);for(const[n]of old){n.visible=true;n.frustumCulled=false}W.renderer.render(W.scene,W.camera);stats[k].districtFull={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};for(const[n,v,f]of old){n.visible=v;n.frustumCulled=f}}
    hidden.forEach(n=>n.visible=true);
  }
  sun(12);for(const[k,p]of Object.entries(poses))capture(k,p);sun(22);capture('night-block',poses.block);capture('night-tower',poses.tower);for(const[o,z]of vis)o.visible=z;
  return{world,counts,plans,planBounds,checks,poses,stats,shots,architecture:D.architectureVersion,finish:D.groundFinishVersion??null};
 }""",{'previous':previous,'poses':poses})
 for name,data in result.pop('shots').items():(OUT/f'{mode}-{tag}-{name}.png').write_bytes(base64.b64decode(data.split(',',1)[1]))
 (OUT/f'{mode}-{tag}.json').write_text(json.dumps(result,indent=2));print(mode,tag,'plans',len(result['plans']),'checks',len(result['checks']),'badBounds',[q for q in result['planBounds'] if not q['valid']][:6],'badRays',[q for q in result['checks'] if not q['match']][:8],'counts',result['counts'],'stats',result['stats'],flush=True);assert not problems,problems;ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']);report={}
 for mobile in ([False] if os.environ.get('ONLY_DESKTOP') else [True] if os.environ.get('ONLY_TOUCH') else [False,True]):
  mode='touch' if mobile else 'desktop';verified=Path(os.environ['LUX_PREVIOUS_VERIFIED']) if os.environ.get('LUX_PREVIOUS_VERIFIED') else None;prior=json.loads((verified/f'{mode}-before.json').read_text()) if verified else None;after=run(browser,mobile,False,prior['poses'] if prior else None)
  if os.environ.get('CANDIDATE_ONLY'):continue
  before=prior if prior else run(browser,mobile,True,after['poses'])
  assert after['world']==before['world'],'Existing city, roads, navigation, collision changed'
  assert all(q['valid'] for q in after['planBounds']) and all(q['match']for q in after['checks'])
  assert len(after['checks'])>=200 and len(after['plans'])>=40
  assert after['counts'].keys()==before['counts'].keys() and all(after['counts'][k]['meshes']==before['counts'][k]['meshes']for k in after['counts'])
  assert after['stats']['block']['districtFull']['calls']==before['stats']['block']['districtFull']['calls']
  assert after['stats']['block']['districtFull']['tris']<=before['stats']['block']['districtFull']['tris']*1.12
  report[mode]={'before':before,'after':after};print('PASS actual district ground facades and protected world',mode,flush=True)
 browser.close();(OUT/('facade-touch-qa.json' if os.environ.get('ONLY_TOUCH') else 'facade-qa.json')).write_text(json.dumps(report,indent=2))
